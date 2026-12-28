"use strict";

const http = require("node:http");
const { readdirSync, readFileSync } = require("node:fs");
const path = require("node:path");

const port = Number(process.env.AUTOMAKEQUOTE_PORT || 4173);
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
};
const routes = new Map([
  ["/", "index.html"],
  ["/scan/", "scan/index.html"],
  ["/quote/", "quote/index.html"],
]);
for (const directory of ["scan", "scan/assets", "quote", "shared"]) {
  for (const entry of readdirSync(path.join(__dirname, directory), { withFileTypes: true })) {
    if (entry.isFile() && types[path.extname(entry.name)]) {
      const relative = `${directory}/${entry.name}`;
      routes.set(`/${relative}`, relative);
    }
  }
}

http.createServer((request, response) => {
  const pathname = new URL(request.url, "http://localhost").pathname;
  if (pathname === "/scan" || pathname === "/quote") {
    response.writeHead(302, { Location: `${pathname}/` }).end();
    return;
  }
  const relative = routes.get(pathname);
  if (!relative) {
    response.writeHead(404, { "Content-Type": types[".txt"] }).end("Không tìm thấy trang.");
    return;
  }
  response.writeHead(200, {
    "Content-Type": types[path.extname(relative)],
    "Cache-Control": "no-cache",
  }).end(readFileSync(path.join(__dirname, relative)));
}).listen(port, "127.0.0.1", () => {
  console.log(`AutoMakeQuote đang chạy tại http://127.0.0.1:${port}/`);
});
