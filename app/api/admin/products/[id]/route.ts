import { prisma } from "../../../../../lib/db";
import { requireAdmin } from "../../../../../lib/auth";
import { error, json, readJson } from "../../../../../lib/http";
import { ProductStatus } from "@prisma/client";

export const runtime = "nodejs";

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return error(401, "unauthorized");

  const { id } = await params;
  const body = await readJson(req);
  if (!body) return error(400, "invalid JSON body");

  const data: Record<string, unknown> = {};
  if (typeof body.slug === "string") data.slug = body.slug.trim();
  if (typeof body.title === "string") data.title = body.title.trim();
  if (typeof body.description === "string") data.description = body.description.trim();
  if (typeof body.coverImageUrl === "string") data.coverImageUrl = body.coverImageUrl.trim();
  if (body.coverImageUrl === null) data.coverImageUrl = null;
  if (typeof body.status === "string" && body.status in ProductStatus) data.status = body.status;

  try {
    const product = await prisma.product.update({ where: { id }, data });
    return json({ product });
  } catch (e) {
    console.error(e);
    return error(404, "product not found or update conflict");
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return error(401, "unauthorized");

  const { id } = await params;
  try {
    await prisma.product.delete({ where: { id } });
    return json({ ok: true });
  } catch (e) {
    console.error(e);
    return error(404, "product not found");
  }
}

