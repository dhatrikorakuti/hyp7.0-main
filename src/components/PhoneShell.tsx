// PhoneShell: Generic phone frame component with notch and safe areas
// Provides consistent mobile UI chrome for all three apps

import React from 'react';

interface PhoneShellProps {
  title: string;
  children: React.ReactNode;
  theme: 'blinkit' | 'rapido' | 'user';
  onClick?: () => void;
  isFocused?: boolean;
}

const themeColors = {
  blinkit: {
    bg: 'bg-[#0f172a]',
    header: 'bg-yellow-400/10 border-b border-yellow-400/20',
    text: 'text-yellow-400',
    accent: 'bg-yellow-400',
  },
  rapido: {
    bg: 'bg-[#0f172a]',
    header: 'bg-amber-400/10 border-b border-amber-400/20',
    text: 'text-amber-400',
    accent: 'bg-amber-400',
  },
  user: {
    bg: 'bg-[#0f172a]',
    header: 'bg-emerald-400/10 border-b border-emerald-400/20',
    text: 'text-emerald-400',
    accent: 'bg-emerald-400',
  },
};

export default function PhoneShell({ title, children, theme, onClick, isFocused }: PhoneShellProps) {
  const colors = themeColors[theme];

  return (
    <div
      onClick={onClick}
      className={`flex flex-col ${isFocused ? 'w-[480px] h-[860px]' : 'w-[320px] h-[700px]'} max-w-full max-h-[95vh] bg-black rounded-[46px] shadow-[0_0_100px_rgba(0,0,0,0.6)] overflow-hidden relative border-[10px] border-[#1e293b] cursor-pointer transition-all duration-500 hover:scale-[1.01] active:scale-[0.98] group ring-1 ring-white/5`}
    >
      {/* Phone notch */}
      <div className={`absolute top-0 left-1/2 transform -translate-x-1/2 ${isFocused ? 'w-60 h-10' : 'w-40 h-8'} bg-gray-900 rounded-b-3xl z-50 flex items-center justify-center`}>
        <div className={`w-3 h-3 bg-blue-500/20 rounded-full mr-2`}></div>
        <div className={`w-20 h-1.5 bg-gray-800 rounded-full`}></div>
      </div>

      {/* Screen content */}
      <div className={`flex-1 ${colors.bg} overflow-hidden flex flex-col pt-8`}>
        {/* Status bar */}
        <div className="h-7 flex items-center justify-between px-8 text-[10px] font-black tracking-tighter text-gray-500 uppercase">
          <span className="flex items-center gap-1.5">
            <span className="w-1 h-1 bg-emerald-500 rounded-full"></span>
            LTE 5G
          </span>
          <div className="flex items-center gap-2">
            <span>9:41 AM</span>
            <div className="w-5 h-2.5 border border-gray-700 rounded-sm p-[1px]">
              <div className="h-full bg-gray-500 rounded-sm w-4/5"></div>
            </div>
          </div>
        </div>

        {/* App header */}
        <div className={`${colors.header} ${colors.text} px-8 py-5 backdrop-blur-md`}>
          <div className="flex items-center justify-between">
            <h1 className={`${isFocused ? 'text-2xl' : 'text-xl'} font-black tracking-tight uppercase`}>{title}</h1>
            <div className={`w-2 h-2 rounded-full ${colors.accent.replace('bg-', 'bg-')}`}></div>
          </div>
        </div>

        {/* App content */}
        <div className="flex-1 overflow-y-auto no-scrollbar relative">
          {children}
        </div>
      </div>

      {/* Home indicator */}
      <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 w-32 h-1.5 bg-gray-800/50 rounded-full backdrop-blur-sm z-50"></div>
    </div>
  );
}

