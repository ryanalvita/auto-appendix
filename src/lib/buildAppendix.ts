import {
  AlignmentType,
  Document,
  ImageRun,
  Packer,
  Paragraph,
  PageBreak,
  TextRun,
} from "docx";

// Same options as the original FastAPI service (paper size, image width, caption position).
export const PAPER_SIZES_CM = {
  A4: [21.0, 29.7],
  Letter: [21.6, 27.9],
  Legal: [21.6, 35.6],
} as const;

export type PaperSize = keyof typeof PAPER_SIZES_CM;
export type CaptionPosition = "top" | "bottom";
export type ImageKind = "png" | "jpg" | "gif" | "bmp";

export interface AppendixImage {
  /** Original file name, used for the caption (without extension). */
  name: string;
  data: Uint8Array;
  kind: ImageKind;
  /** Pixel size, used to keep the aspect ratio. */
  width: number;
  height: number;
}

export interface AppendixOptions {
  imageWidthCm: number; // 8 to 20
  paperSize: PaperSize;
  captionPosition: CaptionPosition;
}

export const DEFAULT_OPTIONS: AppendixOptions = {
  imageWidthCm: 15,
  paperSize: "A4",
  captionPosition: "bottom",
};

const PX_PER_CM = 96 / 2.54;
const TWIPS_PER_CM = 1440 / 2.54;
const MARGIN_CM = 2.54; // the page margin of the original python-docx template (1 inch)
const CAPTION_AND_SPACE_CM = 2; // room kept for the caption under (or over) a tall image

/** "Figure 1: my photo.final.png" becomes "Figure 1: my photo.final". */
export function captionText(index: number, fileName: string): string {
  const dot = fileName.lastIndexOf(".");
  const stem = dot > 0 ? fileName.slice(0, dot) : fileName;
  return `Figure ${index}: ${stem}`;
}

/** Display size in cm: the requested width, but never larger than the text area of the page. */
export function imageSizeCm(
  img: Pick<AppendixImage, "width" | "height">,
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

function caption(text: string): Paragraph {
  return new Paragraph({ style: "Caption", children: [new TextRun(text)] });
}

const pageBreak = () => new Paragraph({ children: [new PageBreak()] });

export function buildAppendixDocument(images: AppendixImage[], opts: AppendixOptions): Document {
  const [pageW, pageH] = PAPER_SIZES_CM[opts.paperSize];
  const children: Paragraph[] = [
    new Paragraph({ style: "Title", children: [new TextRun("Appendix")] }),
    pageBreak(),
  ];

  images.forEach((img, i) => {
    const text = captionText(i + 1, img.name);
    if (opts.captionPosition === "top") children.push(caption(text));

    const size = imageSizeCm(img, opts);
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [
          new ImageRun({
            type: img.kind,
            data: img.data,
            transformation: {
              width: Math.round(size.width * PX_PER_CM),
              height: Math.round(size.height * PX_PER_CM),
            },
          }),
        ],
      }),
    );

    if (opts.captionPosition === "bottom") children.push(caption(text));
    if (i < images.length - 1) children.push(pageBreak());
  });

  return new Document({
    creator: "Appendix",
    title: "Appendix",
    styles: {
      default: { document: { run: { font: "Calibri", size: 22 } } },
      paragraphStyles: [
        {
          id: "Title",
          name: "Title",
          basedOn: "Normal",
          next: "Normal",
          quickFormat: true,
          run: { size: 56, font: "Calibri Light" },
          paragraph: { spacing: { after: 240 } },
        },
        {
          id: "Caption",
          name: "caption",
          basedOn: "Normal",
          next: "Normal",
          quickFormat: true,
          run: { italics: true, size: 18, color: "44546A" },
          paragraph: { spacing: { before: 120, after: 200 } },
        },
      ],
    },
    sections: [
      {
        properties: {
          page: {
            size: { width: Math.round(pageW * TWIPS_PER_CM), height: Math.round(pageH * TWIPS_PER_CM) },
            margin: {
              top: Math.round(MARGIN_CM * TWIPS_PER_CM),
              bottom: Math.round(MARGIN_CM * TWIPS_PER_CM),
              left: Math.round(MARGIN_CM * TWIPS_PER_CM),
              right: Math.round(MARGIN_CM * TWIPS_PER_CM),
            },
          },
        },
        children,
      },
    ],
  });
}

export async function buildAppendixBlob(images: AppendixImage[], opts: AppendixOptions): Promise<Blob> {
  return Packer.toBlob(buildAppendixDocument(images, opts));
}
