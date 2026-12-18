// Task 4 (Step 1): Client Component — "use client" moves only this button to the browser,
// so it can use useState and onClick. The rest of the page stays on the server.
"use client";

import { useState } from "react";

export default function BookButton({ day }: { day: string }) {
  const [booked, setBooked] = useState(false);
  const action = booked ? "Cancel" : "Select";

  return (
    <button
      type="button"
      aria-label={`${action} ${day}`}
      onClick={() => setBooked(!booked)}
    >
      {action}
    </button>
  );
}
