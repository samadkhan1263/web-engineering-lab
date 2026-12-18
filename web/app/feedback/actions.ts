// Task 5 (Step 2): Server Action — "use server" makes saveFeedback run only on the server.
// Task 6 (Step 2): revalidatePath("/feedback") tells Next.js the page is out of date and rebuilds it.
"use server";

import { revalidatePath } from "next/cache";
import { addFeedback } from "@/lib/feedback";

export async function saveFeedback(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const message = String(formData.get("message") ?? "").trim();
  if (name === "" || message === "") return;

  await addFeedback(name, message);
  revalidatePath("/feedback");
}
