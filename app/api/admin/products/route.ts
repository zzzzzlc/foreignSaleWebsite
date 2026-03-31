import { prisma } from "../../../../lib/db";
import { requireAdmin } from "../../../../lib/auth";
import { error, json, readJson } from "../../../../lib/http";
import { ProductStatus } from "@prisma/client";

export const runtime = "nodejs";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return error(401, "unauthorized");

  const products = await prisma.product.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      skus: {
        include: { inventoryItem: true },
      },
    },
  });
  return json({ products });
}

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return error(401, "unauthorized");

  const body = await readJson(req);
  const slug = typeof body?.slug === "string" ? body.slug.trim() : "";
  const title = typeof body?.title === "string" ? body.title.trim() : "";
  const description = typeof body?.description === "string" ? body.description.trim() : "";
  const status = typeof body?.status === "string" && body.status in ProductStatus ? body.status : "DRAFT";
  const coverImageUrl = typeof body?.coverImageUrl === "string" ? body.coverImageUrl.trim() : null;

  if (!slug || !title || !description) return error(400, "slug, title, description are required");

  try {
    const product = await prisma.product.create({
      data: { slug, title, description, status, coverImageUrl },
    });
    return json({ product }, { status: 201 });
  } catch (e) {
    console.error(e);
    return error(409, "could not create product (slug may already exist)");
  }
}
