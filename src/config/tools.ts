// The list of all my tools, shared by every site. Edit it only in site-template, then run the
// sync (scripts/sync.mjs) to copy it to each site. Names use the words of the subdomain.
import { SITE } from "./site";

// The "More tools" menu and the footer list the others automatically, and skip this site.
export const TOOLS = [
  {
    name: "Windrose",
    href: "https://windrose.ryanalvita.com",
    description: "Wind rose plot generator from CSV",
  },
  {
    name: "Bank PDF to Sheet",
    href: "https://bankpdftosheet.ryanalvita.com",
    description: "PDF statements to spreadsheet",
  },
  {
    name: "Blood Test",
    href: "https://bloodtest.ryanalvita.com",
    description: "Track glucose, cholesterol and uric acid",
  },
  {
    name: "Appendix",
    href: "https://appendix.ryanalvita.com",
    description: "Images to a captioned MS Word appendix",
  },
  {
    name: "Medicine",
    href: "https://medicine.ryanalvita.com",
    description: "Track whether you take your medicine",
  },
  {
    name: "Pilih SMA",
    href: "https://pilihsma.ryanalvita.com",
    description: "Explore and compare SMA data",
  },
];

export const otherTools = TOOLS.filter(
  (t) => new URL(t.href).origin !== new URL(SITE.url).origin,
);
