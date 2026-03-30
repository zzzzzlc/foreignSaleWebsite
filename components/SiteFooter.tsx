import { site } from "../content/site";

export default function SiteFooter() {
  return (
    <div className="frame">
      <footer className="footer">
        <p className="muted tiny">
          © {new Date().getFullYear()} {site.brand}. Personal-selling foreign trade site.
        </p>
      </footer>
    </div>
  );
}

