// Task 1 (Step 2): the three tables, the foreign key, the constraints and the relations.
import { pgTable, serial, text, integer, timestamp, unique, check, index } from "drizzle-orm/pg-core";
import { relations, sql } from "drizzle-orm";

export const slots = pgTable(
  "slots",
  {
    id: serial("id").primaryKey(),
    day: text("day").notNull().unique(),
    start: text("start").notNull(),
    end: text("end").notNull(),
    room: text("room").notNull(),
    capacity: integer("capacity").notNull(),
  },
  (t) => [check("capacity_positive", sql`${t.capacity} > 0`)],
);

export const bookings = pgTable(
  "bookings",
  {
    id: serial("id").primaryKey(),
    slotId: integer("slot_id")
      .notNull()
      .references(() => slots.id),
    student: text("student").notNull(),
  },
  (t) => [unique("one_booking_per_student").on(t.slotId, t.student)],
);

// Task 5 (Step 2): third argument adds an index on feedback.name.
export const feedback = pgTable(
  "feedback",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    message: text("message").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [index("feedback_name_idx").on(t.name)],
);

export const slotsRelations = relations(slots, ({ many }) => ({
  bookings: many(bookings),
}));

export const bookingsRelations = relations(bookings, ({ one }) => ({
  slot: one(slots, { fields: [bookings.slotId], references: [slots.id] }),
}));

// Lab 10, Task 1: accounts and login sessions.
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
});

export const sessions = pgTable("sessions", {
  id: text("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
});
