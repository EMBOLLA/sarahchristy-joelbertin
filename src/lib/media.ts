import manifest from "@/config/media.json";

/**
 * Typed access to the pre-optimised images built by scripts/media/build_media.py.
 * Static WebP files, served as-is: no runtime image optimisation (and no Vercel quota).
 */
export type MediaKey = keyof typeof manifest;

export type MediaSource = Readonly<{
  src: string;
  srcSet: string;
  width: number;
  height: number;
}>;

export function media(key: MediaKey): MediaSource {
  const entry = manifest[key];
  const [w = 1, h = 1] = entry.aspect;
  const widths = [...entry.widths].sort((a, b) => a - b);
  const url = (width: number): string => `/media/${key}-${width}.webp`;
  const largest = widths.at(-1) ?? w;
  return {
    src: url(largest),
    srcSet: widths.map((width) => `${url(width)} ${width}w`).join(", "),
    width: largest,
    height: Math.round((largest * h) / w),
  };
}

/** Position of a hero layer in the original photo, as fractions [left, top, width, height]. */
export function heroBox(key: "hero/couple" | "hero/head-joel" | "hero/head-sarah"): readonly [number, number, number, number] {
  const [x = 0, y = 0, w = 0, h = 0] = manifest[key].box;
  return [x, y, w, h];
}

/** Backdrop colours sampled from the photo — the hero section extends the photo seamlessly. */
export const HERO_BACKDROP = manifest["hero/plate"].colors;
