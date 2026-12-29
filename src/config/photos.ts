/**
 * Real photos for the site. Every slot is empty until a real photo arrives (Angad, 2026-12-24: make the site
 * look less AI-made). Never put an AI-generated or stock "happy family" person here.
 *
 * To fill a slot: save the photo in public/media/photos/ (a JPG about 1600 px wide is plenty), then set `src`
 * to its path and write `alt` as a plain description of what is in the picture. A face photo of the attorney
 * needs the attorney's OK first.
 */
export interface Photo {
  src: string | null;
  alt: string;
  width: number;
  height: number;
}

export const PHOTOS = {
  /** Head-and-shoulders photo of the attorney who takes the free call. Shown on the home page and /book. */
  attorney: { src: null, alt: "", width: 1200, height: 1500 },
  /** The office or a street in St. Charles. Shown in the home page "how it works" band. */
  office: { src: null, alt: "", width: 1600, height: 1067 },
} satisfies Record<string, Photo>;

export type PhotoKey = keyof typeof PHOTOS;
