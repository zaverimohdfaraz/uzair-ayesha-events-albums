export const dynamic = "force-dynamic";
export const GET = () => Response.json({ now: Date.now() }, { headers: { "Cache-Control": "no-store" } });
