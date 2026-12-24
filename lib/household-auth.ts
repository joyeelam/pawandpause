import "server-only";
import { cookies } from "next/headers";
import { timingSafeEqual } from "node:crypto";

const COOKIE_NAME = "paw_pause_access";

export async function hasHouseholdAccess() {
  const expected = process.env.PAW_AND_PAUSE_ACCESS_TOKEN;
  if (!expected) return false;

  const supplied = (await cookies()).get(COOKIE_NAME)?.value;
  if (!supplied) return false;

  const a = Buffer.from(supplied);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
