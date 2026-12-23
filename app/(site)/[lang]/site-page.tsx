import { Suspense } from "react";
import { headers } from "next/headers";
import { cacheLife } from "next/cache";
import Link from "next/link";
import { AnimalGrid } from "@/components/animal-grid";
import { MeatGrid } from "@/components/meat-grid";
import { LangToggle } from "@/components/lang-toggle";
import { getStore } from "@/lib/store";
import { DEFAULT_MAP } from "@/lib/data";
import { dictionaries, fmt, sitePath, waLink, type Dict, type Locale, type Mode } from "@/lib/i18n";

const RATE_ROWS = [
  { key: "r2", rates: "m" },
  { key: "r3", rates: "f" },
  { key: "r0", rates: "m" },
  { key: "r1", rates: "f" },
] as const;

/** Text that differs between the two modes (live animals / meat). */
function modeText(d: Dict, mode: Mode) {
  const x = mode === "meat";
  return {
    list: x ? "meat" : "goats", // id of the listing section
    n1: x ? d.xN1 : d.n1, h1: x ? d.xH1 : d.h1, view: x ? d.xView : d.view,
    eyebrow: x ? d.xEyebrow : d.eyebrow, h2r: x ? d.xH2r : d.h2r,
    h2g: x ? d.xH2g : d.h2g, subg: x ? d.xSubg : d.subg,
    v1t: x ? d.xV1t : d.v1t, v1d: x ? d.xV1d : d.v1d, v2t: x ? d.xV2t : d.v2t, v2d: x ? d.xV2d : d.v2d,
    m1: x ? d.xM1 : d.m1, m2: x ? d.xM2 : d.m2, m4: x ? d.xM4 : d.m4, m5: x ? d.xM5 : d.m5,
    ctah: x ? d.xCtah : d.ctah,
    step: (n: "1" | "2" | "3" | "4") => (x ? [d[`xS${n}t`], d[`xS${n}d`]] : [d[`s${n}t`], d[`s${n}d`]]),
  };
}

/** The whole page, for one language and one mode. /meat is the same page with meat text and listing. */
export function SitePage({ lang, mode }: { lang: Locale; mode: Mode }) {
  const d = dictionaries[lang];
  const t = modeText(d, mode);
  // The layout and text below are prerendered (instant from the CDN). Only the parts that
  // use admin-edited data (phone, rates, animals, meat) are read per request, inside <Suspense>.

  return (
    <>
      <header>
        <div className="wrap">
          <span className="logo">🐐 {d.farm}</span>
          <nav>
            <a href="#rates">{d.n4}</a>
            <a href={`#${t.list}`}>{t.n1}</a>
            <a href="#services">{d.n5}</a>
            <a href="#how">{d.n2}</a>
            <a href="#contact">{d.n3}</a>
          </nav>
          <LangToggle lang={lang} label={d.toggle} paths={sitePath[mode]} />
        </div>
      </header>

      <main>
        <div className="wrap hero">
          <ModeToggle lang={lang} mode={mode} d={d} />
          <h1>{t.h1}</h1>
          <div className="hero-cta">
            <a className="btn" href={`#${t.list}`}>{t.view}</a>
            <WaButton className="btn alt" message={t.m1} label={d.wa} />
          </div>
        </div>

        <section id="rates">
          <div className="wrap">
            <div className="rates-head">
              <div>
                <span className="eyebrow">{t.eyebrow}</span>
                <h2>{t.h2r} <small>{d.perKg}</small></h2>
              </div>
              <p className="unit">{d.unit}</p>
            </div>
            {mode === "meat" ? (
              <Suspense fallback={<div className="rate-cards meat" aria-busy="true" />}>
                <MeatRateCards lang={lang} d={d} />
              </Suspense>
            ) : (
              <div className="rate-cards">
                <Suspense fallback={<RateCards d={d} />}>
                  <LiveRateCards d={d} />
                </Suspense>
              </div>
            )}
          </div>
        </section>

        <section id={t.list}>
          <div className="wrap">
            <h2>{t.h2g}</h2>
            <p className="sub">{t.subg}</p>
            <Suspense fallback={<div className="grid-loading" aria-busy="true" />}>
              {mode === "meat" ? <Meat lang={lang} d={d} /> : <Animals lang={lang} d={d} />}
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
                <b>{t.v1t}</b>
                <span className="desc">{t.v1d}</span>
                <WaButton className="btn" message={t.m4} label={d.ask} />
              </div>
              <div className="step svc">
                <span className="ic" aria-hidden="true">🚚</span>
                <span className="wm" aria-hidden="true">🚚</span>
                <b>{t.v2t}</b>
                <span className="desc">{t.v2d}</span>
                <WaButton className="btn" message={t.m5} label={d.ask} />
              </div>
            </div>
          </div>
        </section>

        <section id="how">
          <div className="wrap">
            <h2>{d.h2h}</h2>
            <div className="steps timeline">
              {(["1", "2", "3", "4"] as const).map((n) => {
                const [title, desc] = t.step(n);
                return (
                  <div className="step how" key={n}>
                    <span className="num" aria-hidden="true">{n}</span>
                    {/* the number is shown in the badge, so drop the "1. " from the title */}
                    <b>{title.replace(/^\d+\.\s*/, "")}</b>
                    <span className="desc">{desc}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section id="contact">
          <div className="wrap contact-grid">
            <div className="cta">
              <h2>{t.ctah}</h2>
              <p>{d.ctap}</p>
              <WaButton className="btn" message={t.m2} label={d.ctab} />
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

/** The "Live animals | Meat" switch at the top. Each side is its own page, so the whole page changes. */
function ModeToggle({ lang, mode, d }: { lang: Locale; mode: Mode; d: Dict }) {
  const items = [
    { m: "live", icon: "🐐", label: d.modeLive },
    { m: "meat", icon: "🥩", label: d.modeMeat },
  ] as const;
  return (
    // a div, not <nav>: the menu's nav styles must not apply here
    <div className="mode-toggle" role="navigation" aria-label={d.modeLabel}>
      {items.map((i) => (
        <Link key={i.m} href={sitePath[i.m][lang]} className={mode === i.m ? "on" : undefined} aria-current={mode === i.m ? "page" : undefined} scroll={false}>
          <span aria-hidden="true">{i.icon}</span> {i.label}
        </Link>
      ))}
    </div>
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

/** Full address of a page, so each WhatsApp message can link back to the exact animal or item. */
async function fullUrl(path: string) {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto")?.split(",")[0] ?? (/^(localhost|127\.)/.test(host) ? "http" : "https");
  return `${proto}://${host}${path}`;
}

async function Animals({ lang, d }: { lang: Locale; d: Dict }) {
  const { animals, rates, phone } = await getStore();
  const pageUrl = await fullUrl(sitePath.live[lang]);
  return <AnimalGrid lang={lang} d={d} animals={animals} rates={rates} phone={phone} pageUrl={pageUrl} />;
}

/** Meat items with a price (items without one are not for sale yet). */
async function pricedMeat() {
  const { meat } = await getStore();
  return meat.filter((m) => m.price > 0);
}

async function Meat({ lang, d }: { lang: Locale; d: Dict }) {
  const [items, { phone }, pageUrl] = await Promise.all([pricedMeat(), getStore(), fullUrl(sitePath.meat[lang])]);
  return <MeatGrid lang={lang} d={d} items={items} phone={phone} pageUrl={pageUrl} />;
}

async function MeatRateCards({ lang, d }: { lang: Locale; d: Dict }) {
  const items = await pricedMeat();
  if (items.length === 0) return <p className="empty">{d.xNone}</p>;
  return (
    <div className="rate-cards meat">
      {items.map((m) => (
        <div className="rate-card" key={m.id}>
          <h3>{m[lang].name}</h3>
          <dl>
            <div><dt>{d.perKg.replace(/[()]/g, "")}</dt><dd className="m">{fmt(m.price)}</dd></div>
          </dl>
        </div>
      ))}
    </div>
  );
}
