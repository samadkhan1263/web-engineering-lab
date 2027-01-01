// Lab 11, Task 3: only an instructor may see all bookings (students get 404).
import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { bookings, slots } from "@/db/schema";
import { requireInstructor } from "@/lib/auth";
import { deleteBooking } from "./actions";

export const metadata = { title: "Instructor" };

export default async function InstructorPage() {
  await requireInstructor();
  const rows = await db
    .select({ id: bookings.id, student: bookings.student, day: slots.day })
    .from(bookings)
    .innerJoin(slots, eq(slots.id, bookings.slotId))
    .orderBy(bookings.id);
  return (
    <section>
      <h1>All bookings</h1>
      <table>
        <thead>
          <tr>
            <th scope="col">Id</th>
            <th scope="col">Student</th>
            <th scope="col">Day</th>
            <th scope="col">Action</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>{row.id}</td>
              <td>{row.student}</td>
              <td>{row.day}</td>
              <td>
                <form action={deleteBooking}>
                  <input type="hidden" name="id" value={row.id} />
                  <button type="submit">Cancel</button>
                </form>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
