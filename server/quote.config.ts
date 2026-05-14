export type QuoteConfig = {
  google: {
    clientId: string;
    clientSecret: string;
    refreshToken: string;
    redirectUri: string;
  };
  drive: {
    folderId: string;
  };
  gmail: {
    fromEmail: string;
    toEmail: string;
  };
  subjectPrefix: string;
};

export const GOOGLE_GATEWAYS = {
  drive: "https://www.googleapis.com/drive/v3",
  driveUpload: "https://www.googleapis.com/upload/drive/v3",
  gmail: "https://gmail.googleapis.com/gmail/v1",
};

export const quoteConfig: QuoteConfig = {
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID || "",
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    refreshToken: process.env.GOOGLE_REFRESH_TOKEN || "",
    redirectUri:
      process.env.GOOGLE_REDIRECT_URI ||
      "https://developers.google.com/oauthplayground",
  },
  drive: {
    folderId: process.env.GOOGLE_DRIVE_FOLDER_ID || "",
  },
  gmail: {
    fromEmail: process.env.GOOGLE_GMAIL_FROM || "",
    toEmail: process.env.GOOGLE_GMAIL_TO || "",
  },
  subjectPrefix: process.env.QUOTE_SUBJECT_PREFIX || "Smartlink Quote",
};

export function validateQuoteConfig() {
  const missing: string[] = [];

  if (!quoteConfig.google.clientId) missing.push("GOOGLE_CLIENT_ID");
  if (!quoteConfig.google.clientSecret) missing.push("GOOGLE_CLIENT_SECRET");
  if (!quoteConfig.google.refreshToken) missing.push("GOOGLE_REFRESH_TOKEN");
  if (!quoteConfig.drive.folderId) missing.push("GOOGLE_DRIVE_FOLDER_ID");

  const from = quoteConfig.gmail.fromEmail;
  const to = quoteConfig.gmail.toEmail;
  if (!from && !to) {
    missing.push("GOOGLE_GMAIL_FROM or GOOGLE_GMAIL_TO");
  }

  if (missing.length) {
    throw new Error(`Missing environment values: ${missing.join(", ")}`);
  }
}
