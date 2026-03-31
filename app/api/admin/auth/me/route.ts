import { getAdminUser } from "../../../../../lib/auth";
import { error, json } from "../../../../../lib/http";

export const runtime = "nodejs";

export async function GET() {
  const user = await getAdminUser();
  if (!user) return error(401, "unauthorized");
  return json({ user });
}

