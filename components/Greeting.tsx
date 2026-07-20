// app/components/Greeting.tsx
import { mockUser } from '@/data/mockData';

export default function Greeting() {
  return (
    <div className="space-y-1">
      <h1 className="text-3xl font-bold text-[#2D4A22]">
        Good morning, {mockUser.name}! ☀️
      </h1>
      <p className="text-[#5A7D4A] text-base font-medium">
        {mockUser.greetingSubText}
      </p>
    </div>
  );
}