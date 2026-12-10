import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Gulzar } from "next/font/google";
import { dictionaries, hasLocale, locales } from "@/lib/i18n";
import "../../globals.css";

// Only downloaded by the browser when Urdu text is actually shown.
// Gulzar: a modern Nastaliq with properly joined letters (Noto Nastaliq left gaps).
const urdu = Gulzar({
  weight: "400",
  variable: "--font-urdu",
  preload: false,
  display: "swap",
});

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export async function generateMetadata(props: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await props.params;
  if (!hasLocale(lang)) return {};
  const d = dictionaries[lang];
  return {
    title: d.title,
    description: d.description,
    alternates: { languages: { en: "/", ur: "/ur" } },
  };
}

export default async function RootLayout(props: LayoutProps<"/[lang]">) {
  const { lang } = await props.params;
  if (!hasLocale(lang)) notFound();
  return (
    <html lang={lang} dir={lang === "ur" ? "rtl" : "ltr"} className={urdu.variable}>
      <body>{props.children}</body>
    </html>
  );
}
