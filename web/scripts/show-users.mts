// Lab 10, Task 2: shows the saved users (only the start of each hash) and the open sessions.
import { client, db } from "../db/client";
import { sessions, users } from "../db/schema";

for (const user of await db.select().from(users)) {
  console.log(user.id, user.email, user.passwordHash.slice(0, 40) + "...");
}
console.log("Open sessions:", (await db.select().from(sessions)).length);

// Not in the lab sheet: PGlite 0.6 keeps Node running until the database is closed.
await client.close();
