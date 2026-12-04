# 3D Gaussian Splatting Papers — Web Viewer

Static React front-end that renders the repository's Markdown (README, yearly venue
documents, `abs/` abstracts, archive snapshots, Changelog) as a browsable site.

## How it works

`scripts/build-data.mjs` parses the repository markdown into JSON under `src/data/`
(git-ignored). The site is a single page: one paper list, filtered by the tags in the
left rail (year / venue / archive), with the header search filtering the same list. `prebuild` runs it automatically, so `npm run build` always reflects the
current markdown.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # prebuild -> data, then vite build, then postbuild (404.html + .nojekyll)
npm run preview
```

`scripts/smoke.mjs` loads key routes in headless Chrome and saves screenshots to
`tmp/shots` (needs `CHROME_PATH` or Chrome at the default Windows path).

## Deployment

`.github/workflows/deploy-web.yml` builds the site on every push to `main` that touches
papers or `web/`, and publishes `web/dist` to GitHub Pages. Enable **Settings → Pages →
Source: GitHub Actions** once in the repository.
