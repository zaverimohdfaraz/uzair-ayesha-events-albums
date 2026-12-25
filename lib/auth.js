import { createHmac, createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const COOKIE = "album_admin";
const secret = () => process.env.ADMIN_PASSWORD || "";
const sign = (v) => createHmac("sha256", secret()).update(v).digest("hex");
const same = (a, b) => timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());

export const passwordOk = (p) => secret().length > 0 && same(String(p ?? ""), secret());
export const newToken = () => {
  const exp = String(Date.now() + 7 * 864e5);
  return `${exp}.${sign(exp)}`;
};
export async function isAdmin() {
  const [exp, mac] = ((await cookies()).get(COOKIE)?.value || "").split(".");
  return !!(secret() && exp && mac && Number(exp) > Date.now() && same(mac, sign(exp)));
}
