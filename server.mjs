import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
const port = Number(process.env.PORT) || 4176
createServer(async (req, res) => {
  if (!['/', '/index.html'].includes(req.url.split('?')[0])) {
    res.writeHead(404)
    res.end()
    return
  }
  try {
    const page = await readFile(new URL('./dist/index.html', import.meta.url))
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' })
    res.end(page)
  } catch {
    res.writeHead(503)
    res.end('Build with npm run build')
  }
}).listen(port, '127.0.0.1', () => console.log('Keyfolio on http://127.0.0.1:' + port))
