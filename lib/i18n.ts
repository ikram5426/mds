export const locales = ["en", "ur"] as const;
export type Locale = (typeof locales)[number];

export function hasLocale(l: string): l is Locale {
  return (locales as readonly string[]).includes(l);
}

/** Path of each language's home page. English lives at "/". */
export const homePath: Record<Locale, string> = { en: "/", ur: "/ur" };

/** The site has two modes, switched at the top: live animals (home page) and meat by the kg. */
export type Mode = "live" | "meat";
export const sitePath: Record<Mode, Record<Locale, string>> = {
  live: homePath,
  meat: { en: "/meat", ur: "/ur/meat" },
};

const en = {
  title: "MDS Meat | Qurbani & Meat Goats",
  description: "Healthy, fat-tailed sheep and goats for Qurbani, Sadqa, Aqiqa and meat. Qasai facility and home delivery. Order on WhatsApp.",
  farm: "MDS Meat", n1: "Our animals", n2: "How it works", n3: "Contact", n4: "Rates", n5: "Services", toggle: "اردو",
  h2r: "Today’s rates", perKg: "(per kg)", eyebrow: "Live & meat prices", c1: "Type", c2: "Live", c3: "Meat",
  r0: "Bakra (male goat)", r1: "Bakri (female goat)", r2: "Dumba (male sheep)", r3: "Dumbi (female sheep)",
  unit: "All prices in Rs. per kg.",
  h1: "Healthy, fat-tailed sheep and goats for meat",
  view: "View available animals", wa: "WhatsApp us", h2g: "Available animals",
  subg: "Open an animal’s details to see its price by live weight, by meat weight and its fixed price. Tap “Ask on WhatsApp” to confirm availability or arrange a viewing.",
  h2h: "How it works",
  s1t: "1. Choose", s1d: "Browse the animals above and pick the ones you like.",
  s2t: "2. Message us", s2d: "Send us a WhatsApp message or call to confirm price and availability.",
  s3t: "3. Visit or book", s3d: "Come see the goat in person, or reserve it with us.",
  s4t: "4. Delivery", s4d: "Collect it yourself or ask about delivery to your area.",
  ctah: "Ready to book your goat?", ctap: "Message us any time. We reply as quickly as we can.", ctab: "Chat on WhatsApp",
  addr: "Hub River Road, Naval Colony, near Saeed Abad Thana",
  mapTitle: "Find us", openMap: "Open in Google Maps",
  dm: "Dumba (sheep)", bk: "Bakra / Bakri (goat)", dant: "Dant", lw: "Live weight", mw: "Approx. meat weight",
  pl: "Price by live weight", pm: "Price by meat weight", pf: "Fixed price", kg: "kg",
  det: "View details", close: "Close", ask: "Ask on WhatsApp", askShort: "WhatsApp",
  q: "Qurbani", m: "Meat", sd: "Sadqa", aq: "Aqiqa", aqq: "Aqiqa / Qurbani",
  none: "No goats in this category right now. Message us on WhatsApp and we’ll help.",
  h2s: "Our services",
  v1t: "Qasai (butcher) facility", v1d: "A butcher is available to slaughter and cut your animal the way you like.",
  v2t: "Home delivery", v2d: "Your animal or meat is delivered to your door. Message us your area to confirm.",
  m1: "Assalam o Alaikum, I’d like to ask about your goats.",
  m2: "Assalam o Alaikum, I’d like to book a goat.",
  m4: "Assalam o Alaikum, I’d like details about your qasai (butcher) facility.",
  m5: "Assalam o Alaikum, I’d like home delivery for a goat. My area is: ",
  /** {name} and {price} are filled in for each animal. */
  mg: "Assalam o Alaikum, I’m interested in animal No. {no}: {name} ({price}). Is it available?\n{link}",
  currency: "Rs. {n}",
  viewPhotos: "View photos ({n})",
  photos: "Photos ({n})",
  photoOf: "Photo {n} of {total}",
  prevPhoto: "Previous photo",
  nextPhoto: "Next photo",

  modeLive: "Live animals", modeMeat: "Meat", modeLabel: "Live animals or meat",
  // ── Meat page (x = meat version of the key above) ──
  xTitle: "MDS Meat | Fresh Goat & Sheep Meat by the kg",
  xDesc: "Fresh bakra and dumba meat, qeema, kaleji, chanp and raan, cut to order. Home delivery in Karachi. Order on WhatsApp.",
  xN1: "Our meat", xH1: "Fresh goat and sheep meat, cut the way you like", xView: "See today’s meat",
  xEyebrow: "Fresh meat prices", xH2r: "Today’s meat rates",
  xH2g: "Fresh meat",
  xSubg: "Pick an item, choose how many kg you need and order on WhatsApp. We cut it fresh for you.",
  xNone: "Our meat list is being updated. Message us on WhatsApp for today’s prices.",
  xS1t: "1. Choose", xS1d: "Pick the meat and how many kg you need.",
  xS2t: "2. Order on WhatsApp", xS2d: "Send your order. We confirm the price and the time.",
  xS3t: "3. Cut fresh", xS3d: "We cut and clean your meat fresh, the way you asked: boti, qeema or chanp.",
  xS4t: "4. Delivery", xS4d: "Collect it from the shop or get it delivered to your door.",
  xV1t: "Cut to order", xV1d: "Boti, qeema, chanp or a whole raan: our butcher cuts your meat exactly how you want it.",
  xV2t: "Home delivery", xV2d: "Fresh meat delivered to your door. Message us your area to confirm.",
  xCtah: "Ready to order fresh meat?",
  xM1: "Assalam o Alaikum, I’d like to ask about your meat prices.",
  xM2: "Assalam o Alaikum, I’d like to order meat.",
  xM4: "Assalam o Alaikum, I’d like to ask how you can cut the meat.",
  xM5: "Assalam o Alaikum, I’d like meat delivered to my home. My area is: ",
  /** {name}, {kg}, {price}, {total} and {link} are filled in for each order. */
  xMo: "Assalam o Alaikum, I’d like to order {name}: {kg} kg ({price} per kg, about {total}). Is it available today?\n{link}",
  order: "Order on WhatsApp", qty: "Quantity", less: "Less", more: "More", approx: "About {total}", perKgShort: "/ kg",
};

export type Dict = typeof en;

const ur: Dict = {
  title: "ایم ڈی ایس میٹ | قربانی اور گوشت کے بکرے",
  description: "قربانی، صدقہ، عقیقہ اور گوشت کے لیے صحت مند چکی والے دنبے اور بکرے۔ قصائی کی سہولت اور ہوم ڈیلیوری۔ واٹس ایپ پر آرڈر کریں۔",
  farm: "ایم ڈی ایس میٹ", n1: "ہمارے جانور", n2: "طریقہ کار", n3: "رابطہ", n4: "ریٹ", n5: "خدمات", toggle: "English",
  h2r: "آج کے ریٹ", perKg: "(فی کلو)", eyebrow: "Today’s rates", c1: "قسم", c2: "زندہ", c3: "گوشت",
  r0: "بکرا", r1: "بکری", r2: "دنبہ", r3: "دنبی",
  unit: "تمام قیمتیں روپے فی کلو میں ہیں۔",
  h1: "گوشت کے لیے صحت مند چکی والے دنبے اور بکرے",
  view: "دستیاب جانور دیکھیں", wa: "واٹس ایپ کریں", h2g: "دستیاب جانور",
  subg: "جانور کی تفصیل کھول کر زندہ وزن، گوشت کے وزن اور فکس قیمت دیکھیں۔ دستیابی کی تصدیق یا دیکھنے کا وقت طے کرنے کے لیے “واٹس ایپ پر پوچھیں” دبائیں۔",
  h2h: "طریقہ کار",
  s1t: "1. انتخاب", s1d: "اوپر سے جانور دیکھیں اور اپنی پسند کا چنیں۔",
  s2t: "2. ہمیں میسج کریں", s2d: "قیمت اور دستیابی کی تصدیق کے لیے واٹس ایپ پر میسج یا کال کریں۔",
  s3t: "3. دیکھیں یا بُک کریں", s3d: "خود آ کر جانور دیکھیں، یا ہمارے ساتھ بُک کروا لیں۔",
  s4t: "4. ڈیلیوری", s4d: "خود لے جائیں یا اپنے علاقے میں ڈیلیوری کا پوچھیں۔",
  ctah: "اپنا بکرا بُک کرنے کے لیے تیار ہیں؟", ctap: "کسی بھی وقت میسج کریں۔ ہم جلد از جلد جواب دیں گے۔", ctab: "واٹس ایپ پر چیٹ کریں",
  addr: "حب ریور روڈ، نیول کالونی، سعید آباد تھانے کے قریب",
  mapTitle: "ہمارا پتہ", openMap: "گوگل میپ پر کھولیں",
  dm: "دنبے", bk: "بکرے", dant: "دانت", lw: "زندہ وزن", mw: "تقریباً گوشت کا وزن",
  pl: "زندہ وزن کے حساب سے", pm: "گوشت کے وزن کے حساب سے", pf: "فکس قیمت", kg: "کلو",
  det: "تفصیل دیکھیں", close: "بند کریں", ask: "واٹس ایپ پر پوچھیں", askShort: "واٹس ایپ",
  q: "قربانی", m: "گوشت", sd: "صدقہ", aq: "عقیقہ", aqq: "عقیقہ / قربانی",
  none: "اس زمرے میں فی الحال کوئی بکرا نہیں۔ واٹس ایپ پر میسج کریں، ہم مدد کریں گے۔",
  h2s: "ہماری خدمات",
  v1t: "قصائی کی سہولت", v1d: "آپ کی پسند کے مطابق جانور ذبح کرنے اور گوشت بنانے کے لیے قصائی موجود ہے۔",
  v2t: "ہوم ڈیلیوری", v2d: "آپ کا جانور یا گوشت آپ کے دروازے تک پہنچایا جاتا ہے۔ تصدیق کے لیے ہمیں اپنا علاقہ میسج کریں۔",
  m1: "السلام علیکم، مجھے آپ کے بکروں کے بارے میں پوچھنا ہے۔",
  m2: "السلام علیکم، میں ایک بکرا بُک کرنا چاہتا ہوں۔",
  m4: "السلام علیکم، مجھے آپ کی قصائی کی سہولت کی تفصیل چاہیے۔",
  m5: "السلام علیکم، مجھے بکرے کی ہوم ڈیلیوری چاہیے۔ میرا علاقہ ہے: ",
  mg: "السلام علیکم، مجھے جانور نمبر {no}: {name} ({price}) میں دلچسپی ہے۔ کیا یہ دستیاب ہے؟\n{link}",
  currency: "{n} روپے",
  viewPhotos: "تصاویر دیکھیں ({n})",
  photos: "تصاویر ({n})",
  photoOf: "تصویر {n} از {total}",
  prevPhoto: "پچھلی تصویر",
  nextPhoto: "اگلی تصویر",

  modeLive: "زندہ جانور", modeMeat: "گوشت", modeLabel: "زندہ جانور یا گوشت",
  xTitle: "ایم ڈی ایس میٹ | تازہ بکرے اور دنبے کا گوشت",
  xDesc: "تازہ بکرے اور دنبے کا گوشت، قیمہ، کلیجی، چانپ اور ران، آپ کی پسند کے مطابق۔ کراچی میں ہوم ڈیلیوری۔ واٹس ایپ پر آرڈر کریں۔",
  xN1: "ہمارا گوشت", xH1: "تازہ بکرے اور دنبے کا گوشت، آپ کی پسند کے مطابق", xView: "آج کا گوشت دیکھیں",
  xEyebrow: "Fresh meat", xH2r: "آج کے گوشت کے ریٹ",
  xH2g: "تازہ گوشت",
  xSubg: "گوشت چنیں، کتنے کلو چاہیے وہ منتخب کریں اور واٹس ایپ پر آرڈر کریں۔ ہم آپ کے لیے تازہ کاٹیں گے۔",
  xNone: "گوشت کی فہرست اپ ڈیٹ ہو رہی ہے۔ آج کے ریٹ کے لیے واٹس ایپ پر میسج کریں۔",
  xS1t: "1. انتخاب", xS1d: "گوشت اور کلو کی مقدار چنیں۔",
  xS2t: "2. واٹس ایپ پر آرڈر", xS2d: "آرڈر بھیجیں۔ ہم قیمت اور وقت کی تصدیق کریں گے۔",
  xS3t: "3. تازہ کٹائی", xS3d: "ہم آپ کا گوشت آپ کی پسند کے مطابق تازہ کاٹ کر صاف کرتے ہیں: بوٹی، قیمہ یا چانپ۔",
  xS4t: "4. ڈیلیوری", xS4d: "دکان سے خود لے جائیں یا گھر پر ڈیلیوری منگوائیں۔",
  xV1t: "پسند کی کٹائی", xV1d: "بوٹی، قیمہ، چانپ یا پوری ران: ہمارا قصائی گوشت بالکل آپ کی پسند کے مطابق کاٹتا ہے۔",
  xV2t: "ہوم ڈیلیوری", xV2d: "تازہ گوشت آپ کے دروازے تک۔ تصدیق کے لیے اپنا علاقہ میسج کریں۔",
  xCtah: "تازہ گوشت آرڈر کرنے کے لیے تیار ہیں؟",
  xM1: "السلام علیکم، مجھے آپ کے گوشت کے ریٹ پوچھنے ہیں۔",
  xM2: "السلام علیکم، مجھے گوشت کا آرڈر دینا ہے۔",
  xM4: "السلام علیکم، مجھے گوشت کی کٹائی کے بارے میں پوچھنا ہے۔",
  xM5: "السلام علیکم، مجھے گوشت کی ہوم ڈیلیوری چاہیے۔ میرا علاقہ ہے: ",
  xMo: "السلام علیکم، مجھے {name} چاہیے: {kg} کلو ({price} فی کلو، تقریباً {total})۔ کیا آج دستیاب ہے؟\n{link}",
  order: "واٹس ایپ پر آرڈر کریں", qty: "مقدار", less: "کم", more: "زیادہ", approx: "تقریباً {total}", perKgShort: "/ کلو",
};

export const dictionaries: Record<Locale, Dict> = { en, ur };

export function fmt(n: number) {
  return Math.round(n).toLocaleString("en-US");
}

export function money(d: Dict, n: number) {
  return d.currency.replace("{n}", fmt(n));
}

export function waLink(phone: string, message: string) {
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
