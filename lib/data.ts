import type { Animal, MeatItem, Rates } from "./types";

// Seed data: used only the first time, to create data/store.json.
// After that, edit everything from the admin page at /admin.

export const DEFAULT_PHONE = "923159503904"; // country code + number, no + or spaces
/** What the Google Map shows: an address, or exact "latitude,longitude". Editable in /admin. */
export const DEFAULT_MAP = "Hub River Road, Naval Colony, Saeed Abad, Karachi";

/** Rates in Rs. per kg. m = male rates, f = female rates. */
export const DEFAULT_RATES = {
  m: { live: 1500, meat: 2800 },
  f: { live: 950, meat: 2200 },
};

export const DEFAULT_ANIMALS: Omit<Animal, "id" | "no" | "images">[] = [
  { emoji: "🐐", animal: "goat", type: "q", rates: "m", dant: 2, live: 45, meat: 22, price: 85000,
    en: { name: "Beetal Male", note: "Tall, healthy, calm nature" },
    ur: { name: "بیتل نر", note: "لمبا، صحت مند، پُرسکون مزاج" } },
  { emoji: "🐐", animal: "goat", type: "q", rates: "m", dant: 2, live: 35, meat: 17, price: 60000,
    en: { name: "Teddy Male", note: "Compact, good meat quality" },
    ur: { name: "ٹیڈی نر", note: "مضبوط جسامت، عمدہ گوشت" } },
  { emoji: "🐑", animal: "sheep", type: "m", rates: "m", dant: 4, live: 55, meat: 28, price: 110000,
    en: { name: "Dumba Goat", note: "Heavy build, fat-tailed" },
    ur: { name: "دنبہ", note: "بھاری جسم، چربی دار دُم" } },
  { emoji: "🐐", animal: "goat", type: "q", rates: "m", dant: 4, live: 50, meat: 25, price: 95000,
    en: { name: "Kamori Male", note: "Long ears, strong frame" },
    ur: { name: "کاموری نر", note: "لمبے کان، مضبوط ڈیل ڈول" } },
  { emoji: "🐐", animal: "goat", type: "m", rates: "m", dant: 2, live: 38, meat: 19, price: 55000,
    en: { name: "Beetal Cross", note: "Good value, healthy" },
    ur: { name: "بیتل کراس", note: "مناسب قیمت، صحت مند" } },
  { emoji: "🐐🐐", animal: "goat", type: "q", rates: "m", dant: 2, live: 90, meat: 46, price: 160000,
    en: { name: "Premium Pair", note: "Matched pair, selected stock. Weights are for both." },
    ur: { name: "پریمیم جوڑی", note: "ملتی جلتی جوڑی، منتخب نسل۔ وزن دونوں کا مجموعہ ہے۔" } },
  { emoji: "🐐", animal: "goat", type: "sd", rates: "m", dant: 2, live: 28, meat: 14, price: 40000,
    en: { name: "Sadqa Goat", note: "Healthy, suitable for sadqa" },
    ur: { name: "صدقے کا بکرا", note: "صحت مند، صدقے کے لیے موزوں" } },
  { emoji: "🐐", animal: "goat", type: "aq", rates: "m", dant: 2, live: 30, meat: 15, price: 45000,
    en: { name: "Aqiqa Goat", note: "Healthy and free of defects, suitable for aqiqa" },
    ur: { name: "عقیقے کا بکرا", note: "صحت مند، بے عیب، عقیقے کے لیے موزوں" } },
];

/** Starting meat list. Bakra and dumba meat start at the male meat rate; the others have
 *  no price yet, so they stay hidden on the site until a price is set in /admin. */
export function defaultMeat(rates: Rates): Omit<MeatItem, "id" | "no" | "images">[] {
  return [
    { emoji: "🥩", price: rates.m.meat,
      en: { name: "Bakre ka gosht", note: "Fresh goat meat, cut the way you like" },
      ur: { name: "بکرے کا گوشت", note: "تازہ بکرے کا گوشت، آپ کی پسند کے مطابق کٹا ہوا" } },
    { emoji: "🥩", price: rates.m.meat,
      en: { name: "Dumbe ka gosht", note: "Fresh sheep meat, cut the way you like" },
      ur: { name: "دنبے کا گوشت", note: "تازہ دنبے کا گوشت، آپ کی پسند کے مطابق کٹا ہوا" } },
    { emoji: "🍖", price: 0,
      en: { name: "Qeema", note: "Freshly minced in front of you" },
      ur: { name: "قیمہ", note: "آپ کے سامنے تازہ قیمہ" } },
    { emoji: "🫀", price: 0,
      en: { name: "Kaleji", note: "Fresh liver" },
      ur: { name: "کلیجی", note: "تازہ کلیجی" } },
    { emoji: "🍖", price: 0,
      en: { name: "Chanp", note: "Ribs and chops" },
      ur: { name: "چانپ", note: "پسلیاں اور چانپ" } },
    { emoji: "🍗", price: 0,
      en: { name: "Raan", note: "Whole leg, for roast or sajji" },
      ur: { name: "ران", note: "پوری ران، روسٹ یا سجی کے لیے" } },
  ];
}
