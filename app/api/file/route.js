import { EVENTS, ROOT, isRevealed } from "@/lib/config";
import { getUrl, listAll } from "@/lib/r2";
import { isAdmin } from "@/lib/auth";
import { ID, fileName } from "@/lib/names";

// The "Save" button: sends the browser to a download link for one file.
export async function GET(req) {
  const q = new URL(req.url).searchParams;
  const event = q.get("event"), id = q.get("id") || "";
  if (!Object.hasOwn(EVENTS, event) || !ID.test(id)) return new Response("Bad request", { status: 400 });
  if (!(await isAdmin())) {
    if (!isRevealed() || (await listAll(`${ROOT}/${event}/hidden/${id}`)).length) return new Response("Not available", { status: 403 });
  }
  return Response.redirect(await getUrl(`${ROOT}/${event}/media/${id}`, fileName(event, id)), 302);
}
