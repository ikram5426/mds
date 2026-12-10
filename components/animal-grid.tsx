"use client";

import { useState } from "react";
import type { Animal, Rates } from "@/lib/types";
import { money, waLink, type Dict, type Locale } from "@/lib/i18n";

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
}: {
  lang: Locale;
  d: Dict;
  animals: Animal[];
  rates: Rates;
  phone: string;
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const [open, setOpen] = useState<string | null>(null);
  const shown = animals.filter((a) => matches(a, filter));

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
            <div key={a.id} className={`card${open === a.id ? " open" : ""}`}>
              {a.image ? (
                <div className="pic" role="img" aria-label={x.name} style={{ backgroundImage: `url("${a.image}")` }} />
              ) : (
                <div className="pic" aria-hidden="true">{a.emoji}</div>
              )}
              <div className="cap">
                <span className="tag">{d[a.type]}</span>
                <h3>{x.name}</h3>
                <div className="price">{pF}</div>
                <button type="button" className="btn" onClick={() => setOpen(a.id)}>{d.det}</button>
              </div>
              <div className="over">
                <span className="tag">{d[a.type]}</span>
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
                <a
                  className="btn wa"
                  target="_blank"
                  rel="noopener"
                  href={waLink(phone, d.mg.replace("{name}", x.name).replace("{price}", pF))}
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
    </>
  );
}
