// Task 5 (Step 1): Reads saved feedback from data/feedback.json and appends new messages.
// Lab 08: addFeedback now returns the created item and gives it the next integer ID
// (highest existing ID + 1). Existing Lab 7 items keep their IDs, so they stay readable.
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export interface Feedback {
  id: number;
  name: string;
  message: string;
}

const file = path.join(process.cwd(), "data", "feedback.json");

export async function getFeedback(): Promise<Feedback[]> {
  try {
    return JSON.parse(await readFile(file, "utf8")) as Feedback[];
  } catch {
    return [];
  }
}

// Lab 08: writes run one after another inside this process, so two requests
// cannot both read the old array and overwrite each other's new item.
let writeQueue: Promise<unknown> = Promise.resolve();

export function addFeedback(name: string, message: string): Promise<Feedback> {
  const task = writeQueue.then(async () => {
    const all = await getFeedback();
    const nextId = all.reduce((max, item) => Math.max(max, item.id), 0) + 1;
    const item: Feedback = { id: nextId, name, message };
    all.push(item);
    await writeFile(file, JSON.stringify(all, null, 2));
    return item;
  });
  writeQueue = task.catch(() => undefined);
  return task;
}
