import { eq } from "drizzle-orm";
import { client, db } from "../db/client";
import { bookings, slots } from "../db/schema";

async function attempt(label: string, action: () => Promise<unknown>) {
  try {
    await action();
    console.log(`${label}: saved`);
  } catch (e) {
    const cause = (e as { cause?: Error }).cause ?? (e as Error);
    console.log(`${label}: REJECTED - ${cause.message}`);
  }
}

const [friday] = await db.select().from(slots).where(eq(slots.day, "Friday"));

await attempt("1. Booking for slot 999", () =>
  db.insert(bookings).values({ slotId: 999, student: "Ali" }),
);
await attempt("2. Ali books Friday", () =>
  db.insert(bookings).values({ slotId: friday.id, student: "Ali" }),
);
await attempt("3. Ali books Friday again", () =>
  db.insert(bookings).values({ slotId: friday.id, student: "Ali" }),
);
await attempt("4. A slot with capacity 0", () =>
  db.insert(slots).values({ day: "Saturday", start: "09:00", end: "10:00", room: "Room 1", capacity: 0 }),
);


await client.close();
