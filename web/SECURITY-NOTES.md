# Lab 11 – Security Notes (Authorisation and XSS)

All results below come from real runs in this project, tested in Chrome through the real pages.
Test accounts (learning only, password `password123`): Sara and Omar (students), Ms Dar (instructor).

## Task 1 – Roles and owners

Migration `drizzle/0003_roles.sql` (`npx drizzle-kit generate --name roles`, then `npx drizzle-kit migrate`):

```sql
ALTER TABLE "bookings" ADD COLUMN "user_id" integer;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "role" text DEFAULT 'student' NOT NULL;--> statement-breakpoint
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
```

`npx tsx scripts/seed-users.mts`:

```text
┌─────────┬────┬─────────┬──────┐
│ (index) │ id │ student │ slot │
├─────────┼────┼─────────┼──────┤
│ 0       │ 2  │ 'Ali'   │ 5    │
│ 1       │ 4  │ 'Sara'  │ 1    │
│ 2       │ 5  │ 'Omar'  │ 1    │
│ 3       │ 9  │ 'Sara'  │ 2    │
│ 4       │ 10 │ 'Omar'  │ 4    │
└─────────┴────┴─────────┴──────┘
```

- **Sara's booking id: 9** (Tuesday). **Omar's booking id: 10** (Thursday).
- Rows 2, 4 and 5 are the Lab 9 test bookings; they have no `user_id`, so they belong to nobody.

## Task 2 – IDOR

Logged in as `sara@example.com`:

| Address | Before the fix | After the fix |
| --- | --- | --- |
| `/bookings/9` (Sara's) | 200 – "Sara — Tuesday at 12:00, Room 214" | 200 – "Sara — Tuesday at 12:00, Room 214" |
| `/bookings/10` (Omar's) | **200 – "Omar — Thursday at 10:00, Lab 3"** (Sara reads Omar's booking) | **404 – "This page could not be found."** |

The fix looks the booking up by its id **and** the logged-in user:
`.where(and(eq(bookings.id, id), eq(bookings.userId, user.id)))`.
A 404 (not 403) does not even confirm that booking 10 exists.

## Task 3 – Roles (RBAC)

| Logged in as | `/instructor` |
| --- | --- |
| `sara@example.com` (student) | 404 – "This page could not be found." |
| `dar@example.com` (instructor) | 200 – table of all bookings: 2 Ali Friday, 4 Sara Monday, 5 Omar Monday, 9 Sara Tuesday, 10 Omar Thursday |

Cancel was not pressed. `requireInstructor()` is called in the page **and** in the `deleteBooking` action.

## Task 4 – Stored XSS

Message sent on `/feedback`: `<img src=x onerror="alert('XSS')">Nice lab`

| | With `dangerouslySetInnerHTML` | After putting `{item.message}` back |
| --- | --- | --- |
| Alert on reload | yes – `alert("XSS")` | none (0 alerts) |
| A new visitor who sent nothing | yes – the alert ran for them too | – |
| What the reader sees | "Attacker: Nice lab" (the tag became a real, broken image) | the text itself: `<img src=x onerror="alert('XSS')">Nice lab` |
| Page HTML | `<span><img src="x" onerror="alert('XSS')">Nice lab</span>` | `&lt;img src=x onerror="alert('XSS')"&gt;Nice lab` |

(In the dev server the alert fired twice per page load, because React builds that HTML again in development.)

## Task 5 – Trusted Types (report-only)

Header on every response: `Content-Security-Policy-Report-Only: require-trusted-types-for 'script'`

Typing `<b>hi</b>` (9 keys) into "Preview as you type":

| | `innerHTML` | `textContent` |
| --- | --- | --- |
| TrustedHTML messages in the Console | 9 (one per key) | 0 |
| What the preview box holds | `<b>hi</b>` (real bold HTML) | `&lt;b&gt;hi&lt;/b&gt;` (plain text) |

The message Chrome printed:

```text
This document requires 'TrustedHTML' assignment. The policy is report-only, so the violation has been logged but no further action has been taken.
```

## Task 6 – Questions

**(a) What is the difference between authentication and authorisation?**
Authentication checks who you are (logging in with a password and getting a session), while authorisation decides what that logged-in person is allowed to see or do, such as only their own bookings or the instructor page.

**(b) Why must the role be checked inside the action as well as the page?**
A server action is just a request that anyone can send without opening our page, so hiding the Cancel button stops nobody; only the check inside `deleteBooking` really stops a student from deleting bookings.

**(c) Why is `{item.message}` safe but `dangerouslySetInnerHTML` not?**
React escapes `{item.message}` (for example `<` becomes `&lt;`), so the browser shows it as text, but `dangerouslySetInnerHTML` hands the string to the browser as real HTML, so attacker tags and event handlers like `onerror` run.

**(d) If Trusted Types were enforced and not report-only, what would happen to the `innerHTML` line?**
The browser would block the assignment and throw a TypeError, so the plain string would never be written into the preview box (the preview would stop working) until the code used `textContent` or a trusted policy.
