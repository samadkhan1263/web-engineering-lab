// Lab 10, Task 3: private page; without a valid session you are sent to /login.
// Lab 10, Task 4: Log out button.
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { logout } from "./actions";

export const metadata = { title: "My account" };

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return (
    <section aria-labelledby="account-heading">
      <h1 id="account-heading">My account</h1>
      <p>
        Signed in as <strong>{user.name}</strong> ({user.email}).
      </p>
      <form action={logout}>
        <button type="submit">Log out</button>
      </form>
    </section>
  );
}
