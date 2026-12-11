# Appendix

Turn images into a Word (.docx) appendix: an "Appendix" title page, then one figure per page with a
caption "Figure N: file name". Static site (Astro), the file is built in the browser and nothing is uploaded.

Live at https://appendix.ryanalvita.com

## Develop

```bash
npm install
npm run dev      # local preview
npm test         # unit tests for the document builder
npm run build    # static site in dist/
npm run verify   # SEO and structure checks on dist/
```

The document logic is in `src/lib/buildAppendix.ts`, the browser image handling in `src/lib/prepareImages.ts`.
Site settings and copy: `src/config/site.ts`, `src/data/faq.ts`. Shared design comes from `site-template`.
