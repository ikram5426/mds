// Shared types (safe to import from client and server code).

export type Rates = Record<"m" | "f", { live: number; meat: number }>;

export type AnimalType = "q" | "m" | "sd" | "aq"; // Qurbani, Meat, Sadqa, Aqiqa

export type Animal = {
  id: string;
  /** Animal number shown to customers (#12) and sent in the WhatsApp message. Never changes or gets reused. */
  no: number;
  emoji: string;
  /** Photo URLs, e.g. "/media/abc123.jpg" (uploaded from the admin page). The first one is the cover. */
  images: string[];
  /** Tiny blurred preview per photo (photo URL → data URL, about 1 KB), shown while the photo loads. */
  blur?: Record<string, string>;
  animal: "goat" | "sheep";
  type: AnimalType;
  /** Which rate row to use for live/meat price. */
  rates: "m" | "f";
  dant: number;
  /** Live weight, kg */
  live: number;
  /** Approx. meat weight, kg */
  meat: number;
  /** Fixed price, Rs. */
  price: number;
  en: { name: string; note: string };
  ur: { name: string; note: string };
};

/** A cut of meat sold by the kg (shown on the Meat page). */
export type MeatItem = {
  id: string;
  /** Item number (#3), used in WhatsApp links. Never changes or gets reused. */
  no: number;
  emoji: string;
  /** Photo URLs; the first one is the cover. */
  images: string[];
  blur?: Record<string, string>;
  /** Price in Rs. per kg. 0 = not shown on the site yet. */
  price: number;
  en: { name: string; note: string };
  ur: { name: string; note: string };
};

export type Store = {
  phone: string;
  rates: Rates;
  animals: Animal[];
  /** Google Map location: an address or "latitude,longitude" (empty → the default address). */
  map?: string;
  /** Highest animal number ever given out, so numbers of deleted animals are not reused. */
  lastNo: number;
  /** Meat cuts sold by the kg. */
  meat: MeatItem[];
  /** Highest meat item number ever given out. */
  lastMeatNo: number;
};
