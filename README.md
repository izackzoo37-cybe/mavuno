# Mavuno Maize Flour — Corporate Website

A production-ready React + TypeScript + Vite + Tailwind CSS website for Mavuno Maize Flour.

## Getting started

```bash
npm install
npm run dev       # local development at http://localhost:5173
npm run build     # production build to /dist
npm run preview   # preview the production build locally
npm run lint      # oxlint
```

## Project structure

```
src/
  assets/       brand image assets (logo, product photo)
  components/   reusable UI components
  data/         all editable business content (see below)
  pages/        one file per route
```

## Editing content

All business content lives in `src/data/*.ts` — no content is hardcoded inside
JSX. Update these files as the client supplies verified information:

- `siteConfig.ts` – brand name, slogan, nav links, site URL
- `productInfo.ts` – product facts, manufacturer details, the site-wide
  "Why Mavuno" cards, the Product-page "Why Mavuno?" features, and
  `productSizes` (the two real 1kg/2kg packs shown on the Product page)
- `nutritionInfo.ts` – nutrition table values (per 100 g)
- `manufacturingProcess.ts` – the 10 manufacturing process stages
- `companyInfo.ts` – About Us copy and the manufacturing overview
- `siteConfig.ts` – `primaryNavLinks` (8 items, header) vs `navLinks` (9
  items incl. Contact, used by the footer sitemap); `overlayHeaderRoutes`
  lists every page whose top section is a full-bleed photo (currently Home,
  About, Recipes, Manufacturing, Quality & Nutrition) so the header starts
  transparent and turns solid on scroll
- `heroSlides.ts` – the 6 homepage hero slides (badge, heading, description,
  CTAs, background image and focal point). Add, remove or reorder slides here
- `contactInfo.ts` – phone, WhatsApp, emails, address, social links (rendered
  as icon links in the footer via `SocialIcons.tsx`)
- `whereToBuy.ts` – the Retail and Wholesale content blocks on the Where to Buy
  page
- `locations.ts` – retailer/distributor locations (currently empty)
- `recipes.ts` – all six official Mavuno recipes (title, description, image,
  category, ingredients, instructions, totalTime, servings). `prepTime` and
  `cookTime` are optional extra fields for future use
- `news.ts` – news/event articles: long-form features (`body`, `gallery`,
  `closing`) and video items (`video`, `videoPoster`, `learnMoreLink`)

- `legal.ts` – Privacy Policy and Terms & Conditions content

Any remaining field marked `[CLIENT TO PROVIDE]` or `[CLIENT VERIFICATION
REQUIRED]` should be replaced once the client confirms the real information. No
company history, certifications, statistics, or contact details have been
invented.

## Still required before launch

- Certification numbers/validity and supporting documents — certification
  content was removed from the Quality & Nutrition page per request; if the
  KEBS mark should be reinstated once verified, it will need a new home
  (e.g. the About or Manufacturing page)
- A Google Maps share/embed link for the Njiru premises
  (`contactInfo.googleMapsUrl` is currently empty and the map block is hidden)
- Confirmation that all six social accounts (@mavunomaizeflour) are live — the
  links are wired up and will 404 on any platform where the account is not yet
  created
- A connected form/email service for the contact form (currently a stub that
  correctly reports it is not yet connected to a backend)
- Full ingredients and preparation steps for the three official recipes
- Retailer/distributor locations, and further news/events content
- Specific facility details and production figures, which are deliberately
  omitted from the About page until the company confirms them
- Higher-resolution product photography if available
- The advertisement video in `public/videos/` is ~28 MB. Consider compressing
  it or serving it from a video host before launch for faster page loads

## SEO and Google indexing

- `npm run build` pre-renders every page to static HTML (`scripts/prerender.mjs`)
  so Google and link previews see full content and tags without JavaScript.
  It also writes `dist/sitemap.xml`.
- When you add a page: add its `<Route>` in `src/App.tsx` **and** its entry in
  the `routes` list in `scripts/prerender.mjs`, and give it an `<SEO>` block.
- The site's address is `siteUrl` in `src/data/siteConfig.ts`
  (`https://mavunomaizeflour.co.ke`, no `www`). Canonicals, sitemap and
  structured data all come from it.
- Business details for Google (address, phone, emails, social profiles) live in
  `src/data/structuredData.ts`.
- `public/_redirects` sends `www.` to the main domain and serves a real 404
  for unknown addresses on Netlify.
