import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import pg from 'pg';

const base = process.env.TEST_APP_URL ?? 'http://localhost:3000';
const db = new pg.Pool({ connectionString: process.env.DATABASE_URL ?? 'postgres://app:app@localhost:5432/app' });
const post = (path, body) => fetch(`${base}${path}`, {
  method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
});

test('CSV, DB, API definitions and dashboard agree', async () => {
  const csv = (await readFile(new URL('../data/manufacturing_defect_dataset.csv', import.meta.url), 'utf8')).trim().split(/\r?\n/);
  const records = csv.slice(1).map((line) => line.split(',').map(Number));
  const response = await fetch(`${base}/api/dashboard`);
  assert.equal(response.status, 200);
  const data = await response.json();
  assert.equal(data.batches.length, records.length);
  assert.equal(data.batches[0].production_volume, records[0][0]);
  assert.equal(data.batches[0].defect_rate, records[0][4]);
  const risk = data.definitions.batchRisk;
  const isRisk = (value) => risk.operator === 'gte' ? value >= risk.value : value <= risk.value;
  assert.equal(data.batches.filter((batch) => batch.is_risk).length, records.filter((row) => isRisk(row[4])).length);
  const metrics = Object.fromEntries(data.metrics.map((metric) => [metric.id, metric.value]));
  assert.equal(metrics.batches, records.length);
  assert.ok(Math.abs(metrics.defect - records.reduce((sum, row) => sum + row[4], 0) / records.length) < 1e-10);
  assert.equal(metrics.volume, records.reduce((sum, row) => sum + row[0], 0));
});

test('CAPA create, edit, validation and chatbot use the same DB', async () => {
  let id;
  try {
    let response = await post('/api/actions', { batch_id: 1, description: 'integration test', owner: 'test', status: 'open' });
    assert.equal(response.status, 200);
    ({ id } = await response.json());
    response = await post('/api/actions', { id, batch_id: 1, description: 'updated', owner: 'test', status: 'done' });
    assert.equal(response.status, 200);
    const stored = await db.query('SELECT description, status FROM corrective_actions WHERE id = $1', [id]);
    assert.deepEqual(stored.rows[0], { description: 'updated', status: 'done' });
    response = await post('/api/actions', { batch_id: 999999, description: 'x', owner: 'x', status: 'open' });
    assert.equal(response.status, 404);
    response = await post('/api/actions', { batch_id: 1, description: ' ', owner: 'x', status: 'open' });
    assert.equal(response.status, 400);
    response = await post('/api/chat', { question: '배치 1' });
    const answer = await response.json();
    assert.equal(answer.rows[0][0], '#1');
    assert.equal(answer.rows[0][2], '3.12');
  } finally {
    if (id) await db.query('DELETE FROM corrective_actions WHERE id = $1', [id]);
    await db.end();
  }
});
