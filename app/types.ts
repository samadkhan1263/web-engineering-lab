export interface Slot {
  day: string;
  start: string;
  end: string;
  room: string;
}

export const slots: Slot[] = [
  { day: "Monday", start: "10:00", end: "11:00", room: "Room 214" },
  { day: "Wednesday", start: "14:00", end: "15:00", room: "Room 214" },
];


export function describeSlot(slot: Slot): string {
  return `${slot.day}: ${slot.start} - ${slot.end} in ${slot.room}`;
}


const customBooking = {
  day: "Monday",
  start: "09:00",
  end: "10:00",
  room: "General Computing Lab",
  instructor: "Dr. Abdul Samad", 
};

console.log(describeSlot(customBooking));