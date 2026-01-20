
import React from 'react';
import { useLocalization } from '../localization/LocalizationContext';

interface LevelUpModalProps {
  level: number | null;
  onDismiss: () => void;
}

export const LevelUpModal: React.FC<LevelUpModalProps> = ({ level, onDismiss }) => {
  const { t } = useLocalization();

  if (!level) return null;

  return (
    <div className="fixed inset-0 bg-black/95 backdrop-blur-xl flex items-center justify-center z-[60] p-4" onClick={onDismiss}>
      <div 
        className="bg-gray-900 border-4 border-lime-500 w-full max-w-sm p-6 shadow-[0_0_80px_rgba(132,204,22,0.6)] relative overflow-hidden transform scale-110 animate-[bounce_0.5s_ease-out]" 
        onClick={e => e.stopPropagation()}
      >
        {/* Animated Background */}
        <div className="absolute inset-0 bg-[repeating-linear-gradient(0deg,transparent,transparent_2px,rgba(0,255,0,0.1)_2px,rgba(0,255,0,0.1)_4px)] pointer-events-none animate-pulse"></div>

        <div className="relative z-10 text-center">
            <h2 className="text-3xl font-cyber-header text-lime-400 cyber-glow-lime uppercase tracking-widest mb-2 animate-pulse">
                {t('levelUpTitle')}
            </h2>
            <div className="h-0.5 bg-lime-500 w-1/2 mx-auto mb-6"></div>

            <p className="text-lime-200 mb-6 font-mono text-sm">{t('levelUpDesc')}</p>

            <div className="text-6xl font-bold text-white mb-2 drop-shadow-[0_0_10px_rgba(255,255,255,0.8)]">
                {level}
            </div>
            <div className="text-lime-500 font-bold uppercase tracking-widest text-sm mb-8">
                {t('levelReached')}
            </div>

            <div className="bg-lime-900/30 border border-lime-600 p-3 mb-6">
                <div className="text-lime-300 font-bold uppercase text-xs mb-1">{t('rewards')}</div>
                <div className="text-white font-bold text-lg">+2 {t('statPointsGain')}</div>
            </div>

            <button 
                onClick={onDismiss}
                className="w-full bg-lime-600 hover:bg-lime-500 text-black font-bold py-3 uppercase tracking-widest shadow-[0_0_20px_rgba(132,204,22,0.4)] transition-all"
            >
                {t('acknowledge')}
            </button>
        </div>
      </div>
    </div>
  );
};
