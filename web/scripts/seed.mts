
import { client, db } from "../db/client";
import { slots } from "../db/schema";

await db.insert(slots).values([
  { day: "Monday", start: "10:00", end: "11:00", room: "Room 214", capacity: 2 },
  { day: "Tuesday", start: "12:00", end: "13:00", room: "Room 214", capacity: 3 },
  { day: "Wednesday", start: "14:00", end: "15:00", room: "Room 214", capacity: 2 },
  { day: "Thursday", start: "10:00", end: "11:00", room: "Lab 3", capacity: 4 },
  { day: "Friday", start: "11:00", end: "12:00", room: "Lab 3", capacity: 3 },
]);

console.table(await db.select().from(slots));


await client.close();
