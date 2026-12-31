import { NextResponse } from "next/server";
import {
  ADMIN_PIN_COOKIE,
  ADMIN_PIN_MAX_AGE,
  getExpectedAdminPin,
  isCentralAdminUnlocked,
  safeEqualString,
  signAdminPinToken,
} from "@/lib/admin-pin";

export async function GET(req: Request): Promise<NextResponse> {
  return NextResponse.json({ unlocked: isCentralAdminUnlocked(req) });
}

export async function POST(req: Request): Promise<NextResponse> {
  try {
    const body = (await req.json()) as { pin?: unknown };
    const pin = typeof body.pin === "string" ? body.pin : "";
    if (!pin || !safeEqualString(pin, getExpectedAdminPin())) {
      return NextResponse.json({ ok: false, message: "Incorrect Admin PIN." }, { status: 401 });
    }
    const res = NextResponse.json({ ok: true, unlocked: true });
    res.cookies.set(ADMIN_PIN_COOKIE, signAdminPinToken(), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: ADMIN_PIN_MAX_AGE,
    });
    return res;
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid request." }, { status: 400 });
  }
}

export async function DELETE(): Promise<NextResponse> {
  const res = NextResponse.json({ ok: true, unlocked: false });
  res.cookies.set(ADMIN_PIN_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return res;
}
