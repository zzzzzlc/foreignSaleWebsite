import Link from "next/link";
import { products, site } from "../content/site";

const trustPoints = [
  {
    title: "Real-person communication",
    description: "You talk to me directly. Fast replies, clear quotes, and honest timelines without layers.",
  },
  {
    title: "Curated product selection",
    description: "I focus on items that sell well overseas, with stable supply and packaging that looks premium.",
  },
  {
    title: "Photo and video proof",
    description: "Pre-shipment photos and short videos help you reduce disputes and protect your buyer reviews.",
  },
];

const stats = [
  { value: "24H", label: "Reply time" },
  { value: "Low", label: "MOQ support" },
  { value: "DDP", label: "Shipping options" },
  { value: "1:1", label: "Personal service" },
];

const steps = [
  { step: "01", title: "Tell me your market", text: "Country, platform, price target, and expected monthly volume." },
  { step: "02", title: "Get options + quote", text: "Unit price, MOQ, packaging, and shipping estimate in one reply." },
  { step: "03", title: "Sample and approve", text: "Fast sampling with photo/video confirmation before bulk order." },
  { step: "04", title: "Ship and restock", text: "Trackable shipping and simple replenishment for repeat sales." },
];

export default function Home() {
  return (
    <main className="page">
      <section className="hero">
        <div className="hero__copy">
          <p className="kicker">Personal Selling, Global Shipping</p>
          <h1 className="display">{site.headline}</h1>
          <p className="lead">{site.description}</p>
          <div className="actions">
            <Link className="button button--primary" href="/products">
              Browse products
            </Link>
            <a className="button button--ghost" href={`mailto:${site.email}?subject=Inquiry`}>
              Email inquiry
            </a>
          </div>
          <div className="statrow">
            {stats.map((item) => (
              <div key={item.label} className="stat">
                <strong>{item.value}</strong>
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="hero__visual card">
          <p className="muted tiny">Featured picks</p>
          <div className="mini-list">
            {products.slice(0, 3).map((p) => (
              <Link key={p.slug} className="mini-item" href={`/products/${p.slug}`}>
                <div>
                  <p className="mini-item__name">{p.name}</p>
                  <p className="muted tiny">{p.tagline}</p>
                </div>
                <span className="chip">{p.moq ?? "Low MOQ"}</span>
              </Link>
            ))}
          </div>
          <Link className="button button--primary button--full" href="/products">
            See full catalog
          </Link>
        </div>
      </section>

      <section className="section" id="trust">
        <header className="section__head">
          <p className="kicker">Why buy from a personal seller</p>
          <h2 className="h2">More clarity, less back-and-forth</h2>
        </header>
        <div className="grid grid--3">
          {trustPoints.map((item) => (
            <article key={item.title} className="card">
              <h3 className="h3">{item.title}</h3>
              <p className="muted">{item.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section" id="how">
        <header className="section__head section__head--split">
          <div>
            <p className="kicker">Simple process</p>
            <h2 className="h2">From message to shipment in a clear flow</h2>
          </div>
          <p className="muted">
            You will get a quote, options, and a realistic timeline. If the product is not a fit, I will tell you early.
          </p>
        </header>
        <div className="grid grid--4">
          {steps.map((s) => (
            <article key={s.step} className="card card--step">
              <span className="step">{s.step}</span>
              <h3 className="h3">{s.title}</h3>
              <p className="muted">{s.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section" id="contact">
        <div className="contact card">
          <div>
            <p className="kicker">Contact</p>
            <h2 className="h2">Tell me what you want to sell overseas</h2>
            <p className="muted">
              Include your target country, quantity, and packaging preference. I will reply with price, MOQ, and shipping
              options.
            </p>
            <div className="policy">
              <p className="muted tiny">
                <strong>Payment:</strong> {site.policies.payment}
              </p>
              <p className="muted tiny">
                <strong>Shipping:</strong> {site.policies.shipping}
              </p>
              <p className="muted tiny">
                <strong>Quality:</strong> {site.policies.quality}
              </p>
            </div>
          </div>
          <div className="contact__panel">
            <a className="contact__link" href={`mailto:${site.email}`}>
              {site.email}
            </a>
            <a className="contact__link" href={`tel:${site.phone.replaceAll(" ", "")}`}>
              {site.phone}
            </a>
            <a
              className="button button--primary button--full"
              href={`mailto:${site.email}?subject=${encodeURIComponent("Inquiry from website")}`}
            >
              Send inquiry
            </a>
            <p className="muted tiny">
              WhatsApp: {site.whatsapp} (replace with your real number in <code>content/site.ts</code>)
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
