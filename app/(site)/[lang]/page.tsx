import { notFound } from "next/navigation";
import { hasLocale } from "@/lib/i18n";
import { SitePage } from "./site-page";

/** Home page: live animals. The Meat page (/meat) is the same page in meat mode. */
export default async function Home(props: PageProps<"/[lang]">) {
  const { lang } = await props.params;
  if (!hasLocale(lang)) notFound();
  return <SitePage lang={lang} mode="live" />;
}
