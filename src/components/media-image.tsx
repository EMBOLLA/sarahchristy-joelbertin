import type { ComponentProps, ReactNode } from "react";
import { media, type MediaKey } from "@/lib/media";

type MediaImageProps = Readonly<
  { name: MediaKey; alt: string; sizes: string } & Omit<ComponentProps<"img">, "src" | "srcSet" | "alt" | "sizes">
>;

/**
 * <img> over pre-optimised WebP variants (responsive srcset, intrinsic size to avoid layout shift).
 * A raw <img> on purpose: GSAP animates these elements directly, and the files are already optimised.
 */
export function MediaImage({ name, alt, sizes, ...props }: MediaImageProps): ReactNode {
  const source = media(name);
  return (
    // eslint-disable-next-line @next/next/no-img-element -- pre-optimised static WebP, animated by GSAP
    <img
      src={source.src}
      srcSet={source.srcSet}
      sizes={sizes}
      width={source.width}
      height={source.height}
      alt={alt}
      decoding="async"
      {...props}
    />
  );
}
