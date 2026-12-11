import { SITE } from "../config/site";
import { oklchToHex } from "../lib/color";

// The tab icon is generated from the accent, so it always matches the site color.
export function GET() {
  const fill = oklchToHex(0.628, 0.199 * ((SITE as { accentChroma?: number }).accentChroma ?? 1), SITE.accentHue);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="16" r="12" fill="${fill}"/></svg>\n`;
  return new Response(svg, { headers: { "Content-Type": "image/svg+xml" } });
}
