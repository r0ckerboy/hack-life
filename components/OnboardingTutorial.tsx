
import React, { useState } from 'react';
import { useLocalization } from '../localization/LocalizationContext';

interface OnboardingTutorialProps {
  onComplete: () => void;
}

export const OnboardingTutorial: React.FC<OnboardingTutorialProps> = ({ onComplete }) => {
  const [step, setStep] = useState(0);
  const { t } = useLocalization();

  const handleNext = () => {
    if (step < 3) {
      setStep(prev => prev + 1);
    } else {
      onComplete();
    }
  };

  const getStepContent = (index: number) => {
      switch(index) {
          // Intro: Center
          case 0: return { 
              title: t('tour_step1_title'), 
              desc: t('tour_step1_desc'), 
              position: 'inset-0 flex items-center justify-center' 
          };
          // Vitals (Top Highlight): Popup moves to Bottom
          case 1: return { 
              title: t('tour_step2_title'), 
              desc: t('tour_step2_desc'), 
              position: 'bottom-32 inset-x-0 flex justify-center' 
          };
          // Tasks (Center Highlight): Popup moves to Top
          case 2: return { 
              title: t('tour_step3_title'), 
              desc: t('tour_step3_desc'), 
              position: 'top-20 inset-x-0 flex justify-center' 
          };
          // Nav (Bottom Highlight): Popup moves to Top/Center
          case 3: return { 
              title: t('tour_step4_title'), 
              desc: t('tour_step4_desc'), 
              position: 'top-1/3 inset-x-0 flex justify-center' 
          };
          default: return { title: '', desc: '', position: '' };
      }
  };

  const content = getStepContent(step);

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm transition-all duration-300" onClick={handleNext}>
      
      {/* Spotlight/Highlight effect based on step */}
      {step === 1 && <div className="absolute top-0 inset-x-0 h-32 bg-transparent border-b-2 border-cyan-500 shadow-[0_0_50px_rgba(6,182,212,0.3)] pointer-events-none"></div>}
      {step === 2 && <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg h-64 bg-transparent border-2 border-yellow-500 shadow-[0_0_50px_rgba(234,179,8,0.3)] pointer-events-none"></div>}
      {step === 3 && <div className="absolute bottom-0 inset-x-0 h-20 bg-transparent border-t-2 border-fuchsia-500 shadow-[0_0_50px_rgba(192,38,211,0.3)] pointer-events-none"></div>}

      <div className={`absolute ${content.position} p-4 pointer-events-none w-full`}>
          <div className="bg-black/90 border-2 border-lime-500 p-6 max-w-sm mx-auto shadow-[0_0_30px_rgba(132,204,22,0.6)] relative overflow-hidden pointer-events-auto transform transition-all duration-500 ease-out animate-in zoom-in-95">
             {/* Scanlines */}
             <div className="absolute inset-0 bg-[linear-gradient(0deg,transparent,rgba(132,204,22,0.1)_50%,transparent)] bg-[length:100%_4px] pointer-events-none"></div>
             
             <div className="flex items-center gap-2 mb-3">
                 <div className="w-2 h-2 bg-lime-500 animate-pulse rounded-full"></div>
                 <span className="font-cyber-header text-lime-400 tracking-widest text-sm uppercase">G.L.I.T.C.H. v1.0</span>
             </div>

             <h3 className="text-xl font-bold text-white mb-2 uppercase">{content.title}</h3>
             <p className="text-lime-100 font-mono text-sm leading-relaxed mb-6">
                 {content.desc}
             </p>

             <div className="flex justify-end">
                 <button 
                    onClick={(e) => { e.stopPropagation(); handleNext(); }}
                    className="bg-lime-600 hover:bg-lime-500 text-black font-bold py-2 px-6 uppercase tracking-widest text-sm shadow-[0_0_15px_rgba(132,204,22,0.4)] transition-all"
                 >
                     {step === 3 ? t('tour_finish') : t('tour_next')}
                 </button>
             </div>
          </div>
      </div>
    </div>
  );
};
