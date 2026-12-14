import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "sanz_panel_session";
function signature(value: string) {
  const secret = process.env.PANEL_SECRET;
  if (!secret || secret.length < 32) throw new Error("PANEL_SECRET harus minimal 32 karakter");
  return createHmac("sha256", secret).update(value).digest("hex");
}
export function makeToken() {
  const value = Buffer.from(String(Date.now())).toString("base64url");
  return `${value}.${signature(value)}`;
}
export async function isAuthed() {
  try {
    const jar = await cookies();
    const token = jar.get(COOKIE)?.value || "";
    const parts = token.split(".");
    if (parts.length !== 2) return false;
    const [value, actual] = parts;
    const expected = signature(value);
    if (actual.length !== expected.length) return false;
    if (!timingSafeEqual(Buffer.from(actual), Buffer.from(expected))) return false;
    const issued = Number(Buffer.from(value, "base64url").toString("utf8"));
    return Number.isFinite(issued) && Date.now() - issued < 7 * 24 * 60 * 60 * 1000 && issued <= Date.now() + 60000;
  } catch { return false; }
}
export const cookieName = COOKIE;
