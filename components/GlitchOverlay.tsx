
import React, { useEffect, useState } from 'react';
import { useLocalization } from '../localization/LocalizationContext';

interface GlitchOverlayProps {
  message: string | null;
  onDismiss: () => void;
  isInitial?: boolean;
}

export const GlitchOverlay: React.FC<GlitchOverlayProps> = ({ message, onDismiss, isInitial }) => {
  const { t } = useLocalization();
  const [visibleText, setVisibleText] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    if (message) {
      setVisibleText('');
      setIsTyping(true);
      let index = 0;
      const interval = setInterval(() => {
        if (index <= message.length) {
          setVisibleText(message.slice(0, index));
          index++;
        } else {
          setIsTyping(false);
          clearInterval(interval);
        }
      }, 30); // Typing speed
      return () => clearInterval(interval);
    }
  }, [message]);

  if (!message) return null;

  return (
    <div className={`fixed bottom-20 left-2 right-2 sm:left-auto sm:right-6 sm:w-96 z-50 transition-all duration-300 transform translate-y-0`}>
      <div 
        className="bg-black/90 border-l-4 border-lime-500 p-4 shadow-[0_0_20px_rgba(132,204,22,0.4)] relative overflow-hidden"
        onClick={onDismiss}
      >
        {/* Scanline */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.1)_50%)] bg-[length:100%_4px] pointer-events-none"></div>
        
        <div className="flex justify-between items-start mb-2 relative z-10">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-lime-500 animate-pulse rounded-full"></div>
            <span className="font-cyber-header text-lime-500 tracking-widest text-sm uppercase">
                {t('glitch_name')} {isTyping ? 'TYPE_OUT...' : 'IDLE'}
            </span>
          </div>
          <button 
            onClick={(e) => { e.stopPropagation(); onDismiss(); }} 
            className="text-gray-500 hover:text-white text-xs uppercase border border-gray-700 px-1"
          >
            [X]
          </button>
        </div>

        <p className="font-mono text-sm text-lime-400 leading-relaxed relative z-10">
            {visibleText}
            {isTyping && <span className="inline-block w-2 h-4 bg-lime-500 ml-1 animate-pulse align-middle"></span>}
        </p>

        {/* Glitch Decorative Elements */}
        <div className="absolute top-0 right-0 w-16 h-16 border-t-2 border-r-2 border-lime-500/20"></div>
        <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-lime-500/20"></div>
      </div>
    </div>
  );
};
