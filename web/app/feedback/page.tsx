// Task 2 (Step 2): /feedback route.
// Task 5 (Step 3): Form that calls the saveFeedback Server Action, plus the list of saved messages.
import { getFeedback } from "@/lib/feedback";
import { saveFeedback } from "./actions";
import LivePreview from "./LivePreview";

export const metadata = { title: "Feedback" };

export default async function FeedbackPage() {
  const items = await getFeedback();

  return (
    <section aria-labelledby="feedback-heading">
      <h1 id="feedback-heading">Send Feedback</h1>
      <form action={saveFeedback}>
        <p className="span-all">
          <label htmlFor="name">Name</label>
          <br />
          <input type="text" id="name" name="name" required />
        </p>
        <p className="span-all">
          <label htmlFor="message">Message</label>
          <br />
          <textarea id="message" name="message" rows={4} required />
        </p>
        <button type="submit">Send</button>
      </form>
      {/* Lab 11, Task 5 */}
      <LivePreview />

      <h2>Messages ({items.length})</h2>
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            {/* Lab 11, Task 4: plain {item.message} - React escapes it, so stored HTML shows as text */}
            <strong>{item.name}:</strong> {item.message}
          </li>
        ))}
      </ul>
    </section>
  );
}
