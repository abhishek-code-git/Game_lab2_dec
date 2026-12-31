import crypto from "crypto";

export const ADMIN_PIN_COOKIE = "cgl_admin_pin_ok";
export const ADMIN_PIN_MAX_AGE = 60 * 60 * 12; // 12 hours

export function getExpectedAdminPin(): string {
  return process.env["CENTRAL_ADMIN_PIN"] || "Abhishek_game@lab24";
}

export function signAdminPinToken(): string {
  return crypto
    .createHmac("sha256", getExpectedAdminPin())
    .update("central-admin-unlocked-v1")
    .digest("hex");
}

export function safeEqualString(a: string, b: string): boolean {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ba.length !== bb.length) return false;
  return crypto.timingSafeEqual(ba, bb);
}

export function isCentralAdminUnlocked(req: Request): boolean {
  const cookieHeader = req.headers.get("cookie") ?? "";
  let provided = "";
  for (const part of cookieHeader.split(";")) {
    const trimmed = part.trim();
    if (trimmed.startsWith(`${ADMIN_PIN_COOKIE}=`)) {
      provided = decodeURIComponent(trimmed.slice(ADMIN_PIN_COOKIE.length + 1));
      break;
    }
  }
  return Boolean(provided && safeEqualString(provided, signAdminPinToken()));
}
