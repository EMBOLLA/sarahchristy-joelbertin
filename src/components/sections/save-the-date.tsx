"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { media } from "@/lib/media";
import { MediaImage } from "@/components/media-image";

type SaveTheDateProps = Readonly<{
  eyebrow: string;
  dateLabel: string;
  placeLabel: string;
  alt: string;
}>;

/** The written palms ("SAVE THE DATE" / "27.03.27") in the photo, normalised coordinates. */
const HANDS = { cx: 0.42, cy: 0.445, w: 0.38, h: 0.21 } as const;
/** object-position of the photo: keeps the hands in frame on narrow screens. */
const FOCUS = { x: 0.42, y: 0.44 } as const;

type Zoom = Readonly<{ origin: string; scale: number }>;

/** Where the hands land on screen under object-fit: cover, and how much to zoom to fill it. */
function zoomOnHands(width: number, height: number): Zoom {
  const { width: iw, height: ih } = media("save-the-date");
  const fit = Math.max(width / iw, height / ih);
  const dw = iw * fit;
  const dh = ih * fit;
  const left = (width - dw) * FOCUS.x;
  const top = (height - dh) * FOCUS.y;
  const ox = left + HANDS.cx * dw;
  const oy = top + HANDS.cy * dh;
  // Palms slightly bleed off the sides: the handwriting fills the screen.
  const scale = Math.min((width * 1.12) / (HANDS.w * dw), (height * 0.8) / (HANDS.h * dh), 3.2);
  return { origin: `${ox}px ${oy}px`, scale: Math.max(scale, 1.15) };
}

/**
 * Pinned scroll: the photo slowly zooms onto their palms, where they wrote the date themselves,
 * then the formal date fades in. The handwriting stays the hero of the section.
 */
export function SaveTheDate({ eyebrow, dateLabel, placeLabel, alt }: SaveTheDateProps): ReactNode {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = root.current;
      const photo = section?.querySelector<HTMLElement>("[data-photo]");
      const caption = section?.querySelector<HTMLElement>("[data-caption]");
      if (!section || !photo || !caption) return;

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        let zoom = zoomOnHands(section.clientWidth, section.clientHeight);
        gsap
          .timeline({
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: "+=180%",
              pin: true,
              scrub: 0.8,
              invalidateOnRefresh: true,
              onRefreshInit: () => {
                zoom = zoomOnHands(section.clientWidth, section.clientHeight);
              },
            },
          })
          .fromTo(
            photo,
            { scale: 1, transformOrigin: () => zoom.origin },
            { scale: () => zoom.scale, transformOrigin: () => zoom.origin, ease: "power1.inOut", duration: 3 },
          )
          .fromTo(caption, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 1, ease: "power2.out" }, 2.2)
          .to({}, { duration: 0.8 });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative h-svh overflow-hidden bg-[#d9d6cf]" aria-label={`${eyebrow} — ${dateLabel}`}>
      <MediaImage
        data-photo
        name="save-the-date"
        alt={alt}
        sizes="(max-aspect-ratio: 4/5) 180vw, 100vw"
        loading="lazy"
        className="absolute inset-0 size-full object-cover will-change-transform"
        style={{ objectPosition: `${FOCUS.x * 100}% ${FOCUS.y * 100}%` }}
      />
      <div
        data-caption
        className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[rgb(62_44_35/0.78)] via-[rgb(62_44_35/0.35)] to-transparent px-6 pt-24 pb-[calc(2.5rem+env(safe-area-inset-bottom))] text-center text-[#faf6f0]"
      >
        <p className="text-xs tracking-[0.4em] uppercase opacity-85">{eyebrow}</p>
        <p className="mt-2 font-script text-5xl leading-tight sm:text-6xl">{dateLabel}</p>
        <p className="mt-1 text-sm tracking-[0.25em] uppercase opacity-90">{placeLabel}</p>
      </div>
    </section>
  );
}
