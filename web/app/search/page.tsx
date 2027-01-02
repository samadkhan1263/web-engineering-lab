// Lab 12, Task 1: search rooms by name.
import { searchSlots } from "@/lib/search";

export const metadata = { title: "Search" };

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const rows = q ? await searchSlots(q) : [];
  return (
    <section>
      <h1>Search Rooms</h1>
      <form action="/search">
        <label htmlFor="q">Room</label> <input id="q" name="q" defaultValue={q} />{" "}
        <button type="submit">Search</button>
      </form>
      <ul>
        {rows.map((r) => (
          <li key={r.id}>
            {r.id}: {r.day}, {r.room}
          </li>
        ))}
      </ul>
    </section>
  );
}
