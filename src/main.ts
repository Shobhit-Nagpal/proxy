import http from "http";
import url from "url";
import { extractHeaders, overwriteHeaders } from "./utils/request.js";
import type { RequestHeaders } from "./types/request.js";

const PORT = 3000;
const HOST = "localhost";

function startServer() {
  try {
    const server = http.createServer(async (req, res) => {
      const parsedUrl = url.parse(req.url as string, true);
      const targetServer = parsedUrl.query.q;

      if (!targetServer) {
        res.writeHead(400, { "content-type": "text/plain" });
        res.end("Please give a site link");
        return;
      }

      if (
        req.url?.includes("service-worker.js") ||
        req.url?.includes("favicon.ico")
      ) {
        res.writeHead(404);
        res.end();
        return;
      }
      const { endToEndHeaders } = extractHeaders(req.headers as RequestHeaders);

      const overwrittenHeaders = overwriteHeaders(
        endToEndHeaders as RequestHeaders,
        { host: targetServer as string },
      );

      console.log(`Requesting to https://${targetServer}`);
      const proxyRes = await fetch(`https://${targetServer}`, {
        headers: {
          ...overwrittenHeaders,
        },
      });

      const headersObj = Object.fromEntries(proxyRes.headers.entries());

      // To prevent content encoding errors
      delete headersObj["content-encoding"];
      delete headersObj["content-length"];

      res.writeHead(proxyRes.status, headersObj);
      const body = await proxyRes.text();
      res.end(body);
    });

    server.listen(PORT, HOST, () => {
      console.log(`Server is running at http://${HOST}/${PORT}`);
    });
  } catch (err: unknown) {
    console.error(err);
  }
}

startServer();
