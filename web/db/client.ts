// Lab 10, Task 1: keeps one database connection, and stops `npm run build` from failing.
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import * as schema from "./schema";

// `next build` uses several processes at once, so give it an empty in-memory database
const building = process.env.NEXT_PHASE === "phase-production-build";

// keep one connection, even when the dev server reloads this file
const store = globalThis as unknown as { pglite?: PGlite };
export const client = store.pglite ?? new PGlite(building ? undefined : "./data/pgdata");
store.pglite = client;

export const db = drizzle(client, { schema });
