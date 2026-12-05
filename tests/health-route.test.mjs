import assert from 'node:assert/strict';
import test from 'node:test';
import { GET } from '../src/app/api/health/route.ts';

test('an anonymous health probe returns current, uncached liveness JSON', async () => {
  const startedAt = Date.now();
  const response = await GET(new Request('http://localhost/api/health'));
  const finishedAt = Date.now();

  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type') ?? '', /^application\/json\b/i);
  assert.match(response.headers.get('cache-control') ?? '', /\bno-store\b/i);

  const body = await response.json();
  assert.deepEqual(body, {
    status: 'ok',
    timestamp: body.timestamp,
    db: 'unknown',
  });

  const timestamp = Date.parse(body.timestamp);
  assert.ok(timestamp >= startedAt && timestamp <= finishedAt, 'timestamp falls within the request');
  assert.equal(body.timestamp, new Date(timestamp).toISOString());
});
