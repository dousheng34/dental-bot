import http from "node:http";
import { readFile } from "node:fs/promises";
import { resolve, extname, normalize, sep } from "node:path";

const root = resolve(process.argv[2] ?? "site");
const port = Number(process.env.PORT ?? 8080);
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml" };

http.createServer(async (req, res) => {
  try {
    let p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname));
    if (p.endsWith(sep) || p === "/") p += "index.html";
    const file = resolve(root, "." + p);
    if (!file.startsWith(root + sep)) { res.writeHead(403).end("Forbidden"); return; }
    const data = await readFile(file);
    res.writeHead(200, { "Content-Type": types[extname(file)] ?? "application/octet-stream" }).end(data);
  } catch {
    res.writeHead(404).end("Not found");
  }
}).listen(port, () => console.log(`http://localhost:${port}  (${root})`));
