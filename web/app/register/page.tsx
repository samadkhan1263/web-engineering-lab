// Lab 10, Task 2: the Register form.
import { register } from "./actions";

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <section>
      <h1>Create an account</h1>
      {error === "invalid" && <p role="alert">Fill every field. Password: 8 characters or more.</p>}
      {error === "taken" && <p role="alert">That email is already registered.</p>}
      <form action={register}>
        <p className="span-all"><label>Name <input name="name" required /></label></p>
        <p className="span-all"><label>Email <input type="email" name="email" required /></label></p>
        <p className="span-all"><label>Password <input type="password" name="password" minLength={8} required /></label></p>
        <button type="submit">Register</button>
      </form>
    </section>
  );
}
