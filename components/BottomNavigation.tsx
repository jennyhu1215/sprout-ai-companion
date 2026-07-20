// app/components/BottomNavigation.tsx
'use client';

import { useState } from 'react';

const tabs = [
  { id: 'home', label: 'Home', icon: '🏠' },
  { id: 'chat', label: 'Chat', icon: '💬' },
  { id: 'tree', label: 'Growth Tree', icon: '🌳' },
  { id: 'journal', label: 'Journal', icon: '📖' },
  { id: 'parent', label: 'Parent', icon: '👨‍👩‍👦', disabled: true },
];

export default function BottomNavigation() {
  const [activeTab, setActiveTab] = useState('home');

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-sm border-t border-[#E8E0D5] flex justify-around items-center py-2 px-2">
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        const isDisabled = tab.disabled;

        return (
          <button
            key={tab.id}
            onClick={() => !isDisabled && setActiveTab(tab.id)}
            disabled={isDisabled}
            className={`
              flex flex-col items-center gap-0.5 py-1 px-3 rounded-2xl transition-all
              ${
                isActive
                  ? 'text-[#2D4A22] font-bold'
                  : isDisabled
                  ? 'text-gray-300 cursor-not-allowed'
                  : 'text-gray-400'
              }
              ${isActive ? 'bg-[#F0F7ED]' : ''}
            `}
          >
            <span className="text-xl">{tab.icon}</span>
            <span className="text-[10px]">{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}