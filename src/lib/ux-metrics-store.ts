import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { isMetric, type Metric } from './ux-metrics.ts';

/** Only daily counters are persisted. No request objects or individual event rows. */
export function openMetrics(path: string) {
  mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path);
  db.exec(`PRAGMA journal_mode=WAL;
    CREATE TABLE IF NOT EXISTS counts (
      day TEXT NOT NULL, metric TEXT NOT NULL, total INTEGER NOT NULL,
      PRIMARY KEY (day, metric)
    );`);
  const increment = db.prepare(`INSERT INTO counts VALUES (?, ?, 1)
    ON CONFLICT(day, metric) DO UPDATE SET total = total + 1`);
  const prune = db.prepare('DELETE FROM counts WHERE day < ?');
  let lastPruned = '';
  function clean(now: Date) {
    const day = now.toISOString().slice(0, 10);
    if (lastPruned !== day) {
      const cutoff = new Date(now);
      cutoff.setUTCDate(cutoff.getUTCDate() - 89);
      prune.run(cutoff.toISOString().slice(0, 10));
      lastPruned = day;
    }
    return day;
  }
  clean(new Date());
  const cleanup = setInterval(
    () => {
      try {
        clean(new Date());
      } catch {
        console.error('[metrics] Retention cleanup failed');
      }
    },
    60 * 60 * 1000,
  );
  cleanup.unref();
  return {
    add(metric: Metric, now = new Date()) {
      if (!isMetric(metric)) throw new Error('Unknown metric');
      increment.run(clean(now), metric);
    },
    rows(now = new Date()) {
      clean(now);
      return db.prepare('SELECT day, metric, total FROM counts ORDER BY day, metric').all();
    },
    close() {
      clearInterval(cleanup);
      db.close();
    },
  };
}

let store: ReturnType<typeof openMetrics> | undefined;
let blockedUntil = 0;
let minute = -1;
let received = 0;
export function metricsEnabled() {
  return Boolean(process.env.METRICS_DB_PATH);
}
/** A global limit bounds work without retaining IP addresses or per-visitor state. */
export function recordMetric(metric: Metric): boolean {
  const path = process.env.METRICS_DB_PATH;
  if (!path || Date.now() < blockedUntil) return false;
  const current = Math.floor(Date.now() / 60_000);
  if (current !== minute) {
    minute = current;
    received = 0;
  }
  if (++received > 1000) return false;
  try {
    store ??= openMetrics(path);
    store.add(metric);
    return true;
  } catch {
    // Never include payloads, paths, IPs or headers in logs. Metrics cannot break contact.
    blockedUntil = Date.now() + 60_000;
    console.error('[metrics] Storage unavailable; collection paused for one minute');
    return false;
  }
}
