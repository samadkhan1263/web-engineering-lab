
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
