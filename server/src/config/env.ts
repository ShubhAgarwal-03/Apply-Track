import dotenv from "dotenv";
import { fileURLToPath } from "node:url";

// The .env file lives at the project root, one level above /server.
dotenv.config({ path: fileURLToPath(new URL("../../../.env", import.meta.url)), override: true });

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    console.error(`Missing environment variable ${name}. Copy .env.example to .env and fill it in.`);
    process.exit(1);
  }
  return value;
}

export const env = {
  mongoUri: required("MONGODB_URI"),
  appPassword: required("APP_PASSWORD"),
  sessionSecret: required("SESSION_SECRET"),
  // Optional: without a key the app still works with manual entry.
  geminiApiKey: process.env.GEMINI_API_KEY ?? "",
  port: Number(process.env.PORT) || 5000,
  isProduction: process.env.NODE_ENV === "production",
};
