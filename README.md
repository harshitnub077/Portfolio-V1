# Harshit Kudhial, portfolio

Personal site at [portfolio-ftw.vercel.app](https://portfolio-ftw.vercel.app). Next.js 15 (App Router), TypeScript, plain CSS.

```bash
npm install
npm run dev
```

## Where things live

| To change | Edit |
|---|---|
| Any text, project, job, award or link | `src/content/site.ts` |
| Colours, type and layout | `src/app/globals.css` (tokens at the top) |
| Small project drawings | `src/components/pictures.tsx` |
| Résumé | `public/Harshit-Kudhial-Resume.pdf` |
| Hero artwork | `public/art/` (`*-front.webp` is the cutout that sits in front of the name) |

## GitHub numbers

The page reads contributions and merged pull requests from GitHub and refreshes them hourly. If GitHub can't be reached it
falls back to `src/content/github.json`, which a daily workflow updates. Refresh it by hand with `node scripts/sync-github.mjs`.
Setting `GITHUB_TOKEN` is optional and only raises the rate limit.
