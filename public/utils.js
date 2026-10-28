export function delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}
export function makeCounter(start = 0) {
    let count = start;
    return () => ++count;
}
export function getRequired(selector, root = document) {
    const el = root.querySelector(selector);
    if (el === null) {
        throw new Error(`Missing required element: ${selector}`);
    }
    return el;
}
export function describeSlot(slot) {
    return `${slot.day}, ${slot.start}–${slot.end}`;
}
