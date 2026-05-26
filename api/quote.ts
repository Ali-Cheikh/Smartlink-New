import { submitQuote } from "../server/functions.js";

type IncomingFile = {
  name?: string;
  mimeType?: string;
  b64?: string;
};

type QuoteRequestBody = {
  payload?: Record<string, unknown>;
  files?: IncomingFile[];
};

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") {
    res.statusCode = 405;
    res.setHeader("Allow", "POST");
    res.end("Method Not Allowed");
    return;
  }

  try {
    const body = await readJsonBody(req);
    const payload = (body && body.payload) || {};
    const files = Array.isArray(body?.files) ? body.files : [];

    const mappedFiles = files.map((file) => ({
      name: String(file.name || "file"),
      mimeType: String(file.mimeType || "application/octet-stream"),
      data: Buffer.from(String(file.b64 || ""), "base64"),
    }));

    const result = await submitQuote(payload, mappedFiles);

    res.statusCode = 200;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ ok: true, ...result }));
  } catch (err) {
    const message = err instanceof Error ? err.message : "Server error";
    res.statusCode = 500;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ ok: false, message }));
  }
}

async function readJsonBody(req: any): Promise<QuoteRequestBody> {
  let raw = "";
  for await (const chunk of req) {
    raw += chunk.toString();
  }
  if (!raw) return {};
  return JSON.parse(raw) as QuoteRequestBody;
}
