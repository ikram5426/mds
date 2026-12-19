"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Dict } from "@/lib/i18n";

/** Which slide is showing in a horizontal scroll-snap strip (works for LTR and RTL). */
function useSlideIndex() {
  const ref = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const onScroll = () => {
    const el = ref.current;
    if (el) setIndex(Math.round(Math.abs(el.scrollLeft) / el.clientWidth));
  };
  const goTo = (i: number, smooth = true) => {
    const el = ref.current;
    if (!el) return;
    const rtl = getComputedStyle(el).direction === "rtl";
    el.scrollTo({ left: (rtl ? -1 : 1) * i * el.clientWidth, behavior: smooth ? "smooth" : "instant" });
  };
  return { ref, index, onScroll, goTo };
}

const fill = (d: Dict, n: number, total: number) =>
  d.photoOf.replace("{n}", String(n)).replace("{total}", String(total));

/** The photo area of an animal card: cover photo, or a swipeable strip when there are several. */
export function CardPhotos({
  images,
  name,
  emoji,
  d,
  onOpen,
  blur,
  eager = false,
}: {
  images: string[];
  name: string;
  emoji: string;
  d: Dict;
  onOpen: (index: number) => void;
  /** Tiny blurred previews (photo URL → data URL), shown while each photo loads. */
  blur?: Record<string, string>;
  /** For the first cards on the page: load the cover photo straight away, ahead of other images. */
  eager?: boolean;
}) {
  const { ref, index, onScroll } = useSlideIndex();

  if (images.length === 0) {
    return <div className="pic" aria-hidden="true">{emoji}</div>;
  }

  return (
    <div className="pic has-photos">
      <div className="track" ref={ref} onScroll={onScroll}>
        {images.map((src, i) => (
          <button
            key={src}
            type="button"
            className="slide"
            onClick={() => onOpen(i)}
            aria-label={`${name} – ${fill(d, i + 1, images.length)}`}
          >
            <Image
              src={src}
              alt=""
              fill
              sizes="(max-width: 560px) 100vw, 320px"
              {...blurProps(blur, src)}
              {...(eager && i === 0 ? { loading: "eager", fetchPriority: "high" } : {})}
            />
          </button>
        ))}
      </div>
      {images.length > 1 && (
        <>
          <span className="count" aria-hidden="true">📷 {images.length}</span>
          <span className="dots" aria-hidden="true">
            {images.map((src, i) => <i key={src} className={i === index ? "on" : ""} />)}
          </span>
        </>
      )}
    </div>
  );
}

/** Full-screen photo viewer: swipe, arrow buttons, keyboard arrows, Esc or × to close. */
export function Lightbox({
  images,
  name,
  start,
  d,
  onClose,
  blur,
}: {
  images: string[];
  name: string;
  start: number;
  d: Dict;
  onClose: () => void;
  blur?: Record<string, string>;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { ref, index, onScroll, goTo } = useSlideIndex();

  useEffect(() => {
    const dlg = dialog.current;
    if (!dlg) return;
    if (!dlg.open) dlg.showModal();
    // jump to the photo that was tapped, without animating
    requestAnimationFrame(() => goTo(start, false));
    // No dlg.close() on cleanup: it fires "close" → onClose, which would shut the viewer
    // right after opening when React re-runs effects (Strict Mode). Unmounting removes it anyway.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once when opened
  }, []);

  const rtl = typeof document !== "undefined" && document.documentElement.dir === "rtl";
  const step = (dir: -1 | 1) => goTo(Math.min(images.length - 1, Math.max(0, index + dir)));

  return (
    <dialog
      ref={dialog}
      className="lightbox"
      aria-label={name}
      onClose={onClose}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") step(rtl ? -1 : 1);
        if (e.key === "ArrowLeft") step(rtl ? 1 : -1);
      }}
    >
      <div className="lb-track" ref={ref} onScroll={onScroll}>
        {images.map((src, i) => (
          <div key={src} className="lb-slide" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
            <Image
              src={src}
              alt={`${name} – ${fill(d, i + 1, images.length)}`}
              fill
              sizes="100vw"
              {...blurProps(blur, src)}
              {...(i === start ? { loading: "eager", fetchPriority: "high" } : {})}
            />
          </div>
        ))}
      </div>
      <p className="lb-count" aria-live="polite">{fill(d, index + 1, images.length)}</p>
      <button type="button" className="lb-x" aria-label={d.close} onClick={onClose} autoFocus>×</button>
      {images.length > 1 && (
        <>
          <button type="button" className="lb-nav prev" aria-label={d.prevPhoto} disabled={index === 0} onClick={() => step(-1)}>‹</button>
          <button type="button" className="lb-nav next" aria-label={d.nextPhoto} disabled={index === images.length - 1} onClick={() => step(1)}>›</button>
        </>
      )}
    </dialog>
  );
}

/** Blurred preview while the photo loads, if one was made when it was uploaded. */
function blurProps(blur: Record<string, string> | undefined, src: string) {
  const b = blur?.[src];
  return b ? ({ placeholder: "blur", blurDataURL: b } as const) : {};
}
