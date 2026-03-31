import { clearAdminSession } from "../../../../../lib/auth";
import { json } from "../../../../../lib/http";

export const runtime = "nodejs";

export async function POST() {
  await clearAdminSession();
  return json({ ok: true });
}

