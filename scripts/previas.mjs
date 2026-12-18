// Gera dist/c/: uma página e uma imagem para cada pássaro com cada combinação de acessórios.
// A prévia de link (WhatsApp etc.) não roda o app nem vê o que vem depois do #, por isso tudo fica pronto aqui.
// Uso: node scripts/previas.mjs [pasta do build]
import { renderAsync } from '@resvg/resvg-js'
import { mkdir, writeFile } from 'node:fs/promises'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

const SITE = 'https://laurapdec.com/whistle/'
const TITULO = 'Vem aprender o canto dos pássaros comigo!'
const TEXTO = 'Aceite meu convite no Whistle: lições curtas para reconhecer as aves do Brasil pelo canto.'
const pasta = `${process.argv[2] ?? 'dist'}/c`

const vite = await createServer({ server: { middlewareMode: true, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } })
const { Passaro } = await vite.ssrLoadModule('/src/passaros.tsx')
const { codigoVisual, listaAves, listaItens, dadosItem } = await vite.ssrLoadModule('/src/nivel.ts')

const de = (lugar) => ['', ...listaItens.filter((i) => dadosItem(i).lugar === lugar)]
const visuais = listaAves.flatMap((ave) => de('cabeca').flatMap((cabeca) => de('rosto').flatMap((rosto) => de('pescoco').map((pescoco) => ({ ave, cabeca, rosto, pescoco })))))

function imagem(visual) {
  const ave = renderToStaticMarkup(createElement(Passaro, { visual, humor: 'canta' })).replace('<svg ', '<svg x="186" y="14" width="228" height="285" ')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="315" viewBox="0 0 600 315"><rect width="600" height="315" fill="#dcf3e3"/><ellipse cx="300" cy="330" rx="420" ry="62" fill="#23804a"/>${ave}</svg>`
}
const pagina = (codigo) => `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${TITULO}</title>
<meta name="robots" content="noindex"><meta name="description" content="${TEXTO}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Whistle"><meta property="og:title" content="${TITULO}"><meta property="og:description" content="${TEXTO}">
<meta property="og:url" content="${SITE}c/${codigo}.html"><meta property="og:image" content="${SITE}c/${codigo}.png"><meta property="og:image:type" content="image/png"><meta property="og:image:width" content="600"><meta property="og:image:height" content="315">
<meta name="twitter:card" content="summary_large_image">
<script>location.replace('../' + (location.hash.indexOf('#convite=') === 0 ? location.hash.split('~')[0] + '~${codigo}' : ''))</script></head>
<body><p><a href="../">Abrir o Whistle</a></p></body></html>
`
await mkdir(pasta, { recursive: true })
let bytes = 0, i = 0
await Promise.all(Array.from({ length: 8 }, async () => {
  while (i < visuais.length) {
    const v = visuais[i++], codigo = codigoVisual(v)
    const png = (await renderAsync(imagem(v), { font: { loadSystemFonts: false } })).asPng()
    bytes += png.length
    await Promise.all([writeFile(`${pasta}/${codigo}.png`, png), writeFile(`${pasta}/${codigo}.html`, pagina(codigo))])
  }
}))
await vite.close()
console.log(`${visuais.length} prévias de convite, ${(bytes / 1e6).toFixed(1)} MB`)
