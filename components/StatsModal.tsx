
import React from 'react';
import { User, PlayerStats, PlayerClass } from '../types';
import { useLocalization } from '../localization/LocalizationContext';
import { FireIcon, BrainIcon, NetworkIcon, CredsIcon } from './Icons';

interface StatsModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User;
  onSpendPoint: (stat: keyof PlayerStats) => void;
  onSetClass: (cls: PlayerClass) => void;
  onUseSkill: () => void;
}

export const StatsModal: React.FC<StatsModalProps> = ({ isOpen, onClose, user, onSpendPoint, onSetClass, onUseSkill }) => {
  const { t } = useLocalization();

  if (!isOpen) return null;

  const renderStatRow = (key: keyof PlayerStats, label: string, desc: string, icon: React.ReactNode, color: string) => (
    <div className={`flex items-center justify-between bg-gray-900/80 p-3 border-l-4 border-${color}-500 mb-2`}>
      <div className="flex items-center gap-3">
        <div className={`text-${color}-500`}>{icon}</div>
        <div>
          <div className="font-bold text-white tracking-wider flex items-center gap-2">
            {label} 
            <span className={`text-${color}-400 text-lg`}>{user.stats[key]}</span>
          </div>
          <div className="text-[10px] text-gray-400 uppercase">{desc}</div>
        </div>
      </div>
      <button 
        onClick={() => onSpendPoint(key)}
        disabled={user.statPoints <= 0}
        className={`px-3 py-1 bg-${color}-500/20 text-${color}-400 border border-${color}-500 hover:bg-${color}-500 hover:text-white transition-all disabled:opacity-30 disabled:cursor-not-allowed font-bold text-lg`}
      >
        +
      </button>
    </div>
  );

  const getSkillName = () => {
      switch(user.playerClass) {
          case PlayerClass.Solo: return t('skillStrike');
          case PlayerClass.Netrunner: return t('skillLag');
          case PlayerClass.Techie: return t('skillBackdoor');
          case PlayerClass.Ripperdoc: return t('skillStim');
          default: return '';
      }
  };

  const getSkillCost = () => {
      switch(user.playerClass) {
          case PlayerClass.Solo: return 40;
          case PlayerClass.Netrunner: return 60;
          case PlayerClass.Techie: return 35;
          case PlayerClass.Ripperdoc: return 50;
          default: return 0;
      }
  };

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-md flex items-center justify-center z-50 p-2 sm:p-4" onClick={onClose}>
      <div className="bg-black border-2 border-cyan-500 w-full max-w-2xl h-[90vh] overflow-y-auto flex flex-col shadow-[0_0_40px_rgba(6,182,212,0.3)]" onClick={e => e.stopPropagation()}>
        
        {/* Header */}
        <div className="p-4 border-b border-cyan-500/50 flex justify-between items-center bg-cyan-900/10">
          <h2 className="text-2xl font-cyber-header text-cyan-400 cyber-glow-cyan">{t('statsTitle')}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white text-2xl">&times;</button>
        </div>

        <div className="p-6 space-y-8 flex-grow">
            
            {/* Stats Section */}
            <div>
                <div className="flex justify-between items-end mb-4">
                    <h3 className="text-lg font-bold text-white uppercase border-b border-gray-700 w-full pb-1">{t('statPoints')}</h3>
                    <span className="text-2xl text-yellow-400 font-cyber-header ml-2 animate-pulse">{user.statPoints}</span>
                </div>
                <div className="grid gap-2">
                    {renderStatRow('overclock', t('overclock'), t('overclockDesc'), <FireIcon className="w-6 h-6"/>, 'red')}
                    {renderStatRow('bandwidth', t('bandwidth'), t('bandwidthDesc'), <BrainIcon className="w-6 h-6"/>, 'blue')}
                    {renderStatRow('firewall', t('firewall'), t('firewallDesc'), <NetworkIcon className="w-6 h-6"/>, 'green')}
                    {renderStatRow('dataMining', t('dataMining'), t('dataMiningDesc'), <CredsIcon className="w-6 h-6"/>, 'yellow')}
                </div>
            </div>

            {/* Class Section */}
            <div>
                <h3 className="text-lg font-bold text-white uppercase border-b border-gray-700 w-full pb-1 mb-4">{t('classSelect')}</h3>
                
                {user.level < 10 ? (
                    <div className="text-center py-8 border border-dashed border-gray-600 text-gray-500">
                        <p className="uppercase tracking-widest">{t('classLocked')}</p>
                    </div>
                ) : !user.playerClass ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                         {[PlayerClass.Solo, PlayerClass.Netrunner, PlayerClass.Techie, PlayerClass.Ripperdoc].map(cls => (
                             <button 
                                key={cls}
                                onClick={() => onSetClass(cls)}
                                className="p-4 border border-gray-600 hover:border-cyan-400 hover:bg-cyan-900/20 text-left transition-all group"
                             >
                                 <div className="font-bold text-cyan-400 group-hover:text-cyan-300 mb-1">{t(cls.toLowerCase() as any)}</div>
                                 <div className="text-xs text-gray-400">{t((cls.toLowerCase() + 'Desc') as any)}</div>
                             </button>
                         ))}
                    </div>
                ) : (
                    <div className="bg-cyan-900/10 border border-cyan-500/50 p-4">
                        <div className="flex justify-between items-start">
                            <div>
                                <span className="text-xs text-cyan-500 uppercase font-bold">{t('currentOs')}</span>
                                <h4 className="text-3xl font-cyber-header text-white mb-1">{t(user.playerClass.toLowerCase() as any)}</h4>
                                <p className="text-xs text-gray-400">{t((user.playerClass.toLowerCase() + 'Desc') as any)}</p>
                            </div>
                            <div className="text-right">
                                <button 
                                    onClick={onUseSkill}
                                    disabled={user.ram < getSkillCost()}
                                    className="bg-fuchsia-600 hover:bg-fuchsia-500 disabled:bg-gray-700 text-white px-4 py-2 font-bold uppercase tracking-wider text-sm shadow-[0_0_15px_rgba(192,38,211,0.5)] transition-all"
                                >
                                    {t('useSkill')}
                                </button>
                                <div className="text-xs text-fuchsia-400 mt-1">{t('skillCost')}: {getSkillCost()}</div>
                            </div>
                        </div>
                        <div className="mt-4 pt-4 border-t border-cyan-500/20">
                             <div className="text-sm text-cyan-300 font-bold">{getSkillName()}</div>
                             {/* Descriptions of skill effects could be elaborated here based on class */}
                        </div>
                    </div>
                )}
            </div>

        </div>
      </div>
    </div>
  );
};
