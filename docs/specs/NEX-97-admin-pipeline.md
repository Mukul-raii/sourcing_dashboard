# NEX-97 — Sourcing admin pipeline API

Linear [NEX-97](https://linear.app/nextbharat/issue/NEX-97/upstreamnextbharat-sourcing-get-apiadminpipeline-aggregate-dealflow)  
Agent-Chain-Depth: 0

## Problem and goal

Give the Unified Admin Dashboard a single authenticated GET /api/admin/pipeline request for sourcing overview metrics, cohort funnel summaries, and recent deals.

## Current state

- `src/app/api/stats/overview/route.ts` returns the current mock overview using logs and retries from `src/lib/mockData.ts`.
- `src/app/api/cohorts/route.ts` serves fixture cohort rows with precomputed conversion strings.
- `src/app/api/deals/route.ts` serves mock deal records and supports separate stage, search, and cohort filters.

## Scope

Add the read-only aggregate endpoint for server-to-server use. Dashboard changes, new data stores, recalculation of existing metrics, and client-driven filtering or pagination are out of scope.

## Design

- Implement the handler at `src/app/api/admin/pipeline/route.ts`. Read the server-only `NEXTBHARAT_SOURCING_API_KEY` at request time. Reject absent, malformed, or incorrect bearer credentials with HTTP 401 and JSON `{"error":"Unauthorized"}`. An unset or empty key also returns 401. Include `Cache-Control: no-store` on success and denial.
- Extract the overview and cohort data access into `src/lib/pipeline-data.ts` for reuse by the new handler and the existing overview and cohort handlers. Keep current metric values and cohort conversion strings, including the existing Q2 fixture. Read the unfiltered deal list from the same source as `src/app/api/deals/route.ts`. Compose in process.
- The HTTP 200 JSON object has three keys. `overview` has the numeric fields `runs_24h`, `success_rate`, `active_failures`, and `pending_retries`. `cohorts` contains rows with string `id`, `cohort`, and `c1_to_s2_rate`, and numeric `sourced`, `c1_pass`, `stage2`, `stage3`, and `portfolio`.
- `recentDeals` contains the current deal records projected onto `id`, `company_name`, `founder_name`, `email`, `stage`, `overall_score`, `verdict_recommendation`, `dataroom_status`, `last_stage_change`, `interactions`, and `stage_transitions`. Sort a copy by descending `last_stage_change`. Return empty arrays when the corresponding source is empty. The ticket supplies no limit, so include all current fixture deals.

## Acceptance criteria

- [ ] AC1. Missing, malformed, and wrong credentials return uncached 401 JSON. An unset or empty server key also fails closed.
- [ ] AC2. A valid bearer key returns uncached HTTP 200 JSON with the three contract keys and the existing overview and cohort values.
- [ ] AC3. Recent deals include every current fixture deal, newest stage change first, with only the requested deal fields.

## Test plan

Run `npm run lint`, `./node_modules/.bin/tsc --noEmit`, and `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --test tests/*.test.mjs`. The Node tests in `tests/admin-pipeline-route.test.mjs` cover AC1–AC3 using local fixtures. The existing health-route test should pass.
