const http = require("http");

const targetOrigin = "https://influential-amethyst-n2z-draft.caffeine.xyz";
const port = Number(process.env.PORT || 5000);

function copyHeaders(sourceHeaders = {}) {
  const headers = {};

  for (const [key, value] of Object.entries(sourceHeaders)) {
    if (typeof value !== "undefined") {
      headers[key] = value;
    }
  }

  return headers;
}

function filterRequestHeaders(headers) {
  const blocked = new Set([
    "host",
    "connection",
    "content-length",
    "accept-encoding",
  ]);

  const next = {};

  for (const [key, value] of Object.entries(headers)) {
    if (!blocked.has(key.toLowerCase())) {
      next[key] = value;
    }
  }

  return next;
}

async function proxyRequest(req, res) {
  const incomingUrl = new URL(req.url, `http://${req.headers.host || "localhost"}`);

  if (incomingUrl.pathname === "/api/health") {
    const body = JSON.stringify({
      status: "ok",
      mirrored_from: targetOrigin,
    });

    res.writeHead(200, {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Length": Buffer.byteLength(body),
    });
    res.end(body);
    return;
  }

  const upstreamUrl = new URL(incomingUrl.pathname + incomingUrl.search, targetOrigin);
  const method = req.method || "GET";
  const requestHeaders = filterRequestHeaders(req.headers);

  const requestInit = {
    method,
    headers: requestHeaders,
    redirect: "manual",
  };

  if (!["GET", "HEAD"].includes(method)) {
    const chunks = [];

    for await (const chunk of req) {
      chunks.push(chunk);
    }

    requestInit.body = chunks.length ? Buffer.concat(chunks) : undefined;
  }

  const upstreamResponse = await fetch(upstreamUrl, requestInit);
  const responseHeaders = copyHeaders(Object.fromEntries(upstreamResponse.headers.entries()));

  delete responseHeaders["content-encoding"];
  delete responseHeaders["transfer-encoding"];

  const arrayBuffer = await upstreamResponse.arrayBuffer();
  const body = Buffer.from(arrayBuffer);

  responseHeaders["content-length"] = String(body.length);

  res.writeHead(upstreamResponse.status, responseHeaders);

  if (method === "HEAD") {
    res.end();
    return;
  }

  res.end(body);
}

const server = http.createServer((req, res) => {
  proxyRequest(req, res).catch((error) => {
    const body = JSON.stringify({
      message: "Mirror proxy error",
      error: error.message,
    });

    res.writeHead(502, {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Length": Buffer.byteLength(body),
    });
    res.end(body);
  });
});

server.listen(port, () => {
  console.log(`Exact mirror running on http://localhost:${port}`);
});
