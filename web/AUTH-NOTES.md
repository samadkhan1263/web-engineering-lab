# Lab 10 – Auth Notes (Passwords, Sessions and Tokens)

All outputs below are copied from real runs in this project. The test account is
`Lab Tester` / `lab.tester@example.com` with the throwaway password `test-pass-2026` (not a real password).

## Task 1 – The users and sessions tables

Migration `drizzle/0002_auth.sql` (`npx drizzle-kit generate --name auth`):

```sql
CREATE TABLE "sessions" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"expires_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"password_hash" text NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
```

`npx drizzle-kit migrate`:

```text
[✓] migrations applied successfully!
```

`npm run build` also succeeds with the new `db/client.ts` (the build uses an in-memory database).

## Task 2 – Hashing passwords and registering

`npx tsx scripts/hash.mts`:

```text
Hash 1: 71d5568a9545180dd68f76f411903038:6a132c873eefd04fb229bb62df5...
Hash 2: 24f72c149eeb0b1a9b87d317b983c788:c6a22216148b72b366afade5c89...
Same text?     false
Right password: true
Wrong password: false
```

The same password gives two different hashes because each one has a new random salt
(the part before the `:`).

Registering at `/register` sent the browser to `/login`. Registering the same email again showed
"That email is already registered." (`/register?error=taken`).

`npx tsx scripts/show-users.mts` (dev server stopped):

```text
1 lab.tester@example.com a7758584b962bd8361e44993c5a753bf:3c6be1c...
Open sessions: 0
```

The database holds only `salt:hash`, never the password itself.

## Task 3 – Log in and the private /account page

| Test | Result |
| --- | --- |
| Correct email, wrong password | `/login?error=1` – "Email or password is incorrect." |
| Unknown email | `/login?error=1` – "Email or password is incorrect." (same message) |
| Correct email and password | `/account` – "Signed in as **Lab Tester** (lab.tester@example.com)." |
| `/account` in a private window (no cookie) | redirected to `/login` |

## Task 4 – Cookie settings and log out

The `session` cookie as the browser stores it (DevTools → Application → Cookies):

| Setting | Value seen | Meaning |
| --- | --- | --- |
| httpOnly | true | JavaScript cannot read the cookie. |
| secure | true | Sent only over HTTPS (and localhost). |
| sameSite | Lax | Other websites cannot use it to submit forms as you. |
| maxAge | expires in about 24 hours | How long it lasts (one day). |
| path | / | Sent with every page of the site. |

`document.cookie` in the Console while logged in printed `""`: the session cookie is not visible to JavaScript.

Log out and old cookie test:

```text
Log out                         -> /login, session cookie removed from the browser
Old session cookie added back   -> /account redirects to /login
show-users.mts after logout     -> Open sessions: 0
```

The old cookie no longer works because logging out deleted the session row from the database; the
server finds no matching row, so the cookie is just a random string.

## Task 5 – Session or JWT?

`npx tsx scripts/jwt.mts`:

```text
Token: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOjEsInJvbGUiOiJzdHVkZW50IiwiZXhwIjoxNzk4MzY5MTcyfQ.GiX2Lp6OVrlYggCdR10lyigzCPqcOn44J8QtR0hPujw
Anyone can read the payload: { sub: 1, role: 'student', exp: 1798369172 }
Original token: accepted
Role changed to admin: rejected: bad signature
Old token: rejected: expired
```

| Question | Session | JWT |
| --- | --- | --- |
| Where are the user details kept? | In the database (`users` and `sessions` tables); the cookie holds only a random token. | Inside the token itself (the payload), carried by the browser. |
| Is the database checked on every request? | Yes, the token's hash is looked up in `sessions` on every request. | No, the server only checks the signature and `exp`. |
| Can the server log a user out at once? | Yes, delete the session row and the cookie stops working immediately. | Not easily; the token stays valid until it expires (unless the server keeps a block list). |
| What can someone read from the ticket? | Nothing useful; it is a random string. | Everything in the payload (`sub`, `role`, `exp`), because it is only base64url, not encrypted. |

## Task 6 – "Sign in with Google" and passkeys

(a) **Does our app see your Google password?** No, you type it only on Google's own page, and our app only receives a code from Google.

(b) **What is the ID token for?** It is a signed token from Google that tells our app who you are (your account ID, email and name), and that part is OIDC.

(c) **What does `state` protect against?** It stops an attacker from sending you back to our app with their own login code (a CSRF attack on the login), because the app checks that the returned `state` matches the one it sent.

(d) **Why is a passkey hard to steal with a fake website?** The private key never leaves your device and is tied to the real website's domain, so a fake site cannot get a valid signature and there is no password you could type into it.
