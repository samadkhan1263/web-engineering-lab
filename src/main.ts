import { delay, getRequired, describeSlot, type Slot } from './utils.js';

const tbody = getRequired<HTMLTableSectionElement>('tbody');
const status = getRequired<HTMLElement>('#status');

const slots: Slot[] = [
  { day: 'Monday', start: '10:00', end: '11:00' },
  { day: 'Wednesday', start: '14:00', end: '15:00' },
  { day: 'Friday', start: '09:00', end: '10:00' },
];

tbody.addEventListener('click', async (event: MouseEvent) => {
  // Narrow event.target (EventTarget | null) to an Element
  const target = event.target;
  if (!(target instanceof Element)) return;

  // Narrow closest() (Element | null) to a button
  const button = target.closest('button[data-day]');
  if (!(button instanceof HTMLButtonElement)) return;

  // dataset values are string | undefined
  const day = button.dataset.day;
  if (day === undefined) return;

  // find() returns Slot | undefined
  const slot = slots.find((s) => s.day === day);
  if (slot === undefined) return;

  status.textContent = `Updating ${day}…`;
  await delay(500);

  button.closest('tr')?.classList.toggle('selected');

  const total = tbody.querySelectorAll('button[data-day]').length;
  const booked = tbody.querySelectorAll('tr.selected').length;
  status.textContent = `${describeSlot(slot)}: ${booked} of ${total} selected`;
});

// Task 8: structural typing. `booking` is never declared as a Slot, but it has the right shape.
const booking = { day: 'Monday', start: '10:00', end: '11:00', student: 'Samad' };
console.log(describeSlot(booking));

// Uncomment these two lines, run the typecheck, read the error, then comment them out again:
// const broken = { day: 'Monday', start: '10:00' };
// describeSlot(broken);