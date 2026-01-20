
import React from 'react';
import { useLocalization } from '../localization/LocalizationContext';
import { Boss } from '../types';
import { FireIcon, CredsIcon, XPIcon } from './Icons';
import { LottieItem } from './LottieItem';

interface VictoryModalProps {
  boss: Boss | null;
  onDismiss: () => void;
}

const LOTTIE_LOOTBOX = undefined;

export const VictoryModal: React.FC<VictoryModalProps> = ({ boss, onDismiss }) => {
  const { t } = useLocalization();

  if (!boss) return null;

  return (
    <div className="fixed inset-0 bg-red-900/90 backdrop-blur-xl flex items-center justify-center z-[60] p-4" onClick={onDismiss}>
      <div 
        className="bg-black border-4 border-yellow-500 w-full max-w-md p-6 shadow-[0_0_100px_rgba(234,179,8,0.6)] relative overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
         {/* Confetti / Particle Effect Placeholder */}
         <div className="absolute inset-0 bg-[radial-gradient(circle,rgba(255,215,0,0.2)_0%,transparent_70%)] animate-pulse"></div>

        <div className="relative z-10 text-center">
             <div className="flex justify-center mb-4">
                 <div className="w-32 h-32 relative">
                    <LottieItem src={LOTTIE_LOOTBOX} className="w-full h-full" fallbackIcon={<FireIcon className="w-12 h-12 text-black" />} />
                 </div>
             </div>

            <h2 className="text-4xl font-cyber-header text-yellow-500 cyber-glow-yellow uppercase tracking-widest mb-1">
                {t('victoryTitle')}
            </h2>
            <div className="text-red-500 font-bold uppercase tracking-[0.2em] text-sm mb-6">
                {t('bossDefeated')}
            </div>

            <div className="bg-gray-900/80 border border-yellow-600/50 p-4 mb-6 rounded">
                 <h3 className="text-2xl font-bold text-white mb-1">{t(`boss_${boss.id}_name`)}</h3>
                 <p className="text-gray-400 text-xs italic">"{t(`boss_${boss.id}_desc`)}"</p>
            </div>

            <p className="text-yellow-200 mb-6 font-mono text-sm">{t('victoryDesc')}</p>

            <div className="bg-yellow-900/20 border border-yellow-500 p-4 mb-8">
                <div className="text-yellow-500 font-bold uppercase text-xs mb-2 tracking-widest">{t('victoryLoot')}</div>
                <div className="flex justify-center gap-6">
                    <div className="flex flex-col items-center">
                        <XPIcon className="w-6 h-6 text-fuchsia-400 mb-1" />
                        <span className="text-white font-bold text-lg">+1000 XP</span>
                    </div>
                     <div className="flex flex-col items-center">
                        <CredsIcon className="w-6 h-6 text-yellow-400 mb-1" />
                        <span className="text-white font-bold text-lg">+500 €$</span>
                    </div>
                </div>
            </div>

            <button 
                onClick={onDismiss}
                className="w-full bg-yellow-500 hover:bg-yellow-400 text-black font-bold py-4 text-xl uppercase tracking-widest shadow-[0_0_30px_rgba(234,179,8,0.5)] transition-all transform hover:scale-105"
            >
                {t('claimReward')}
            </button>
        </div>
      </div>
    </div>
  );
};
