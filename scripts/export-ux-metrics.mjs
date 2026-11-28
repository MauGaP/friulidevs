// Run on the host holding the Railway volume, or against a downloaded SQLite snapshot.
import { DatabaseSync } from 'node:sqlite';
const path = process.argv[2] || process.env.METRICS_DB_PATH;
if (!path) throw new Error('Usage: node scripts/export-ux-metrics.mjs /path/to/metrics.sqlite');
const db = new DatabaseSync(path, { readOnly: true });
const cutoff = new Date();
cutoff.setUTCDate(cutoff.getUTCDate() - 89);
const rows = db
  .prepare('SELECT day, metric, total FROM counts WHERE day >= ? ORDER BY day, metric')
  .all(cutoff.toISOString().slice(0, 10));
console.log('day,metric,total');
for (const row of rows) console.log(`${row.day},${row.metric},${row.total}`);
db.close();
