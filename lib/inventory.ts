import { Prisma, type InventoryMovementType } from "@prisma/client";

export class InventoryError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

type Tx = Prisma.TransactionClient;

async function createMovement(tx: Tx, input: { skuId: string; type: InventoryMovementType; qty: number; refOrderId?: string; note?: string }) {
  await tx.inventoryMovement.create({
    data: {
      skuId: input.skuId,
      type: input.type,
      qty: input.qty,
      refOrderId: input.refOrderId,
      note: input.note,
    },
  });
}

export async function reserveSku(tx: Tx, input: { skuId: string; qty: number; refOrderId: string }) {
  if (!Number.isInteger(input.qty) || input.qty <= 0) throw new InventoryError(400, "qty must be a positive integer");

  const rows = await tx.$queryRaw<Array<{ onHand: number; reserved: number }>>(Prisma.sql`
    UPDATE "InventoryItem"
    SET "reserved" = "reserved" + ${input.qty}, "updatedAt" = NOW()
    WHERE "skuId" = ${input.skuId}
      AND ("onHand" - "reserved") >= ${input.qty}
    RETURNING "onHand", "reserved"
  `);

  if (rows.length === 0) throw new InventoryError(409, "insufficient stock");

  await createMovement(tx, { skuId: input.skuId, type: "RESERVE", qty: input.qty, refOrderId: input.refOrderId });
  return rows[0]!;
}

export async function releaseSku(tx: Tx, input: { skuId: string; qty: number; refOrderId: string }) {
  if (!Number.isInteger(input.qty) || input.qty <= 0) throw new InventoryError(400, "qty must be a positive integer");

  const rows = await tx.$queryRaw<Array<{ onHand: number; reserved: number }>>(Prisma.sql`
    UPDATE "InventoryItem"
    SET "reserved" = "reserved" - ${input.qty}, "updatedAt" = NOW()
    WHERE "skuId" = ${input.skuId}
      AND "reserved" >= ${input.qty}
    RETURNING "onHand", "reserved"
  `);

  if (rows.length === 0) throw new InventoryError(409, "inventory reserved mismatch");

  await createMovement(tx, { skuId: input.skuId, type: "RELEASE", qty: input.qty, refOrderId: input.refOrderId });
  return rows[0]!;
}

export async function shipSku(tx: Tx, input: { skuId: string; qty: number; refOrderId: string }) {
  if (!Number.isInteger(input.qty) || input.qty <= 0) throw new InventoryError(400, "qty must be a positive integer");

  const rows = await tx.$queryRaw<Array<{ onHand: number; reserved: number }>>(Prisma.sql`
    UPDATE "InventoryItem"
    SET "onHand" = "onHand" - ${input.qty},
        "reserved" = "reserved" - ${input.qty},
        "updatedAt" = NOW()
    WHERE "skuId" = ${input.skuId}
      AND "reserved" >= ${input.qty}
      AND "onHand" >= ${input.qty}
    RETURNING "onHand", "reserved"
  `);

  if (rows.length === 0) throw new InventoryError(409, "inventory ship mismatch");

  await createMovement(tx, { skuId: input.skuId, type: "SHIP", qty: input.qty, refOrderId: input.refOrderId });
  return rows[0]!;
}

export async function inboundSku(tx: Tx, input: { skuId: string; qty: number; note?: string }) {
  if (!Number.isInteger(input.qty) || input.qty <= 0) throw new InventoryError(400, "qty must be a positive integer");

  const rows = await tx.$queryRaw<Array<{ onHand: number; reserved: number }>>(Prisma.sql`
    UPDATE "InventoryItem"
    SET "onHand" = "onHand" + ${input.qty}, "updatedAt" = NOW()
    WHERE "skuId" = ${input.skuId}
    RETURNING "onHand", "reserved"
  `);

  if (rows.length === 0) throw new InventoryError(404, "inventory item not found");

  await createMovement(tx, { skuId: input.skuId, type: "INBOUND", qty: input.qty, note: input.note });
  return rows[0]!;
}

export async function adjustSku(tx: Tx, input: { skuId: string; delta: number; note?: string }) {
  if (!Number.isInteger(input.delta) || input.delta === 0) throw new InventoryError(400, "delta must be a non-zero integer");

  const rows = await tx.$queryRaw<Array<{ onHand: number; reserved: number }>>(Prisma.sql`
    UPDATE "InventoryItem"
    SET "onHand" = "onHand" + ${input.delta}, "updatedAt" = NOW()
    WHERE "skuId" = ${input.skuId}
      AND ("onHand" + ${input.delta}) >= "reserved"
    RETURNING "onHand", "reserved"
  `);

  if (rows.length === 0) throw new InventoryError(409, "adjustment would set onHand below reserved");

  await createMovement(tx, { skuId: input.skuId, type: "ADJUST", qty: input.delta, note: input.note });
  return rows[0]!;
}

