import { PrismaClient, UserRole, ProductStatus, SkuStatus } from "@prisma/client";
import crypto from "node:crypto";

const prisma = new PrismaClient();

function requireEnv(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing env var: ${name}`);
  return value;
}

async function hashPassword(plaintext) {
  if (typeof plaintext !== "string" || plaintext.length < 8) {
    throw new Error("ADMIN_PASSWORD must be at least 8 characters.");
  }
  const salt = crypto.randomBytes(16);
  const N = 16384;
  const r = 8;
  const p = 1;
  const keylen = 64;
  const derivedKey = await new Promise((resolve, reject) => {
    crypto.scrypt(plaintext, salt, keylen, { N, r, p }, (err, dk) => {
      if (err) reject(err);
      else resolve(dk);
    });
  });

  return `scrypt$${N}$${r}$${p}$${salt.toString("base64")}$${derivedKey.toString("base64")}`;
}

async function ensureAdmin() {
  const adminEmail = requireEnv("ADMIN_EMAIL").toLowerCase();
  const adminPassword = requireEnv("ADMIN_PASSWORD");

  const existingAdmin = await prisma.user.findFirst({ where: { role: UserRole.ADMIN } });
  if (existingAdmin) return;

  const passwordHash = await hashPassword(adminPassword);
  await prisma.user.create({
    data: {
      email: adminEmail,
      passwordHash,
      role: UserRole.ADMIN,
    },
  });
}

async function ensureSampleCatalog() {
  const existing = await prisma.product.findFirst();
  if (existing) return;

  const product = await prisma.product.create({
    data: {
      slug: "sample-product",
      title: "Sample Product",
      description: "Seeded product for local testing. Replace with real catalog items.",
      status: ProductStatus.ACTIVE,
      skus: {
        create: [
          {
            skuCode: "SAMPLE-SKU-001",
            name: "Sample SKU",
            priceCents: 190,
            currency: "USD",
            status: SkuStatus.ACTIVE,
            inventoryItem: {
              create: { onHand: 50, reserved: 0 },
            },
          },
        ],
      },
    },
    include: {
      skus: true,
    },
  });

  const skuId = product.skus[0]?.id;
  if (!skuId) return;

  await prisma.inventoryMovement.create({
    data: {
      skuId,
      type: "INBOUND",
      qty: 50,
      note: "Seed initial inventory",
    },
  });
}

async function main() {
  await ensureAdmin();
  await ensureSampleCatalog();
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
