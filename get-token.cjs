require("dotenv/config");
const readline = require("node:readline");
const { OAuth2Client } = require("google-auth-library");

const clientId = process.env.GOOGLE_CLIENT_ID;
const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
const redirectUri = process.env.GOOGLE_REDIRECT_URI || "https://developers.google.com/oauthplayground";

if (!clientId || !clientSecret) {
  console.error("Missing GOOGLE_CLIENT_ID or GOOGLE_CLIENT_SECRET in .env");
  process.exit(1);
}

const oauth2Client = new OAuth2Client(clientId, clientSecret, redirectUri);
const scopes = [
  "https://www.googleapis.com/auth/drive.file",
  "https://www.googleapis.com/auth/gmail.send",
];

async function main() {
  const codeFromArg = process.argv[2];

  if (codeFromArg) {
    await exchangeCode(codeFromArg.trim());
    return;
  }

  const authUrl = oauth2Client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: scopes,
  });

  console.log("Open this URL in your browser:\n");
  console.log(authUrl);
  console.log("\nPaste the authorization code here or run: node get-token.cjs YOUR_CODE\n");

  const code = await ask("Code: ");
  if (!code) {
    console.error("No code provided.");
    process.exit(1);
  }

  await exchangeCode(code.trim());
}

async function exchangeCode(code) {
  const { tokens } = await oauth2Client.getToken(code);

  console.log("\nTokens received:\n");
  console.log(JSON.stringify(tokens, null, 2));

  if (tokens.refresh_token) {
    console.log("\nCopy this into GOOGLE_REFRESH_TOKEN:\n");
    console.log(tokens.refresh_token);
  } else {
    console.log("\nNo refresh token returned. If this is unexpected, re-run and approve consent with prompt=consent.");
  }
}

function ask(promptText) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    rl.question(promptText, (answer) => {
      rl.close();
      resolve(answer);
    });
  });
}

main().catch((err) => {
  console.error("\nFailed to get tokens:", err.message || err);
  process.exit(1);
});
