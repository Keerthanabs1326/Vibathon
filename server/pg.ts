import { Pool } from "pg";

export const pool = new Pool({
  ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: false } : false,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

export async function initPostgresDb() {
  // The app now uses in-memory repositories.
  // PostgreSQL integration can be re-added later by implementing
  // the repository interfaces in postgresRepositories.ts.
  if (process.env.DATABASE_URL) {
    console.log("DATABASE_URL detected but app is using in-memory repositories. Skipping PostgreSQL init.");
  }
}
