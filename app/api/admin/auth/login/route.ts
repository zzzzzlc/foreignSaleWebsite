import { prisma } from "../../../../../lib/db";
import { readJson, error, json } from "../../../../../lib/http";
import { setAdminSession } from "../../../../../lib/auth";
import { verifyPassword } from "../../../../../lib/password";
import { UserRole } from "@prisma/client";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const body = await readJson(req);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  if (!email || !password) return error(400, "email and password are required");

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || user.role !== UserRole.ADMIN) return error(401, "invalid credentials");

  const ok = await verifyPassword(password, user.passwordHash);
  if (!ok) return error(401, "invalid credentials");

  await setAdminSession(user);
  return json({ ok: true, user: { id: user.id, email: user.email, role: user.role } });
}

