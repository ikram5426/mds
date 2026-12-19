"use client";

import { useEffect, useState } from "react";
import type { Animal, Rates } from "@/lib/types";
import { money, waLink, type Dict, type Locale } from "@/lib/i18n";
import { CardPhotos, Lightbox } from "./animal-photos";

type Filter = "all" | "sheep" | "goat" | "sd" | "aqq";

const FILTERS: [Exclude<Filter, "all">, keyof Dict][] = [
  ["sheep", "dm"],
  ["goat", "bk"],
  ["sd", "sd"],
  ["aqq", "aqq"],
];

function matches(a: Animal, f: Filter) {
  if (f === "all") return true;
  if (f === "sd") return a.type === "sd";
  if (f === "aqq") return a.type === "aq" || a.type === "q";
  return a.animal === f;
}

export function AnimalGrid({
  lang,
  d,
  animals,
  rates,
  phone,
  pageUrl,
}: {
  lang: Locale;
  d: Dict;
  animals: Animal[];
  rates: Rates;
  phone: string;
  /** e.g. "https://mdsmeat.com/ur"; "#a12" is added to point at one animal. */
  pageUrl: string;
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const [open, setOpen] = useState<string | null>(null);
  const [gallery, setGallery] = useState<{ animal: Animal; start: number } | null>(null);
  const shown = animals.filter((a) => matches(a, filter));

  // Opened from a WhatsApp link like ".../#a12": scroll to that animal and show its details.
  useEffect(() => {
    const show = () => {
      const m = /^#a(\d+)$/.exec(window.location.hash);
      const a = m && animals.find((x) => x.no === Number(m[1]));
      if (!a) return;
      setFilter("all");
      setOpen(a.id);
      requestAnimationFrame(() => document.getElementById(`a${a.no}`)?.scrollIntoView({ behavior: "smooth", block: "center" }));
    };
    show();
    window.addEventListener("hashchange", show);
    return () => window.removeEventListener("hashchange", show);
  }, [animals]);

  return (
    <>
      <div className="filters" role="group">
        {FILTERS.map(([key, label]) => (
          <button
            key={key}
            type="button"
            className={`chip${filter === key ? " on" : ""}`}
            aria-pressed={filter === key}
            onClick={() => setFilter(filter === key ? "all" : key)}
          >
            {d[label] as string}
          </button>
        ))}
      </div>

      <div className="grid">
        {shown.map((a) => {
          const x = a[lang];
          const r = rates[a.rates];
          const pF = money(d, a.price);
          return (
            <div key={a.id} id={`a${a.no}`} className={`card${open === a.id ? " open" : ""}`}>
              <CardPhotos images={a.images} name={x.name} emoji={a.emoji} d={d} onOpen={(start) => setGallery({ animal: a, start })} />
              <div className="cap">
                <span className="tag">{d[a.type]} · <span className="no">{d.no.replace("{n}", String(a.no))}</span></span>
                <h3>{x.name}</h3>
                <div className="price">{pF}</div>
                <button type="button" className="btn" onClick={() => setOpen(a.id)}>{d.det}</button>
              </div>
              <div className="over">
                <span className="tag">{d[a.type]} · {d.no.replace("{n}", String(a.no))}</span>
                <h3>{x.name}</h3>
                <ul className="facts">
                  <li>{d.dant}: {a.dant}</li>
                  <li>{d.lw}: {a.live} {d.kg}</li>
                  <li>{d.mw}: ~{a.meat} {d.kg}</li>
                  <li>{x.note}</li>
                </ul>
                <div className="pl">
                  <div><span>{d.pl}</span><b>{money(d, a.live * r.live)}</b></div>
                  <div><span>{d.pm}</span><b>{money(d, a.meat * r.meat)}</b></div>
                  <div className="fx"><span>{d.pf}</span><b>{pF}</b></div>
                </div>
                {a.images.length > 0 && (
                  <button type="button" className="btn alt photos-btn" onClick={() => setGallery({ animal: a, start: 0 })}>
                    📷 {d.viewPhotos.replace("{n}", String(a.images.length))}
                  </button>
                )}
                <a
                  className="btn wa"
                  target="_blank"
                  rel="noopener"
                  href={waLink(
                    phone,
                    d.mg
                      .replace("{no}", String(a.no))
                      .replace("{name}", x.name)
                      .replace("{price}", pF)
                      .replace("{link}", `${pageUrl}#a${a.no}`),
                  )}
                >
                  {d.ask}
                </a>
                <button type="button" className="x" aria-label={d.close} onClick={() => setOpen(null)}>×</button>
              </div>
            </div>
          );
        })}
      </div>
      <p className="empty" hidden={shown.length > 0}>{d.none}</p>
      {gallery && (
        <Lightbox
          images={gallery.animal.images}
          name={gallery.animal[lang].name}
          start={gallery.start}
          d={d}
          onClose={() => setGallery(null)}
        />
      )}
    </>
  );
}
