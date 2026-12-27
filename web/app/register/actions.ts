"use server";
// Lab 10, Task 2: validates the form, refuses a used email, and saves only the password hash.
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { users } from "@/db/schema";
import { hashPassword } from "@/lib/password";

export async function register(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (name === "" || !email.includes("@") || password.length < 8) {
    redirect("/register?error=invalid");
  }

  const [existing] = await db.select().from(users).where(eq(users.email, email));
  if (existing) redirect("/register?error=taken");

  await db.insert(users).values({ name, email, passwordHash: hashPassword(password) });
  redirect("/login");
}
