/**
 * GitHub Pages only serves files that exist, so this writes one HTML file per page into dist/
 * (dist/button.html answers at /button), plus the sitemap. Runs after both vite builds.
 */
import { readFileSync, rmSync, writeFileSync } from 'node:fs'
import { pagePaths, pageTitle, render, SITE_URL } from '../dist-ssr/entry-server.js'

const template = readFileSync('dist/index.html', 'utf-8')

const replaceOnce = (html, pattern, value) => {
  if (!pattern.test(html)) throw new Error(`prerender: ${pattern} is missing from index.html`)
  return html.replace(pattern, () => value)
}

const entities = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#x27;': "'" }
const decode = (text) => text.replace(/&(?:amp|lt|gt|quot|#x27);/g, (entity) => entities[entity])
const encode = (text) =>
  text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** The page's first paragraph, as plain text short enough for a search result. */
const describe = (body) => {
  const paragraph = body.match(/<\/h1>[\s\S]*?<p[^>]*>([\s\S]*?)<\/p>/)?.[1]
  if (!paragraph) return undefined
  // Blocks end with a space, so their words don't run together.
  const text = decode(paragraph.replace(/<\/?div[^>]*>/g, ' ').replace(/<[^>]+>/g, ''))
    .replace(/\s+/g, ' ')
    .trim()
  return encode(text.length <= 160 ? text : `${text.slice(0, 160).replace(/\s+\S*$/, '')}…`)
}

for (const path of pagePaths) {
  const body = render(path)
  if (!body.includes('<h1')) throw new Error(`prerender: ${path} rendered without a heading`)

  const url = SITE_URL + path
  let html = replaceOnce(template, /<div id="root"><\/div>/, `<div id="root">${body}</div>`)
  html = replaceOnce(html, /(?<=<link rel="canonical" href=")[^"]*/, url)
  html = replaceOnce(html, /(?<=property="og:url" content=")[^"]*/, url)
  if (path !== '/') {
    const title = encode(pageTitle(path))
    const description = describe(body)
    if (!description) throw new Error(`prerender: ${path} has no description`)
    html = replaceOnce(html, /(?<=<title>)[^<]*/, title)
    html = replaceOnce(html, /(?<=property="og:title" content=")[^"]*/, title)
    html = replaceOnce(html, /(?<=name="description"\s+content=")[^"]*/, description)
    html = replaceOnce(html, /(?<=property="og:description"\s+content=")[^"]*/, description)
  }
  writeFileSync(path === '/' ? 'dist/index.html' : `dist${path}.html`, html)
}

writeFileSync(
  'dist/sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pagePaths.map((path) => `  <url><loc>${SITE_URL}${path}</loc></url>`).join('\n')}
</urlset>
`,
)
rmSync('dist-ssr', { recursive: true })
console.log(`prerendered ${pagePaths.length} pages and sitemap.xml`)
