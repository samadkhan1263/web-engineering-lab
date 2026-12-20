# Lab 08 – API Design and JSON APIs (Feedback API)

**Project:** `web-engineering-lab/web` (Next.js 16.5.1, App Router)
**Endpoint:** `/api/feedback`
**Files:** `app/api/feedback/route.ts` (Route Handler), `lib/feedback.ts` (storage helper)

## Contents

1. [How the Lab 7 feedback works (Task 1)](#1-how-the-lab-7-feedback-works-task-1)
2. [API contract](#2-api-contract)
3. [Why POST creates and why GET must not change data](#3-why-post-creates-and-why-get-must-not-change-data)
4. [Offset vs cursor pagination](#4-offset-vs-cursor-pagination)
5. [Storage choice](#5-storage-choice)
6. [Idempotency design](#6-idempotency-design)
7. [Test results (Task 5)](#7-test-results-task-5)
8. [Limitation of the in-memory idempotency store](#8-limitation-of-the-in-memory-idempotency-store)
9. [Checks run](#9-checks-run)

---

## 1. How the Lab 7 feedback works (Task 1)

1. `app/feedback/page.tsx` renders a form with `action={saveFeedback}`.
2. When the form is submitted, the browser sends it to the Server Action `saveFeedback` in
   `app/feedback/actions.ts`. It trims `name` and `message`, ignores empty input, and calls
   `addFeedback()`. Then `revalidatePath("/feedback")` makes Next.js rebuild the page.
3. `lib/feedback.ts` stores everything in **`data/feedback.json`**, a JSON array where each
   item is `{ id, name, message }`. `getFeedback()` reads the array and `addFeedback()` appends
   one item and writes the file back.
4. The page calls `getFeedback()` and lists the messages.

The Lab 7 items already had **numeric IDs**, which were made with `Date.now()` (e.g. `1797597764886`).

## 2. API contract

### Resource

Feedback is a **collection resource** at `/api/feedback`. One item looks like:

```json
{ "id": 123, "name": "Ava", "message": "Helpful session" }
```

| Field     | Type    | Rules                                               |
| --------- | ------- | --------------------------------------------------- |
| `id`      | integer | Assigned by the server, unique, increases over time |
| `name`    | string  | Required, trimmed, 1–80 characters                  |
| `message` | string  | Required, trimmed, 1–1000 characters                |

File paths and idempotency data are **never** returned.

### GET /api/feedback

| Query    | Meaning                                         | Rules                                        |
| -------- | ----------------------------------------------- | -------------------------------------------- |
| `limit`  | how many items to return                        | whole number 0–50, default **10**            |
| `offset` | how many items to skip (offset mode)            | whole number ≥ 0, default **0**              |
| `after`  | return items with `id > after` (cursor mode)    | positive integer; cannot be used with offset |

- **Offset mode** (default): newest first (highest ID first).
  `{ "data": [...], "page": { "limit": 10, "offset": 0, "hasMore": true } }`
- **Cursor mode** (`after` given): IDs in ascending order.
  `{ "data": [...], "page": { "limit": 2, "after": 123, "hasMore": true, "nextCursor": 125 } }`
  `nextCursor` is the last returned ID when another page exists, otherwise `null`.
- `hasMore` is worked out from the data: is anything left after this page?

### POST /api/feedback

- Header `Idempotency-Key` is required: 1–100 visible ASCII characters (`!` to `~`, no spaces).
- Body: JSON object `{ "name": "...", "message": "..." }`. Both are trimmed before checking.
- New key → creates one item → **201 Created** with the item JSON.
- Same key + same normalized request → **201** with the *original* item and the header
  `Idempotency-Replayed: true`. No new item is created.
- Same key + different normalized request → **409 Conflict**.

### Error shape

Every error uses the same shape. Stack traces are never sent; unexpected failures return a
generic `500 INTERNAL_ERROR`.

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "Name is required." } }
```

### Status codes

| Status | When                                                                | `error.code`                                            |
| ------ | ------------------------------------------------------------------- | ------------------------------------------------------- |
| 200    | GET succeeded                                                       | –                                                       |
| 201    | POST created an item (or replayed the original one)                 | –                                                       |
| 400    | Bad query (`limit=abc`, `limit>50`, `after=0`, `after` + `offset`)  | `INVALID_QUERY`                                         |
| 400    | Body is not valid JSON                                              | `INVALID_JSON`                                          |
| 400    | Idempotency-Key missing / invalid                                   | `IDEMPOTENCY_KEY_REQUIRED` / `INVALID_IDEMPOTENCY_KEY`  |
| 409    | Same Idempotency-Key used with a different request                  | `IDEMPOTENCY_KEY_REUSED`                                |
| 422    | Valid JSON, but fields are wrong (empty name, message too long, …)  | `VALIDATION_ERROR`                                      |
| 500    | Unexpected server problem                                           | `INTERNAL_ERROR`                                        |

**400 vs 422:** 400 means the server could not understand the request at all (broken JSON, bad
query, bad header). 422 means the server understood the JSON, but the values break a rule.

## 3. Why POST creates and why GET must not change data

**POST to the collection:** when a client creates feedback, it does not know the new item's
ID, because the server chooses it. So the client sends the data to the *collection*
(`/api/feedback`) and the server adds a new member and replies with `201` and the created item.
POST is not idempotent by nature, because sending it twice normally creates two items. That is
exactly why we add the `Idempotency-Key`.

**GET must be safe:** GET means "read". Browsers, proxies, caches, search crawlers and link
previews may send GET requests on their own, repeat them, or prefetch them. If GET changed data,
these automatic requests could create or delete things without the user meaning to. Because GET
only reads, it can be cached, retried and bookmarked safely. In our handler, GET only calls
`getFeedback()` and never writes.

## 4. Offset vs cursor pagination

| | Offset (`limit` + `offset`) | Cursor (`limit` + `after`) |
| --- | --- | --- |
| How it works | "Skip N items, then take `limit`" | "Take items whose ID is greater than the last one I saw" |
| Jump to any page | Easy (`offset = page × limit`) | Not possible; you must follow `nextCursor` |
| Order here | Newest first | ID ascending |
| New item inserted between requests | Positions shift → **duplicates** (or skips after a delete) | Stable: no duplicates, no skips |
| Cost in a big database | Server still walks over the skipped rows | Uses the ID index directly (`WHERE id > ?`) |

### What really happened when a record was inserted between pages (test 5)

Collection before: IDs `…764886, …805286, …805287 (Bilal), …805288 (Sara)`.

**Offset:**
- Page 1 `?limit=2&offset=0` → `Sara (…288)`, `Bilal (…287)`
- *Insert* `Hamza (…289)`
- Page 2 `?limit=2&offset=2` → `Bilal (…287)`, `Abdul Samad (…286)`

**Bilal appeared on both pages.** The new item went to the top (newest first), pushed
everything down by one, and the old position 2 now held an item the client had already seen.

**Cursor:**
- Page 1 `?limit=2&after=1` → `Abdul (…764886)`, `Abdul Samad (…805286)`, `nextCursor: 1797597805286`
- *Insert* `Hamza (…289)`
- Page 2 `?limit=2&after=1797597805286` → `Bilal (…287)`, `Sara (…288)`,
  `hasMore: true`, `nextCursor: 1797597805288`

**No duplicates and nothing skipped.** The cursor says "after ID …286", which doesn't depend on
how many items are above it. The new item (…289) has a bigger ID, so it simply appears on a
later page (`hasMore` changed to `true`).

**Conclusion:** offset is simple and allows "go to page 5", but it is unreliable when data
changes. Cursor is stable for feeds and infinite scroll, but only moves forward.

## 5. Storage choice

I kept **one file, `data/feedback.json`**, for both the Lab 7 page and the API. I didn't add a
separate API data file. Reasons:

- The page and the API show the same collection. An item created through the API appears on
  `/feedback`, and items from the form appear in the API.
- Old Lab 7 items stay untouched and readable. No migration was needed because they already
  had integer IDs.

Changes in `lib/feedback.ts`:

1. **New IDs = highest existing ID + 1.** `Date.now()` could give two items the same ID if they
   were created in the same millisecond, and could go backwards if the clock changed. *Max + 1*
   is always unique and always increasing, which cursor pagination needs.
2. **`addFeedback()` returns the created item** so POST can send it back in the 201 response.
   The Server Action ignores the return value, so Lab 7 is unchanged.
3. **Writes are queued** (a promise chain) so two requests in the same process cannot both read
   the old array and overwrite each other.

The API (`route.ts`) only calls `getFeedback()` / `addFeedback()`. It doesn't know it's a JSON
file, so in Lab 9 the storage can change to a database without changing the API contract.

## 6. Idempotency design

- Store: `Map<key, { request, result }>` inside `route.ts`.
  `request` = normalized body `{"name":"Ava","message":"Helpful session"}` (after trimming).
  `result` = the created item.
- **Normalized** means compared *after* trimming. So `"  Ava "` and `"Ava"` count as the same
  request (shown in test 6b).
- Order of checks: key → JSON → field validation → idempotency lookup. Invalid requests are
  never saved under a key.
- The key is put in the Map **before** the file write finishes (it stores the promise). If two
  requests with the same key arrive at the same moment in one process, the second waits for the
  first one's result instead of creating a duplicate.
- If saving fails, the key is removed so the client can retry.
- After creating, `revalidatePath("/feedback")` refreshes the Lab 7 page.

## 7. Test results (Task 5)

Run on 2026-12-20 against `npm run dev` on `http://localhost:3000`, using `curl -i`.
Every JSON response had `content-type: application/json`.

| # | Request | Status | Selected headers | Short body |
| - | ------- | ------ | ---------------- | ---------- |
| 1 | `GET /api/feedback` | **200 OK** | content-type: application/json | `{"data":[{"id":1797597805286,"name":"Abdul Samad",…},{"id":1797597764886,"name":"Abdul",…}],"page":{"limit":10,"offset":0,"hasMore":false}}` |
| 2 | `GET /api/feedback?limit=1&offset=0` | **200 OK** | | `{"data":[{"id":1797597805286,"name":"Abdul Samad","message":"I want to test Task 6"}],"page":{"limit":1,"offset":0,"hasMore":true}}` |
| 3a | `GET ?limit=abc` | **400** | | `{"error":{"code":"INVALID_QUERY","message":"Query parameter \"limit\" must be a non-negative whole number."}}` |
| 3b | `GET ?limit=100` | **400** | | `{"error":{"code":"INVALID_QUERY","message":"Query parameter \"limit\" must be at most 50."}}` |
| 3c | `GET ?after=1&offset=0` | **400** | | `{"error":{"code":"INVALID_QUERY","message":"Use either \"offset\" (offset pagination) or \"after\" (cursor pagination), not both."}}` |
| 3d | `GET ?after=0` | **400** | | `{"error":{"code":"INVALID_QUERY","message":"Query parameter \"after\" must be a positive integer feedback ID."}}` |
| 4a | `GET ?limit=2&after=1` (cursor page 1) | **200 OK** | | IDs `…764886, …805286`, `"hasMore":true,"nextCursor":1797597805286` |
| 4b | `GET ?limit=2&after=1797597805286` (next page) | **200 OK** | | IDs `…805287 (Bilal), …805288 (Sara)`, `"hasMore":false,"nextCursor":null` |
| 5 | Insert between pages | see [section 4](#what-really-happened-when-a-record-was-inserted-between-pages-test-5) | | Offset repeated *Bilal*; cursor had no repeat |
| 6a | `POST` key `lab08-demo-001`, Ava / Helpful session | **201 Created** | (no replay header) | `{"id":1797597805290,"name":"Ava","message":"Helpful session"}` |
| 6b | Same key, same request (extra spaces) | **201 Created** | **`idempotency-replayed: true`** | `{"id":1797597805290,"name":"Ava","message":"Helpful session"}` (same ID) |
| 6c | `GET ?limit=50`, count "Ava / Helpful session" | **200** | | **1 copy** only |
| 7 | Same key, message "Different text" | **409 Conflict** | | `{"error":{"code":"IDEMPOTENCY_KEY_REUSED","message":"This Idempotency-Key was already used with a different request."}}` |
| 8a | Malformed JSON `{"name":"Ava",` | **400** | | `{"error":{"code":"INVALID_JSON","message":"Request body must be valid JSON."}}` |
| 8b | Empty name `"   "` | **422** | | `{"error":{"code":"VALIDATION_ERROR","message":"Name is required."}}` |
| 8c | Message of 1001 characters | **422** | | `{"error":{"code":"VALIDATION_ERROR","message":"Message must be at most 1000 characters."}}` |
| 8d | No `Idempotency-Key` | **400** | | `{"error":{"code":"IDEMPOTENCY_KEY_REQUIRED","message":"The Idempotency-Key header is required."}}` |
| 8e | Key `bad key` (has a space) | **400** | | `{"error":{"code":"INVALID_IDEMPOTENCY_KEY","message":"Idempotency-Key must be 1–100 visible ASCII characters."}}` |
| 9 | `GET /feedback` (Lab 7 page) | **200** | | Shows "Messages (6)", including both old Lab 7 messages and the API-created ones |

Example command used (from the lab sheet):

```bash
curl -i -X POST http://localhost:3000/api/feedback \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: lab08-demo-001" \
  -d "{\"name\":\"Ava\",\"message\":\"Helpful session\"}"
```

## 8. Limitation of the in-memory idempotency store

**Limitation:** the `Map` lives only in the memory of one Node.js process.

- **Lost on restart.** After the server restarts (or redeploys), all keys are forgotten. If a
  client retries `lab08-demo-001` after a restart, the server treats it as new and creates a
  **duplicate** Ava item. Keys are also never deleted, so the Map grows forever.
- **Not shared between instances.** If the app runs on 2+ servers (or serverless functions)
  behind a load balancer, the first request may go to server A and the retry to server B. B has
  never seen the key, so it creates a duplicate.
- **Not atomic with the data.** The key and the item are saved in two different places. If the
  process crashes after writing the file but before the response is sent, the item exists but
  the key is gone.
- The write queue in `lib/feedback.ts` also protects only one process. Two processes could
  still overwrite the same JSON file.

**What is needed for safe concurrent requests / multiple instances:**

1. A **shared, persistent store** for keys that every instance uses: a database table
   (e.g. PostgreSQL) or Redis.
2. A **unique constraint** on the idempotency key (e.g. `PRIMARY KEY (key)`), so only one
   request can "claim" a key. The second insert fails and that request reads the stored result.
3. A **transaction** that saves the feedback row *and* the key + request + response together,
   so they succeed or fail as one unit. With Redis, use an atomic `SET key value NX`
   ("only if it doesn't exist") as a lock.
4. An **expiry time (TTL)** for keys (e.g. 24 hours) so the store doesn't grow forever.
5. Handling "still in progress": if a retry arrives while the first request is still running,
   return `409` (or wait) instead of creating a second item.

## 9. Checks run

| Command | Result |
| ------- | ------ |
| `npm run lint` | Passed: no errors, no warnings |
| `npm run build` | Passed: "Compiled successfully", TypeScript OK. Routes: `ƒ /api/feedback` (dynamic), `○ /feedback` |
| `npm run dev` + 20 `curl -i` requests (section 7) | All returned the expected status code, headers and error shape |
| Browser test page `http://localhost:3000/lab08-tests.html` (`public/lab08-tests.html`) | Runs each case with `fetch` and shows request, status, headers and body; used for screenshots |
| `GET /feedback` in the browser | Old Lab 7 messages and API-created messages are all shown |

Environment: Node.js v24.21.0, Next.js 16.5.1 (Turbopack), macOS.

> Note: during testing `node_modules` and `.next/dev` had been offloaded by iCloud ("Optimize
> Mac Storage"), which made ESLint hang and the dev server fail with `ETIMEDOUT`. Fixed with
> `npm ci` and deleting the `.next/dev` cache (both are generated files).
