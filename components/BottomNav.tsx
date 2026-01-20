
import React from 'react';
import { ActiveView } from '../types';
import { useLocalization } from '../localization/LocalizationContext';

interface BottomNavProps {
  activeView: ActiveView;
  setActiveView: (view: ActiveView) => void;
}

const NavItem: React.FC<{ label: string; isActive: boolean; onClick: () => void; }> = ({ label, isActive, onClick }) => {
  return (
    <button
      onClick={onClick}
      className={`flex-1 p-3 pb-4 text-xs sm:text-sm font-bold uppercase tracking-wider transition-all duration-300 relative ${
        isActive ? 'text-yellow-400 bg-gray-900' : 'text-gray-500 hover:text-white hover:bg-gray-900/50'
      }`}
    >
      {/* Active Indicator Top */}
      {isActive && <div className="absolute top-0 left-0 right-0 h-0.5 bg-yellow-400 shadow-[0_0_8px_theme(colors.yellow.400)]"></div>}
      
      <span className="relative z-10">{label}</span>
    </button>
  );
};

export const BottomNav: React.FC<BottomNavProps> = ({ activeView, setActiveView }) => {
  const { t } = useLocalization();
  
  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 flex justify-center pointer-events-none">
        <nav className="bg-black border-t-2 border-fuchsia-600 w-full max-w-4xl shadow-[0_-10px_40px_rgba(0,0,0,0.9)] flex justify-around overflow-x-auto pointer-events-auto pb-[env(safe-area-inset-bottom)]">
        <NavItem
            label={t('contracts')}
            isActive={activeView === ActiveView.Contracts}
            onClick={() => setActiveView(ActiveView.Contracts)}
        />
        <NavItem
            label={t('dailies')}
            isActive={activeView === ActiveView.Dailies}
            onClick={() => setActiveView(ActiveView.Dailies)}
        />
        <NavItem
            label={t('reflexes')}
            isActive={activeView === ActiveView.Habits}
            onClick={() => setActiveView(ActiveView.Habits)}
        />
        <NavItem
            label={t('link')}
            isActive={activeView === ActiveView.Social}
            onClick={() => setActiveView(ActiveView.Social)}
        />
        </nav>
    </div>
  );
};
