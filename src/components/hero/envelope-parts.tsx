import type { ReactNode } from "react";
import styles from "./envelope-hero.module.css";

/*
 * Envelope artwork. ViewBox 300×200 stretched to the envelope box; strokes use
 * non-scaling-stroke so edges stay hairline-thin at any size. Paper grain is an SVG
 * fractal noise clipped to the paper surfaces (no bitmap texture to download).
 */

function PaperGrain({ id, clipPath }: Readonly<{ id: string; clipPath: string }>): ReactNode {
  return (
    <>
      <filter id={id} x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" seed="7" stitchTiles="stitch" />
        <feColorMatrix values="0 0 0 0 0.36  0 0 0 0 0.29  0 0 0 0 0.22  0 0 0 0.14 0" />
      </filter>
      <rect width="300" height="200" filter={`url(#${id})`} clipPath={clipPath} />
    </>
  );
}

/** Pocket: two side flaps under a bottom flap, which casts a soft shadow upward. */
export function EnvelopeFront(): ReactNode {
  return (
    <svg className={styles.front} viewBox="0 0 300 200" preserveAspectRatio="none" aria-hidden>
      <defs>
        <linearGradient id="env-side-l" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#efe6d6" />
          <stop offset="1" stopColor="#e4d9c4" />
        </linearGradient>
        <linearGradient id="env-side-r" x1="1" y1="0" x2="0" y2="0">
          <stop offset="0" stopColor="#ece2cf" />
          <stop offset="1" stopColor="#e1d5bf" />
        </linearGradient>
        <linearGradient id="env-bottom" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#f7f0e4" />
          <stop offset="1" stopColor="#efe5d4" />
        </linearGradient>
        <filter id="env-lift" x="-10%" y="-30%" width="120%" height="140%">
          <feDropShadow dx="0" dy="-1.2" stdDeviation="1.6" floodColor="#5a4030" floodOpacity="0.22" />
        </filter>
        <clipPath id="env-pocket">
          <polygon points="0,0 150,112 300,0 300,200 0,200" />
        </clipPath>
      </defs>
      <polygon points="0,0 150,112 0,200" fill="url(#env-side-l)" />
      <polygon points="300,0 150,112 300,200" fill="url(#env-side-r)" />
      <polygon points="0,200 150,100 300,200" fill="url(#env-bottom)" filter="url(#env-lift)" />
      <PaperGrain id="env-grain" clipPath="url(#env-pocket)" />
      {/* Folded edges catch the light. */}
      <polyline
        points="0,200 150,100 300,200"
        fill="none"
        stroke="#fffaf1"
        strokeOpacity="0.8"
        strokeWidth="1"
        vectorEffect="non-scaling-stroke"
      />
      <polyline
        points="0,0 150,112 300,0"
        fill="none"
        stroke="#cdbfa6"
        strokeWidth="1"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

/** Closed flap (outside face), drawn over the pocket. */
export function EnvelopeFlap(): ReactNode {
  return (
    <svg viewBox="0 0 300 112" preserveAspectRatio="none" width="100%" height="100%" aria-hidden style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id="env-flap" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f3ebdd" />
          <stop offset="1" stopColor="#e9dfcc" />
        </linearGradient>
        <filter id="env-flap-grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" seed="3" stitchTiles="stitch" />
          <feColorMatrix values="0 0 0 0 0.36  0 0 0 0 0.29  0 0 0 0 0.22  0 0 0 0.14 0" />
        </filter>
        <clipPath id="env-flap-shape">
          <polygon points="0,0 300,0 150,112" />
        </clipPath>
      </defs>
      <polygon points="0,0 300,0 150,112" fill="url(#env-flap)" />
      <rect width="300" height="112" filter="url(#env-flap-grain)" clipPath="url(#env-flap-shape)" />
      <polyline points="0,0 150,112 300,0" fill="none" stroke="#d2c4ab" strokeWidth="1" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** Terracotta wax seal with the couple's monogram. */
export function WaxSeal({ monogram }: Readonly<{ monogram: string }>): ReactNode {
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden>
      <defs>
        <radialGradient id="seal-wax" cx="38%" cy="32%" r="75%">
          <stop offset="0" stopColor="#c8714a" />
          <stop offset="0.55" stopColor="#9a4426" />
          <stop offset="1" stopColor="#6d2a16" />
        </radialGradient>
        <filter id="seal-edge">
          <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed="11" />
          <feDisplacementMap in="SourceGraphic" scale="7" />
        </filter>
      </defs>
      <circle cx="50" cy="50" r="44" fill="url(#seal-wax)" filter="url(#seal-edge)" />
      <circle cx="50" cy="50" r="31" fill="none" stroke="#5e2414" strokeOpacity="0.55" strokeWidth="2" />
      <circle cx="50" cy="50" r="31" fill="none" stroke="#e8a67f" strokeOpacity="0.35" strokeWidth="0.8" transform="translate(-0.6 -0.6)" />
      <text
        x="50"
        y="59"
        textAnchor="middle"
        fontFamily="var(--font-script-face), cursive"
        fontSize="30"
        fill="#e2c77a"
        stroke="#5e2414"
        strokeOpacity="0.4"
        strokeWidth="0.6"
      >
        {monogram}
      </text>
    </svg>
  );
}
