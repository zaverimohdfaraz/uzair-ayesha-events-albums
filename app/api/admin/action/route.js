import { EVENTS, ROOT } from "@/lib/config";
import { emptyMarker, remove } from "@/lib/r2";
import { isAdmin } from "@/lib/auth";

export async function POST(req) {
  if (!(await isAdmin())) return Response.json({ error: "Not signed in" }, { status: 401 });
  const { event, ids, action } = (await req.json().catch(() => null)) ?? {};
  const valid = Object.hasOwn(EVENTS, event) && Array.isArray(ids) && ids.length > 0 &&
    ids.every((id) => /^\d+-[a-f0-9]+~[\w-]*\.[a-z0-9]+$/.test(id));
  if (!valid) return Response.json({ error: "Bad request" }, { status: 400 });
  const base = `${ROOT}/${event}`;

  if (action === "delete") await remove(ids.flatMap((id) => [`${base}/media/${id}`, `${base}/thumbs/${id}.jpg`, `${base}/hidden/${id}`]));
  else if (action === "hide") {
    for (let i = 0; i < ids.length; i += 25) await Promise.all(ids.slice(i, i + 25).map((id) => emptyMarker(`${base}/hidden/${id}`)));
  }
  else if (action === "show") await remove(ids.map((id) => `${base}/hidden/${id}`));
  else return Response.json({ error: "Bad request" }, { status: 400 });
  return Response.json({ ok: true });
}
