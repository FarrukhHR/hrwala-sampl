import PublicPageHeader from "./PublicPageHeader";
import { publicPages } from "./public-content";
import "./public-content.css";
export default function PublicContentPage({ path }: { path: string }) {
  const page = publicPages.find((p) => p.path === path)!;
  return (
    <div className="job-portal-page">
      <PublicPageHeader />
      <main className="public-content-page">
        <nav aria-label="Breadcrumb">
          <a href="/">Home</a> / {page.title}
        </nav>
        <article>
          <h1>{page.title}</h1>
          <p>{page.description}</p>
          {page.sections.map((section) => (
            <section key={section.heading}>
              <h2>{section.heading}</h2>
              {section.text.split("\n\n").map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </section>
          ))}
          {path === "/blog" && (
            <ul>
              {publicPages
                .filter((p) => p.path.startsWith("/blog/"))
                .map((p) => (
                  <li key={p.path}>
                    <a href={p.path}>{p.title}</a>
                    <p>{p.description}</p>
                  </li>
                ))}
            </ul>
          )}
          {path === "/contact" && (
            <p>
              <a href="mailto:hello@hrwala.net">Email HRwala</a> |{" "}
              <a href="https://wa.me/923055243737">WhatsApp HRwala</a>
            </p>
          )}
        </article>
        <nav className="public-content-links" aria-label="Useful pages">
          {["/about", "/contact", "/blog", "/privacy-policy", "/terms"].map((path) => (
            <a key={path} href={path}>
              {publicPages.find((p) => p.path === path)?.title}
            </a>
          ))}
        </nav>
      </main>
    </div>
  );
}
