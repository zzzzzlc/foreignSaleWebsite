import { cookies } from "next/headers";
import { prisma } from "./db";
import { signSession, verifySession } from "./session";
import { UserRole } from "@prisma/client";

const COOKIE_NAME = "admin_session";
const TTL_SECONDS = 60 * 60 * 24 * 7;

function requireSessionSecret() {
  const secret = process.env.SESSION_PASSWORD;
  if (!secret || secret.length < 32) {
    throw new Error("Missing/weak SESSION_PASSWORD (must be >= 32 chars).");
  }
  return secret;
}

export async function setAdminSession(user: { id: string; email: string; role: UserRole }) {
  const secret = requireSessionSecret();
  const token = signSession(
    { uid: user.id, email: user.email, role: user.role },
    secret,
    TTL_SECONDS,
  );

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: TTL_SECONDS,
  });
}

export async function clearAdminSession() {
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export async function getAdminUser() {
  const secret = requireSessionSecret();
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;

  const payload = verifySession(token, secret);
  if (!payload) return null;
  if (payload.role !== UserRole.ADMIN) return null;

  const user = await prisma.user.findUnique({ where: { id: payload.uid } });
  if (!user || user.role !== UserRole.ADMIN) return null;
  return { id: user.id, email: user.email, role: user.role };
}

export async function requireAdmin() {
  const user = await getAdminUser();
  if (!user) return null;
  return user;
}
