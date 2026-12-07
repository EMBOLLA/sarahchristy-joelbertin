"use client";

import { useRef, type ReactNode } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import type { MediaKey } from "@/lib/media";
import { MediaImage } from "@/components/media-image";

export type StoryChapter = Readonly<{
  id: string;
  photo: MediaKey;
  /** CSS object-position keeping faces in frame on narrow screens. */
  focus: string;
  kicker: string;
  title: string;
  body: string;
}>;

type OurStoryProps = Readonly<{ title: string; chapters: ReadonlyArray<StoryChapter> }>;

/**
 * Sticky photo background that changes with each chapter (cross-fade + slow push-in),
 * while the chapters scroll over it. A scroll-driven carousel: no autoplay, no arrows.
 */
export function OurStory({ title, chapters }: OurStoryProps): ReactNode {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = root.current;
      if (!section) return;
      const photos = gsap.utils.toArray<HTMLElement>("[data-story-photo]", section);
      const cards = gsap.utils.toArray<HTMLElement>("[data-story-card]", section);

      let current = 0;
      const show = (index: number): void => {
        if (index === current) return;
        current = index;
        photos.forEach((photo, i) => {
          gsap.to(photo, { autoAlpha: i === index ? 1 : 0, duration: 1.1, ease: "power2.out", overwrite: "auto" });
        });
      };

      gsap.set(photos, { autoAlpha: (i: number) => (i === 0 ? 1 : 0) });
      // The active chapter is read from live geometry rather than from precomputed trigger
      // positions: immune to the pinned sections above changing the layout.
      const tracker = ScrollTrigger.create({
        trigger: section,
        start: "top bottom",
        end: "bottom top",
        onUpdate: () => {
          // The photo follows the text being read: last card that has entered the lower third.
          const line = window.innerHeight * 0.65;
          const entered = cards.filter((card) => card.getBoundingClientRect().top < line).length;
          show(Math.max(0, entered - 1));
        },
      });

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Slow push-in across the whole section: the background never feels static.
        gsap.fromTo(photos, { scale: 1.12 }, { scale: 1, ease: "none", scrollTrigger: { trigger: section, start: "top bottom", end: "bottom top", scrub: true } });
        cards.forEach((card) => {
          gsap.from(card, { autoAlpha: 0, y: 40, duration: 1, ease: "power3.out", scrollTrigger: { trigger: card, start: "top 80%", once: true } });
        });
      });

      return () => {
        tracker.kill();
        mm.revert();
      };
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative" aria-labelledby="story-title">
      <div className="sticky top-0 h-svh overflow-hidden bg-[#2b2420]" aria-hidden>
        {chapters.map((chapter, index) => (
          <MediaImage
            key={chapter.id}
            data-story-photo
            name={chapter.photo}
            alt=""
            sizes="(max-aspect-ratio: 4/5) 160vw, 100vw"
            loading={index === 0 ? "eager" : "lazy"}
            className="absolute inset-0 size-full object-cover will-change-transform"
            style={{ objectPosition: chapter.focus }}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-b from-[rgb(30_22_18/0.15)] via-transparent to-[rgb(30_22_18/0.75)]" />
      </div>

      <div className="relative -mt-[100svh]">
        <div className="flex h-[70svh] items-start justify-center pt-16">
          <h2 id="story-title" className="font-script text-6xl text-[#faf6f0] drop-shadow-[0_2px_12px_rgb(0_0_0/0.45)] first-letter:text-[#e2c77a]">
            {title}
          </h2>
        </div>
        {chapters.map((chapter) => (
          <div key={chapter.id} className="flex min-h-svh items-end px-5 pb-[18svh] md:px-[6vw]">
            {/* Desktop: a side column, so the text never covers their faces (centred in the photos). */}
            <article
              data-story-card
              className="mx-auto w-full max-w-md md:mx-0 border border-[#e2c77a]/50 bg-[rgb(30_22_18/0.55)] p-6 text-[#faf6f0] backdrop-blur-sm"
            >
              <p className="text-xs tracking-[0.35em] text-[#e2c77a] uppercase">{chapter.kicker}</p>
              <h3 className="mt-1 font-script text-4xl first-letter:text-[#e2c77a]">{chapter.title}</h3>
              <p className="mt-3 leading-relaxed opacity-95">{chapter.body}</p>
            </article>
          </div>
        ))}
      </div>
    </section>
  );
}
