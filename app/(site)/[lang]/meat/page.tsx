import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { dictionaries, hasLocale, sitePath } from "@/lib/i18n";
import { SitePage } from "../site-page";

export async function generateMetadata(props: PageProps<"/[lang]/meat">): Promise<Metadata> {
  const { lang } = await props.params;
  if (!hasLocale(lang)) return {};
  const d = dictionaries[lang];
  return { title: d.xTitle, description: d.xDesc, alternates: { languages: sitePath.meat } };
}

/** Meat page: the same page as home, with meat text, meat rates and the meat list. */
export default async function MeatPage(props: PageProps<"/[lang]/meat">) {
  const { lang } = await props.params;
  if (!hasLocale(lang)) notFound();
  return <SitePage lang={lang} mode="meat" />;
}
