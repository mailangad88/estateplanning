import type { ReactNode } from "react";
import { PHOTOS, type PhotoKey } from "@/config/photos";

/**
 * A spot for a real photo. Until the photo is set in src/config/photos.ts it shows `fallback`, plain content
 * that stands on its own, so the page looks finished either way. Never fill it with an AI-made picture.
 */
export function PhotoSlot({ name, fallback, caption, className = "" }: { name: PhotoKey; fallback: ReactNode; caption?: ReactNode; className?: string }) {
  const p = PHOTOS[name];
  if (!p.src) return <div className={`photo-slot photo-slot--empty ${className}`} data-photo-slot={name}>{fallback}</div>;
  return (
    <figure className={`photo-slot ${className}`} data-photo-slot={name}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={p.src} alt={p.alt} width={p.width} height={p.height} decoding="async" />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
