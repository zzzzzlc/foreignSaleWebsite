import Link from "next/link";
import { getProductBySlug, products, site } from "../../../content/site";

export function generateStaticParams() {
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) return { title: `Product | ${site.brand}` };
  return {
    title: `${product.name} | ${site.brand}`,
    description: product.tagline,
  };
}

export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) {
    return (
      <main className="shell">
        <header className="page-header">
          <h1 className="h1">Product not found</h1>
          <p className="lead">The product you requested does not exist.</p>
        </header>
        <Link className="button button--primary" href="/products">
          Back to products
        </Link>
      </main>
    );
  }

  const subject = encodeURIComponent(`Inquiry: ${product.name}`);
  const mailto = `mailto:${site.email}?subject=${subject}`;

  return (
    <main className="shell">
      <nav className="breadcrumbs">
        <Link href="/">Home</Link>
        <span>/</span>
        <Link href="/products">Products</Link>
        <span>/</span>
        <span aria-current="page">{product.name}</span>
      </nav>

      <header className="product-hero">
        <div className="product-hero__copy">
          <p className="kicker">Export-ready product</p>
          <h1 className="h1">{product.name}</h1>
          <p className="lead">{product.tagline}</p>
          <ul className="bullets">
            {product.highlights.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <div className="actions">
            <a className="button button--primary" href={mailto}>
              Email inquiry
            </a>
            <a className="button button--ghost" href="/#contact">
              Contact via WhatsApp
            </a>
          </div>
        </div>

        <aside className="product-hero__panel card">
          <h2 className="h3">Quick specs</h2>
          <dl className="specs specs--stack">
            {product.priceFrom ? (
              <>
                <dt>From</dt>
                <dd>{product.priceFrom}</dd>
              </>
            ) : null}
            {product.moq ? (
              <>
                <dt>MOQ</dt>
                <dd>{product.moq}</dd>
              </>
            ) : null}
            {product.leadTime ? (
              <>
                <dt>Lead time</dt>
                <dd>{product.leadTime}</dd>
              </>
            ) : null}
            {product.shipFrom ? (
              <>
                <dt>Ship from</dt>
                <dd>{product.shipFrom}</dd>
              </>
            ) : null}
          </dl>
          <p className="muted tiny">
            Need your logo, packaging, or custom variant? Mention it in the inquiry and I will confirm feasibility
            quickly.
          </p>
        </aside>
      </header>

      <section className="grid grid--2">
        {product.details.map((block) => (
          <article key={block.title} className="card">
            <h2 className="h3">{block.title}</h2>
            <p className="muted">{block.body}</p>
          </article>
        ))}
      </section>

      <section className="cta-band">
        <div>
          <h2 className="h2">Next step: send your target market and quantity</h2>
          <p className="muted">
            I will reply with unit price, packaging options, shipping estimate, and a simple timeline for sampling and
            delivery.
          </p>
        </div>
        <div className="cta-band__actions">
          <a className="button button--primary" href={mailto}>
            Request quote
          </a>
          <Link className="button button--ghost" href="/products">
            Browse more
          </Link>
        </div>
      </section>
    </main>
  );
}
