import { asc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { client } from "../db/client";
import * as schema from "../db/schema";

let queries = 0;
const db = drizzle(client, { schema, logger: { logQuery: () => queries++ } });

console.log("Version A: one query for the slots, then one per slot");
queries = 0;
const list = await db.select().from(schema.slots).orderBy(asc(schema.slots.id));
for (const slot of list) {
  const rows = await db.select().from(schema.bookings).where(eq(schema.bookings.slotId, slot.id));
  console.log(`  ${slot.day}: ${rows.length} booked`);
}
console.log(`Version A used ${queries} queries.`);

console.log("Version B: slots and bookings together");
queries = 0;
const together = await db.query.slots.findMany({
  with: { bookings: true },
  orderBy: [asc(schema.slots.id)],
});
for (const slot of together) console.log(`  ${slot.day}: ${slot.bookings.length} booked`);
console.log(`Version B used ${queries} query.`);


await client.close();
