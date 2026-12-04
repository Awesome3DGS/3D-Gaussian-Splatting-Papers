// GitHub Pages has no SPA fallback: copy index.html to 404.html so deep links
// (e.g. /venue/2025-CVPR opened directly) still boot the app.
import fs from 'node:fs'

const dist = new URL('./dist/', import.meta.url)
const index = new URL('index.html', dist)
const notFound = new URL('404.html', dist)
fs.copyFileSync(index, notFound)
fs.writeFileSync(new URL('.nojekyll', dist), '')
console.log('postbuild: wrote dist/404.html and dist/.nojekyll')
