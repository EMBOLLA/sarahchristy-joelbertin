import "server-only";
import QRCode from "qrcode";

const INK = "#3E2C23";
const IVORY = "#FAF6F0";

/** Single source for the QR target: the PDF and the on-screen ticket must encode the same URL. */
export function checkUrlFor(origin: string, publicCode: string): string {
  return new URL(`/check/${encodeURIComponent(publicCode)}`, origin).toString();
}

/** Origin as seen by the visitor (behind Vercel's proxy: forwarded headers). */
export function originFromHeaders(headers: Headers): string {
  const host = headers.get("x-forwarded-host") ?? headers.get("host") ?? "localhost:3000";
  const proto = headers.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

export function qrPng(url: string): Promise<Buffer> {
  return QRCode.toBuffer(url, { errorCorrectionLevel: "M", margin: 1, width: 600, color: { dark: INK, light: IVORY } });
}

/** Inline SVG for the on-screen ticket (crisp at any zoom, no extra request). */
export function qrSvg(url: string): Promise<string> {
  return QRCode.toString(url, { type: "svg", errorCorrectionLevel: "M", margin: 1, color: { dark: INK, light: IVORY } });
}
