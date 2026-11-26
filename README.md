# Keshav Goel · Portfolio

Personal portfolio built with React, Vite, Tailwind CSS and Lucide icons.

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

## Deploy

Import this repository on [vercel.com](https://vercel.com). Vercel detects Vite automatically (build command `npm run build`, output `dist`). Every push to `main` redeploys the site.

## Editing content

All text lives in the data arrays at the top of `src/App.jsx`: `EXPERIENCE`, `PROJECTS`, `JOURNEY`, `SKILLS`, `CERTS` and `ACHIEVEMENTS`. Images are in `src/assets/`.

To link per-project repositories, add `repo: 'https://github.com/...'` to a project and use it in `ProjectPanel` in place of `LINKS.github`.
