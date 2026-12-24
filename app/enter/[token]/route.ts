import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  const { token } = await context.params;
  const expected = process.env.PAW_AND_PAUSE_ACCESS_TOKEN;

  if (!expected) {
    return NextResponse.redirect(new URL("/?access=unconfigured", request.url));
  }

  const suppliedBytes = Buffer.from(token);
  const expectedBytes = Buffer.from(expected);
  const valid =
    suppliedBytes.length === expectedBytes.length &&
    timingSafeEqual(suppliedBytes, expectedBytes);

  if (!valid) {
    return NextResponse.redirect(new URL("/?access=invalid", request.url));
  }

  const response = NextResponse.redirect(new URL("/", request.url));
  response.cookies.set("paw_pause_access", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  response.headers.set("Referrer-Policy", "no-referrer");
  response.headers.set("Cache-Control", "no-store");
  return response;
}
