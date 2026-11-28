import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { openMetrics } from '../../src/lib/ux-metrics-store.ts';
import { parseMetric } from '../../src/lib/ux-metrics.ts';
import { GET, POST } from '../../src/pages/api/metrics.ts';

test('rejects arbitrary payloads rather than stripping personal data after storage', () => {
  assert.equal(parseMetric({ metric: 'form_start' }), 'form_start');
  for (const input of [
    null,
    [],
    'form_start',
    { metric: 'email@example.com' },
    { metric: 'form_start', email: 'private@example.com' },
    { metric: 'form_start', visitorId: '123' },
  ])
    assert.equal(parseMetric(input), null);
});

test('persists only daily totals, survives reopen, and prunes outside the 90-day window', () => {
  const dir = mkdtempSync(join(tmpdir(), 'friuli-metrics-'));
  const path = join(dir, 'metrics.sqlite');
  let store = openMetrics(path);
  try {
    store.add('form_start');
    store.add('form_start');
    store.add('card_1_click');
    store.close();
    store = openMetrics(path);
    assert.deepEqual(
      store.rows().map((row) => ({ ...row })),
      [
        { day: new Date().toISOString().slice(0, 10), metric: 'card_1_click', total: 1 },
        { day: new Date().toISOString().slice(0, 10), metric: 'form_start', total: 2 },
      ],
    );
    const db = new DatabaseSync(path);
    assert.deepEqual(
      db
        .prepare('PRAGMA table_info(counts)')
        .all()
        .map((row) => row.name),
      ['day', 'metric', 'total'],
    );
    db.prepare('INSERT INTO counts VALUES (?, ?, ?)').run('2000-01-01', 'home_view', 8);
    db.close();
    store.close();
    store = openMetrics(path);
    assert.equal(store.rows().length, 2);
  } finally {
    store.close();
    rmSync(dir, { recursive: true, force: true });
  }
});

test('collector rejects cross-origin, oversized and non-allowlisted input; disabled by default', async () => {
  const previous = process.env.METRICS_DB_PATH;
  const context = (body, headers = {}) => ({
    url: new URL('https://friulidevs.com/api/metrics'),
    request: new Request('https://friulidevs.com/api/metrics', {
      method: 'POST',
      headers: { origin: 'https://friulidevs.com', 'content-type': 'application/json', ...headers },
      body,
    }),
  });
  try {
    delete process.env.METRICS_DB_PATH;
    assert.equal((await GET({})).status, 404);
    assert.equal((await POST(context('{"metric":"home_view"}'))).status, 404);
    process.env.METRICS_DB_PATH = '/unused-for-rejected-requests.sqlite';
    assert.equal(
      (await POST(context('{"metric":"home_view"}', { origin: 'https://other.example' }))).status,
      403,
    );
    assert.equal((await POST(context('x'.repeat(129)))).status, 413);
    assert.equal(
      (await POST(context('{"metric":"home_view","email":"private@example.com"}'))).status,
      400,
    );
    assert.equal((await POST(context('{"metric":"made_up"}'))).status, 400);
    assert.equal((await POST(context('not json'))).status, 400);
  } finally {
    if (previous === undefined) delete process.env.METRICS_DB_PATH;
    else process.env.METRICS_DB_PATH = previous;
  }
});

test('accepted API requests persist counters that the private CSV exporter can read', async () => {
  const { execFileSync } = await import('node:child_process');
  const dir = mkdtempSync(join(tmpdir(), 'friuli-metrics-api-'));
  const path = join(dir, 'metrics.sqlite');
  try {
    execFileSync(
      process.execPath,
      [
        '--input-type=module',
        '-e',
        `
      import assert from 'node:assert/strict';
      import { POST } from './src/pages/api/metrics.ts';
      for (let i = 0; i < 2; i++) {
        const url = new URL('https://friulidevs.com/api/metrics');
        const request = new Request(url, { method: 'POST', headers: {
          origin: url.origin, 'content-type': 'application/json',
        }, body: JSON.stringify({ metric: 'home_view' }) });
        const response = await POST({ request, url });
        assert.equal(response.status, 204);
        assert.equal(response.headers.get('set-cookie'), null);
      }
    `,
      ],
      { env: { ...process.env, METRICS_DB_PATH: path } },
    );
    const csv = execFileSync(process.execPath, ['scripts/export-ux-metrics.mjs', path], {
      encoding: 'utf8',
    });
    assert.equal(csv, `day,metric,total\n${new Date().toISOString().slice(0, 10)},home_view,2\n`);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
