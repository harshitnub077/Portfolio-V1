# Harshit Kudhial, portfolio

Personal site at [portfolio-ftw.vercel.app](https://portfolio-ftw.vercel.app). Next.js 15 (App Router), TypeScript, plain CSS, GSAP, Lenis and raw WebGL.

```bash
npm install
npm run dev
```

## Where things live

| To change | Edit |
|---|---|
| Any text, project, job, award or link | `src/content/site.ts` |
| Colours, type and layout | `src/app/globals.css` (tokens at the top) |
| Scroll choreography (GSAP) | `src/components/home-motion.tsx`, in page order |
| Particle scene (WebGL) | `src/components/stage.tsx`; the shapes are in `src/lib/shapes.ts` |
| Menu, page curtain, smooth scroll | `src/components/shell.tsx` |
| Small project drawings | `src/components/pictures.tsx` |
| Résumé | `public/Harshit-Kudhial-Resume.pdf` |

The samurai is `public/art/samurai.bin`, 26,000 points sampled from the artwork by `node scripts/samurai-points.mjs`.
With "reduce motion" switched on, nothing is pinned or animated and every section is simply readable.

## GitHub numbers

The page reads contributions and merged pull requests from GitHub and refreshes them hourly. If GitHub can't be reached it
falls back to `src/content/github.json`, which a daily workflow updates. Refresh it by hand with `node scripts/sync-github.mjs`.
Setting `GITHUB_TOKEN` is optional and only raises the rate limit.
