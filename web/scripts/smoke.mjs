// Visual smoke test: loads key routes in headless Chrome and saves screenshots
// plus any console errors. Usage: node scripts/smoke.mjs [baseUrl] [outDir]
import fs from 'node:fs'
import path from 'node:path'
import puppeteer from 'puppeteer-core'

const base = process.argv[2] ?? 'http://localhost:5173'
const out = path.resolve(process.argv[3] ?? 'tmp/shots')
fs.mkdirSync(out, { recursive: true })

const chrome = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const browser = await puppeteer.launch({ executablePath: chrome, headless: 'new', args: ['--no-sandbox'] })
const page = await browser.newPage()
await page.setViewport({ width: 1440, height: 960 })

const errors = []
page.on('console', (m) => m.type() === 'error' && errors.push(`[console] ${m.text()}`))
page.on('pageerror', (e) => errors.push(`[pageerror] ${e.message}`))

const routes = [
  ['home', '/'],
  ['venue-cvpr2025', '/venue/2025-CVPR'],
  ['paper', '/paper/2308.04079'],
  ['changelog', '/changelog'],
  ['files', '/files/2026-CVPR'],
  ['archive', '/archive/202510'],
  ['source', '/venue/2025-CVPR?'],
]

for (const [name, route] of routes) {
  await page.goto(base + route, { waitUntil: 'networkidle2', timeout: 60000 })
  await new Promise((r) => setTimeout(r, 600))
  await page.screenshot({ path: path.join(out, `${name}.png`), fullPage: false })
  const title = await page.title()
  const text = await page.evaluate(() => document.body.innerText.slice(0, 200).replace(/\n+/g, ' | '))
  console.log(name, '|', title, '|', text)
}

// markdown source view
await page.goto(base + '/files', { waitUntil: 'networkidle2' })
await new Promise((r) => setTimeout(r, 800))
await page.screenshot({ path: path.join(out, 'readme-source.png') })
const mdLen = await page.evaluate(() => document.querySelector('.md-body')?.innerText.length ?? 0)
console.log('readme-source md chars:', mdLen)

console.log('errors:', errors.length ? errors : 'none')
await browser.close()
