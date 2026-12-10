"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { homePath, type Locale } from "@/lib/i18n";

/** Switches language and remembers the choice for the next visit. */
export function LangToggle({ lang, label }: { lang: Locale; label: string }) {
  const other: Locale = lang === "en" ? "ur" : "en";
  const router = useRouter();

  // Returning visitors who chose Urdu land on "/" — send them to /ur.
  useEffect(() => {
    try {
      if (lang === "en" && localStorage.getItem("lang") === "ur") router.replace(homePath.ur);
    } catch {}
  }, [lang, router]);

  return (
    <Link
      className="lang"
      href={homePath[other]}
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
