import { EVENTS, ROOT, isRevealed } from "@/lib/config";
import { listAll, getUrl } from "@/lib/r2";
import { isAdmin } from "@/lib/auth";
import { fileName } from "@/lib/names";

const PAGE = 150; // keeps each reply well under Vercel's response limit

export async function GET(req) {
  const q = new URL(req.url).searchParams;
  const event = q.get("event");
  const offset = Math.max(0, parseInt(q.get("offset")) || 0);
  if (!Object.hasOwn(EVENTS, event)) return Response.json({ error: "Unknown event" }, { status: 400 });
  const admin = await isAdmin();
  // The lock is enforced here: before the reveal no file links ever leave the server.
  if (!admin && !isRevealed()) return Response.json({ locked: true, items: [], total: 0 });

  try {
    const base = `${ROOT}/${event}/`;
    const objects = await listAll(base);
    const rel = objects.map((o) => o.Key.slice(base.length));
    const thumbs = new Set(rel.filter((k) => k.startsWith("thumbs/")).map((k) => k.slice(7, -4)));
    const hidden = new Set(rel.filter((k) => k.startsWith("hidden/")).map((k) => k.slice(7)));

    const media = objects
      .filter((o) => o.Key.startsWith(`${base}media/`))
      .map((o) => ({ id: o.Key.slice(base.length + 6), size: o.Size }))
      .filter((m) => admin || !hidden.has(m.id))
      .sort((a, b) => b.id.localeCompare(a.id));

    const items = await Promise.all(media.slice(offset, offset + PAGE).map(async ({ id, size }) => {
      const [stem, ext] = id.split(".");
      return {
        id, size, event,
        file: fileName(event, id),
        at: Number(stem.split("-")[0]),
        video: ["mp4", "mov", "webm"].includes(ext),
        name: Buffer.from(stem.split("~")[1] || "", "base64url").toString(),
        url: await getUrl(`${base}media/${id}`),
        thumb: thumbs.has(id) ? await getUrl(`${base}thumbs/${id}.jpg`) : null,
        hidden: hidden.has(id),
      };
    }));
    return Response.json({ locked: false, admin, items, total: media.length }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error(e);
    return Response.json({ error: "Storage is not reachable" }, { status: 500 });
  }
}
