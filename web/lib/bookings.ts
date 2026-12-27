// Task 4 (Step 1): books one seat inside a transaction.
// .for("update") locks the slot row, so two students cannot both take the last seat.
import { count, eq } from "drizzle-orm";
import { db } from "@/db/client";
import { bookings, slots } from "@/db/schema";

export async function bookSlot(day: string, student: string): Promise<string> {
  return db.transaction(async (tx) => {
    const [slot] = await tx.select().from(slots).where(eq(slots.day, day)).for("update");
    if (!slot) throw new Error(`There is no slot on ${day}.`);

    const [{ taken }] = await tx
      .select({ taken: count() })
      .from(bookings)
      .where(eq(bookings.slotId, slot.id));
    if (taken >= slot.capacity) throw new Error(`${day} is full.`);

    await tx.insert(bookings).values({ slotId: slot.id, student });
    return `${student} booked ${day} (${taken + 1} of ${slot.capacity} seats).`;
  });
}
