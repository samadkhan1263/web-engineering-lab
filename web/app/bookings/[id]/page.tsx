// Lab 11, Task 2: the booking is looked up by its id AND the logged-in user, so nobody can read
// someone else's booking by changing the id (IDOR fix). Not yours -> 404, which does not reveal it exists.
import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db } from "@/db/client";
import { bookings, slots } from "@/db/schema";
import { requireUser } from "@/lib/auth";

export default async function BookingPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const [row] = await db
    .select({ student: bookings.student, day: slots.day, start: slots.start, room: slots.room })
    .from(bookings)
    .innerJoin(slots, eq(slots.id, bookings.slotId))
    .where(and(eq(bookings.id, id), eq(bookings.userId, user.id)));
  if (!row) notFound();
  return (
    <section>
      <h1>Booking {id}</h1>
      <p>
        {row.student} — {row.day} at {row.start}, {row.room}
      </p>
    </section>
  );
}
