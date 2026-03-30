import Link from "next/link";
import { site } from "../content/site";

export default function SiteHeader() {
  return (
    <div className="frame">
      <header className="topbar">
        <Link className="brand" href="/">
          <span className="brand__dot" aria-hidden="true" />
          <span className="brand__text">{site.brand}</span>
          <span className="brand__sub">{site.location}</span>
        </Link>
        <nav className="nav">
          <Link href="/products">Products</Link>
          <a href="/#how">How it works</a>
          <a href="/#contact">Contact</a>
        </nav>
      </header>
    </div>
  );
}

