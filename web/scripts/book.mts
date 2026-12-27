import { count, eq } from "drizzle-orm";
import { client, db } from "../db/client";
import { bookings, slots } from "../db/schema";
import { bookSlot } from "../lib/bookings";

console.log("Part 1: the seat check");
for (const student of ["Sara", "Omar", "Zain"]) {
  try {
    console.log(await bookSlot("Monday", student));
  } catch (e) {
    console.log(`Refused: ${(e as Error).message}`);
  }
}

console.log("Part 2: all or nothing");
const [wednesday] = await db.select().from(slots).where(eq(slots.day, "Wednesday"));
try {
  await db.transaction(async (tx) => {
    await tx.insert(bookings).values({ slotId: wednesday.id, student: "Hina" });
    await tx.insert(bookings).values({ slotId: wednesday.id, student: "Zara" });
    await tx.insert(bookings).values({ slotId: 999, student: "Bilal" });
  });
} catch {
  console.log("The transaction failed on Bilal's booking.");
}
const [{ n }] = await db
  .select({ n: count() })
  .from(bookings)
  .where(eq(bookings.slotId, wednesday.id));
console.log(`Wednesday bookings saved: ${n}`);


await client.close();
