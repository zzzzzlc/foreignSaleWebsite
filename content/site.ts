export type Product = {
  slug: string;
  name: string;
  tagline: string;
  priceFrom?: string;
  moq?: string;
  leadTime?: string;
  shipFrom?: string;
  highlights: string[];
  details: {
    title: string;
    body: string;
  }[];
};

export const site = {
  brand: "Lina Export Studio",
  tagline: "Personal seller for curated, export-ready goods",
  headline: "Sell globally with a real person behind every shipment.",
  description:
    "I help overseas buyers source curated products with clear pricing, honest photos, and fast communication. Ideal for small wholesale, dropship, and boutique retail.",
  location: "Shenzhen, China",
  email: "hello@linaexportstudio.com",
  phone: "+86 000 0000 0000",
  whatsapp: "+86 000 0000 0000",
  socials: {
    instagram: "https://instagram.com/",
    tiktok: "https://tiktok.com/",
  },
  policies: {
    payment: "T/T, PayPal (sample orders), Alibaba Trade Assurance (optional)",
    shipping: "Express (DHL/UPS), air, sea. DDP available for some regions.",
    quality: "Photo/video inspection before shipping. Batch tracking on request.",
  },
};

export const products: Product[] = [
  {
    slug: "minimal-travel-jewelry-box",
    name: "Minimal Travel Jewelry Box",
    tagline: "Compact organizer for boutiques and gift shops",
    priceFrom: "USD 1.90",
    moq: "100 pcs",
    leadTime: "7 to 12 days",
    shipFrom: "Shenzhen",
    highlights: ["Private label packaging", "Multiple colors", "Gift-ready design", "Fast sample support"],
    details: [
      {
        title: "Best For",
        body: "Boutique retailers, subscription boxes, and gift stores needing a clean, premium look with low MOQ.",
      },
      {
        title: "Options",
        body: "Colorways, logo stamping, custom insert layout, and packaging sleeves for different markets.",
      },
      {
        title: "What You Get",
        body: "Real photos and short videos for approval before shipment, plus carton marking and export labels.",
      },
    ],
  },
  {
    slug: "reusable-silicone-food-bags",
    name: "Reusable Silicone Food Bags",
    tagline: "Kitchen essentials for eco-focused customers",
    priceFrom: "USD 0.85",
    moq: "300 pcs",
    leadTime: "10 to 15 days",
    shipFrom: "Shenzhen",
    highlights: ["BPA-free options", "Custom size mix", "Retail display support", "Stable replenishment"],
    details: [
      {
        title: "Best For",
        body: "Eco stores, Amazon brands, and importers building a reusable kitchen line with consistent restock.",
      },
      {
        title: "Compliance Notes",
        body: "I can help align labeling and documentation with your target market requirements before ordering.",
      },
    ],
  },
  {
    slug: "portable-lint-roller-set",
    name: "Portable Lint Roller Set",
    tagline: "Impulse-friendly item with strong repeat orders",
    priceFrom: "USD 0.55",
    moq: "500 pcs",
    leadTime: "8 to 14 days",
    shipFrom: "Shenzhen",
    highlights: ["Pocket size", "Custom branding", "Color matching", "High-volume friendly"],
    details: [
      {
        title: "Best For",
        body: "Convenience retail, pet stores, and travel shops looking for a simple item that sells year-round.",
      },
      {
        title: "Branding",
        body: "Logo printing and simple packaging upgrades to match your brand positioning.",
      },
    ],
  },
];

export function getProductBySlug(slug: string) {
  return products.find((product) => product.slug === slug);
}

