
import React from 'react';
import { User, Boss, Quest, Item } from '../types';
import { BOSSES, GIGS, ITEMS } from '../constants';
import { useLocalization } from '../localization/LocalizationContext';
import { FireIcon, CheckCircleIcon } from './Icons';

interface BossBattleModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User;
  onSelectBoss: (id: string) => void;
  onSelectQuest: (id: string) => void;
}

export const BossBattleModal: React.FC<BossBattleModalProps> = ({ isOpen, onClose, user, onSelectBoss, onSelectQuest }) => {
  const { t } = useLocalization();
  if (!isOpen) return null;

  const activeBoss = BOSSES.find(b => b.id === user.activeBossId);

  // Helper to translate tiers
  const getTierTranslation = (tier: string) => {
      if (tier.includes('Tier 1')) return t('tier_1');
      if (tier.includes('Tier 2')) return t('tier_2');
      if (tier.includes('Tier 3')) return t('tier_3');
      return tier;
  };

  return (
    <div className="fixed inset-0 bg-black/95 backdrop-blur-md flex items-center justify-center z-50 p-2 sm:p-4" onClick={onClose}>
      <div className="bg-gray-900 border-2 border-red-500 w-full max-w-3xl h-[90vh] overflow-y-auto flex flex-col shadow-[0_0_50px_rgba(239,68,68,0.4)] relative" onClick={e => e.stopPropagation()}>
        
        {/* CRT Scanline effect overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] z-0 pointer-events-none bg-[length:100%_4px,3px_100%]"></div>

        <div className="relative z-10 flex flex-col h-full">
            <div className="p-4 border-b border-red-500/50 flex justify-between items-center bg-red-900/20">
            <h2 className="text-3xl font-cyber-header text-red-500 cyber-glow-red uppercase tracking-widest">{t('targetAcquisition')}</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-white text-3xl">&times;</button>
            </div>

            <div className="p-6 space-y-8 flex-grow overflow-y-auto">
                
                {/* ACTIVE TARGET */}
                <section>
                    <h3 className="text-xl font-bold text-white uppercase border-b border-gray-700 mb-4 flex items-center gap-2">
                        <FireIcon className="w-5 h-5 text-red-500"/> {t('currentThreat')}
                    </h3>
                    
                    {activeBoss ? (
                        <div className={`p-4 bg-gradient-to-r ${activeBoss.image} border border-white/20 rounded-lg relative overflow-hidden group`}>
                            <div className="absolute inset-0 bg-black/60 group-hover:bg-black/40 transition-all"></div>
                            <div className="relative z-10">
                                <div className="flex justify-between items-start">
                                    <div className="min-w-0 flex-1 mr-4">
                                        <h2 className="text-3xl font-cyber-header text-white mb-1 truncate">{t(`boss_${activeBoss.id}_name`)}</h2>
                                        <p className="text-xs font-bold text-red-300 uppercase tracking-widest bg-black/50 inline-block px-2 py-1 rounded truncate max-w-full">{getTierTranslation(activeBoss.tier)}</p>
                                    </div>
                                    <div className="text-right flex-shrink-0">
                                        <div className="text-4xl font-bold text-white whitespace-nowrap">{user.bossProgress} <span className="text-sm text-gray-300">/ {activeBoss.maxHp} HP</span></div>
                                    </div>
                                </div>
                                <div className="w-full bg-gray-900/80 h-4 mt-4 border border-gray-500 rounded-full overflow-hidden">
                                    <div className="bg-red-500 h-full transition-all duration-500" style={{ width: `${(user.bossProgress / activeBoss.maxHp) * 100}%` }}></div>
                                </div>
                                <p className="mt-4 text-gray-200 italic">"{t(`boss_${activeBoss.id}_desc`)}"</p>
                                <div className="mt-2 text-xs text-red-200 bg-red-900/40 p-2 border-l-2 border-red-500">
                                    <span className="font-bold">{t('threatAssessment')}</span> {t(`boss_${activeBoss.id}_mech`)}
                                    <br/>
                                    <span className="font-bold">{t('damageLabel')}</span> {activeBoss.damage} {t('hpPerFailure')}
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="p-8 text-center border-2 border-dashed border-gray-700 text-gray-500">
                            {t('noActiveTarget')}
                        </div>
                    )}
                </section>

                {/* BOSS LIST */}
                <section>
                    <h3 className="text-xl font-bold text-white uppercase border-b border-gray-700 mb-4">{t('availableContracts')}</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {BOSSES.map(boss => (
                            <button 
                                key={boss.id}
                                onClick={() => onSelectBoss(boss.id)}
                                disabled={boss.id === user.activeBossId}
                                className={`w-full p-3 border text-left transition-all relative overflow-hidden group flex flex-col justify-between ${
                                    boss.id === user.activeBossId 
                                    ? 'border-red-500 bg-red-900/20 opacity-50 cursor-default' 
                                    : 'border-gray-700 bg-gray-900 hover:border-red-400 hover:bg-gray-800'
                                }`}
                            >
                                <div className="flex justify-between items-start w-full mb-2">
                                    <span className={`font-bold truncate pr-2 flex-1 ${boss.id === user.activeBossId ? 'text-red-400' : 'text-gray-200'}`}>{t(`boss_${boss.id}_name`)}</span>
                                    <span className="text-[10px] uppercase text-gray-500 whitespace-nowrap">{getTierTranslation(boss.tier)}</span>
                                </div>
                                <div className="text-xs text-gray-400 line-clamp-2 w-full">{t(`boss_${boss.id}_desc`)}</div>
                            </button>
                        ))}
                    </div>
                </section>

                {/* QUESTS */}
                <section>
                    <h3 className="text-xl font-bold text-white uppercase border-b border-gray-700 mb-4">{t('sideGigs')}</h3>
                    <div className="space-y-4">
                        {GIGS.map(quest => {
                            const active = user.activeQuestId === quest.id;
                            const isCompleted = user.completedQuestIds.includes(quest.id);
                            // Only show progress if active or completed. Otherwise 0.
                            const progress = active ? user.questProgress : (isCompleted ? quest.reqTarget : 0);
                            const percent = Math.min(100, (progress / quest.reqTarget) * 100);

                            return (
                                <div key={quest.id} className={`p-4 border ${active ? 'border-yellow-400 bg-yellow-900/10' : 'border-gray-700 bg-gray-900'} relative`}>
                                    <div className="flex justify-between items-start">
                                        <h4 className="font-bold text-yellow-400 truncate pr-2 flex-1">{t(quest.titleKey)}</h4>
                                        <div className="flex-shrink-0 flex items-center gap-2">
                                            {!active && !isCompleted && (
                                                <button 
                                                    onClick={() => onSelectQuest(quest.id)}
                                                    className="text-xs bg-yellow-600 hover:bg-yellow-500 text-black px-2 py-1 font-bold uppercase"
                                                >
                                                    {t('track')}
                                                </button>
                                            )}
                                            {active && <span className="text-xs text-yellow-500 animate-pulse font-bold uppercase">{t('tracking')}</span>}
                                            {isCompleted && <span className="text-xs text-green-500 font-bold uppercase">{t('complete')}</span>}
                                        </div>
                                    </div>
                                    <p className="text-sm text-gray-300 mb-3">{t(quest.descriptionKey)}</p>
                                    
                                    <div className="mb-3">
                                        <div className="flex justify-between text-xs text-gray-400 mb-1">
                                            <span>{t('quest_progress')}</span>
                                            <span>{progress} / {quest.reqTarget}</span>
                                        </div>
                                        <div className="w-full bg-gray-800 h-1.5 rounded-full overflow-hidden">
                                            <div className="bg-yellow-500 h-full" style={{ width: `${percent}%` }}></div>
                                        </div>
                                    </div>
                                    
                                    <div className="flex items-center gap-2 text-xs text-gray-500 border-t border-gray-800 pt-2">
                                        <span>{t('reward')}</span>
                                        <span className="text-fuchsia-400 font-bold">
                                            {quest.rewards.xp > 0 && `${quest.rewards.xp} XP `}
                                            {quest.rewards.creds > 0 && `${quest.rewards.creds} €$ `}
                                            {quest.rewards.itemId && t(`item_${quest.rewards.itemId}_name`)}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </section>

            </div>
        </div>
      </div>
    </div>
  );
};
