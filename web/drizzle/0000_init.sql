CREATE TABLE "bookings" (
	"id" serial PRIMARY KEY NOT NULL,
	"slot_id" integer NOT NULL,
	"student" text NOT NULL,
	CONSTRAINT "one_booking_per_student" UNIQUE("slot_id","student")
);
--> statement-breakpoint
CREATE TABLE "feedback" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"message" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "slots" (
	"id" serial PRIMARY KEY NOT NULL,
	"day" text NOT NULL,
	"start" text NOT NULL,
	"end" text NOT NULL,
	"room" text NOT NULL,
	"capacity" integer NOT NULL,
	CONSTRAINT "slots_day_unique" UNIQUE("day"),
	CONSTRAINT "capacity_positive" CHECK ("slots"."capacity" > 0)
);
--> statement-breakpoint
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_slot_id_slots_id_fk" FOREIGN KEY ("slot_id") REFERENCES "public"."slots"("id") ON DELETE no action ON UPDATE no action;