// app/page.tsx
import Greeting from '@/components/Greeting';
import AICompanionCard from '@/components/AICompanionCard';
import TodayAdventureCard from '@/components/TodayAdventureCard';
import GrowthTree from '@/components/GrowthTree';
import BottomNavigation from '@/components/BottomNavigation';

export default function Home() {
  return (
    <main className="min-h-screen bg-[#FAF7F0] pb-28 font-sans antialiased">
      <div className="max-w-md mx-auto px-5 py-6 space-y-5">
        <Greeting />
        <AICompanionCard />
        <TodayAdventureCard />
        <GrowthTree />
      </div>
      <BottomNavigation />
    </main>
  );
}