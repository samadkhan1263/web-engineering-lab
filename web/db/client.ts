// Task 1 (Step 3): opens the PGlite database folder and connects Drizzle to it.
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import * as schema from "./schema";

export const client = new PGlite("./data/pgdata");
export const db = drizzle(client, { schema });
