export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function makeCounter(start = 0): () => number {
  let count = start;
  return () => ++count;
}

export function getRequired<T extends Element>(
  selector: string,
  root: ParentNode = document,
): T {
  const el = root.querySelector<T>(selector);
  if (el === null) {
    throw new Error(`Missing required element: ${selector}`);
  }
  return el;
}

export interface Slot {
  day: string;
  start: string;
  end: string;
}

export function describeSlot(slot: Slot): string {
  return `${slot.day}, ${slot.start}–${slot.end}`;
}