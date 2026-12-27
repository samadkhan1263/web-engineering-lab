// Lab 9, Task 6 (Step 2): reads the slots from PostgreSQL instead of data/slots.json.
// One query fetches every slot together with its bookings (no N+1 problem).
import { asc } from "drizzle-orm";
import { db } from "@/db/client";
import { slots } from "@/db/schema";

export async function getSlots() {
  return db.query.slots.findMany({
    with: { bookings: true },
    orderBy: [asc(slots.id)],
  });
}
