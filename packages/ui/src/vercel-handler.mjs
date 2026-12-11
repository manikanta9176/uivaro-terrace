// Node function adapter used by the Vite edition on Vercel.
import { bridge } from "./bridge.mjs";
export default async function handler(req, res) {
  const scheme = req.headers["x-forwarded-proto"] || "http";
  const host = req.headers.host;
  const headers = new Headers();
  for (const [key, value] of Object.entries(req.headers))
    if (value !== undefined)
      headers.set(key, Array.isArray(value) ? value.join(",") : value);
  let body;
  if (!["GET", "HEAD"].includes(req.method)) {
    if (req.body !== undefined)
      body = typeof req.body === "string" ? req.body : JSON.stringify(req.body);
    else {
      const chunks = [];
      let size = 0;
      for await (const chunk of req) {
        size += chunk.length;
        if (size > 65536) {
          res.statusCode = 413;
          res.end("Request too large");
          return;
        }
        chunks.push(chunk);
      }
      body = Buffer.concat(chunks).toString();
    }
  }
  const response = await bridge(
    new Request(`${scheme}://${host}${req.url}`, {
      method: req.method,
      headers,
      body,
    }),
  );
  res.statusCode = response.status;
  for (const [key, value] of response.headers) res.setHeader(key, value);
  res.end(await response.text());
}
