import { authHeaders } from "./google.server.js";
import { GOOGLE_GATEWAYS, quoteConfig } from "./quote.config.js";

type QuoteFileLite = {
  name: string;
  mimeType: string;
};

type QuotePayloadLite = {
  submittedAt?: string;
  name?: string;
  email?: string;
  company?: string;
  phone?: string;
  message?: string;
  sourceLang?: string;
  targetLang?: string;
  serviceType?: string;
  interpretingDate?: string;
  deadline?: string;
  reference?: string;
};

export type ColumnDef = {
  key: string;
  type: "string" | "number" | "boolean" | "json";
};

export const SHEETS_TABS = {
  projects: "Projects",
  clients: "Clients",
  team: "Team",
} as const;

export const PROJECT_COLUMNS: ColumnDef[] = [
  { key: "id", type: "string" },
  { key: "dateReceived", type: "string" },
  { key: "intakeChannel", type: "string" },
  { key: "clientId", type: "string" },
  { key: "contactPerson", type: "string" },
  { key: "poNumber", type: "string" },
  { key: "documentName", type: "string" },
  { key: "documentType", type: "string" },
  { key: "sourceLanguage", type: "string" },
  { key: "targetLanguage", type: "string" },
  { key: "pageCount", type: "number" },
  { key: "swornRequired", type: "boolean" },
  { key: "apostilleRequired", type: "boolean" },
  { key: "hardCopyRequired", type: "boolean" },
  { key: "specialInstructions", type: "string" },
  { key: "clientDeadline", type: "string" },
  { key: "internalDeadline", type: "string" },
  { key: "priority", type: "string" },
  { key: "driveFolderUrl", type: "string" },
  { key: "sourceFileUrl", type: "string" },
  { key: "finalOutputUrl", type: "string" },
  { key: "currentStage", type: "string" },
  { key: "history", type: "json" },
  { key: "delivered", type: "boolean" },
  { key: "deliveredAt", type: "string" },
];

export const CLIENT_COLUMNS: ColumnDef[] = [
  { key: "id", type: "string" },
  { key: "name", type: "string" },
  { key: "type", type: "string" },
  { key: "category", type: "string" },
  { key: "country", type: "string" },
  { key: "city", type: "string" },
  { key: "vip", type: "boolean" },
  { key: "active", type: "boolean" },
  { key: "primaryContact", type: "string" },
  { key: "email", type: "string" },
  { key: "phone", type: "string" },
  { key: "whatsapp", type: "string" },
  { key: "preferredChannel", type: "string" },
  { key: "notes", type: "string" },
  { key: "createdAt", type: "string" },
];

export const TEAM_COLUMNS: ColumnDef[] = [
  { key: "id", type: "string" },
  { key: "fullName", type: "string" },
  { key: "email", type: "string" },
  { key: "roleTitle", type: "string" },
  { key: "languagePairs", type: "json" },
  { key: "specialisations", type: "json" },
  { key: "swornStatus", type: "boolean" },
  { key: "dashboardRole", type: "string" },
  { key: "activeStatus", type: "string" },
  { key: "maxDailyPages", type: "number" },
  { key: "dateJoined", type: "string" },
];

type SyncContext = {
  payload: QuotePayloadLite;
  files: QuoteFileLite[];
  orderId: string;
  clientId: string;
  driveLinks: string[];
  providedLinks: string[];
};

export async function syncQuoteToManagementSheet(ctx: SyncContext) {
  const spreadsheetId = quoteConfig.sheets.spreadsheetId;
  if (!spreadsheetId) {
    throw new Error("Missing environment values: GOOGLE_SHEETS_SPREADSHEET_ID");
  }

  await ensureTabsAndHeaders(spreadsheetId);

  const dateReceived =
    (typeof ctx.payload.submittedAt === "string" && ctx.payload.submittedAt) ||
    new Date().toISOString();

  const fileNames = [
    ...ctx.files.map((f) => f.name),
    ...ctx.providedLinks.map((_, idx) => `external-link-${idx + 1}`),
  ];

  const documentName = fileNames.length ? fileNames.join(" | ") : "No files";
  const sourceFileUrl = ctx.driveLinks[0] || ctx.providedLinks[0] || "";
  const driveFolderUrl = quoteConfig.drive.folderId
    ? `https://drive.google.com/drive/folders/${quoteConfig.drive.folderId}`
    : "";

  const projectRow = {
    id: ctx.orderId,
    dateReceived,
    intakeChannel: "website-quote",
    clientId: ctx.clientId,
    contactPerson: ctx.payload.name || "",
    poNumber: ctx.payload.reference || "",
    documentName,
    documentType: ctx.payload.serviceType || "translation",
    sourceLanguage: ctx.payload.sourceLang || "",
    targetLanguage: ctx.payload.targetLang || "",
    pageCount: Number((ctx.payload as any).pageCount || 0),
    swornRequired: false,
    apostilleRequired: false,
    hardCopyRequired: false,
    specialInstructions: ctx.payload.message || "",
    clientDeadline:
      ctx.payload.serviceType === "interpreting"
        ? ctx.payload.interpretingDate || ""
        : ctx.payload.deadline || "",
    internalDeadline: "",
    priority: "not defined",
    driveFolderUrl,
    sourceFileUrl,
    finalOutputUrl: "",
    currentStage: "Received",
    history: [
      {
        at: dateReceived,
        stage: "Received",
        by: "system",
        note: "Quote created from website",
      },
    ],
    delivered: false,
    deliveredAt: "",
  } as const;

  const clientRow = {
    id: ctx.clientId,
    name: ctx.payload.company || ctx.payload.name || "",
    type: ctx.payload.company ? "business" : "individual",
    category: "website",
    country: "",
    city: "",
    vip: false,
    active: true,
    primaryContact: ctx.payload.name || "",
    email: ctx.payload.email || "",
    phone: ctx.payload.phone || "",
    whatsapp: ctx.payload.phone || "",
    preferredChannel: "email",
    notes: ctx.payload.message || "",
    createdAt: dateReceived,
  } as const;

  await appendRowBySchema(spreadsheetId, SHEETS_TABS.projects, PROJECT_COLUMNS, projectRow);
  await upsertClientById(spreadsheetId, clientRow.id, clientRow);
}

async function ensureTabsAndHeaders(spreadsheetId: string) {
  const sheets = await getSheetsMetadata(spreadsheetId);
  const existing = new Set(sheets.map((s) => s.properties.title));

  const missingTabs = [SHEETS_TABS.projects, SHEETS_TABS.clients, SHEETS_TABS.team].filter(
    (tab) => !existing.has(tab)
  );

  if (missingTabs.length) {
    const headers = await authHeaders();
    headers["Content-Type"] = "application/json";

    for (const title of missingTabs) {
      const url = `${GOOGLE_GATEWAYS.sheets}/spreadsheets/${spreadsheetId}:batchUpdate`;
      const res = await fetch(url, {
        method: "POST",
        headers,
        body: JSON.stringify({
          requests: [{ addSheet: { properties: { title } } }],
        }),
      });

      if (!res.ok) {
        const text = await res.text();
        const alreadyExists = text.includes("already exists");
        if (!alreadyExists) {
          throw new Error(`Sheets batchUpdate failed [${res.status}]: ${text}`);
        }
      }
    }
  }

  await writeHeaders(spreadsheetId, SHEETS_TABS.projects, PROJECT_COLUMNS);
  await writeHeaders(spreadsheetId, SHEETS_TABS.clients, CLIENT_COLUMNS);
  await writeHeaders(spreadsheetId, SHEETS_TABS.team, TEAM_COLUMNS);
}

async function getSheetsMetadata(spreadsheetId: string) {
  const url = `${GOOGLE_GATEWAYS.sheets}/spreadsheets/${spreadsheetId}?fields=sheets(properties(title,sheetId))`;
  const headers = await authHeaders();

  const res = await fetch(url, { method: "GET", headers });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Sheets metadata fetch failed [${res.status}]: ${text}`);
  }

  const json = (await res.json()) as {
    sheets: Array<{ properties: { title: string; sheetId: number } }>;
  };

  return json.sheets || [];
}

async function writeHeaders(spreadsheetId: string, tab: string, columns: ColumnDef[]) {
  const range = encodeURIComponent(`${tab}!A1:${columnLetter(columns.length)}1`);
  const url = `${GOOGLE_GATEWAYS.sheets}/spreadsheets/${spreadsheetId}/values/${range}?valueInputOption=RAW`;
  const headers = await authHeaders();
  headers["Content-Type"] = "application/json";

  const res = await fetch(url, {
    method: "PUT",
    headers,
    body: JSON.stringify({ values: [columns.map((c) => c.key)] }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Sheets header write failed [${res.status}]: ${text}`);
  }
}

async function appendRowBySchema(
  spreadsheetId: string,
  tab: string,
  columns: ColumnDef[],
  row: Record<string, unknown>
) {
  const values = columns.map((col) => formatValue(row[col.key], col.type));
  const range = encodeURIComponent(`${tab}!A:A`);
  const url = `${GOOGLE_GATEWAYS.sheets}/spreadsheets/${spreadsheetId}/values/${range}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`;
  const headers = await authHeaders();
  headers["Content-Type"] = "application/json";

  const res = await fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify({ values: [values] }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Sheets append failed [${res.status}]: ${text}`);
  }
}

async function upsertClientById(
  spreadsheetId: string,
  clientId: string,
  client: Record<string, unknown>
) {
  const headers = await authHeaders();

  const idRange = encodeURIComponent(`${SHEETS_TABS.clients}!A2:A`);
  const idUrl = `${GOOGLE_GATEWAYS.sheets}/spreadsheets/${spreadsheetId}/values/${idRange}`;
  const idRes = await fetch(idUrl, { method: "GET", headers });

  if (!idRes.ok) {
    const text = await idRes.text();
    throw new Error(`Sheets clients read failed [${idRes.status}]: ${text}`);
  }

  const idJson = (await idRes.json()) as { values?: string[][] };
  const rows = idJson.values || [];
  const existingIndex = rows.findIndex((r) => (r[0] || "") === clientId);

  const values = CLIENT_COLUMNS.map((col) => formatValue(client[col.key], col.type));

  if (existingIndex >= 0) {
    const rowNumber = existingIndex + 2;
    const range = encodeURIComponent(
      `${SHEETS_TABS.clients}!A${rowNumber}:${columnLetter(CLIENT_COLUMNS.length)}${rowNumber}`
    );
    const updateUrl = `${GOOGLE_GATEWAYS.sheets}/spreadsheets/${spreadsheetId}/values/${range}?valueInputOption=RAW`;

    const updateRes = await fetch(updateUrl, {
      method: "PUT",
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify({ values: [values] }),
    });

    if (!updateRes.ok) {
      const text = await updateRes.text();
      throw new Error(`Sheets clients update failed [${updateRes.status}]: ${text}`);
    }
    return;
  }

  await appendRowBySchema(spreadsheetId, SHEETS_TABS.clients, CLIENT_COLUMNS, client);
}

function formatValue(value: unknown, type: ColumnDef["type"]) {
  if (value === null || value === undefined) return "";

  if (type === "json") {
    try {
      return JSON.stringify(value);
    } catch {
      return "";
    }
  }

  if (type === "boolean") return value ? "TRUE" : "FALSE";
  if (type === "number") return Number(value) || 0;

  return String(value);
}

function columnLetter(index: number) {
  let dividend = index;
  let column = "";

  while (dividend > 0) {
    const modulo = (dividend - 1) % 26;
    column = String.fromCharCode(65 + modulo) + column;
    dividend = Math.floor((dividend - modulo) / 26);
  }

  return column;
}
