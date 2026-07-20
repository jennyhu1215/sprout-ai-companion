// app/page.tsx
import Greeting from '@/components/Greeting';
import AICompanionCard from '@/components/AICompanionCard';
import GrowthTree from '@/components/GrowthTree';
import TodayAdventureCard from '@/components/TodayAdventureCard';
import BottomNavigation from '@/components/BottomNavigation';

export default function Home() {
  return (
    <main className="min-h-screen bg-[#FAF7F0] pb-28 font-sans antialiased">
      <div className="max-w-md mx-auto px-5 py-4 space-y-5">
        <Greeting />
        <AICompanionCard />
        <GrowthTree />
        <TodayAdventureCard />
      </div>
      <BottomNavigation />
    </main>
  );
}