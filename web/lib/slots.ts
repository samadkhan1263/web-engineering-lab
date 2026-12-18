// Task 3 (Step 1): Helper that reads data/slots.json on the server.
import { readFile } from "node:fs/promises";
import path from "node:path";

export interface Slot {
  day: string;
  start: string;
  end: string;
  room: string;
}

export async function getSlots(): Promise<Slot[]> {
  const file = path.join(process.cwd(), "data", "slots.json");
  const text = await readFile(file, "utf8");
  return JSON.parse(text) as Slot[];
}
