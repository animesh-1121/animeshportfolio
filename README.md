# Animesh Tajne — portfolio

React 19 + TypeScript + Vite + Tailwind CSS v4, laid out the shadcn way (`src/components/ui`, `@/` alias, `components.json`).

```
npm install
npm run dev      # http://localhost:5173
npm run build    # static site in dist/
```

- `src/data/content.ts` — all copy, projects, wins, experience, Adrix results, certificates and gallery photos.
- `src/components/ui/` — `card-deal.tsx` (opening scroll section), `glass-folder-cards.tsx` (certifications), `reading-morph-card.tsx` (Adrix case studies).
- `src/components/sections/` — one file per home-page section. `src/pages/` — Home and the `/gallery` route.
- Add journey photos: drop them in `public/assets/gallery/` and add an entry to `gallery` in `content.ts`.
- `legacy/` — the previous plain HTML/CSS/JS version, kept for reference.
- `vercel.json` rewrites routes to `index.html` so `/gallery` works when deployed.
