export type QuoteConfig = {
  drive: {
    folderId: string;
  };
  sheets: {
    spreadsheetId: string;
    serviceAccountEmail: string;
    serviceAccountPrivateKey: string;
  };
  resend: {
    apiKey: string;
    fromEmail: string;
  };
  pumble: {
    webhookUrl: string;
  };
  session: {
    secret: string;
  };
  subjectPrefix: string;
};

export const GOOGLE_GATEWAYS = {
  drive: "https://www.googleapis.com/drive/v3",
  driveUpload: "https://www.googleapis.com/upload/drive/v3",
  sheets: "https://sheets.googleapis.com/v4",
};

export const quoteConfig: QuoteConfig = {
  drive: {
    folderId: process.env.GOOGLE_DRIVE_FOLDER_ID || "",
  },
  sheets: {
    spreadsheetId:
      process.env.GOOGLE_SHEETS_ID || process.env.GOOGLE_SHEETS_SPREADSHEET_ID || "",
    serviceAccountEmail: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL || "",
    serviceAccountPrivateKey: process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY || "",
  },
  resend: {
    apiKey: process.env.RESEND_API_KEY || "",
    fromEmail: process.env.RESEND_FROM_EMAIL || "",
  },
  pumble: {
    webhookUrl: process.env.PUMBLE_WEBHOOK_URL || "",
  },
  session: {
    secret: process.env.SESSION_SECRET || "",
  },
  subjectPrefix: process.env.QUOTE_SUBJECT_PREFIX || "Smartlink Quote",
};

export function validateQuoteConfig() {
  const missing: string[] = [];

  if (!quoteConfig.drive.folderId) missing.push("GOOGLE_DRIVE_FOLDER_ID");
  if (!quoteConfig.sheets.spreadsheetId) missing.push("GOOGLE_SHEETS_ID");
  if (!quoteConfig.sheets.serviceAccountEmail) missing.push("GOOGLE_SERVICE_ACCOUNT_EMAIL");
  if (!quoteConfig.sheets.serviceAccountPrivateKey) missing.push("GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY");
  if (!quoteConfig.resend.apiKey) missing.push("RESEND_API_KEY");
  if (!quoteConfig.resend.fromEmail) missing.push("RESEND_FROM_EMAIL");
  if (!quoteConfig.pumble.webhookUrl) missing.push("PUMBLE_WEBHOOK_URL");
  if (!quoteConfig.session.secret) missing.push("SESSION_SECRET");

  if (missing.length) {
    throw new Error(`Missing environment values: ${missing.join(", ")}`);
  }
}
