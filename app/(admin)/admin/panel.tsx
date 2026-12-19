"use client";

import { useEffect, useState, useTransition } from "react";
import type { Animal, Store } from "@/lib/types";
import { DEFAULT_MAP } from "@/lib/data";
import {
  deleteAnimal,
  discardPhoto,
  logout,
  moveAnimal,
  saveAnimal,
  saveSettings,
  uploadPhoto,
  type Result,
} from "./actions";

const TYPE_LABEL: Record<Animal["type"], string> = { q: "Qurbani", m: "Meat", sd: "Sadqa", aq: "Aqiqa" };

const MAX_PHOTOS = 8;

const rs = (n: number) => "Rs. " + Math.round(n).toLocaleString("en-US");

type Toast = { kind: "ok" | "err"; text: string } | null;

export function AdminPanel({ initial }: { initial: Store }) {
  const [store, setStore] = useState(initial);
  const [editing, setEditing] = useState<Partial<Animal> | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [toast, setToast] = useState<Toast>(null);
  const [pending, start] = useTransition();

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  function apply(r: Result, okText: string) {
    if (r.ok) {
      setStore(r.store);
      setToast({ kind: "ok", text: okText });
      return true;
    }
    setToast({ kind: "err", text: r.error });
    return false;
  }

  if (editing) {
    return (
      <AnimalEditor
        initial={editing}
        rates={store.rates}
        onCancel={() => setEditing(null)}
        onSaved={(r) => {
          if (apply(r, "Saved. The website is updated.")) setEditing(null);
        }}
        toast={toast}
        setToast={setToast}
      />
    );
  }

  return (
    <>
      <TopBar />
      <main className="wrap">
        <section className="card">
          <div className="row between">
            <h2>Animals ({store.animals.length})</h2>
            <button className="btn" onClick={() => setEditing({ animal: "goat", type: "q", rates: "m", dant: 2, images: [], en: { name: "", note: "" }, ur: { name: "", note: "" } })}>
              + Add animal
            </button>
          </div>
          {store.animals.length === 0 && <p className="muted">No animals yet. Tap “Add animal”.</p>}
          <ul className="list">
            {store.animals.map((a, i) => (
              <li key={a.id} className="item">
                <span className="thumb" aria-hidden>
                  {/* eslint-disable-next-line @next/next/no-img-element -- tiny admin thumbnail */}
                  {a.images[0] ? <img src={a.images[0]} alt="" /> : a.emoji}
                </span>
                <span className="info">
                  <b><span className="no">#{a.no}</span> {a.en.name}</b>
                  <span className="ur" lang="ur" dir="rtl">{a.ur.name}</span>
                  <span className="muted small">
                    {TYPE_LABEL[a.type]} · {a.live} kg · <b className="price">{rs(a.price)}</b>
                    {a.images.length > 0 && <> · 📷 {a.images.length}</>}
                  </span>
                </span>
                <span className="actions">
                  <button className="sm" aria-label={`Move ${a.en.name} up`} disabled={pending || i === 0}
                    onClick={() => start(async () => { apply(await moveAnimal(a.id, -1), "Order updated."); })}>↑</button>
                  <button className="sm" aria-label={`Move ${a.en.name} down`} disabled={pending || i === store.animals.length - 1}
                    onClick={() => start(async () => { apply(await moveAnimal(a.id, 1), "Order updated."); })}>↓</button>
                  <button className="sm" onClick={() => setEditing(structuredClone(a))}>Edit</button>
                  <button
                    className={`sm ${confirmDelete === a.id ? "danger" : ""}`}
                    disabled={pending}
                    onClick={() => {
                      if (confirmDelete !== a.id) {
                        setConfirmDelete(a.id);
                        setTimeout(() => setConfirmDelete((c) => (c === a.id ? null : c)), 4000);
                        return;
                      }
                      setConfirmDelete(null);
                      start(async () => { apply(await deleteAnimal(a.id), `${a.en.name} deleted.`); });
                    }}
                  >
                    {confirmDelete === a.id ? "Tap again" : "Delete"}
                  </button>
                </span>
              </li>
            ))}
          </ul>
        </section>

        <SettingsForm store={store} onResult={(r) => apply(r, "Rates and contact saved. The website is updated.")} />
      </main>
      <ToastView toast={toast} />
    </>
  );
}

function TopBar() {
  return (
    <header className="top">
      <div className="wrap row between">
        <b>🐐 MDS Meat Admin</b>
        <span className="row">
          <a className="sm" href="/" target="_blank" rel="noopener">View site ↗</a>
          <form action={logout}><button className="sm">Log out</button></form>
        </span>
      </div>
    </header>
  );
}

function ToastView({ toast }: { toast: Toast }) {
  return (
    <div className={`toast ${toast ? "show" : ""} ${toast?.kind ?? ""}`} role="status" aria-live="polite">
      {toast?.text}
    </div>
  );
}

// ── Rates & phone ──────────────────────────────────────────────────────────

function SettingsForm({ store, onResult }: { store: Store; onResult: (r: Result) => void }) {
  const [phone, setPhone] = useState(store.phone);
  const [map, setMap] = useState(store.map ?? "");
  const [rates, setRates] = useState(() => ({
    ml: String(store.rates.m.live), mm: String(store.rates.m.meat),
    fl: String(store.rates.f.live), fm: String(store.rates.f.meat),
  }));
  const [pending, start] = useTransition();
  const set = (k: keyof typeof rates) => (e: React.ChangeEvent<HTMLInputElement>) => setRates({ ...rates, [k]: e.target.value });

  return (
    <section className="card">
      <h2>Rates (Rs. per kg)</h2>
      <p className="muted small">Male rates are used for bakra and dumba, female rates for bakri and dumbi. Each animal’s live and meat prices are calculated from these.</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          start(async () => {
            onResult(await saveSettings({
              phone,
              map,
              rates: { m: { live: +rates.ml, meat: +rates.mm }, f: { live: +rates.fl, meat: +rates.fm } },
            }));
          });
        }}
      >
        <div className="grid2">
          <Num label="Male · live" value={rates.ml} onChange={set("ml")} />
          <Num label="Male · meat" value={rates.mm} onChange={set("mm")} />
          <Num label="Female · live" value={rates.fl} onChange={set("fl")} />
          <Num label="Female · meat" value={rates.fm} onChange={set("fm")} />
        </div>
        <h2 className="mt">Contact</h2>
        <label className="field">
          WhatsApp / phone number (country code, no + or spaces)
          <input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="numeric" placeholder="923001234567" />
        </label>
        <label className="field">
          Google Map location
          <input value={map} onChange={(e) => setMap(e.target.value)} placeholder={DEFAULT_MAP} maxLength={300} />
          <span className="muted small">
            Leave empty to use the address. For an exact pin: in Google Maps, long-press (or right-click) your shop
            and copy the numbers, like 24.9123, 66.9781.
          </span>
        </label>
        <button className="btn" disabled={pending}>{pending ? "Saving…" : "Save rates & contact"}</button>
      </form>
    </section>
  );
}

function Num({ label, value, onChange }: { label: string; value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void }) {
  return (
    <label className="field">
      {label}
      <input type="number" inputMode="decimal" min={0} step="any" value={value} onChange={onChange} required />
    </label>
  );
}

// ── Add / edit one animal ──────────────────────────────────────────────────

/** Shrinks a photo in the browser before uploading, so uploads are fast and small.
 *  Also makes its tiny blurred preview (shown on the site while the real photo loads). */
async function shrink(file: File): Promise<{ photo: Blob; blur: string }> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 1200 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * scale);
  c.height = Math.round(bmp.height * scale);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  const photo = await new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("resize failed"))), "image/jpeg", 0.85));
  return { photo, blur: tinyPreview(bmp, bmp.width, bmp.height) };
}

/** A 16px-wide JPEG as a data URL (about 1 KB). The site enlarges and blurs it. */
function tinyPreview(src: CanvasImageSource, w: number, h: number): string {
  const c = document.createElement("canvas");
  c.width = 16;
  c.height = Math.max(1, Math.round((16 * h) / w));
  c.getContext("2d")!.drawImage(src, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", 0.6);
}

/** Makes the preview for a photo uploaded before previews existed (from the stored photo). */
function previewFromUrl(url: string): Promise<string> {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => res(tinyPreview(img, img.naturalWidth, img.naturalHeight));
    img.onerror = rej;
    img.src = url;
  });
}

function AnimalEditor({
  initial,
  rates,
  onCancel,
  onSaved,
  toast,
  setToast,
}: {
  initial: Partial<Animal>;
  rates: Store["rates"];
  onCancel: () => void;
  onSaved: (r: Result) => void;
  toast: Toast;
  setToast: (t: Toast) => void;
}) {
  const [a, setA] = useState(() => ({
    ...initial,
    dant: String(initial.dant ?? ""),
    live: String(initial.live ?? ""),
    meat: String(initial.meat ?? ""),
    price: String(initial.price ?? ""),
    en: { name: initial.en?.name ?? "", note: initial.en?.note ?? "" },
    ur: { name: initial.ur?.name ?? "", note: initial.ur?.note ?? "" },
    images: initial.images ?? [],
    blur: initial.blur ?? {},
  }));
  const [uploads, setUploads] = useState<string[]>([]); // photos uploaded in this edit
  const [uploading, setUploading] = useState<string | null>(null); // progress text while uploading
  const [pending, start] = useTransition();
  const isNew = !initial.id;

  const field = <K extends "dant" | "live" | "meat" | "price">(k: K) => (e: React.ChangeEvent<HTMLInputElement>) => setA({ ...a, [k]: e.target.value });
  const lang = (l: "en" | "ur", k: "name" | "note") => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setA({ ...a, [l]: { ...a[l], [k]: e.target.value } });
  const r = rates[a.rates ?? "m"];

  function cancel() {
    uploads.forEach((u) => discardPhoto(u));
    onCancel();
  }

  async function onPhotos(e: React.ChangeEvent<HTMLInputElement>) {
    const files = [...(e.target.files ?? [])];
    e.target.value = "";
    const room = MAX_PHOTOS - a.images.length;
    if (files.length > room) setToast({ kind: "err", text: `You can add ${room} more photo${room === 1 ? "" : "s"} (max ${MAX_PHOTOS} per animal).` });
    const todo = files.slice(0, Math.max(0, room));
    let failed = 0;
    for (const [n, file] of todo.entries()) {
      setUploading(`Uploading ${n + 1} of ${todo.length}…`);
      try {
        const fd = new FormData();
        const { photo, blur } = await shrink(file);
        fd.append("photo", photo, "photo.jpg");
        const res = await uploadPhoto(fd);
        if (!res.ok) { failed++; setToast({ kind: "err", text: res.error }); continue; }
        setUploads((u) => [...u, res.url]);
        setA((x) => ({ ...x, images: [...x.images, res.url], blur: { ...x.blur, [res.url]: blur } }));
      } catch {
        failed++;
      }
    }
    if (failed) setToast({ kind: "err", text: `${failed} photo${failed === 1 ? "" : "s"} could not be uploaded. Try different ones.` });
    setUploading(null);
  }

  // Photos saved before blurred previews existed get one now; it is stored on the next Save.
  useEffect(() => {
    for (const url of initial.images ?? []) {
      if (initial.blur?.[url]) continue;
      previewFromUrl(url)
        .then((b) => setA((x) => ({ ...x, blur: { ...x.blur, [url]: b } })))
        .catch(() => {});
    }
  }, [initial]);

  function removePhoto(url: string) {
    setA((x) => ({ ...x, images: x.images.filter((u) => u !== url) }));
    // a photo uploaded in this edit and removed again isn't needed; saved photos are removed on Save
    if (uploads.includes(url)) {
      discardPhoto(url);
      setUploads((u) => u.filter((x) => x !== url));
    }
  }

  function movePhoto(i: number, dir: -1 | 1) {
    setA((x) => {
      const images = [...x.images];
      [images[i], images[i + dir]] = [images[i + dir], images[i]];
      return { ...x, images };
    });
  }

  return (
    <>
      <header className="top">
        <div className="wrap row between">
          <button className="sm" onClick={cancel}>← Back</button>
          <b>{isNew ? "Add animal" : `Edit #${initial.no}: ${initial.en?.name}`}</b>
          <span />
        </div>
      </header>
      <main className="wrap">
        <form
          className="card"
          onSubmit={(e) => {
            e.preventDefault();
            start(async () => {
              const res = await saveAnimal({
                ...a,
                dant: +a.dant, live: +a.live, meat: +a.meat, price: +a.price,
              } as Partial<Animal>);
              onSaved(res);
            });
          }}
        >
          <div className="photos">
            <div className="row between">
              <b>Photos ({a.images.length}/{MAX_PHOTOS})</b>
              <label className={`btn ghost${uploading || a.images.length >= MAX_PHOTOS ? " off" : ""}`}>
                {uploading ?? "+ Add photos"}
                <input type="file" accept="image/*" multiple onChange={onPhotos} disabled={!!uploading || a.images.length >= MAX_PHOTOS} hidden />
              </label>
            </div>
            <p className="muted small">The first photo is the cover shown on the card. You can select several photos at once.</p>
            {a.images.length === 0 ? (
              <div className="thumb big" aria-hidden>{a.animal === "sheep" ? "🐑" : "🐐"}</div>
            ) : (
              <ul className="gallery">
                {a.images.map((url, i) => (
                  <li key={url}>
                    <span className="thumb big">
                      {/* eslint-disable-next-line @next/next/no-img-element -- admin preview */}
                      <img src={url} alt={`Photo ${i + 1}`} />
                      {i === 0 && <span className="cover">Cover</span>}
                    </span>
                    <span className="row tight">
                      <button type="button" className="sm" aria-label={`Move photo ${i + 1} left`} disabled={i === 0} onClick={() => movePhoto(i, -1)}>←</button>
                      <button type="button" className="sm" aria-label={`Move photo ${i + 1} right`} disabled={i === a.images.length - 1} onClick={() => movePhoto(i, 1)}>→</button>
                      <button type="button" className="sm" aria-label={`Remove photo ${i + 1}`} onClick={() => removePhoto(url)}>✕</button>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="grid2">
            <label className="field">Name (English)<input value={a.en.name} onChange={lang("en", "name")} required maxLength={60} /></label>
            <label className="field">Name (Urdu)<input value={a.ur.name} onChange={lang("ur", "name")} dir="rtl" lang="ur" maxLength={60} placeholder="Optional" /></label>
            <label className="field">Note (English)<textarea value={a.en.note} onChange={lang("en", "note")} rows={2} maxLength={200} /></label>
            <label className="field">Note (Urdu)<textarea value={a.ur.note} onChange={lang("ur", "note")} rows={2} dir="rtl" lang="ur" maxLength={200} placeholder="Optional" /></label>

            <label className="field">Animal
              <select value={a.animal} onChange={(e) => setA({ ...a, animal: e.target.value as Animal["animal"] })}>
                <option value="goat">Bakra / Bakri (goat)</option>
                <option value="sheep">Dumba / Dumbi (sheep)</option>
              </select>
            </label>
            <label className="field">Type
              <select value={a.type} onChange={(e) => setA({ ...a, type: e.target.value as Animal["type"] })}>
                <option value="q">Qurbani</option>
                <option value="sd">Sadqa</option>
                <option value="aq">Aqiqa</option>
                <option value="m">Meat</option>
              </select>
            </label>
            <label className="field">Rates used
              <select value={a.rates} onChange={(e) => setA({ ...a, rates: e.target.value as Animal["rates"] })}>
                <option value="m">Male rates</option>
                <option value="f">Female rates</option>
              </select>
            </label>
            <label className="field">Dant<input type="number" inputMode="numeric" min={0} max={8} value={a.dant} onChange={field("dant")} required /></label>
            <label className="field">Live weight (kg)<input type="number" inputMode="decimal" min={0} step="any" value={a.live} onChange={field("live")} required /></label>
            <label className="field">Approx. meat weight (kg)<input type="number" inputMode="decimal" min={0} step="any" value={a.meat} onChange={field("meat")} required /></label>
            <label className="field">Fixed price (Rs.)<input type="number" inputMode="numeric" min={0} value={a.price} onChange={field("price")} required /></label>
          </div>

          <div className="calc">
            <span>Price by live weight: <b>{rs(+a.live * r.live || 0)}</b></span>
            <span>Price by meat weight: <b>{rs(+a.meat * r.meat || 0)}</b></span>
            <span>Fixed price: <b>{rs(+a.price || 0)}</b></span>
          </div>

          <div className="row">
            <button className="btn" disabled={pending || !!uploading}>{pending ? "Saving…" : isNew ? "Add animal" : "Save changes"}</button>
            <button type="button" className="sm" onClick={cancel}>Cancel</button>
          </div>
        </form>
      </main>
      <ToastView toast={toast} />
    </>
  );
}
