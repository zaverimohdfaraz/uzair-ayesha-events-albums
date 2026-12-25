import { randomBytes } from "node:crypto";
import { EVENTS, ROOT, opensAt, MAX_PHOTO, MAX_VIDEO, MAX_TOTAL } from "@/lib/config";
import { listAll, putUrl } from "@/lib/r2";

const TYPES = {
  "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/heic": "heic", "image/heif": "heif",
  "video/mp4": "mp4", "video/quicktime": "mov", "video/webm": "webm",
};
let used = { bytes: 0, at: 0 };

const fail = (error, status = 400) => Response.json({ error }, { status });

export async function POST(req) {
  const { event, name, type, size, thumbSize } = (await req.json().catch(() => null)) ?? {};
  const ev = Object.hasOwn(EVENTS, event) && EVENTS[event];
  if (!ev) return fail("Unknown event");
  if (process.env.UPLOADS_ALWAYS_OPEN !== "1" && Date.now() < opensAt(ev))
    return fail(`Uploads for ${ev.title} open on ${ev.when}.`, 403);
  const ext = typeof type === "string" && Object.hasOwn(TYPES, type) && TYPES[type];
  if (!ext) return fail("Only photos and videos can be uploaded.");
  const max = type.startsWith("video/") ? MAX_VIDEO : MAX_PHOTO;
  if (!Number.isInteger(size) || size <= 0 || size > max) return fail(`File is too large (limit ${max / 1048576} MB).`);
  const thumb = Number.isInteger(thumbSize) && thumbSize > 0 && thumbSize <= 512 * 1024 ? thumbSize : 0;

  try {
    if (Date.now() - used.at > 30000)
      used = { bytes: (await listAll(`${ROOT}/`)).reduce((n, o) => n + o.Size, 0), at: Date.now() };
    if (used.bytes + size + thumb > MAX_TOTAL) return fail("The album is full. Please tell the family.", 507);
    used.bytes += size + thumb;

    const who = Buffer.from(String(name || "").trim().slice(0, 30)).toString("base64url");
    const id = `${Date.now()}-${randomBytes(6).toString("hex")}~${who}.${ext}`;
    return Response.json({
      url: await putUrl(`${ROOT}/${event}/media/${id}`, type, size),
      thumbUrl: thumb ? await putUrl(`${ROOT}/${event}/thumbs/${id}.jpg`, "image/jpeg", thumb) : null,
    });
  } catch (e) {
    console.error(e);
    return fail("Upload is not available right now.", 500);
  }
}
