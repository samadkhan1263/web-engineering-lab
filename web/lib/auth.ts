// Lab 11, Task 2: shared checks. 1) logged in?  2) (in the page) is it yours?  3) allowed role?
import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireInstructor() {
  const user = await requireUser();
  if (user.role !== "instructor") notFound();
  return user;
}
