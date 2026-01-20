
import React from 'react';
import { Quest, User } from '../types';
import { useLocalization } from '../localization/LocalizationContext';
import { CheckCircleIcon } from './Icons';

interface QuestWidgetProps {
    quest: Quest | null;
    userProgress: number;
    onComplete: () => void;
}

export const QuestWidget: React.FC<QuestWidgetProps> = ({ quest, userProgress, onComplete }) => {
    const { t } = useLocalization();

    if (!quest) return null;

    const isComplete = userProgress >= quest.reqTarget;
    const progressPercent = Math.min(100, (userProgress / quest.reqTarget) * 100);

    return (
        <div className={`mb-4 relative border-2 transition-all duration-500 overflow-hidden ${isComplete ? 'border-yellow-400 shadow-[0_0_20px_rgba(250,204,21,0.4)] animate-pulse' : 'border-blue-500 bg-blue-900/10'}`}>
            
            {/* Header Tag */}
            <div className={`absolute top-0 left-0 px-3 py-1 text-xs font-bold uppercase tracking-widest z-10 ${isComplete ? 'bg-yellow-400 text-black' : 'bg-blue-600 text-white'}`}>
                {t('quest_header')} {quest.act !== 'Gig' ? `// ACT ${quest.act}` : '// GIG'}
            </div>

            <div className="p-4 pt-8 relative z-0">
                {/* Tech Background Lines */}
                <div className="absolute inset-0 opacity-10 bg-[linear-gradient(45deg,transparent_25%,rgba(0,100,255,0.5)_50%,transparent_75%)] bg-[length:20px_20px]"></div>

                <div className="flex justify-between items-start mb-2 gap-2">
                    <h3 className={`text-xl font-cyber-header uppercase tracking-wider break-words flex-1 ${isComplete ? 'text-yellow-300' : 'text-blue-300'}`}>
                        {t(quest.titleKey)}
                    </h3>
                    {isComplete && <CheckCircleIcon className="w-6 h-6 text-yellow-400 flex-shrink-0" />}
                </div>

                <p className="text-sm text-gray-300 mb-3 font-mono border-l-2 border-blue-500/30 pl-2">
                    {t(quest.descriptionKey)}
                </p>

                {/* Glitch Commentary */}
                <div className="bg-black/40 p-2 mb-3 text-xs italic text-blue-200/70 border border-blue-500/20">
                    <span className="text-blue-500 font-bold not-italic mr-1">[!] GLITCH:</span> 
                    "{t(quest.glitchCommentaryKey)}"
                </div>

                {/* Progress Bar */}
                <div className="mb-2">
                    <div className="flex justify-between text-[10px] text-blue-400 uppercase font-bold mb-1">
                        <span>{t('quest_progress')}</span>
                        <span>{userProgress} / {quest.reqTarget}</span>
                    </div>
                    <div className="w-full bg-black h-2 border border-blue-900 relative">
                        <div 
                            className={`h-full transition-all duration-1000 ${isComplete ? 'bg-yellow-400' : 'bg-blue-500'}`} 
                            style={{ width: `${progressPercent}%` }}
                        ></div>
                    </div>
                </div>

                {/* Complete Button */}
                {isComplete && (
                    <button 
                        onClick={onComplete}
                        className="w-full bg-yellow-500 hover:bg-yellow-400 text-black font-bold py-2 uppercase tracking-widest text-sm shadow-[0_0_15px_rgba(234,179,8,0.5)] transition-all transform hover:scale-[1.01]"
                    >
                        {t('quest_complete_btn')}
                    </button>
                )}
                
                {!isComplete && quest.rewards && (
                    <div className="flex gap-2 justify-end text-[10px] text-gray-500 mt-2">
                        {quest.rewards.xp > 0 && <span>+{quest.rewards.xp} XP</span>}
                        {quest.rewards.creds > 0 && <span>+{quest.rewards.creds} €$</span>}
                    </div>
                )}
            </div>
        </div>
    );
};
