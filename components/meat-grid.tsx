"use client";

import { useEffect, useState } from "react";
import type { MeatItem } from "@/lib/types";
import { money, waLink, type Dict, type Locale } from "@/lib/i18n";
import { CardPhotos, Lightbox } from "./animal-photos";

const MIN_KG = 0.5;
const MAX_KG = 100;
/** Half a kg at a time up to 5 kg, then whole kg. */
const up = (kg: number) => Math.min(MAX_KG, kg + (kg < 5 ? 0.5 : 1));
const down = (kg: number) => Math.max(MIN_KG, kg - (kg <= 5 ? 0.5 : 1));
const showKg = (kg: number) => (kg % 1 ? kg.toFixed(1) : String(kg));

/** The meat list: each item with its price per kg, a quantity picker and an order button. */
export function MeatGrid({
  lang,
  d,
  items,
  phone,
  pageUrl,
}: {
  lang: Locale;
  d: Dict;
  items: MeatItem[];
  phone: string;
  /** e.g. "https://mdsmeat.com/meat"; "#m3" is added to point at one item. */
  pageUrl: string;
}) {
  const [kg, setKg] = useState<Record<string, number>>({});
  const [gallery, setGallery] = useState<{ item: MeatItem; start: number } | null>(null);

  // Opened from a WhatsApp link like ".../meat#m3": scroll to that item.
  useEffect(() => {
    const show = () => {
      const m = /^#m(\d+)$/.exec(window.location.hash);
      if (m) requestAnimationFrame(() => document.getElementById(`m${m[1]}`)?.scrollIntoView({ behavior: "smooth", block: "center" }));
    };
    show();
    window.addEventListener("hashchange", show);
    return () => window.removeEventListener("hashchange", show);
  }, []);

  if (items.length === 0) return <p className="empty">{d.xNone}</p>;

  return (
    <>
      <div className="grid">
        {items.map((m, i) => {
          const x = m[lang];
          const q = kg[m.id] ?? 1;
          const price = money(d, m.price);
          const total = money(d, m.price * q);
          const photos = d.photos.replace("{n}", String(m.images.length));
          const viewPhotos = d.viewPhotos.replace("{n}", String(m.images.length));
          return (
            <div key={m.id} id={`m${m.no}`} className="card meat-card">
              <CardPhotos
                images={m.images}
                blur={m.blur}
                eager={i < 2}
                name={x.name}
                emoji={m.emoji}
                d={d}
                onOpen={(start) => setGallery({ item: m, start })}
              />
              <div className="cap">
                <h3>{x.name}</h3>
                <div className="price">
                  {price} <small>{d.perKgShort}</small>
                </div>
                {x.note && <p className="note">{x.note}</p>}
                <div className="qty">
                  <span className="qty-label">{d.qty}</span>
                  <span className="stepper">
                    <button type="button" aria-label={d.less} disabled={q <= MIN_KG} onClick={() => setKg((k) => ({ ...k, [m.id]: down(k[m.id] ?? 1) }))}>−</button>
                    <output aria-live="polite">
                      <bdi>{showKg(q)}</bdi> {d.kg}
                    </output>
                    <button type="button" aria-label={d.more} disabled={q >= MAX_KG} onClick={() => setKg((k) => ({ ...k, [m.id]: up(k[m.id] ?? 1) }))}>+</button>
                  </span>
                  <span className="total">{d.approx.replace("{total}", total)}</span>
                </div>
                <div className="cap-actions">
                  <a
                    className="btn wa"
                    target="_blank"
                    rel="noopener"
                    href={waLink(
                      phone,
                      d.xMo
                        .replace("{name}", x.name)
                        .replace("{kg}", showKg(q))
                        .replace("{price}", price)
                        .replace("{total}", total)
                        .replace("{link}", `${pageUrl}#m${m.no}`),
                    )}
                  >
                    {m.images.length > 0 ? d.askShort : d.order}
                  </a>
                  {m.images.length > 0 && (
                    <button
                      type="button"
                      className="btn alt photos-btn"
                      aria-label={viewPhotos}
                      title={viewPhotos}
                      onClick={() => setGallery({ item: m, start: 0 })}
                    >
                      <span aria-hidden="true">📷</span> {photos}
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      {gallery && (
        <Lightbox
          images={gallery.item.images}
          blur={gallery.item.blur}
          name={gallery.item[lang].name}
          start={gallery.start}
          d={d}
          onClose={() => setGallery(null)}
        />
      )}
    </>
  );
}
