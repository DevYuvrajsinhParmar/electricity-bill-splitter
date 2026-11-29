import "server-only";
import { drizzle } from "drizzle-orm/neon-serverless";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("Set DATABASE_URL to connect the app to Neon.");
}

export const db = drizzle(databaseUrl);
