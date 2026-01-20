
import React from 'react';
import { useLocalization } from '../localization/LocalizationContext';

interface DebugModalProps {
  isOpen: boolean;
  onClose: () => void;
  onResetDailies: () => void;
  onForceNight: () => void;
  onAddTaskPack: () => void;
}

export const DebugModal: React.FC<DebugModalProps> = ({ 
    isOpen, 
    onClose, 
    onResetDailies, 
    onForceNight,
    onAddTaskPack
}) => {
  const { t } = useLocalization();

  if (!isOpen) return null;

  const triggerHaptic = (pattern: number | number[]) => {
      if (navigator.vibrate) {
          navigator.vibrate(pattern);
      }
  };

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-md flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-gray-900 border-2 border-lime-500 w-full max-w-md p-6 shadow-[0_0_50px_rgba(132,204,22,0.4)]" onClick={e => e.stopPropagation()}>
        
        <h2 className="text-xl font-cyber-header text-lime-500 cyber-glow-lime mb-6 border-b border-lime-500 pb-2 text-center uppercase tracking-widest">
            {t('debugTitle')}
        </h2>

        <div className="space-y-4">
            
            <div className="grid grid-cols-1 gap-3">
                <button 
                    onClick={() => { onResetDailies(); alert(t('debugSuccess')); }}
                    className="bg-gray-800 border border-lime-600 text-lime-400 py-2 hover:bg-lime-900/50 uppercase font-bold text-xs tracking-wider"
                >
                    {t('resetDay')}
                </button>
                
                <button 
                    onClick={() => { onForceNight(); onClose(); }}
                    className="bg-red-900/30 border border-red-600 text-red-400 py-2 hover:bg-red-900/50 uppercase font-bold text-xs tracking-wider"
                >
                    {t('forceNight')}
                </button>

                 <button 
                    onClick={() => { onAddTaskPack(); alert(t('debugSuccess')); }}
                    className="bg-gray-800 border border-blue-600 text-blue-400 py-2 hover:bg-blue-900/50 uppercase font-bold text-xs tracking-wider"
                >
                    {t('addTaskPack')}
                </button>
            </div>

            <div className="border-t border-gray-700 pt-4 mt-4">
                <h3 className="text-gray-400 text-xs uppercase font-bold mb-3 text-center">{t('hapticsTitle')}</h3>
                <div className="flex gap-2 justify-center">
                    <button onClick={() => triggerHaptic(10)} className="bg-gray-800 p-2 text-xs border border-gray-600 text-gray-300 hover:text-white">
                        {t('hapticLight')}
                    </button>
                    <button onClick={() => triggerHaptic(50)} className="bg-gray-800 p-2 text-xs border border-gray-600 text-gray-300 hover:text-white">
                        {t('hapticMedium')}
                    </button>
                    <button onClick={() => triggerHaptic([50, 50, 50, 50, 200])} className="bg-gray-800 p-2 text-xs border border-gray-600 text-gray-300 hover:text-white">
                        {t('hapticHeavy')}
                    </button>
                </div>
            </div>

        </div>

        <button 
            onClick={onClose} 
            className="w-full mt-6 py-2 text-gray-500 hover:text-white text-xs uppercase"
        >
            [CLOSE CONSOLE]
        </button>

      </div>
    </div>
  );
};
