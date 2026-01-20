
import React, { useState, useRef, useEffect } from 'react';
import { User } from '../types';
import { HealthIcon, XPIcon, CredsIcon, ReputationIcon, NetworkIcon, BrainIcon, ShoppingIcon, ChipIcon, LightningIcon } from './Icons';
import { useLocalization } from '../localization/LocalizationContext';
import { LEVEL_TITLES } from '../localization/translations';

interface ProgressBarProps {
  value: number;
  max: number;
  color: string;
  label: string;
  icon: React.ReactNode;
}

const StatProgressBar: React.FC<ProgressBarProps> = ({ value, max, color, label, icon }) => (
  <div className="w-full">
    <div className="flex justify-between items-center text-[10px] mb-0.5 leading-none">
        <div className="flex items-center gap-1">
            {icon}
            <span className="font-bold tracking-wider text-gray-400">{label}</span>
        </div>
      <span className="font-cyber-header text-gray-300">{value}/{max}</span>
    </div>
    <div className="w-full bg-gray-800 h-1.5 border border-gray-700">
      <div className={color} style={{ width: `${Math.min(100, (value / max) * 100)}%`, height: '100%' }}></div>
    </div>
  </div>
);


const StatBox: React.FC<{ label: string; value: string | number; color: string; icon: React.ReactNode }> = ({ label, value, color, icon }) => (
    <div className={`bg-black/40 border border-${color}-400/30 p-1 px-2 text-center flex flex-col justify-center items-center h-full`}>
        <div className="flex items-center gap-1 text-[10px] text-gray-500 mb-0.5">
            {icon}
            <span className="uppercase tracking-tighter">{label}</span>
        </div>
        <p className={`text-lg leading-none font-cyber-header text-${color}-400`}>{value}</p>
    </div>
);

const TypewriterText: React.FC<{ text: string }> = ({ text }) => {
  const [display, setDisplay] = useState('');
  
  useEffect(() => {
    let i = 0;
    const interval = setInterval(() => {
      if (i <= text.length) {
        setDisplay(text.slice(0, i) + (i < text.length ? '_' : ''));
        i++;
      } else {
        clearInterval(interval);
      }
    }, 100);
    return () => clearInterval(interval);
  }, [text]);

  return <>{display}</>;
};

interface UserVitalsProps {
    user: User;
    onPrestige: () => void;
    onOpenStats: () => void;
    onSleep?: () => void;
    onOpenDebug?: () => void;
    onOpenMarket: () => void;
    onOpenInventory: () => void;
}

export const UserVitals: React.FC<UserVitalsProps> = ({ user, onPrestige, onOpenStats, onSleep, onOpenDebug, onOpenMarket, onOpenInventory }) => {
  const { t, language } = useLocalization();
  const xpPercentage = (user.xp / user.xpToNextLevel) * 100;
  
  const title = user.playerClass ? (LEVEL_TITLES[language][user.level] || '...') : '';
  
  // Debug Trigger Logic
  const [clickCount, setClickCount] = useState(0);
  const clickTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleAvatarClick = () => {
      setClickCount(prev => prev + 1);
      
      if (clickTimerRef.current) clearTimeout(clickTimerRef.current);
      
      clickTimerRef.current = setTimeout(() => {
          setClickCount(0);
      }, 500); // Reset count if more than 500ms passes between clicks

      if (clickCount + 1 >= 5) {
          if (onOpenDebug) onOpenDebug();
          setClickCount(0);
          if (clickTimerRef.current) clearTimeout(clickTimerRef.current);
      }
  };

  return (
    <section className="bg-black/60 backdrop-blur-md border-b border-cyan-900 p-2 relative shadow-lg">
        {user.level >= 100 && (
            <div className="absolute top-0 right-0 p-1 z-20">
                <button 
                    onClick={() => {
                        if (window.confirm(t('rebootAlert').replace('{version}', (user.prestige + 1).toString()))) {
                            onPrestige();
                        }
                    }}
                    className="bg-red-600 hover:bg-red-500 text-white font-bold px-2 py-0.5 text-[10px] animate-pulse border border-red-400"
                >
                    REBOOT
                </button>
            </div>
        )}
        
        {/* Top Actions - Positioned inside the card to avoid clipping */}
        <div className="absolute top-2 right-2 flex gap-2 z-10">
            {/* Inventory Button */}
            <button 
                onClick={onOpenInventory}
                className="text-blue-400 hover:text-white text-xs font-bold border border-blue-900 bg-black/80 px-3 py-1.5 rounded-sm flex items-center justify-center gap-2 min-w-[36px] transition-all hover:bg-blue-900/40 shadow-[0_0_10px_rgba(59,130,246,0.1)]"
                title={t('inventory')}
            >
                <ChipIcon className="w-5 h-5" />
            </button>

            {/* Market Button */}
            <button 
                onClick={onOpenMarket}
                className="text-yellow-400 hover:text-white text-xs font-bold border border-yellow-900 bg-black/80 px-3 py-1.5 rounded-sm flex items-center justify-center gap-2 min-w-[36px] transition-all hover:bg-yellow-900/40 shadow-[0_0_10px_rgba(234,179,8,0.1)]"
                title={t('market')}
            >
                <ShoppingIcon className="w-5 h-5" />
            </button>

            {/* Stats Button */}
            <button 
                onClick={onOpenStats}
                className="text-cyan-400 hover:text-white text-xs font-bold border border-cyan-900 bg-black/80 px-3 py-1.5 rounded-sm flex items-center justify-center gap-2 min-w-[36px] transition-all hover:bg-cyan-900/40 shadow-[0_0_10px_rgba(6,182,212,0.1)]"
                title={t('statsTitle')}
            >
                <LightningIcon className="w-5 h-5" />
                {user.statPoints > 0 && <span className="animate-pulse text-yellow-400 font-bold text-lg leading-none">!</span>}
            </button>
        </div>

        {/* Compact Layout: Flex Row */}
        <div className="flex gap-3 items-center mb-2">
            {/* Avatar - Cyberpunk Styled */}
            <div 
                className="w-16 h-16 flex-shrink-0 relative group cursor-pointer active:scale-95 transition-transform"
                onClick={handleAvatarClick}
            >
                {/* Cyber Border Container - Simulated with background since clip-path cuts borders */}
                <div className="absolute inset-0 bg-lime-500" style={{ 
                    clipPath: 'polygon(10% 0, 100% 0, 100% 90%, 90% 100%, 0 100%, 0 10%)' 
                }}></div>
                
                {/* Image Container - Slightly smaller to show 'border' */}
                <div className="absolute inset-[2px] bg-black overflow-hidden" style={{ 
                    clipPath: 'polygon(10% 0, 100% 0, 100% 90%, 90% 100%, 0 100%, 0 10%)' 
                }}>
                    <img 
                        src={user.avatarUrl} 
                        alt="User Avatar" 
                        className="w-full h-full object-cover transition-all duration-300 group-hover:scale-110 group-hover:contrast-150 group-hover:brightness-125"
                        style={{ 
                            filter: 'grayscale(100%) sepia(100%) hue-rotate(120deg) saturate(200%)' 
                        }} 
                    />
                </div>
                
                {/* Level Badge Overlay - Repositioned */}
                <div className="absolute -bottom-1 -right-1 bg-black border border-lime-500 text-lime-400 text-[10px] font-cyber-header px-1 leading-none z-10">
                    {user.level}
                </div>
            </div>

            {/* Info & Bars */}
            <div className="flex-grow flex flex-col justify-center gap-1.5">
                <div className="flex items-baseline gap-2 pr-32"> {/* Adjusted padding to clear buttons */}
                    <h2 
                        className="text-lg font-mono font-bold text-cyan-400 leading-none truncate tracking-wider" 
                        style={{ textShadow: '0 0 5px #00f3ff, 0 0 10px #00f3ff' }}
                    >
                        <TypewriterText text={user.name} />
                    </h2>
                    <span className="text-[10px] text-fuchsia-400 font-bold opacity-80 truncate">
                        v{user.prestige}.0 // {title.toUpperCase()}
                    </span>
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                    <StatProgressBar value={user.hp} max={user.maxHp} color="bg-lime-500" label="HP" icon={<HealthIcon className="w-2.5 h-2.5 text-lime-400" />} />
                    <StatProgressBar value={user.ram} max={user.maxRam} color="bg-blue-500" label="RAM" icon={<BrainIcon className="w-2.5 h-2.5 text-blue-400" />} />
                </div>
            </div>
        </div>

         {/* Compact XP Bar */}
         <div className="w-full mb-2 flex items-center gap-2">
             <div className="text-[10px] font-bold text-fuchsia-500 w-4">XP</div>
            <div className="flex-grow bg-gray-800 h-1 border border-gray-700 relative">
                <div className="bg-fuchsia-500 absolute top-0 left-0 h-full" style={{ width: `${xpPercentage}%` }}></div>
            </div>
            <div className="text-[10px] font-cyber-header text-gray-400">{user.xp}/{user.xpToNextLevel}</div>
        </div>

        {/* Compact Stats Grid */}
        <div className="grid grid-cols-3 gap-2 h-10">
             <StatBox label="CREDS" value={user.creds} color="yellow" icon={<CredsIcon className="w-3 h-3 text-yellow-400"/>} />
             <StatBox label="REP" value={user.level >= 100 ? 'MAX' : user.level} color="fuchsia" icon={<ReputationIcon className="w-3 h-3 text-fuchsia-400"/>} />
             <StatBox label="NET" value="OK" color="cyan" icon={<NetworkIcon className="w-3 h-3 text-cyan-400"/>} />
        </div>
    </section>
  );
};
