import {
  AlignmentType,
  Document,
  ImageRun,
  Packer,
  Paragraph,
  PageBreak,
  TextRun,
} from "docx";

import { PAPER_SIZES_CM, MARGIN_CM, captionText, imageSizeCm, type AppendixOptions } from "./page";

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

const PX_PER_CM = 96 / 2.54;
const TWIPS_PER_CM = 1440 / 2.54;

const ALIGNMENT = { left: AlignmentType.LEFT, center: AlignmentType.CENTER, right: AlignmentType.RIGHT } as const;

const pageBreak = () => new Paragraph({ children: [new PageBreak()] });

export function buildAppendixDocument(images: AppendixImage[], opts: AppendixOptions): Document {
  const [pageW, pageH] = PAPER_SIZES_CM[opts.paperSize];
  const children: Paragraph[] = [];

  images.forEach((img, i) => {
    const text = captionText(i + 1, img.name);
    const caption = () =>
      new Paragraph({ style: "Caption", alignment: ALIGNMENT[opts.captionAlign], children: [new TextRun(text)] });
    if (opts.captionPosition === "top") children.push(caption());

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

    if (opts.captionPosition === "bottom") children.push(caption());
    if (i < images.length - 1) children.push(pageBreak());
  });

  return new Document({
    creator: "Appendix",
    title: "Appendix",
    styles: {
      default: { document: { run: { font: "Calibri", size: 22 } } },
      paragraphStyles: [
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
