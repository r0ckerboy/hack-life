
import React from 'react';
import { RealLifeReward } from '../types';
import { useLocalization } from '../localization/LocalizationContext';

interface AccessGrantedModalProps {
  reward: RealLifeReward | null;
  onDismiss: () => void;
}

export const AccessGrantedModal: React.FC<AccessGrantedModalProps> = ({ reward, onDismiss }) => {
  const { t } = useLocalization();

  if (!reward) return null;

  return (
    <div className="fixed inset-0 bg-black/95 backdrop-blur-xl flex items-center justify-center z-[70] p-4" onClick={onDismiss}>
      <div 
        className="bg-amber-900/20 border-t-8 border-b-8 border-amber-500 w-full max-w-sm p-8 shadow-[0_0_100px_rgba(245,158,11,0.5)] relative overflow-hidden transform animate-[ping_0.1s_ease-out,pulse_2s_infinite]" 
        onClick={e => e.stopPropagation()}
      >
         {/* Holographic Scanlines */}
         <div className="absolute inset-0 bg-[linear-gradient(0deg,transparent,rgba(245,158,11,0.1)_50%,transparent)] bg-[length:100%_4px] pointer-events-none"></div>

        <div className="relative z-10 text-center flex flex-col items-center">
            
            <div className="w-full border-2 border-amber-500 border-dashed p-1 mb-6">
                <div className="bg-amber-500 text-black font-bold uppercase tracking-[0.3em] py-1">
                    {t('accessGranted')}
                </div>
            </div>

            {/* Barcode Visual Simulation */}
            <div className="flex justify-center gap-1 h-12 w-full px-4 mb-6 opacity-80">
                {[...Array(20)].map((_, i) => (
                    <div key={i} className="bg-amber-500" style={{ width: Math.random() > 0.5 ? '4px' : '2px', height: '100%', opacity: Math.random() }}></div>
                ))}
            </div>

            <h2 className="text-2xl font-bold text-white mb-2 uppercase tracking-wide border-b border-amber-500/50 pb-2 w-full">
                {reward.title}
            </h2>

            <p className="text-amber-300 mb-8 font-mono text-sm tracking-tighter">
                {t('dopamineInjection')}
                <br/>
                <span className="text-gray-400 text-xs">{t('protocolExecuted')}</span>
            </p>

            <div className="text-6xl text-amber-500 animate-pulse mb-8">
                🔓
            </div>

            <p className="text-gray-500 text-xs italic mb-4">"{t('enjoyMeatbag')}"</p>

            <button 
                onClick={onDismiss}
                className="w-full bg-amber-600 hover:bg-amber-500 text-black font-bold py-3 uppercase tracking-widest shadow-[0_0_20px_rgba(245,158,11,0.4)] transition-all"
            >
                {t('acknowledge')}
            </button>
        </div>
      </div>
    </div>
  );
};
