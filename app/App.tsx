import './src/index.css';
import { useState } from 'react';
import { Greeting } from './Greeting';
import { SlotTable } from './SlotTable';
import { StatusMessage } from './StatusMessage';
import { slots } from './types';

export default function App() {
  const [booked, setBooked] = useState<string[]>([]);

  function toggle(day: string) {
    setBooked((current) =>
      current.includes(day)
        ? current.filter((d) => d !== day)
        : [...current, day]
    );
  }

  return (
    <div>
      <Greeting name="Student" />
      <SlotTable slots={slots} booked={booked} onToggle={toggle} />
      <StatusMessage count={booked.length} total={slots.length} />
    </div>
  );
}