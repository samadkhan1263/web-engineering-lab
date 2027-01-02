
# AI-USAGE.md

## Lab 6

- Generated: First draft of SlotTable.tsx.
- Reviewed: Read the code, ran npm run build,
  and tested the application.
- Rejected: Storing the booking count separately
  because it can be calculated using booked.length.

## Week 7 – Lab 07 (Next.js Server Components, Routing, Server Actions)
- Tool: Claude (Claude Code in VS Code)
- Used for: completing the lab tasks, fixing folder/Git issues, and pushing to GitHub.

## Lab 08 – API Design and JSON APIs

- Tool: Claude Code (Claude Opus 5.5), used in VS Code.
- Generated:
  - `web/app/api/feedback/route.ts`: the whole Route Handler (GET with offset and
    cursor pagination and query validation; POST with JSON parsing, field
    validation, Idempotency-Key check, in-memory idempotency Map, and the error shape).
  - `web/lib/feedback.ts`: changed `addFeedback()` to use "highest ID + 1",
    return the created item, and queue writes.
  - `web/API-NOTES.md`: first draft of all sections, and the curl test
    script whose results are recorded in it.
  - Explanation of how the Lab 7 form reaches `data/feedback.json`.
- Reviewed:
  - _TODO (fill in yourself): e.g. which code I read line by line, which curl
    tests I re-ran myself, what I checked against the lab sheet._
- Rejected and why:
  - _TODO (fill in yourself): e.g. any suggestion I did not accept and my reason._

## Lab 09 – Relational Data with PostgreSQL and Drizzle ORM

- Tool: Claude Code (Claude Opus 5.5), used in VS Code.
- Generated:
  - Typed in the lab-sheet code for `web/db/schema.ts`, `web/db/client.ts`,
    `web/drizzle.config.ts`, `web/lib/bookings.ts` and all five scripts in `web/scripts/`,
    added the `feedback_name_idx` index, and changed `web/lib/slots.ts`,
    `web/app/office-hours/page.tsx` ("Seats left" column) and `web/next.config.ts`.
  - Ran the installs, both migrations and every script once, and copied the real outputs,
    plans and times into `web/DB-NOTES.md` (the explanation sentences are left for me).
  - Added `await client.close();` to the end of each script, because with PGlite 0.6.4 the
    scripts otherwise never exit.
  - Found that the project was in iCloud Drive (files were being removed from the Mac, which caused
    timeouts), and moved the project to `~/dev/web-engineering-lab`, outside iCloud.
- Reviewed:
  - _TODO (fill in yourself)._
- Rejected and why:
  - _TODO (fill in yourself)._

## Lab 10 – Authentication: Passwords, Sessions and Tokens

- Tool: Claude Code (Claude Opus 5.5), used in VS Code.
- Generated:
  - Typed in the lab-sheet code: `users` and `sessions` tables in `web/db/schema.ts`, the new
    `web/db/client.ts`, `web/lib/password.ts`, `web/lib/session.ts`, the Register, Log in and
    My account pages and actions, the Log out button, the two menu links, and `scripts/hash.mts`,
    `scripts/show-users.mts` and `scripts/jwt.mts`.
  - Generated and applied the `0002_auth` migration and ran every script.
  - Tested Register, Log in, the private window, the cookie settings, `document.cookie`, Log out and
    the old-cookie check in headless Chrome, and took the screenshots in `lab10-screenshots/`.
  - Wrote `web/AUTH-NOTES.md`: the real outputs, the Session or JWT table and the answers to the four
    OAuth/passkey questions.
- Reviewed:
  - _TODO (fill in yourself)._
- Rejected and why:
  - _TODO (fill in yourself)._

## Lab 11 – Authorisation and Cross-Site Scripting (XSS)

- Tool: Claude Code (Claude Opus 5.5), used in VS Code.
- Generated:
  - Typed in the lab-sheet code: the `role` and `userId` columns, `id`/`role` in `getCurrentUser`,
    `scripts/seed-users.mts`, `web/lib/auth.ts`, `app/bookings/[id]/page.tsx` (first with the IDOR,
    then the ownership fix), the instructor page and action, the Trusted Types header and
    `app/feedback/LivePreview.tsx` (first with `innerHTML`, then `textContent`).
  - Made the careless `dangerouslySetInnerHTML` change on the feedback page, sent the XSS message,
    and then restored the safe line.
  - Generated and applied the `0003_roles` migration and ran `seed-users.mts` once.
  - Tested every "before" and "after" in headless Chrome and took the screenshots in `lab11-screenshots/`.
  - Wrote `web/SECURITY-NOTES.md`: the real results and the answers to the four questions.
- Reviewed:
  - _TODO (fill in yourself)._
- Rejected and why:
  - _TODO (fill in yourself)._

## Lab 12 – SQL Injection and Server-Side Request Forgery (SSRF)

- Tool: Claude Code (Claude Opus 5.5), used in VS Code.
- Generated:
  - Typed in the lab-sheet code: `web/lib/search.ts` (first the unsafe `sql.raw` version, then the
    parameterised `ilike` version), `app/search/page.tsx`, `scripts/internal.mts`, and
    `app/api/preview/route.ts` (first the unsafe version, then the allowlist version).
  - Ran the searches and preview requests against my own local project only, took the screenshots in
    `lab12-screenshots/`, and checked that no unsafe code is left before committing.
  - Added the Lab 12 section to `web/SECURITY-NOTES.md`: real results and answers to the four questions.
- Reviewed:
  - _TODO (fill in yourself)._
- Rejected and why:
  - _TODO (fill in yourself)._
