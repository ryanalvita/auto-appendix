import { SITE } from "../config/site";

export interface FAQItem {
  /** Used as the anchor, for example /faq/#feedback. */
  id?: string;
  q: string;
  /** Plain text. Used for the FAQPage structured data and as the visible answer. */
  a: string;
  /** Optional rich HTML shown instead of `a` (lists, links). Keep it equivalent to `a`. */
  body?: string;
  cta?: { label: string; href: string };
}

// One list feeds the home FAQ, the /faq page and the FAQPage structured data.
export const FAQ_ITEMS: FAQItem[] = [
  {
    id: "what-does-it-do",
    q: "What does Appendix do?",
    a: "It turns a set of images into an MS Word (.docx) file. Every image gets its own page with a caption such as Figure 1: file name.",
  },
  {
    id: "one-image-per-page",
    q: "How do I put each image on its own page in Word?",
    a: "Add your images here and download the file. Each figure is followed by a page break, so every image starts on a new page. Doing this by hand in MS Word means inserting each picture, adding a caption and a page break for every one, which gets slow with many images.",
  },
  {
    id: "captions",
    q: "How are the captions made?",
    a: "Each caption is Figure, a running number, a colon and the file name without its extension. A file named RP8S plan view.png becomes Figure 1: RP8S plan view, so rename your files before adding them. The figures follow the order of the list, which you can change by dragging an image by its handle. Captions use the Caption style in MS Word, so you can restyle them all at once.",
  },
  {
    id: "privacy",
    q: "Are my images uploaded?",
    a: "No. The MS Word file is built in your browser and your images never leave your device. To check, open your browser's developer tools, look at the Network tab and create a file: no image is sent anywhere.",
  },
  {
    id: "settings",
    q: "Which paper sizes and image widths can I use?",
    a: "A4, Letter and Legal. Image width runs from 8 to 20 cm and the caption can go above or below the image, aligned left, center or right. An image is never made wider than the text area of the page or taller than one page.",
  },
  {
    id: "formats",
    q: "Which image formats work?",
    a: "PNG, JPG, GIF and BMP are added as they are. Other image types your browser can open, such as WebP, are converted to PNG first.",
  },
  {
    id: "ocr",
    q: "Does it convert the text in an image to Word text (OCR)?",
    a: "No. Images are placed in the document as pictures. It does not read or extract any text from them.",
  },
  {
    id: "pdf",
    q: "Can I get a PDF?",
    a: "Not directly. Open the MS Word file and use File > Save As > PDF.",
  },
  {
    id: "feedback",
    q: "How do I send feedback or report a bug?",
    a: "Open an issue on GitHub, or send an email. Feature ideas are welcome too.",
    cta: { label: "Open an issue on GitHub", href: SITE.links.issues },
  },
  {
    id: "support",
    q: "How can I support this project?",
    a: "The tool stays free and ad-free. If it saved you time, you can buy me a coffee or share it with a colleague.",
    cta: { label: "Buy me a coffee", href: SITE.links.coffee },
  },
];
