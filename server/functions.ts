import { authHeaders } from "./google.server";
import { GOOGLE_GATEWAYS, quoteConfig, validateQuoteConfig } from "./quote.config";

export type QuoteFile = {
  name: string;
  mimeType: string;
  data: Buffer;
};

export type QuotePayload = {
  orderId?: string;
  name?: string;
  email?: string;
  company?: string;
  phone?: string;
  message?: string;
  sourceLang?: string;
  targetLang?: string;
  links?: string[];
  serviceType?: string;
  interpretingMode?: string;
  interpretingDate?: string;
  interpretingLocation?: string;
  deadline?: string;
  reference?: string;
};

export type QuoteSubmissionResult = {
  clientId: string;
  orderId: string;
  driveFileIds: string[];
  driveLinks: string[];
};

const CLIENT_ID_LENGTH = 6;

export function createClientId(email: string): string {
  const input = email.trim().toLowerCase();
  if (!input) return "0".repeat(CLIENT_ID_LENGTH);

  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) % 1000000;
  }

  return String(hash).padStart(CLIENT_ID_LENGTH, "0");
}

export function createOrderId(prefix = "Q") {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const time = String(d.getTime()).slice(-6);
  return `${prefix}-${yyyy}${mm}${dd}-${time}`;
}

export async function submitQuote(
  payload: QuotePayload,
  files: QuoteFile[] = []
): Promise<QuoteSubmissionResult> {
  validateQuoteConfig();

  const orderId = payload.orderId || createOrderId();
  const email = payload.email || "";
  const clientId = createClientId(email);

  const driveUploads = await uploadQuoteFiles(
    files,
    clientId,
    orderId,
    email
  );
  const providedLinks = Array.isArray((payload as any).links) ? (payload as any).links : [];
  await sendInternalQuoteEmail({
    payload,
    clientId,
    orderId,
    driveLinks: [...driveUploads.map((f) => f.webViewLink).filter(Boolean), ...providedLinks],
  });

  if (email) {
    await sendClientConfirmationEmail({
      payload,
      files,
      clientId,
      orderId,
      driveLinks: [...driveUploads.map((f) => f.webViewLink).filter(Boolean), ...providedLinks],
    });
  }

  return {
    clientId,
    orderId,
    driveFileIds: driveUploads.map((f) => f.id).filter(Boolean),
    driveLinks: [...driveUploads.map((f) => f.webViewLink).filter(Boolean), ...(providedLinks || [])],
  };
}

export async function uploadQuoteFiles(
  files: QuoteFile[],
  clientId: string,
  orderId: string,
  email: string
) {
  if (!files.length) return [] as { id: string; webViewLink: string }[];

  const results: { id: string; webViewLink: string }[] = [];
  for (const file of files) {
    const safeName = sanitizeFileName(file.name);
    const safeEmail = email ? sanitizeFileName(email) : "unknown";
    const fileName = `${clientId}-${safeEmail}-${orderId}-${safeName}`;
    const uploaded = await uploadDriveFile(
      fileName,
      file.mimeType || "application/octet-stream",
      file.data.toString("base64")
    );

    results.push(uploaded);
  }

  return results;
}

export async function sendInternalQuoteEmail(params: {
  payload: QuotePayload;
  clientId: string;
  orderId: string;
  driveLinks: string[];
}) {
  const from = quoteConfig.gmail.fromEmail || quoteConfig.gmail.toEmail;
  const to = quoteConfig.gmail.toEmail || quoteConfig.gmail.fromEmail;
  if (!from || !to) {
    throw new Error("Missing Gmail from/to email configuration");
  }

  const subject = buildSubject({
    prefix: `${quoteConfig.subjectPrefix} INBOX`,
    clientId: params.clientId,
    email: params.payload.email || "",
    orderId: params.orderId,
  });

  const text = buildQuoteText(
    params.payload,
    params.clientId,
    params.orderId,
    params.driveLinks
  );

  const rawMessage = createMimeMessage({
    from,
    to,
    subject,
    text,
    attachments: [],
  });

  await sendGmailMessage(toBase64Url(rawMessage));
}

export async function sendClientConfirmationEmail(params: {
  payload: QuotePayload;
  files: QuoteFile[];
  clientId: string;
  orderId: string;
  driveLinks: string[];
}) {
  const from = quoteConfig.gmail.fromEmail || quoteConfig.gmail.toEmail;
  const to = params.payload.email || "";
  if (!from || !to) {
    throw new Error("Missing client email address");
  }

  const subject = buildSubject({
    prefix: `${quoteConfig.subjectPrefix} RECEIPT`,
    clientId: params.clientId,
    email: params.payload.email || "",
    orderId: params.orderId,
  });

  const text = buildClientConfirmationText(
    params.payload,
    params.clientId,
    params.orderId,
    params.driveLinks
  );

  const rawMessage = createMimeMessage({
    from,
    to,
    subject,
    text,
    attachments: params.files,
  });

  await sendGmailMessage(toBase64Url(rawMessage));
}

function buildSubject(params: {
  prefix: string;
  clientId: string;
  email: string;
  orderId: string;
}) {
  const parts = [params.prefix, params.clientId];
  if (params.email) parts.push(params.email);
  if (params.orderId) parts.push(params.orderId);
  return parts.join(" - ");
}

function buildQuoteText(
  payload: QuotePayload,
  clientId: string,
  orderId: string,
  driveLinks: string[]
) {
  const lines = [
    `Client ID: ${clientId}`,
    `Order ID: ${orderId}`,
    `Name: ${payload.name || ""}`,
    `Email: ${payload.email || ""}`,
    `Company: ${payload.company || ""}`,
    `Phone: ${payload.phone || ""}`,
    `Service: ${payload.serviceType || ""}`,
    `Source language: ${payload.sourceLang || ""}`,
    `Target language: ${payload.targetLang || ""}`,
    ...(payload.serviceType === "interpreting"
      ? [
          `Interpreting mode: ${payload.interpretingMode || ""}`,
          `Interpreting date: ${payload.interpretingDate || ""}`,
          `Interpreting location: ${payload.interpretingLocation || ""}`,
        ]
      : []),
    `Deadline: ${payload.deadline || ""}`,
    `Reference: ${payload.reference || ""}`,
    "",
    "Message:",
    payload.message || "",
    "",
    "Drive links:",
    ...(driveLinks.length ? driveLinks : ["(none)"]),
  ];

  return lines.join("\n");
}

function buildClientConfirmationText(
  payload: QuotePayload,
  clientId: string,
  orderId: string,
  driveLinks: string[]
) {
  return [
    `Hi ${payload.name || "there"},`,
    "",
    "We received your quote request and attached your files for reference.",
    `Client ID: ${clientId}`,
    `Order ID: ${orderId}`,
    `Service: ${payload.serviceType || ""}`,
    ...(payload.serviceType === "interpreting"
      ? [
          `Interpreting mode: ${payload.interpretingMode || ""}`,
          `Interpreting date: ${payload.interpretingDate || ""}`,
          `Interpreting location: ${payload.interpretingLocation || ""}`,
        ]
      : []),
    "",
    "We will review it and get back to you soon.",
    "",
    "Drive links:",
    ...(driveLinks.length ? driveLinks : ["(none)"]),
    "",
    "Best regards,",
    "Smartlink",
  ].join("\n");
}

function createMimeMessage(params: {
  from: string;
  to: string;
  subject: string;
  text: string;
  attachments: QuoteFile[];
}) {
  if (!params.attachments.length) {
    return [
      `From: ${params.from}`,
      `To: ${params.to}`,
      `Subject: ${params.subject}`,
      "MIME-Version: 1.0",
      "Content-Type: text/plain; charset=\"UTF-8\"",
      "Content-Transfer-Encoding: 7bit",
      "",
      params.text,
      "",
    ].join("\r\n");
  }

  const boundary = `smartlink-${Date.now()}`;
  const parts: string[] = [
    `From: ${params.from}`,
    `To: ${params.to}`,
    `Subject: ${params.subject}`,
    "MIME-Version: 1.0",
    `Content-Type: multipart/mixed; boundary=\"${boundary}\"`,
    "",
    `--${boundary}`,
    "Content-Type: text/plain; charset=\"UTF-8\"",
    "Content-Transfer-Encoding: 7bit",
    "",
    params.text,
    "",
  ];

  for (const file of params.attachments) {
    const safeName = sanitizeFileName(file.name);
    const encoded = file.data.toString("base64");

    parts.push(
      `--${boundary}`,
      `Content-Type: ${file.mimeType || "application/octet-stream"}; name=\"${safeName}\"`,
      "Content-Transfer-Encoding: base64",
      `Content-Disposition: attachment; filename=\"${safeName}\"`,
      "",
      encoded,
      ""
    );
  }

  parts.push(`--${boundary}--`, "");
  return parts.join("\r\n");
}

function toBase64Url(message: string) {
  return Buffer.from(message)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function sanitizeFileName(name: string) {
  return name.replace(/[\\/:*?\"<>|]/g, "_");
}

async function uploadDriveFile(
  filename: string,
  mimeType: string,
  base64Data: string
): Promise<{ id: string; webViewLink: string }> {
  const metadata = {
    name: filename,
    parents: [quoteConfig.drive.folderId],
    mimeType,
  };

  const boundary = `smartlink_boundary_${Date.now()}`;
  const closeDelim = `\r\n--${boundary}--`;

  const body =
    `--${boundary}\r\n` +
    `Content-Type: application/json; charset=UTF-8\r\n\r\n` +
    JSON.stringify(metadata) +
    `\r\n--${boundary}\r\n` +
    `Content-Type: ${mimeType}\r\n` +
    `Content-Transfer-Encoding: base64\r\n\r\n` +
    base64Data +
    closeDelim;

  const url = `${GOOGLE_GATEWAYS.driveUpload}/files?uploadType=multipart&fields=id,webViewLink`;
  const headers = await authHeaders();
  headers["Content-Type"] = `multipart/related; boundary=${boundary}`;

  const res = await fetch(url, {
    method: "POST",
    headers,
    body,
  });

  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Drive upload failed [${res.status}]: ${txt}`);
  }

  const json = (await res.json()) as { id: string; webViewLink?: string };
  return {
    id: json.id,
    webViewLink:
      json.webViewLink ?? `https://drive.google.com/file/d/${json.id}/view`,
  };
}

async function sendGmailMessage(raw: string) {
  const url = `${GOOGLE_GATEWAYS.gmail}/users/me/messages/send`;
  const headers = await authHeaders();
  headers["Content-Type"] = "application/json";

  const res = await fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify({ raw }),
  });

  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Gmail send failed [${res.status}]: ${txt}`);
  }
}
