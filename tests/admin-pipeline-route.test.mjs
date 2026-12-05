import assert from 'node:assert/strict';
import test from 'node:test';
import { GET } from '../src/app/api/admin/pipeline/route.ts';
import { mockDeals, mockLogs, mockRetries } from '../src/lib/mockData.ts';

const keyName = 'NEXTBHARAT_SOURCING_API_KEY';
const testKey = 'local-test-key';

function configureKey(context, value) {
  const previous = process.env[keyName];
  context.after(() => {
    if (previous === undefined) delete process.env[keyName];
    else process.env[keyName] = previous;
  });
  if (value === undefined) delete process.env[keyName];
  else process.env[keyName] = value;
}

function request(authorization) {
  const headers = new Headers();
  if (authorization !== undefined) headers.set('authorization', authorization);
  return new Request('http://localhost/api/admin/pipeline', { headers });
}

function assertUncachedJson(response, status) {
  assert.equal(response.status, status);
  assert.match(response.headers.get('content-type') ?? '', /^application\/json\b/i);
  assert.match(response.headers.get('cache-control') ?? '', /\bno-store\b/i);
}

test('AC1: invalid authorization and missing configuration fail closed', async (context) => {
  configureKey(context, testKey);
  const cases = [
    { key: testKey },
    { key: testKey, header: `Basic ${testKey}` },
    { key: testKey, header: 'Bearer' },
    { key: testKey, header: 'Bearer wrong-key' },
    { key: undefined, header: `Bearer ${testKey}` },
    { key: '', header: 'Bearer' },
  ];

  for (const { key, header } of cases) {
    if (key === undefined) delete process.env[keyName];
    else process.env[keyName] = key;
    const response = await GET(request(header));
    assertUncachedJson(response, 401);
    assert.deepEqual(await response.json(), { error: 'Unauthorized' });
  }
});

test('AC2: an authenticated request returns the overview and cohort contract', async (context) => {
  configureKey(context, testKey);
  const response = await GET(request(`Bearer ${testKey}`));
  assertUncachedJson(response, 200);

  const body = await response.json();
  assert.deepEqual(Object.keys(body).sort(), ['cohorts', 'overview', 'recentDeals']);
  assert.deepEqual(body.overview, {
    runs_24h: mockLogs.length,
    success_rate: 95,
    active_failures: mockLogs.filter((log) => log.status === 'failed').length,
    pending_retries: mockRetries.filter((retry) => retry.status === 'pending').length,
  });
  assert.deepEqual(body.cohorts, [
    {
      id: 'Q1-2026', cohort: 'Q1 2026', sourced: 42, c1_pass: 18,
      stage2: 7, stage3: 3, portfolio: 1, c1_to_s2_rate: '39%',
    },
    {
      id: 'Q2-2026', cohort: 'Q2 2026', sourced: 38, c1_pass: 21,
      stage2: 9, stage3: 2, portfolio: 0, c1_to_s2_rate: '55%',
    },
  ]);
});

test('AC3: recent deals are projected to the public contract and ordered newest first', async (context) => {
  configureKey(context, testKey);
  const response = await GET(request(`Bearer ${testKey}`));
  assertUncachedJson(response, 200);

  const expectedFields = [
    'id', 'company_name', 'founder_name', 'email', 'stage', 'overall_score',
    'verdict_recommendation', 'dataroom_status', 'last_stage_change',
    'interactions', 'stage_transitions',
  ];
  const expectedDeals = [...mockDeals]
    .sort((first, second) => Date.parse(second.last_stage_change) - Date.parse(first.last_stage_change))
    .map((deal) => Object.fromEntries(expectedFields.map((field) => [field, deal[field]])));

  const body = await response.json();
  assert.deepEqual(body.recentDeals, expectedDeals);
});
