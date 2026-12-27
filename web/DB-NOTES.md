# Lab 09 – DB Notes (PostgreSQL with PGlite and Drizzle ORM)

All outputs below are copied from real runs in this project. Package versions used:
`drizzle-orm 0.45.4`, `@electric-sql/pglite 0.6.4`, `drizzle-kit 0.31.11`, `tsx 4.23.16`.

## Task 2 – Migration and seed data

Migration `drizzle/0000_init.sql` was generated with `npx drizzle-kit generate --name init`
and applied with `npx drizzle-kit migrate` (`[✓] migrations applied successfully!`).

Output of `npx tsx scripts/seed.mts`:

```text
┌─────────┬────┬─────────────┬─────────┬─────────┬────────────┬──────────┐
│ (index) │ id │ day         │ start   │ end     │ room       │ capacity │
├─────────┼────┼─────────────┼─────────┼─────────┼────────────┼──────────┤
│ 0       │ 1  │ 'Monday'    │ '10:00' │ '11:00' │ 'Room 214' │ 2        │
│ 1       │ 2  │ 'Tuesday'   │ '12:00' │ '13:00' │ 'Room 214' │ 3        │
│ 2       │ 3  │ 'Wednesday' │ '14:00' │ '15:00' │ 'Room 214' │ 2        │
│ 3       │ 4  │ 'Thursday'  │ '10:00' │ '11:00' │ 'Lab 3'    │ 4        │
│ 4       │ 5  │ 'Friday'    │ '11:00' │ '12:00' │ 'Lab 3'    │ 3        │
└─────────┴────┴─────────────┴─────────┴─────────┴────────────┴──────────┘
```

## Task 3 – Breaking the rules on purpose

Output of `npx tsx scripts/break-rules.mts`:

```text
1. Booking for slot 999: REJECTED - insert or update on table "bookings" violates foreign key constraint "bookings_slot_id_slots_id_fk"
2. Ali books Friday: saved
3. Ali books Friday again: REJECTED - duplicate key value violates unique constraint "one_booking_per_student"
4. A slot with capacity 0: REJECTED - new row for relation "slots" violates check constraint "capacity_positive"
```

| Write | Constraint that stopped it | Type | Why this rule matters for office hours |
| --- | --- | --- | --- |
| 1. Booking for slot 999 | `bookings_slot_id_slots_id_fk` | FOREIGN KEY | _TODO (write your own sentence)_ |
| 3. Ali books Friday again | `one_booking_per_student` | UNIQUE (slot_id, student) | _TODO (write your own sentence)_ |
| 4. A slot with capacity 0 | `capacity_positive` | CHECK (capacity > 0) | _TODO (write your own sentence)_ |

## Task 4 – A transaction for booking

Output of `npx tsx scripts/book.mts`:

```text
Part 1: the seat check
Sara booked Monday (1 of 2 seats).
Omar booked Monday (2 of 2 seats).
Refused: Monday is full.
Part 2: all or nothing
The transaction failed on Bilal's booking.
Wednesday bookings saved: 0
```

Why Wednesday has 0 bookings (the rolled-back group booking):

_TODO (write your own explanation: what happened to Hina and Zara when Bilal's insert failed, and why)._

## Task 5 – Indexes and EXPLAIN ANALYZE

Query: `EXPLAIN ANALYZE SELECT * FROM feedback WHERE name = 'Student 12345'` (20,000 rows in `feedback`).

### Plan 1 – before the index (first run of `npx tsx scripts/explain.mts`)

```text
Added 20,000 test rows.
Seq Scan on feedback  (cost=0.00..437.00 rows=1 width=43) (actual time=2.928..4.072 rows=1.00 loops=1)
  Filter: (name = 'Student 12345'::text)
  Rows Removed by Filter: 19999
  Buffers: shared hit=373 dirtied=1 written=1
Planning:
  Buffers: shared hit=32
Planning Time: 0.574 ms
Execution Time: 4.173 ms
```

Then `index("feedback_name_idx").on(t.name)` was added to the `feedback` table in `db/schema.ts`.
Migration `drizzle/0001_feedback_name_index.sql` (generated with `npx drizzle-kit generate --name feedback_name_index`, applied with `npx drizzle-kit migrate`):

```sql
CREATE INDEX "feedback_name_idx" ON "feedback" USING btree ("name");
```

### Plan 2 – after the index (second run of `npx tsx scripts/explain.mts`)

```text
Index Scan using feedback_name_idx on feedback  (cost=0.29..8.30 rows=1 width=43) (actual time=0.222..0.267 rows=1.00 loops=1)
  Index Cond: (name = 'Student 12345'::text)
  Index Searches: 1
  Buffers: shared hit=3
Planning:
  Buffers: shared hit=14
Planning Time: 0.581 ms
Execution Time: 0.577 ms
```

### Execution times

| Run | Scan type | Rows Removed by Filter | Planning Time | Execution Time |
| --- | --- | --- | --- | --- |
| Before index | Seq Scan on feedback | 19999 | 0.574 ms | 4.173 ms |
| After index | Index Scan using feedback_name_idx | – | 0.581 ms | 0.577 ms |

What the two plans show:

_TODO (write your own explanation of Seq Scan vs Index Scan and the time difference)._

## Task 6 – The N+1 problem and the Office Hours page

Output of `npx tsx scripts/n-plus-one.mts`:

```text
Version A: one query for the slots, then one per slot
  Monday: 2 booked
  Tuesday: 0 booked
  Wednesday: 0 booked
  Thursday: 0 booked
  Friday: 1 booked
Version A used 6 queries.
Version B: slots and bookings together
  Monday: 2 booked
  Tuesday: 0 booked
  Wednesday: 0 booked
  Thursday: 0 booked
  Friday: 1 booked
Version B used 1 query.
```

Why Version A needs 6 queries and Version B needs 1:

_TODO (write your own explanation)._

### Office Hours page (`/office-hours`) read from the database

Table as served by `npm run dev` (HTTP 200):

| Day | Time | Location | Seats left |
| --- | --- | --- | --- |
| Monday | 10:00–11:00 | Room 214 | 0 of 2 |
| Tuesday | 12:00–13:00 | Room 214 | 3 of 3 |
| Wednesday | 14:00–15:00 | Room 214 | 2 of 2 |
| Thursday | 10:00–11:00 | Lab 3 | 4 of 4 |
| Friday | 11:00–12:00 | Lab 3 | 2 of 3 |

Screenshot: _TODO (add your own screenshot of the page)._

## Changes from the lab sheet

- Every script ends with `await client.close();`. With PGlite 0.6.4 the script otherwise prints its
  output but never exits, because the open database keeps Node running. This does not change any result.
