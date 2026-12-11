// Everything that changes from one site to the next lives in this file.
// Copy the template, edit this file and src/data/faq.ts, and you are done.

export const SITE = {
  name: "Appendix",
  url: "https://appendix.ryanalvita.com", // no trailing slash
  title: "Images to Word Appendix: one figure per page with captions",
  description:
    "Turn images into a Word appendix with one figure per page and a caption from each file name. Free, runs in your browser, nothing is uploaded.",

  // The single number that sets the accent color of the whole site (OKLCH hue, 0 to 360).
  // 317 = purple (the portfolio). Examples: 250 blue, 160 green, 60 amber, 20 red.
  accentHue: 235,
  // Optional chroma multiplier (default 1). Use about 0.5 for a grey-blue accent.
  accentChroma: 0.55,

  // Main navigation, left to right. "More tools" and the theme toggle are added by the header.
  // Add a link such as { label: "Log", href: "/log/" } when the tool lives on its own page.
  nav: [
    { label: "Home", href: "/" },
    { label: "FAQ", href: "/faq/" },
  ],

  hero: {
    eyebrow: "Free Word appendix maker",
    headlineBefore: "Turn your images into a captioned ",
    headlineHighlight: "Word appendix",
    headlineAfter: ".",
    subtitle:
      "Add your images and get a Word file with one figure per page and a caption from each file name. It runs in your browser, so nothing is uploaded.",
    primaryCta: { label: "Add images", href: "#tool" },
    secondaryCta: { label: "How it works", href: "#how-it-works" },
  },

  author: {
    name: "Ryan Alvita",
    url: "https://ryanalvita.com",
  },

  links: {
    issues: "https://github.com/ryanalvita/auto-appendix/issues",
    coffee: "https://buymeacoffee.com/ryanalvita",
    email: "mailto:ryanalvita@gmail.com",
  },
};

// Every tool you build. The "More tools" menu and the footer list the
// others automatically, and skip the one whose URL matches SITE.url.
export const TOOLS = [
  {
    name: "Appendix",
    href: "https://appendix.ryanalvita.com",
    description: "Images to a captioned Word appendix",
  },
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
    name: "Blood Test Log",
    href: "https://bloodtest.ryanalvita.com",
    description: "Track glucose, cholesterol and uric acid",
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
