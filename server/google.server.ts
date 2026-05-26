import "dotenv/config";
import { JWT } from "google-auth-library";
import { quoteConfig } from "./quote.config.js";

export async function getGoogleAccessToken(): Promise<string> {
  const email = quoteConfig.sheets.serviceAccountEmail;
  const privateKey = normalizePrivateKey(quoteConfig.sheets.serviceAccountPrivateKey);

  if (!email || !privateKey) {
    throw new Error(
      "Missing service account credentials: GOOGLE_SERVICE_ACCOUNT_EMAIL, GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY"
    );
  }

  const jwt = new JWT({
    email,
    key: privateKey,
    scopes: [
      "https://www.googleapis.com/auth/drive",
      "https://www.googleapis.com/auth/spreadsheets",
    ],
  });

  const credentials = await jwt.authorize();
  const token = credentials.access_token;
  if (!token) throw new Error("Failed to get access token from service account");

  return token;
}

export async function authHeaders(): Promise<Record<string, string>> {
  const token = await getGoogleAccessToken();
  return {
    Authorization: `Bearer ${token}`,
  };
}

function normalizePrivateKey(value: string) {
  return value
    .trim()
    .replace(/^"|"$/g, "")
    .replace(/\\r?\\n/g, "\n")
    .replace(/\r\n/g, "\n");
}
