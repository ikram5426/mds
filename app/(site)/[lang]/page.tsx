import { Suspense } from "react";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { cacheLife } from "next/cache";
import { AnimalGrid } from "@/components/animal-grid";
import { LangToggle } from "@/components/lang-toggle";
import { getStore } from "@/lib/store";
import { DEFAULT_MAP } from "@/lib/data";
import { dictionaries, fmt, hasLocale, homePath, waLink, type Dict, type Locale } from "@/lib/i18n";

const RATE_ROWS = [
  { key: "r2", rates: "m" },
  { key: "r3", rates: "f" },
  { key: "r0", rates: "m" },
  { key: "r1", rates: "f" },
] as const;

export default async function Home(props: PageProps<"/[lang]">) {
  const { lang } = await props.params;
  if (!hasLocale(lang)) notFound();
  const d = dictionaries[lang];
  // The layout and text below are prerendered (instant from the CDN). Only the parts that
  // use admin-edited data (phone, rates, animals) are read per request, inside <Suspense>.

  return (
    <>
      <header>
        <div className="wrap">
          <span className="logo">🐐 {d.farm}</span>
          <nav>
            <a href="#rates">{d.n4}</a>
            <a href="#goats">{d.n1}</a>
            <a href="#services">{d.n5}</a>
            <a href="#how">{d.n2}</a>
            <a href="#contact">{d.n3}</a>
          </nav>
          <LangToggle lang={lang} label={d.toggle} />
        </div>
      </header>

      <main>
        <div className="wrap hero">
          <h1>{d.h1}</h1>
          <div className="hero-cta">
            <a className="btn" href="#goats">{d.view}</a>
            <WaButton className="btn alt" message={d.m1} label={d.wa} />
          </div>
        </div>

        <section id="rates">
          <div className="wrap">
            <div className="rates-head">
              <div>
                <span className="eyebrow">{d.eyebrow}</span>
                <h2>{d.h2r} <small>{d.perKg}</small></h2>
              </div>
              <p className="unit">{d.unit}</p>
            </div>
            <div className="rate-cards">
              <Suspense fallback={<RateCards d={d} />}>
                <LiveRateCards d={d} />
              </Suspense>
            </div>
          </div>
        </section>

        <section id="goats">
          <div className="wrap">
            <h2>{d.h2g}</h2>
            <p className="sub">{d.subg}</p>
            <Suspense fallback={<div className="grid-loading" aria-busy="true" />}>
              <Animals lang={lang} d={d} />
            </Suspense>
          </div>
        </section>

        <section id="services">
          <div className="wrap">
            <h2>{d.h2s}</h2>
            <div className="steps">
              <div className="step svc">
                <span className="ic" aria-hidden="true">🔪</span>
                <span className="wm" aria-hidden="true">🔪</span>
                <b>{d.v1t}</b>
                <span className="desc">{d.v1d}</span>
                <WaButton className="btn" message={d.m4} label={d.ask} />
              </div>
              <div className="step svc">
                <span className="ic" aria-hidden="true">🚚</span>
                <span className="wm" aria-hidden="true">🚚</span>
                <b>{d.v2t}</b>
                <span className="desc">{d.v2d}</span>
                <WaButton className="btn" message={d.m5} label={d.ask} />
              </div>
            </div>
          </div>
        </section>

        <section id="how">
          <div className="wrap">
            <h2>{d.h2h}</h2>
            <div className="steps timeline">
              {(["1", "2", "3", "4"] as const).map((n) => (
                <div className="step how" key={n}>
                  <span className="num" aria-hidden="true">{n}</span>
                  {/* the number is shown in the badge, so drop the "1. " from the title */}
                  <b>{d[`s${n}t`].replace(/^\d+\.\s*/, "")}</b>
                  <span className="desc">{d[`s${n}d`]}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="contact">
          <div className="wrap contact-grid">
            <div className="cta">
              <h2>{d.ctah}</h2>
              <p>{d.ctap}</p>
              <WaButton className="btn" message={d.m2} label={d.ctab} />
              <p style={{ marginTop: 16 }}>
                📞 <bdi><Suspense fallback={<span>…</span>}><PhoneLink /></Suspense></bdi> · 📍 <span>{d.addr}</span>
              </p>
            </div>
            <Suspense fallback={<MapCard lang={lang} d={d} where={DEFAULT_MAP} />}>
              <LiveMapCard lang={lang} d={d} />
            </Suspense>
          </div>
        </section>
      </main>

      <footer>© <Year /> {d.farm}</footer>
    </>
  );
}

async function Year() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

// ── Parts that use admin-edited data ────────────────────────────────────────

/** WhatsApp button. Until the phone number streams in, it shows the same button linking to #contact. */
function WaButton({ className, message, label }: { className: string; message: string; label: string }) {
  return (
    <Suspense fallback={<a className={className} href="#contact">{label}</a>}>
      <LiveWaButton className={className} message={message} label={label} />
    </Suspense>
  );
}

async function LiveWaButton({ className, message, label }: { className: string; message: string; label: string }) {
  const { phone } = await getStore();
  return <a className={className} href={waLink(phone, message)} target="_blank" rel="noopener">{label}</a>;
}

/** Google Map of the shop (free embed, no API key) with a button that opens directions. */
function MapCard({ lang, d, where }: { lang: Locale; d: Dict; where: string }) {
  const q = encodeURIComponent(where);
  return (
    <div className="map-card">
      <iframe
        title={`${d.mapTitle}: ${d.addr}`}
        src={`https://www.google.com/maps?q=${q}&z=16&hl=${lang}&output=embed`}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
      />
      <div className="map-info">
        <div>
          <b>📍 {d.mapTitle}</b>
          <span>{d.addr}</span>
        </div>
        <a className="btn" href={`https://www.google.com/maps/search/?api=1&query=${q}`} target="_blank" rel="noopener">
          {d.openMap}
        </a>
      </div>
    </div>
  );
}

async function LiveMapCard({ lang, d }: { lang: Locale; d: Dict }) {
  const { map } = await getStore();
  return <MapCard lang={lang} d={d} where={map || DEFAULT_MAP} />;
}

async function PhoneLink() {
  const { phone } = await getStore();
  return <a style={{ color: "inherit" }} href={`tel:+${phone}`}>+{phone}</a>;
}

function RateCards({ d, rates }: { d: Dict; rates?: Awaited<ReturnType<typeof getStore>>["rates"] }) {
  return RATE_ROWS.map((r) => {
    // "Dumba (male sheep)" → name "Dumba" with "male sheep" underneath
    const [name, kind] = d[r.key].replace(")", "").split(" (");
    return (
      <div className="rate-card" key={r.key}>
        <h3>{name}{kind && <small>{kind}</small>}</h3>
        <dl>
          <div><dt>{d.c2}</dt><dd className="l">{rates ? fmt(rates[r.rates].live) : "…"}</dd></div>
          <div><dt>{d.c3}</dt><dd className="m">{rates ? fmt(rates[r.rates].meat) : "…"}</dd></div>
        </dl>
      </div>
    );
  });
}

async function LiveRateCards({ d }: { d: Dict }) {
  const { rates } = await getStore();
  return <RateCards d={d} rates={rates} />;
}

async function Animals({ lang, d }: { lang: Locale; d: Dict }) {
  const { animals, rates, phone } = await getStore();
  // Full address of this page, so each WhatsApp message can link back to the exact animal.
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto")?.split(",")[0] ?? (/^(localhost|127\.)/.test(host) ? "http" : "https");
  const pageUrl = `${proto}://${host}${homePath[lang]}`;
  return <AnimalGrid lang={lang} d={d} animals={animals} rates={rates} phone={phone} pageUrl={pageUrl} />;
}
