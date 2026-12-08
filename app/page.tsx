import { getMessages } from "@/lib/i18n";

// Static page: no dynamic APIs, so it is prerendered at build time and served from the CDN.
export default function Home() {
  const t = getMessages("en");
  return (
    <main className="page">
      <section className="card" aria-labelledby="title">
        <h1 id="title">{t.appName}</h1>
        <p className="tagline">{t.tagline}</p>
        <p className="muted">{t.status}</p>
        <p className="muted">{t.notEmergency}</p>
      </section>
    </main>
  );
}
