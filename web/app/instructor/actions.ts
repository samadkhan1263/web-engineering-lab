"use server";
// Lab 11, Task 3: the role is checked INSIDE the action too, because anyone can send this request
// without using our page. Hiding the button is not security.
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { bookings } from "@/db/schema";
import { requireInstructor } from "@/lib/auth";

export async function deleteBooking(formData: FormData) {
  await requireInstructor();
  const id = Number(formData.get("id"));
  await db.delete(bookings).where(eq(bookings.id, id));
  revalidatePath("/instructor");
}
