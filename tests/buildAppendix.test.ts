import { describe, expect, it } from "vitest";
import JSZip from "jszip";
import { Packer } from "docx";
import { buildAppendixDocument, type AppendixImage } from "../src/lib/buildAppendix";
import { captionText, imageSizeCm } from "../src/lib/page";

// 1x1 PNG
const PNG = Uint8Array.from(
  atob("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==")
    .split("")
    .map((c) => c.charCodeAt(0)),
);
const img = (name: string, width = 100, height = 50): AppendixImage => ({ name, data: PNG, kind: "png", width, height });

async function docXml(images: AppendixImage[], opts = {}) {
  const doc = buildAppendixDocument(images, { imageWidthCm: 15, paperSize: "A4", captionPosition: "bottom", captionAlign: "left", ...opts });
  const zip = await JSZip.loadAsync(await Packer.toBuffer(doc));
  return zip.file("word/document.xml")!.async("string");
}

describe("captionText", () => {
  it("drops only the last extension", () => {
    expect(captionText(1, "plan view.png")).toBe("Figure 1: plan view");
    expect(captionText(2, "a.b.jpeg")).toBe("Figure 2: a.b");
    expect(captionText(3, "noext")).toBe("Figure 3: noext");
  });
});

describe("imageSizeCm", () => {
  it("uses the requested width and keeps the ratio", () => {
    const s = imageSizeCm({ width: 200, height: 100 }, { imageWidthCm: 15, paperSize: "A4", captionPosition: "bottom", captionAlign: "left" });
    expect(s.width).toBeCloseTo(15);
    expect(s.height).toBeCloseTo(7.5);
  });
  it("never exceeds the text width or page height", () => {
    const wide = imageSizeCm({ width: 100, height: 100 }, { imageWidthCm: 20, paperSize: "A4", captionPosition: "bottom", captionAlign: "left" });
    expect(wide.width).toBeLessThanOrEqual(15.92 + 1e-9);
    const tall = imageSizeCm({ width: 100, height: 1000 }, { imageWidthCm: 15, paperSize: "A4", captionPosition: "bottom", captionAlign: "left" });
    expect(tall.height).toBeLessThanOrEqual(29.7 - 5.08 - 2 + 1e-9);
  });
});

describe("document", () => {
  it("starts with the first figure, one break between figures and none at the end", async () => {
    const xml = await docXml([img("a.png"), img("b.png"), img("c.png")]);
    expect((xml.match(/w:type="page"/g) ?? []).length).toBe(2);
    expect(xml.indexOf('w:type="page"')).toBeGreaterThan(xml.indexOf("Figure 1: a"));
    expect(xml.lastIndexOf('w:type="page"')).toBeLessThan(xml.indexOf("Figure 3: c"));
    expect((xml.match(/<w:drawing>/g) ?? []).length).toBe(3);
  });
  it("puts the caption below or above the image", async () => {
    const bottom = await docXml([img("a.png")]);
    expect(bottom.indexOf("<w:drawing>")).toBeLessThan(bottom.indexOf("Figure 1: a"));
    const top = await docXml([img("a.png")], { captionPosition: "top" });
    expect(top.indexOf("Figure 1: a")).toBeLessThan(top.indexOf("<w:drawing>"));
  });
  it("aligns captions left, center or right", async () => {
    for (const align of ["left", "center", "right"]) {
      const xml = await docXml([img("a.png")], { captionAlign: align });
      const cap = xml.slice(xml.indexOf('w:val="Caption"'), xml.indexOf("Figure 1: a"));
      expect(cap).toContain(`<w:jc w:val="${align === "left" ? "left" : align}"`);
    }
  });
  it("uses the Caption style and the chosen paper size", async () => {
    const xml = await docXml([img("a.png")], { paperSize: "Letter" });
    expect(xml).toContain('<w:pStyle w:val="Caption"');
    expect(xml).toContain('<w:pgSz w:w="12246" w:h="15817"');
  });
});
