"use server";
// Lab 10, Task 4: logging out deletes the session row and the cookie.
import { redirect } from "next/navigation";
import { destroySession } from "@/lib/session";

export async function logout() {
  await destroySession();
  redirect("/login");
}
