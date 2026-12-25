import { cookies } from "next/headers";
import { COOKIE, passwordOk, newToken } from "@/lib/auth";

const tries = new Map(); // per server instance: slows down password guessing

export async function POST(req) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] || "local";
  const recent = (tries.get(ip) || []).filter((t) => Date.now() - t < 600000);
  if (recent.length >= 8) return Response.json({ error: "Too many tries. Wait 10 minutes." }, { status: 429 });
  const { password } = (await req.json().catch(() => null)) ?? {};
  if (!passwordOk(password)) {
    tries.set(ip, [...recent, Date.now()]);
    await new Promise((r) => setTimeout(r, 1500));
    return Response.json({ error: "Wrong password" }, { status: 401 });
  }
  tries.delete(ip);
  (await cookies()).set(COOKIE, newToken(), {
    httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 7 * 86400,
  });
  return Response.json({ ok: true });
}

export async function DELETE() {
  (await cookies()).delete(COOKIE);
  return Response.json({ ok: true });
}
