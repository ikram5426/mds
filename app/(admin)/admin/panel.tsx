"use client";

import { useEffect, useState, useTransition } from "react";
import type { Animal, Store } from "@/lib/types";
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
            <button className="btn" onClick={() => setEditing({ animal: "goat", type: "q", rates: "m", dant: 2, en: { name: "", note: "" }, ur: { name: "", note: "" } })}>
              + Add animal
            </button>
          </div>
          {store.animals.length === 0 && <p className="muted">No animals yet. Tap “Add animal”.</p>}
          <ul className="list">
            {store.animals.map((a, i) => (
              <li key={a.id} className="item">
                <span className="thumb" aria-hidden>
                  {/* eslint-disable-next-line @next/next/no-img-element -- tiny admin thumbnail */}
                  {a.image ? <img src={a.image} alt="" /> : a.emoji}
                </span>
                <span className="info">
                  <b>{a.en.name}</b>
                  <span className="ur" lang="ur" dir="rtl">{a.ur.name}</span>
                  <span className="muted small">
                    {TYPE_LABEL[a.type]} · {a.live} kg · <b className="price">{rs(a.price)}</b>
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

/** Shrinks a photo in the browser before uploading, so uploads are fast and small. */
async function shrink(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 1200 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * scale);
  c.height = Math.round(bmp.height * scale);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("resize failed"))), "image/jpeg", 0.85));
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
  }));
  const [uploads, setUploads] = useState<string[]>([]); // photos uploaded in this edit
  const [uploading, setUploading] = useState(false);
  const [pending, start] = useTransition();
  const isNew = !initial.id;

  const field = <K extends "dant" | "live" | "meat" | "price">(k: K) => (e: React.ChangeEvent<HTMLInputElement>) => setA({ ...a, [k]: e.target.value });
  const lang = (l: "en" | "ur", k: "name" | "note") => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setA({ ...a, [l]: { ...a[l], [k]: e.target.value } });
  const r = rates[a.rates ?? "m"];

  function cancel() {
    uploads.forEach((u) => discardPhoto(u));
    onCancel();
  }

  async function onPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("photo", await shrink(file), "photo.jpg");
      const res = await uploadPhoto(fd);
      if (!res.ok) return setToast({ kind: "err", text: res.error });
      if (a.image && uploads.includes(a.image)) discardPhoto(a.image);
      setUploads((u) => [...u, res.url]);
      setA((x) => ({ ...x, image: res.url }));
    } catch {
      setToast({ kind: "err", text: "Could not upload this photo. Try a different one." });
    } finally {
      setUploading(false);
    }
  }

  return (
    <>
      <header className="top">
        <div className="wrap row between">
          <button className="sm" onClick={cancel}>← Back</button>
          <b>{isNew ? "Add animal" : `Edit: ${initial.en?.name}`}</b>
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
              if (res.ok) {
                // photos uploaded but replaced during this edit are no longer needed
                uploads.filter((u) => u !== a.image).forEach((u) => discardPhoto(u));
              }
              onSaved(res);
            });
          }}
        >
          <div className="photo">
            <span className="thumb big" aria-hidden>
              {/* eslint-disable-next-line @next/next/no-img-element -- admin preview */}
              {a.image ? <img src={a.image} alt="" /> : a.animal === "sheep" ? "🐑" : "🐐"}
            </span>
            <span className="col">
              <label className="btn ghost">
                {uploading ? "Uploading…" : a.image ? "Change photo" : "Add photo"}
                <input type="file" accept="image/*" onChange={onPhoto} disabled={uploading} hidden />
              </label>
              {a.image && (
                <button type="button" className="sm" onClick={() => setA({ ...a, image: undefined })}>Remove photo</button>
              )}
            </span>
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
            <button className="btn" disabled={pending || uploading}>{pending ? "Saving…" : isNew ? "Add animal" : "Save changes"}</button>
            <button type="button" className="sm" onClick={cancel}>Cancel</button>
          </div>
        </form>
      </main>
      <ToastView toast={toast} />
    </>
  );
}
