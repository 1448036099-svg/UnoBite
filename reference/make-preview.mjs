// Build the local review file from Vite output. The production source stays unchanged.
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
const root = fileURLToPath(new URL('../', import.meta.url))
const read = name => readFileSync(join(root,'dist',name),'utf8')
let html = read('index.html')
const bundle = html.match(/<script[^>]*src="(\/assets\/[^"]+\.js)"[^>]*><\/script>/)
const style = html.match(/<link rel="stylesheet"[^>]*href="(\/assets\/[^"]+\.css)"[^>]*>/)
if (!bundle || !style) throw new Error('Expected one Vite script and style. Check dist/index.html.')
let js = read(bundle[1])
  .replaceAll('"/assets/', '"./public/assets/')
  .replaceAll('"/media/', '"./public/media/')
  .replaceAll('location.origin+location.pathname', '"https://unobite.zhuhuiling.chatgpt.site/"')
  .replace(/<\/script/gi, '<\\/script')
const css = read(style[1]).replace(/url\(["']?\/assets\/([^"')]+)["']?\)/g, (_,path) => {
  const mime = {ttf:'font/ttf',woff2:'font/woff2'}[path.split('.').pop()]
  if (!mime) return 'url("./public/assets/'+path+'")'
  const font = readFileSync(join(root,'public/assets',path))
  return 'url("data:'+mime+';base64,'+font.toString('base64')+'")'
})
html = html.replace(bundle[0], '').replace(style[0], () => '<style>'+css+'</style>')
  .replace(/<link rel="preload" as="font"[^>]*>/g, '')
  .replaceAll('href="/assets/', 'href="./public/assets/')
  .replace('</body>', () => '<script type="module">'+js+'\n</script></body>')
writeFileSync(join(root,'Preview.html'),html)
