import assert from 'node:assert/strict';
import { test } from 'node:test';
import { list, run } from './stair-api.mjs';

test('lists every operation with a schema', () => {
  assert.deepEqual(list().map((op) => op.name), ['families', 'profiles', 'derive', 'check', 'estimate', 'ifc']);
  for (const op of list()) assert.equal(op.inputSchema.type, 'object');
});

test('derive follows the input on the starter project', async () => {
  const result = await run('derive', { stair: { floorHeight: 2700, risers: 15 } });
  assert.equal(result.risers, 15);
  assert.equal(result.riseMm, 180);
});

test('check fails a going below the profile minimum', async () => {
  const ok = await run('check', {});
  assert.equal(ok.passes, true);
  const short = await run('check', { stair: { going: 180 } });
  assert.equal(short.passes, false);
  assert.ok(short.findings.some((item) => item.level === 'error'));
});

test('estimate and IFC4 for a quarter turn', async () => {
  const estimate = await run('estimate', { stair: { type: 'quarter_turn' } });
  assert.ok(estimate.indicativePrice > estimate.costPrice);
  const ifc = await run('ifc', { stair: { type: 'quarter_turn' } });
  assert.equal(ifc.schema, 'IFC4');
  assert.match(Buffer.from(ifc.base64, 'base64').toString('utf8', 0, 20), /^ISO-10303-21/);
});

test('rejects an unknown operation and an invalid project', async () => {
  await assert.rejects(run('nope', {}), { code: 'unknown_operation' });
  await assert.rejects(run('derive', { stair: 'x' }), { code: 'invalid_input' });
});
