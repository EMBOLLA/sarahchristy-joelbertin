"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { HERO_BACKDROP } from "@/lib/media";
import { MediaImage } from "@/components/media-image";
import { EnvelopeFlap, EnvelopeFront, WaxSeal } from "./envelope-parts";
import styles from "./envelope-hero.module.css";

type EnvelopeHeroProps = Readonly<{
  first: string;
  second: string;
  dateLabel: string;
  addressLabel: string;
  scrollHint: string;
  altCouple: string;
}>;

type Part = "back" | "front" | "couple" | "joel" | "sarah" | "flapClosed" | "flapOpen" | "seal" | "address" | "hint" | "stage";

type Geometry = Readonly<{
  /** Closed envelope: centred, readable size. */
  env: { x: number; y: number; scale: number };
  /** Couple hidden inside the closed envelope. */
  inside: { x: number; y: number; scale: number };
  /** Couple risen out of the closed envelope, before the envelope settles at the bottom. */
  risen: { x: number; y: number; scale: number };
}>;

/** Offsets (offsetLeft/Top…) ignore transforms: measurements stay valid mid-animation. */
function measure(section: HTMLElement, envelope: HTMLElement, couple: HTMLElement): Geometry {
  const vw = section.clientWidth;
  const vh = section.clientHeight;

  const closedWidth = Math.min(vw * 0.86, vh * 0.62, 480);
  const scale = closedWidth / envelope.offsetWidth;
  const envH = envelope.offsetHeight * scale;
  const envTop = vh * 0.48 - envH / 2;
  const env = {
    scale,
    x: vw / 2 - (envelope.offsetLeft + envelope.offsetWidth / 2),
    y: vh * 0.48 - (envelope.offsetTop + envelope.offsetHeight / 2),
  };

  // Couple transforms use a bottom-centre origin.
  const coupleCx = couple.offsetLeft + couple.offsetWidth / 2;
  const coupleBottom = couple.offsetTop + couple.offsetHeight;
  const at = (heightRatio: number, bottomRatio: number): { x: number; y: number; scale: number } => ({
    scale: (envH * heightRatio) / couple.offsetHeight,
    x: vw / 2 - coupleCx,
    y: envTop + envH * bottomRatio - coupleBottom,
  });

  return {
    env,
    // Fully under the closed flap / pocket.
    inside: at(0.78, 0.94),
    // Head and shoulders out; the cut stays well below the pocket's V (56%).
    risen: at(1.05, 0.7),
  };
}

export function EnvelopeHero({ first, second, dateLabel, addressLabel, scrollHint, altCouple }: EnvelopeHeroProps): ReactNode {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = root.current;
      if (!section) return;
      const part = (name: Part): HTMLElement => {
        const el = section.querySelector<HTMLElement>(`[data-part="${name}"]`);
        if (!el) throw new Error(`Hero part missing: ${name}`);
        return el;
      };
      const [back, front, couple] = [part("back"), part("front"), part("couple")];
      const envelope = [back, front];

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        section.dataset.state = "ready";
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        let geo = measure(section, back, couple);
        const g = (): Geometry => geo;

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "+=300%",
            pin: true,
            scrub: 0.9,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onRefreshInit: () => {
              geo = measure(section, back, couple);
            },
          },
        });

        tl.addLabel("closed")
          .fromTo(part("hint"), { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.6 }, 0)
          // 1. The seal lifts off.
          .fromTo(part("seal"), { autoAlpha: 1, scale: 1, rotate: 0 }, { autoAlpha: 0, scale: 1.25, rotate: 14, y: -12, duration: 0.9, ease: "power2.in" }, 0.2)
          // 2. The flap opens: outside face folds up, then the lined inside face rises.
          .fromTo(part("flapClosed"), { scaleY: 1, filter: "brightness(1)" }, { scaleY: 0, filter: "brightness(0.82)", duration: 1.1, ease: "power2.in" }, 0.9)
          .fromTo(part("flapOpen"), { scaleY: 0 }, { scaleY: 1, duration: 0.9, ease: "power2.out" }, 2)
          .fromTo(part("address"), { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.8 }, 2.6)
          // Envelope holds its closed position until the couple is out.
          .fromTo(
            envelope,
            { x: () => g().env.x, y: () => g().env.y, scale: () => g().env.scale },
            { x: () => g().env.x, y: () => g().env.y, scale: () => g().env.scale, duration: 0.01 },
            0,
          )
          // 3. The couple slides out…
          .fromTo(
            couple,
            { x: () => g().inside.x, y: () => g().inside.y, scale: () => g().inside.scale, transformOrigin: "50% 100%" },
            { x: () => g().risen.x, y: () => g().risen.y, scale: () => g().risen.scale, duration: 1.5, ease: "power1.inOut" },
            2.5,
          )
          // …then the envelope settles at the bottom while they rise to full size.
          .to(envelope, { x: 0, y: 0, scale: 1, duration: 2.4, ease: "power2.inOut" }, 4)
          .to(couple, { x: 0, y: 0, scale: 1, duration: 2.4, ease: "power2.inOut" }, 4)
          // 4. The two faces appear, as in the original photograph.
          .fromTo(part("joel"), { autoAlpha: 0, xPercent: -18, yPercent: -6, scale: 1.06 }, { autoAlpha: 1, xPercent: 0, yPercent: 0, scale: 1, duration: 1.8, ease: "power2.out" }, 5.6)
          .fromTo(part("sarah"), { autoAlpha: 0, xPercent: 22, scale: 1.06 }, { autoAlpha: 1, xPercent: 0, scale: 1, duration: 1.8, ease: "power2.out" }, 5.9)
          .addLabel("composed")
          .to({}, { duration: 1 });

        section.dataset.state = "ready";
        // Sober entrance of the closed envelope once the initial state is set.
        gsap.fromTo(part("stage"), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 1.2, ease: "power2.out", delay: 0.15 });
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  const monogram = `${first.charAt(0)}&${second.charAt(0)}`;

  return (
    <section
      ref={root}
      data-state="pending"
      className={styles.hero}
      style={{ background: `linear-gradient(180deg, ${HERO_BACKDROP.top}, ${HERO_BACKDROP.bottom})` }}
      aria-label={`${first} & ${second}`}
    >
      <MediaImage name="hero/plate" alt="" aria-hidden sizes="100vw" className={styles.plate} fetchPriority="high" />
      <div className={styles.melt} aria-hidden />

      <div data-part="stage" className={styles.stage}>
        <MediaImage
          data-part="joel"
          name="hero/head-joel"
          alt=""
          aria-hidden
          sizes="(max-aspect-ratio: 4/5) 76vw, 38svh"
          className={`${styles.head} ${styles.joel}`}
        />
        <MediaImage
          data-part="sarah"
          name="hero/head-sarah"
          alt=""
          aria-hidden
          sizes="(max-aspect-ratio: 4/5) 38vw, 21svh"
          className={`${styles.head} ${styles.sarah}`}
        />

        <div data-part="back" className={`${styles.envelope} ${styles.backGroup}`} aria-hidden>
          <div className={`${styles.back} ${styles.lining}`} />
          <div data-part="flapOpen" className={`${styles.flapOpen} ${styles.lining}`} />
        </div>

        <MediaImage
          data-part="couple"
          name="hero/couple"
          alt={altCouple}
          sizes="(max-aspect-ratio: 4/5) 80vw, 40svh"
          className={styles.couple}
          fetchPriority="high"
        />

        <div data-part="front" className={`${styles.envelope} ${styles.frontGroup}`}>
          <EnvelopeFront />
          <div data-part="address" className={styles.address}>
            <span className={styles.addressLabel}>{addressLabel}</span>
            <span className={styles.addressNames}>
              <b>{first.charAt(0)}</b>
              {first.slice(1)} <b>&</b> <b>{second.charAt(0)}</b>
              {second.slice(1)}
            </span>
            <span className={styles.addressDate}>{dateLabel}</span>
          </div>
          <div data-part="flapClosed" className={styles.flapClosed} aria-hidden>
            <EnvelopeFlap />
          </div>
          <div data-part="seal" className={styles.seal} aria-hidden>
            <WaxSeal monogram={monogram} />
          </div>
        </div>
      </div>

      <div data-part="hint" className={styles.hint} aria-hidden>
        <span>{scrollHint}</span>
        <span className={styles.hintLine} />
      </div>
    </section>
  );
}
