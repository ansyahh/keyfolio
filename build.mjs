import { mouseAssets } from './packMice.mjs'
import { build } from 'esbuild'
import { readFileSync as read, writeFileSync as write, mkdirSync, watch } from 'node:fs'
const dev = process.argv.includes('--watch')
async function compile() {
  const res = await build({
    plugins: [mouseAssets],
    entryPoints: ['src/main.jsx'],
    bundle: true,
    write: false,
    minify: true,
    format: 'iife',
    target: ['es2020'],
    define: { 'process.env.NODE_ENV': '"production"' },
    loader: {
      '.png': 'dataurl',
      '.webp': 'dataurl',
      '.jpg': 'dataurl',
      '.woff2': 'dataurl',
      '.mp3': 'dataurl',
    },
    legalComments: 'inline',
    outdir: 'dist',
  })
  const file = (ext) => res.outputFiles.find((f) => f.path.endsWith(ext)).text
  const css = file('.css')
  const licenses = ['lenis', 'react', 'react-dom', 'scheduler', 'three']
    .map((name) => name + '\n' + read('node_modules/' + name + '/LICENSE', 'utf8'))
    .join('\n')
  const js = file('.js').replace(/<\/script/gi, '<\\/script')
  const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Keyfolio — Gear Collection</title>
<meta name="theme-color" content="#f6f4ee"><meta name="description" content="Browse mechanical keyboards and gaming mice by brand. Compare colorways, explore the parts in 3D and try switch sound demos.">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='5'/%3E%3Cpath fill='ivory' d='M6 6h20v18zM6 11l15 15H6z'/%3E%3C/svg%3E">
<style>${css}</style></head><body><div id="root"></div><noscript>Enable JavaScript to explore the keyboard.</noscript><script>${js}</script>
<!-- ${read('assets/OFL.txt', 'utf8')}
${licenses}
GSAP | https://gsap.com/standard-license/
Illustrative CC0 sounds | Freesound 766633 StavSounds, 627647 alpinemesh, 378083 bigmonmulgrew -->
</body></html>`
  mkdirSync('dist', { recursive: true })
  write('dist/index.html', html)
  console.log('Built self-contained Keyfolio page', html.length)
}
await compile()
if (dev) {
  await import('./server.mjs')
  let timer
  watch('src', { recursive: true }, () => {
    clearTimeout(timer)
    timer = setTimeout(() => compile().catch(console.error), 100)
  })
}
