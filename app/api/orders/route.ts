import crypto from "node:crypto";
import { prisma } from "../../../lib/db";
import { error, json, readJson } from "../../../lib/http";
import { reserveSku, InventoryError } from "../../../lib/inventory";
import { ProductStatus, SkuStatus } from "@prisma/client";

export const runtime = "nodejs";

function isNonEmptyString(value: unknown) {
  return typeof value === "string" && value.trim().length > 0;
}

function validateEmail(email: string) {
  return email.includes("@") && email.length <= 320;
}

export async function POST(req: Request) {
  const body = await readJson(req);
  if (!body) return error(400, "invalid JSON body");

  const skuId = isNonEmptyString(body.skuId) ? body.skuId.trim() : "";
  const qty = Number(body.qty);
  const email = isNonEmptyString(body.email) ? body.email.trim().toLowerCase() : "";
  const shippingAddress = body.shippingAddress;
  const note = typeof body.note === "string" ? body.note.trim() : null;

  if (!skuId) return error(400, "skuId is required");
  if (!Number.isInteger(qty) || qty <= 0) return error(400, "qty must be a positive integer");
  if (!email || !validateEmail(email)) return error(400, "valid email is required");

  if (
    !shippingAddress ||
    typeof shippingAddress !== "object" ||
    !isNonEmptyString(shippingAddress.name) ||
    !isNonEmptyString(shippingAddress.country) ||
    !isNonEmptyString(shippingAddress.address1) ||
    !isNonEmptyString(shippingAddress.city) ||
    !isNonEmptyString(shippingAddress.postalCode)
  ) {
    return error(400, "shippingAddress is invalid");
  }

  const orderNo = crypto.randomUUID();
  const now = Date.now();
  const confirmExpiresAt = new Date(now + 10 * 60 * 1000);

  try {
    const created = await prisma.$transaction(async (tx) => {
      const sku = await tx.sku.findFirst({
        where: {
          id: skuId,
          status: SkuStatus.ACTIVE,
          product: { status: ProductStatus.ACTIVE },
        },
        include: { product: true },
      });
      if (!sku) throw new InventoryError(404, "SKU not found");

      const order = await tx.order.create({
        data: {
          orderNo,
          status: "PENDING_CONFIRMATION",
          email,
          shippingAddress: JSON.stringify(shippingAddress),
          note,
          confirmExpiresAt,
          items: {
            create: [
              {
                skuId: sku.id,
                qty,
                unitPriceCentsSnapshot: sku.priceCents,
                currencySnapshot: sku.currency,
              },
            ],
          },
        },
        include: {
          items: true,
        },
      });

      await reserveSku(tx, { skuId: sku.id, qty, refOrderId: order.id });

      return {
        orderNo: order.orderNo,
        status: order.status,
        email: order.email,
        confirmExpiresAt: order.confirmExpiresAt,
        createdAt: order.createdAt,
      };
    });

    return json({ order: created }, { status: 201 });
  } catch (e) {
    if (e instanceof InventoryError) return error(e.status, e.message);
    console.error(e);
    return error(500, "internal error");
  }
}

