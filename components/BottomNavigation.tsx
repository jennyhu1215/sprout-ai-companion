// components/BottomNavigation.tsx
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const tabs = [
  { id: 'home', label: 'Home', icon: '🏠', href: '/' },
  { id: 'chat', label: 'Sprout', icon: '💬', href: '/sprout' },
  { id: 'tree', label: 'Growth Tree', icon: '🌳', href: '/tree' },
  { id: 'journal', label: 'Journal', icon: '📖', href: '/journal' },
  { id: 'parent', label: 'Parent', icon: '👨‍👩‍👦', href: '/parent', disabled: false }, // 改为可用，展示占位页
];

export default function BottomNavigation() {
  const pathname = usePathname();

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-sm border-t border-[#E8E0D5] flex justify-around items-center py-2 px-2 z-50">
      {tabs.map((tab) => {
        const isActive = pathname === tab.href;
        const isDisabled = tab.disabled;

        if (isDisabled) {
          return (
            <div
              key={tab.id}
              className="flex flex-col items-center gap-0.5 py-1 px-3 rounded-2xl text-gray-300 cursor-not-allowed"
            >
              <span className="text-xl">{tab.icon}</span>
              <span className="text-[10px]">{tab.label}</span>
            </div>
          );
        }

        return (
          <Link
            key={tab.id}
            href={tab.href}
            className={`
              flex flex-col items-center gap-0.5 py-1 px-3 rounded-2xl transition-all
              ${
                isActive
                  ? 'text-[#2D4A22] font-bold bg-[#F0F7ED]'
                  : 'text-gray-400 hover:text-[#5A7D4A]'
              }
            `}
          >
            <span className="text-xl">{tab.icon}</span>
            <span className="text-[10px]">{tab.label}</span>
          </Link>
        );
      })}
    </div>
  );
}