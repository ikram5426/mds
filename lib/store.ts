// Server-only storage for the site's editable content (animals, rates, phone, photos).
//
// Two backends, picked automatically:
//  • On Netlify: Netlify Blobs (Netlify's file system is temporary, so files would be lost).
//  • Everywhere else (your computer, a VPS): files in data/ — store.json and uploads/.
//    Set DATA_DIR to keep them somewhere else (e.g. a persistent disk).

import { promises as fs } from "node:fs";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { cache } from "react";
import { connection } from "next/server";
import { getStore as getBlobStore } from "@netlify/blobs";
import { DEFAULT_ANIMALS, DEFAULT_PHONE, DEFAULT_RATES, defaultMeat } from "./data";
import type { Store } from "./types";

type PhotoExt = "jpg" | "png" | "webp";
const PHOTO_TYPES: Record<PhotoExt, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };

interface Backend {
  /** Current store plus a version token used to detect concurrent writes. */
  read(): Promise<{ store: Store; version?: string } | null>;
  /** Writes only if nothing changed since `version` was read. Returns false on conflict. */
  write(store: Store, version?: string): Promise<boolean>;
  putPhoto(name: string, bytes: Uint8Array, type: string): Promise<void>;
  getPhoto(name: string): Promise<Uint8Array | null>;
  deletePhoto(name: string): Promise<void>;
}

// ── Netlify Blobs ─────────────────────────────────────────────────────────

function onNetlify() {
  return Boolean(
    (globalThis as { netlifyBlobsContext?: unknown }).netlifyBlobsContext ||
      process.env.NETLIFY_BLOBS_CONTEXT,
  );
}

/**
 * fetch() for the Blobs client that skips the request de-duplication layers added by
 * Next.js and React. Those layers share (tee) response bodies, and the Blobs client
 * cancels the body of "not found" responses; cancelling one side of a shared body never
 * finishes, so requests hung. Blobs calls don't need that caching anyway.
 *  • `_nextOriginalFetch` skips Next.js's wrapper.
 *  • Passing a `signal` makes React's wrapper call straight through (and adds a timeout).
 */
const plainFetch: typeof fetch = (input, init) => {
  const f = (globalThis.fetch as { _nextOriginalFetch?: typeof fetch })._nextOriginalFetch ?? globalThis.fetch;
  return f(input, { ...init, signal: init?.signal ?? AbortSignal.timeout(15_000) });
};

function blobsBackend(): Backend {
  // "strong" so a page load right after a save never shows the old data.
  const data = getBlobStore({ name: "mds-meat-data", consistency: "strong", fetch: plainFetch });
  const photos = getBlobStore({ name: "mds-meat-photos", consistency: "strong", fetch: plainFetch });
  return {
    async read() {
      const r = await data.getWithMetadata("store", { type: "json" });
      return r ? { store: r.data as Store, version: r.etag } : null;
    },
    async write(store, version) {
      const res = await data.setJSON("store", store, version ? { onlyIfMatch: version } : { onlyIfNew: true });
      return res.modified;
    },
    async putPhoto(name, bytes, type) {
      await photos.set(name, bytes.slice().buffer, { metadata: { type } });
    },
    async getPhoto(name) {
      const buf = await photos.get(name, { type: "arrayBuffer" });
      return buf ? new Uint8Array(buf) : null;
    },
    async deletePhoto(name) {
      await photos.delete(name);
    },
  };
}

// ── Local files ───────────────────────────────────────────────────────────

const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), "data");
const STORE_FILE = path.join(DATA_DIR, "store.json");
const UPLOAD_DIR = path.join(DATA_DIR, "uploads");

function fileBackend(): Backend {
  return {
    async read() {
      try {
        const text = await fs.readFile(STORE_FILE, "utf8");
        return { store: JSON.parse(text) as Store, version: text };
      } catch (e) {
        if ((e as NodeJS.ErrnoException).code === "ENOENT") return null;
        throw e;
      }
    },
    async write(store, version) {
      const current = await fs.readFile(STORE_FILE, "utf8").catch(() => undefined);
      if (current !== version) return false;
      await fs.mkdir(DATA_DIR, { recursive: true });
      // Write to a temp file then rename, so a crash never leaves a half-written file.
      const tmp = `${STORE_FILE}.${process.pid}.tmp`;
      await fs.writeFile(tmp, JSON.stringify(store, null, 2));
      await fs.rename(tmp, STORE_FILE);
      return true;
    },
    async putPhoto(name, bytes) {
      await fs.mkdir(UPLOAD_DIR, { recursive: true });
      await fs.writeFile(path.join(UPLOAD_DIR, name), bytes);
    },
    async getPhoto(name) {
      return fs.readFile(path.join(UPLOAD_DIR, name)).then((b) => new Uint8Array(b), () => null);
    },
    async deletePhoto(name) {
      await fs.rm(path.join(UPLOAD_DIR, name), { force: true });
    },
  };
}

let backendInstance: Backend | undefined;
function backend() {
  return (backendInstance ??= onNetlify() ? blobsBackend() : fileBackend());
}

// ── Public API ────────────────────────────────────────────────────────────

export function newId() {
  return randomBytes(6).toString("hex");
}

function seedMeat(rates: Store["rates"]): Store["meat"] {
  return defaultMeat(rates).map((m, i) => ({ ...m, id: `meat${i + 1}`, no: i + 1, images: [] }));
}

function seed(): Store {
  const meat = seedMeat(DEFAULT_RATES);
  return {
    phone: DEFAULT_PHONE,
    rates: structuredClone(DEFAULT_RATES),
    // Fixed ids, so every read of the starting data agrees on which animal is which.
    animals: DEFAULT_ANIMALS.map((a, i) => ({ ...structuredClone(a), id: `seed${i + 1}`, no: i + 1, images: [] })),
    lastNo: DEFAULT_ANIMALS.length,
    meat,
    lastMeatNo: meat.length,
  };
}

/** Brings data saved by older versions up to date (single `image` → `images` list, animal numbers, meat list). */
function normalize(s: Store): Store {
  for (const a of s.animals as (Store["animals"][number] & { image?: string })[]) {
    if (!Array.isArray(a.images)) a.images = a.image ? [a.image] : [];
    delete a.image;
  }
  // Give numbers to animals saved before numbers existed, in list order (same result on every read).
  s.lastNo = Math.max(s.lastNo || 0, ...s.animals.map((a) => (Number.isInteger(a.no) && a.no > 0 ? a.no : 0)));
  for (const a of s.animals) if (!(Number.isInteger(a.no) && a.no > 0)) a.no = ++s.lastNo;
  // Data saved before the Meat page existed gets the starting meat list (fixed ids, so every read agrees).
  if (!Array.isArray(s.meat)) {
    s.meat = seedMeat(s.rates);
    s.lastMeatNo = s.meat.length;
  }
  for (const m of s.meat) if (!Array.isArray(m.images)) m.images = [];
  s.lastMeatNo = Math.max(s.lastMeatNo || 0, ...s.meat.map((m) => m.no || 0));
  return s;
}

/** Reads the latest data. The first time ever, it saves the starting data from lib/data.ts. */
export async function readStore(): Promise<Store> {
  const current = await backend().read();
  if (current) return normalize(current.store);
  const s = seed();
  // Only succeeds if nothing exists yet; if another request just did it, use theirs.
  if (await backend().write(s, undefined)) return s;
  return (await backend().read())?.store ?? s;
}

/**
 * For the public pages: read fresh on every request (so admin edits show at once,
 * and a new deploy can never bring back old data). Deduplicated within one request.
 */
export const getStore = cache(async (): Promise<Store> => {
  await connection();
  return readStore();
});

/**
 * Read-modify-write. If someone else saved in between (e.g. admin open on two phones),
 * it re-reads and applies the change again instead of overwriting their save.
 */
export async function updateStore(change: (s: Store) => void | Promise<void>): Promise<Store> {
  for (let attempt = 0; attempt < 5; attempt++) {
    let current = await backend().read();
    if (!current) {
      await readStore(); // creates the starting data
      current = await backend().read();
    }
    const store = normalize(current?.store ?? seed());
    await change(store);
    if (await backend().write(store, current?.version)) return store;
  }
  throw new Error("Could not save because of too many simultaneous changes. Please try again.");
}

const PHOTO_NAME = /^[a-f0-9]{16}\.(jpg|png|webp)$/;

export function isPhotoName(name: string) {
  return PHOTO_NAME.test(name);
}

export function photoType(name: string) {
  return PHOTO_TYPES[name.split(".").pop() as PhotoExt];
}

export async function savePhoto(bytes: Uint8Array, ext: PhotoExt) {
  const name = `${randomBytes(8).toString("hex")}.${ext}`;
  await backend().putPhoto(name, bytes, PHOTO_TYPES[ext]);
  return `/media/${name}`;
}

export async function getPhoto(name: string) {
  return isPhotoName(name) ? backend().getPhoto(name) : null;
}

/** Deletes an uploaded photo by its URL. Ignores anything that isn't one of ours. */
export async function deletePhoto(url: string | undefined) {
  const name = url?.startsWith("/media/") ? url.slice("/media/".length) : "";
  if (isPhotoName(name)) await backend().deletePhoto(name);
}
