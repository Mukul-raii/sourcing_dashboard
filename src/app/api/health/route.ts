export function GET(): Response {
  return Response.json(
    { status: "ok", timestamp: new Date().toISOString(), db: "unknown" },
    { headers: { "Cache-Control": "no-store" } },
  );
}
