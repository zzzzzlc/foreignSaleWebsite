import Link from "next/link";
import { products, site } from "../../content/site";

export const metadata = {
  title: `Products | ${site.brand}`,
  description: "Browse curated export-ready products from a personal seller.",
};

export default function ProductsPage() {
  return (
    <main className="shell">
      <header className="page-header">
        <div>
          <p className="kicker">Product Catalog</p>
          <h1 className="h1">Curated items ready for your overseas customers</h1>
        </div>
        <p className="lead">
          Small wholesale, samples, and brand-ready packaging. Click a product to see MOQ, lead time, and inquiry
          options.
        </p>
      </header>

      <section className="grid grid--3">
        {products.map((product) => (
          <article key={product.slug} className="card card--product">
            <div className="card__top">
              <h2 className="h3">{product.name}</h2>
              <p className="muted">{product.tagline}</p>
            </div>
            <dl className="specs">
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
            </dl>
            <Link className="button button--primary" href={`/products/${product.slug}`}>
              View details
            </Link>
          </article>
        ))}
      </section>

      <section className="cta-band">
        <div>
          <h2 className="h2">Want a custom sourcing request?</h2>
          <p className="muted">
            Tell me your target market, price range, and expected order volume. I will reply with options and a clear
            quote.
          </p>
        </div>
        <div className="cta-band__actions">
          <a className="button button--ghost" href={`mailto:${site.email}?subject=Custom%20Sourcing%20Request`}>
            Email request
          </a>
          <a className="button button--primary" href="/#contact">
            Contact now
          </a>
        </div>
      </section>
    </main>
  );
}

