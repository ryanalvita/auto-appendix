// Page maths shared by the document builder and the page preview. No dependencies, so the
// preview does not need to load the (large) docx library.

// Same options as the original FastAPI service (paper size, image width, caption position).
export const PAPER_SIZES_CM = {
  A4: [21.0, 29.7],
  Letter: [21.6, 27.9],
  Legal: [21.6, 35.6],
} as const;

export type PaperSize = keyof typeof PAPER_SIZES_CM;
export type CaptionPosition = "top" | "bottom";
export type CaptionAlign = "left" | "center" | "right";

export interface AppendixOptions {
  imageWidthCm: number; // 8 to 20
  paperSize: PaperSize;
  captionPosition: CaptionPosition;
  captionAlign: CaptionAlign; // relative to the text area of the page
}

export const MARGIN_CM = 2.54; // the page margin of the original python-docx template (1 inch)
export const CAPTION_AND_SPACE_CM = 2; // room kept for the caption under (or over) a tall image

/** "Figure 1: my photo.final.png" becomes "Figure 1: my photo.final". */
export function captionText(index: number, fileName: string): string {
  const dot = fileName.lastIndexOf(".");
  const stem = dot > 0 ? fileName.slice(0, dot) : fileName;
  return `Figure ${index}: ${stem}`;
}

/** Display size in cm: the requested width, but never larger than the text area of the page. */
export function imageSizeCm(
  img: { width: number; height: number },
  opts: AppendixOptions,
): { width: number; height: number } {
  const [pageW, pageH] = PAPER_SIZES_CM[opts.paperSize];
  const maxW = pageW - 2 * MARGIN_CM;
  const maxH = pageH - 2 * MARGIN_CM - CAPTION_AND_SPACE_CM;
  const ratio = img.height / img.width;
  let width = Math.min(opts.imageWidthCm, maxW);
  let height = width * ratio;
  if (height > maxH) {
    height = maxH;
    width = height / ratio;
  }
  return { width, height };
}
