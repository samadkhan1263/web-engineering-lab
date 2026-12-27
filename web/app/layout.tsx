// Task 2 (Step 1): Shared layout — wraps every page with a skip link, header + Link nav, main and footer.
// Task 1 (Step 3): globals.css is the Lab 5 stylesheet copied from ../public/styles.css.
import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Web Engineering Lab",
  description: "Office hours and feedback",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <header>
          <strong>Web Engineering Lab</strong>
          <nav>
            <ul>
              {/* Task 2: next/link changes pages without reloading the whole site */}
              <li><Link href="/" className="nav-link">Home</Link></li>
              <li><Link href="/office-hours" className="nav-link">Office Hours</Link></li>
              <li><Link href="/feedback" className="nav-link">Feedback</Link></li>
              {/* Lab 10, Task 4 */}
              <li><Link href="/register" className="nav-link">Register</Link></li>
              <li><Link href="/account" className="nav-link">My account</Link></li>
            </ul>
          </nav>
        </header>
        <main id="main-content">{children}</main>
        <footer>
          <address>Contact your instructor for help.</address>
        </footer>
      </body>
    </html>
  );
}
