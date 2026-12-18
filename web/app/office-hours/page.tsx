// Task 2 (Step 2): /office-hours route — the folder name is the web address.
// Task 3 (Step 2): async Server Component that waits for getSlots() and renders the table.
// Task 4 (Step 2): adds the "Book" column using the BookButton Client Component.
// Task 4 (Step 3): adding `useState` here causes an error, because this is a Server Component —
// hooks only work in a file marked "use client". (Lines were added, the error read, then removed.)
import { getSlots } from "@/lib/slots";
import BookButton from "./BookButton";

export const metadata = { title: "Office Hours" };

export default async function OfficeHoursPage() {
  const slots = await getSlots();

  return (
    <section aria-labelledby="office-heading">
      <h1 id="office-heading">Office Hours</h1>
      <table>
        <caption>Weekly office hours</caption>
        <thead>
          <tr>
            <th scope="col">Day</th>
            <th scope="col">Time</th>
            <th scope="col">Location</th>
            <th scope="col">Book</th>
          </tr>
        </thead>
        <tbody>
          {slots.map((slot) => (
            <tr key={slot.day}>
              <th scope="row">{slot.day}</th>
              <td>
                <time dateTime={slot.start}>{slot.start}</time>–
                <time dateTime={slot.end}>{slot.end}</time>
              </td>
              <td>{slot.room}</td>
              <td>
                <BookButton day={slot.day} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
