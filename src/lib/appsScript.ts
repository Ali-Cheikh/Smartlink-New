export function generateOrderId(prefix = "Q") {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `${prefix}-${yyyy}${mm}${dd}-${rand}`;
}

type SubmitResponse = {
  ok: boolean;
  message?: string;
  rowLink?: string;
  fileIds?: string[];
};

const APPS_SCRIPT_URL = (import.meta.env.VITE_APPS_SCRIPT_URL as string) || "";
const API_TOKEN = (import.meta.env.VITE_APPS_SCRIPT_TOKEN as string) || "";

export async function submitToAppsScript(payload: any, files?: File[]): Promise<SubmitResponse> {
  if (!APPS_SCRIPT_URL) throw new Error("Apps Script URL is not configured (VITE_APPS_SCRIPT_URL)");

  // If files are provided, convert to base64 and send a JSON payload (Apps Script handles base64 blobs reliably)
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (API_TOKEN) headers["X-API-Token"] = API_TOKEN;

  let body: any = { payload };
  // include token in body because Apps Script web apps do not expose arbitrary request headers to doPost
  if (API_TOKEN) body._token = API_TOKEN;
  if (files && files.length) {
    const MAX_BYTES = 10 * 1024 * 1024; // 10 MB
    const filePromises = files.map(async (f) => {
      if (f.size > MAX_BYTES) throw new Error(`File too large: ${f.name} (max 10MB)`);
      const buf = await f.arrayBuffer();
      const binary = new Uint8Array(buf);
      let str = "";
      for (let i = 0; i < binary.length; i++) str += String.fromCharCode(binary[i]);
      const b64 = btoa(str);
      return { name: f.name, mime: f.type || "application/octet-stream", b64 };
    });
    body.files = await Promise.all(filePromises);
  }

  const res = await fetch(APPS_SCRIPT_URL, {
    method: "POST",
    body: JSON.stringify(body),
    headers,
    mode: "cors",
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Apps Script responded ${res.status}: ${text}`);
  }

  const json = await res.json();
  return json as SubmitResponse;
}
