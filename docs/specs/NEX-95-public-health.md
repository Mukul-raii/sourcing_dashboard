# NEX-95 · Public liveness probe

[Linear issue](https://linear.app/nextbharat/issue/NEX-95/upstreamnextbharat-sourcing-get-apihealth-public-liveness-probe-for)

## Problem and goal

The NBV Unified Admin Dashboard needs to poll NextBharat Sourcing for application liveness using an anonymous HTTP request.

## Current state

`src/app/api/stats/overview/route.ts` reads from `src/lib/mockData.ts`. The repository has no configured database client or existing health route.

## Scope

Add the public GET route and its JSON contract. Database provisioning, database readiness checks, Vercel configuration, and fleet dashboard changes are outside this issue.

## Design

Implement `GET` in `src/app/api/health/route.ts` as a Next.js App Router handler. Keep the response request-time and send `Cache-Control: no-store`.

The proposed JSON includes `db: "connected"`. This checkout cannot substantiate that value. Use `db: "unknown"` while this service has no database integration. The HTTP status and `status` field reflect application liveness independently of the database field. A verified database status can be added in a separate issue.

## Acceptance criteria

- [ ] AC1. Anonymous `GET /api/health` returns HTTP 200 with a JSON content type and exactly the keys `status`, `timestamp`, and `db`.
- [ ] AC2. The response contains `status: "ok"`, a current UTC timestamp in ISO 8601 format, and `db: "unknown"` with the current mock data setup.
- [ ] AC3. The response sends `Cache-Control: no-store` and requires no credentials, cookies, or external calls.

## Test plan

- Run `node --test tests/health-route.test.mjs` with Node 22. The contract test calls the handler with an anonymous request. The draft includes a compile-safe placeholder that returns HTTP 501.
- Run `npm run lint` and `npx tsc --noEmit`.
- After implementation, send an anonymous HTTP GET to `/api/health` on a running preview and verify the status, JSON body, and cache header through the actual Next.js route.

Agent-Chain-Depth: 0
