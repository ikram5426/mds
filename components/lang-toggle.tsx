"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { type Locale } from "@/lib/i18n";

/** Switches language (staying on the same page) and remembers the choice for the next visit. */
export function LangToggle({ lang, label, paths }: { lang: Locale; label: string; paths: Record<Locale, string> }) {
  const other: Locale = lang === "en" ? "ur" : "en";
  const router = useRouter();

  // Returning visitors who chose Urdu land on "/" or "/meat" — send them to the Urdu page.
  useEffect(() => {
    try {
      if (lang === "en" && localStorage.getItem("lang") === "ur") router.replace(paths.ur);
    } catch {}
  }, [lang, router, paths.ur]);

  return (
    <Link
      className="lang"
      href={paths[other]}
      hrefLang={other}
      lang={other}
      aria-label="Switch language"
      onClick={() => {
        try {
          localStorage.setItem("lang", other);
        } catch {}
      }}
    >
      {label}
    </Link>
  );
}
