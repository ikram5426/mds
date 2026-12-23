"use server";

import { refresh } from "next/cache";
import { checkPassword, endSession, requireAdmin, startSession } from "@/lib/auth";
import { deletePhoto, newId, readStore, savePhoto, updateStore } from "@/lib/store";
import type { Animal, MeatItem, Rates, Store } from "@/lib/types";

export type Result = { ok: true; store: Store } | { ok: false; error: string };

// ── Login ────────────────────────────────────────────────────────────────

export async function login(_prev: string | null, formData: FormData): Promise<string | null> {
  const pw = formData.get("password");
  if (typeof pw !== "string" || !checkPassword(pw)) {
    await new Promise((r) => setTimeout(r, 800)); // slow down password guessing
    return "Wrong password.";
  }
  await startSession();
  refresh(); // re-render /admin so the panel appears
  return null;
}

export async function logout() {
  await endSession();
  refresh();
}

// ── Validation ───────────────────────────────────────────────────────────

class Invalid extends Error {}

function text(v: unknown, label: string, max: number, required = false) {
  const s = typeof v === "string" ? v.trim() : "";
  if (required && !s) throw new Invalid(`${label} is required.`);
  if (s.length > max) throw new Invalid(`${label} is too long (max ${max} characters).`);
  return s;
}

function num(v: unknown, label: string, max: number, int = false) {
  const n = typeof v === "number" ? v : Number(v);
  if (!Number.isFinite(n) || n < 0 || n > max) throw new Invalid(`${label} must be a number from 0 to ${max.toLocaleString("en-US")}.`);
  return int ? Math.round(n) : Math.round(n * 10) / 10;
}

function oneOf<T extends string>(v: unknown, allowed: readonly T[], label: string): T {
  if (!allowed.includes(v as T)) throw new Invalid(`${label} is not valid.`);
  return v as T;
}

const PHOTO_URL = /^\/media\/[a-f0-9]{16}\.(jpg|png|webp)$/;
const MAX_PHOTOS = 8;
const BLUR_URL = /^data:image\/(jpeg|webp);base64,[A-Za-z0-9+/]+=*$/;
const MAX_BLUR = 3000;

/** Photo list and blurred previews of one animal or meat item. */
function parsePhotos(input: { images?: unknown; blur?: unknown }, what: string) {
  if (input.images !== undefined && !Array.isArray(input.images)) throw new Invalid("Photos are not valid.");
  const images = [...new Set(((input.images ?? []) as unknown[]).filter((u): u is string => typeof u === "string" && PHOTO_URL.test(u)))];
  if (images.length > MAX_PHOTOS) throw new Invalid(`At most ${MAX_PHOTOS} photos per ${what}.`);
  // blurred previews: only for these photos, only small JPEG/WebP data URLs
  const blur: Record<string, string> = {};
  if (input.blur && typeof input.blur === "object")
    for (const url of images) {
      const v = (input.blur as Record<string, unknown>)[url];
      if (typeof v === "string" && v.length <= MAX_BLUR && BLUR_URL.test(v)) blur[url] = v;
    }
  return { images, blur };
}

/** English and Urdu name/note; Urdu falls back to English if left empty. */
function parseNames(input: { en?: { name?: unknown; note?: unknown }; ur?: { name?: unknown; note?: unknown } }) {
  const enName = text(input.en?.name, "English name", 60, true);
  const enNote = text(input.en?.note, "English note", 200);
  return {
    en: { name: enName, note: enNote },
    ur: { name: text(input.ur?.name, "Urdu name", 60) || enName, note: text(input.ur?.note, "Urdu note", 200) || enNote },
  };
}

function parseMeat(input: Partial<MeatItem>): Omit<MeatItem, "id" | "no"> {
  return {
    emoji: ["🥩", "🍖", "🍗", "🫀", "🦴"].includes(input.emoji ?? "") ? input.emoji! : "🥩",
    ...parsePhotos(input, "item"),
    price: num(input.price, "Price per kg", 1_000_000, true),
    ...parseNames(input),
  };
}

function parseAnimal(input: Partial<Animal>): Omit<Animal, "id" | "no"> {
  const animal = oneOf(input.animal, ["goat", "sheep"] as const, "Animal");
  const { images, blur } = parsePhotos(input, "animal");
  return {
    emoji: animal === "sheep" ? "🐑" : input.emoji === "🐐🐐" ? "🐐🐐" : "🐐",
    images,
    blur,
    animal,
    type: oneOf(input.type, ["q", "m", "sd", "aq"] as const, "Type"),
    rates: oneOf(input.rates, ["m", "f"] as const, "Rates"),
    dant: num(input.dant, "Dant", 8, true),
    live: num(input.live, "Live weight", 500),
    meat: num(input.meat, "Meat weight", 500),
    price: num(input.price, "Fixed price", 100_000_000, true),
    ...parseNames(input),
  };
}

/** Runs an admin change: checks login, then applies and saves it. The public site reads fresh data on every visit. */
async function run(change: (s: Store) => void | Promise<void>): Promise<Result> {
  try {
    await requireAdmin();
    const store = await updateStore(change);
    return { ok: true, store };
  } catch (e) {
    if (e instanceof Invalid) return { ok: false, error: e.message };
    if (e instanceof Error && e.message.startsWith("Could not save because")) return { ok: false, error: e.message };
    if (e instanceof Error && e.message === "Not logged in") return { ok: false, error: "Your login expired. Reload the page and log in again." };
    console.error("[admin]", e);
    return { ok: false, error: "Something went wrong while saving. Please try again." };
  }
}

// ── Animals ──────────────────────────────────────────────────────────────

export async function saveAnimal(input: Partial<Animal>): Promise<Result> {
  return run(async (s) => {
    const data = parseAnimal(input);
    if (!input.id) {
      s.animals.push({ id: newId(), no: ++s.lastNo, ...data });
      return;
    }
    const i = s.animals.findIndex((a) => a.id === input.id);
    if (i < 0) throw new Invalid("This animal no longer exists. Reload the page.");
    // delete photos that were removed from this animal
    for (const url of s.animals[i].images) if (!data.images.includes(url)) await deletePhoto(url);
    s.animals[i] = { id: input.id, no: s.animals[i].no, ...data };
  });
}

export async function deleteAnimal(id: string): Promise<Result> {
  return run(async (s) => {
    const a = s.animals.find((x) => x.id === id);
    if (!a) return;
    for (const url of a.images) await deletePhoto(url);
    s.animals = s.animals.filter((x) => x.id !== id);
  });
}

export async function moveAnimal(id: string, dir: -1 | 1): Promise<Result> {
  return run((s) => {
    const i = s.animals.findIndex((a) => a.id === id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= s.animals.length) return;
    [s.animals[i], s.animals[j]] = [s.animals[j], s.animals[i]];
  });
}

// ── Meat ─────────────────────────────────────────────────────────────────

export async function saveMeat(input: Partial<MeatItem>): Promise<Result> {
  return run(async (s) => {
    const data = parseMeat(input);
    if (!input.id) {
      s.meat.push({ id: newId(), no: ++s.lastMeatNo, ...data });
      return;
    }
    const i = s.meat.findIndex((m) => m.id === input.id);
    if (i < 0) throw new Invalid("This item no longer exists. Reload the page.");
    for (const url of s.meat[i].images) if (!data.images.includes(url)) await deletePhoto(url);
    s.meat[i] = { id: input.id, no: s.meat[i].no, ...data };
  });
}

export async function deleteMeat(id: string): Promise<Result> {
  return run(async (s) => {
    const m = s.meat.find((x) => x.id === id);
    if (!m) return;
    for (const url of m.images) await deletePhoto(url);
    s.meat = s.meat.filter((x) => x.id !== id);
  });
}

export async function moveMeat(id: string, dir: -1 | 1): Promise<Result> {
  return run((s) => {
    const i = s.meat.findIndex((m) => m.id === id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= s.meat.length) return;
    [s.meat[i], s.meat[j]] = [s.meat[j], s.meat[i]];
  });
}

// ── Rates & contact ──────────────────────────────────────────────────────

export async function saveSettings(input: { phone: string; rates: Rates; map?: string }): Promise<Result> {
  return run((s) => {
    const phone = String(input.phone ?? "").replace(/\D/g, "");
    if (phone.length < 10 || phone.length > 15) throw new Invalid("Phone must be 10–15 digits, with country code (e.g. 923001234567).");
    s.phone = phone;
    s.map = parseMap(input.map);
    for (const k of ["m", "f"] as const) {
      const label = k === "m" ? "Male" : "Female";
      s.rates[k] = {
        live: num(input.rates?.[k]?.live, `${label} live rate`, 1_000_000, true),
        meat: num(input.rates?.[k]?.meat, `${label} meat rate`, 1_000_000, true),
      };
    }
  });
}

// ── Photos ───────────────────────────────────────────────────────────────

const MAX_PHOTO = 3 * 1024 * 1024;

function detect(b: Uint8Array): "jpg" | "png" | "webp" | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "png";
  if (String.fromCharCode(...b.slice(0, 4)) === "RIFF" && String.fromCharCode(...b.slice(8, 12)) === "WEBP") return "webp";
  return null;
}

/** Saves an uploaded photo and returns its URL. It's attached to an animal or meat item when that is saved. */
export async function uploadPhoto(formData: FormData): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  try {
    await requireAdmin();
  } catch {
    return { ok: false, error: "Your login expired. Reload the page and log in again." };
  }
  const file = formData.get("photo");
  if (!(file instanceof File) || file.size === 0) return { ok: false, error: "No photo received." };
  if (file.size > MAX_PHOTO) return { ok: false, error: "Photo is too large (max 3 MB)." };
  const bytes = new Uint8Array(await file.arrayBuffer());
  const ext = detect(bytes);
  if (!ext) return { ok: false, error: "Please choose a JPG, PNG or WebP photo." };
  return { ok: true, url: await savePhoto(bytes, ext) };
}

/** Deletes a photo that was uploaded but then not used (e.g. the edit was cancelled). */
export async function discardPhoto(url: string) {
  await requireAdmin();
  const s = await readStore();
  if (![...s.animals, ...s.meat].some((x) => x.images.includes(url))) await deletePhoto(url);
}

/** Map location: an address, "lat,lng", or a pasted Google Maps link (its "@lat,lng" is used). */
function parseMap(v: unknown): string {
  const t = String(v ?? "").trim();
  const at = /@(-?\d{1,2}\.\d+),(-?\d{1,3}\.\d+)/.exec(t);
  if (at) return `${at[1]},${at[2]}`;
  if (/^https?:\/\//i.test(t)) throw new Invalid("Paste the address or the coordinates (like 24.9123, 66.9781), not a short link.");
  if (t.length > 200) throw new Invalid("Map location is too long (max 200 characters).");
  return t;
}
