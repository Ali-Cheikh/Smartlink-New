import "dotenv/config";
import { OAuth2Client } from "google-auth-library";
import { quoteConfig } from "./quote.config";

let cachedToken: string | null = null;
let tokenExpiry = 0;

export async function getGoogleAccessToken(): Promise<string> {
  if (cachedToken && Date.now() < tokenExpiry) {
    return cachedToken;
  }

  const clientId = quoteConfig.google.clientId;
  const clientSecret = quoteConfig.google.clientSecret;
  const refreshToken = quoteConfig.google.refreshToken;

  if (!clientId || !clientSecret || !refreshToken) {
    throw new Error(
      "Missing OAuth2 credentials: GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REFRESH_TOKEN"
    );
  }

  const oauth2Client = new OAuth2Client(clientId, clientSecret, quoteConfig.google.redirectUri);
  oauth2Client.setCredentials({ refresh_token: refreshToken });

  const { token } = await oauth2Client.getAccessToken();
  if (!token) throw new Error("Failed to get access token from refresh token");

  cachedToken = token;
  tokenExpiry = Date.now() + 55 * 60 * 1000;
  return cachedToken;
}

export async function authHeaders(): Promise<Record<string, string>> {
  const token = await getGoogleAccessToken();
  return {
    Authorization: `Bearer ${token}`,
  };
}
