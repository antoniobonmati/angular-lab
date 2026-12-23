export interface Talk {
  id: number;
  day: number;
  start: string;
  minutes: number;
  title: string;
  speakers: { name: string }[];
}

/** For a talk at 09:00 that lasts 45 minutes: "09:00 to 09:45". */
export function timeSlot({ start, minutes }: Talk): string {
  console.count('timeSlot');
  const [hour, minute] = start.split(':').map(Number);
  const end = hour * 60 + minute + minutes;
  const two = (part: number) => String(part).padStart(2, '0');
  return `${start} to ${two(Math.floor(end / 60))}:${two(end % 60)}`;
}
