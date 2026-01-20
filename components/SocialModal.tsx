
import React, { useState } from 'react';
import { User, Gang, GangIcon as GangIconType } from '../types';
import { BOSSES } from '../constants';
import { NetworkIcon, FireIcon, SkullIcon, LightningIcon, SwordIcon, ChipIcon, CredsIcon } from './Icons';
import { useLocalization } from '../localization/LocalizationContext';

interface SocialModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User;
  gang: Gang | null;
  onCreateGang: (name: string, tag: string, desc: string, icon: GangIconType) => void;
  onJoinGang: (code: string) => void;
}

// Helper component for rendering constructed Gang Icon
const GangEmblem: React.FC<{ icon: GangIconType, size?: 'sm' | 'md' | 'lg' }> = ({ icon, size = 'md' }) => {
    const getSize = () => {
        if (size === 'sm') return 'w-8 h-8';
        if (size === 'lg') return 'w-32 h-32';
        return 'w-16 h-16';
    };

    const getSymbol = () => {
        const props = { className: 'w-1/2 h-1/2 text-white z-10' };
        switch(icon.symbol) {
            case 'skull': return <SkullIcon {...props} />;
            case 'lightning': return <LightningIcon {...props} />;
            case 'katana': return <SwordIcon {...props} />;
            case 'chip': return <ChipIcon {...props} />;
            default: return <SkullIcon {...props} />;
        }
    };

    const getShapeClass = () => {
        switch(icon.shape) {
            case 'circle': return 'rounded-full';
            case 'hexagon': return 'clip-path-hexagon'; // Needs CSS class or inline clip-path
            case 'shield': return 'clip-path-shield'; // Needs CSS
            default: return '';
        }
    };

    const getColorClass = () => {
        switch(icon.color) {
            case 'green': return 'bg-lime-600 border-lime-400';
            case 'pink': return 'bg-fuchsia-600 border-fuchsia-400';
            case 'blue': return 'bg-cyan-600 border-cyan-400';
            case 'yellow': return 'bg-yellow-600 border-yellow-400';
            default: return 'bg-gray-600';
        }
    };

    // Inline styles for complex shapes if CSS classes aren't available globally
    const shapeStyle: React.CSSProperties = icon.shape === 'hexagon' 
        ? { clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)' }
        : icon.shape === 'shield'
        ? { clipPath: 'polygon(50% 0, 100% 0, 100% 75%, 50% 100%, 0 75%, 0 0)' }
        : { borderRadius: '50%' };

    return (
        <div 
            className={`${getSize()} ${getColorClass()} flex items-center justify-center border-2 shadow-[0_0_15px_rgba(0,0,0,0.5)] relative overflow-hidden`}
            style={shapeStyle}
        >
            <div className="absolute inset-0 bg-black/20"></div>
            {getSymbol()}
        </div>
    );
};

export const SocialModal: React.FC<SocialModalProps> = ({ isOpen, onClose, user, gang, onCreateGang, onJoinGang }) => {
  const { t } = useLocalization();
  const [view, setView] = useState<'landing' | 'create' | 'join'>('landing');
  
  // Create Form State
  const [newName, setNewName] = useState('');
  const [newTag, setNewTag] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newIcon, setNewIcon] = useState<GangIconType>({ symbol: 'skull', shape: 'shield', color: 'green' });

  // Join Form State
  const [joinCode, setJoinCode] = useState('');

  if (!isOpen) return null;

  // Render logic based on whether user is in a gang or not
  const activeView = gang ? 'hideout' : view;

  const handleCreateSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      onCreateGang(newName, newTag, newDesc, newIcon);
  };

  const handleJoinSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      onJoinGang(joinCode);
  };

  // --- VIEW: LANDING ---
  const renderLanding = () => (
      <div className="h-full flex flex-col items-center justify-center gap-8 p-8">
          <div className="text-center">
              <h2 className="text-4xl font-cyber-header text-white mb-2">{t('gang_no_affiliation')}</h2>
              <p className="text-gray-400 max-w-md mx-auto">{t('gang_join_desc')}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-2xl">
              <button 
                onClick={() => setView('join')}
                className="group border border-gray-600 bg-black/50 p-8 hover:border-cyan-500 hover:bg-cyan-900/20 transition-all flex flex-col items-center gap-4"
              >
                  <NetworkIcon className="w-16 h-16 text-gray-500 group-hover:text-cyan-400 transition-colors"/>
                  <span className="text-xl font-bold text-white group-hover:text-cyan-400">{t('gang_join_code')}</span>
              </button>

              <button 
                onClick={() => setView('create')}
                className="group border border-gray-600 bg-black/50 p-8 hover:border-fuchsia-500 hover:bg-fuchsia-900/20 transition-all flex flex-col items-center gap-4 relative overflow-hidden"
              >
                  <div className="absolute top-2 right-2 flex items-center gap-1 text-yellow-500 font-bold text-xs bg-black px-2 py-1 border border-yellow-600">
                      <CredsIcon className="w-3 h-3"/> 1000
                  </div>
                  <FireIcon className="w-16 h-16 text-gray-500 group-hover:text-fuchsia-400 transition-colors"/>
                  <span className="text-xl font-bold text-white group-hover:text-fuchsia-400">{t('gang_create')}</span>
                  {user.level < 10 && <span className="text-red-500 text-xs font-bold uppercase tracking-widest mt-2">{t('gang_req_lvl')}</span>}
              </button>
          </div>
      </div>
  );

  // --- VIEW: CREATE ---
  const renderCreate = () => (
      <div className="h-full p-6 overflow-y-auto">
          <div className="max-w-2xl mx-auto">
              <button onClick={() => setView('landing')} className="text-gray-500 hover:text-white mb-6 uppercase text-sm font-bold">&larr; {t('back')}</button>
              
              <h2 className="text-3xl font-cyber-header text-fuchsia-500 mb-6 border-b border-gray-700 pb-2">{t('gang_create')}</h2>
              
              <form onSubmit={handleCreateSubmit} className="space-y-8">
                  {/* Icon Constructor */}
                  <div className="bg-black/40 p-6 border border-gray-700">
                      <h3 className="text-white font-bold mb-4 uppercase text-sm tracking-wider">{t('gang_design_emblem')}</h3>
                      <div className="flex flex-col md:flex-row gap-8 items-center">
                          <div className="flex-shrink-0">
                              <GangEmblem icon={newIcon} size="lg" />
                          </div>
                          
                          <div className="flex-grow space-y-4 w-full">
                              <div>
                                  <label className="text-xs text-gray-500 block mb-2 uppercase">{t('gang_symbol')}</label>
                                  <div className="flex gap-2">
                                      {(['skull', 'katana', 'lightning', 'chip'] as const).map(s => (
                                          <button type="button" key={s} onClick={() => setNewIcon({...newIcon, symbol: s})} className={`p-2 border ${newIcon.symbol === s ? 'border-white bg-gray-700' : 'border-gray-700 hover:border-gray-500'}`}>
                                              {s === 'skull' && <SkullIcon className="w-6 h-6"/>}
                                              {s === 'katana' && <SwordIcon className="w-6 h-6"/>}
                                              {s === 'lightning' && <LightningIcon className="w-6 h-6"/>}
                                              {s === 'chip' && <ChipIcon className="w-6 h-6"/>}
                                          </button>
                                      ))}
                                  </div>
                              </div>
                              <div>
                                  <label className="text-xs text-gray-500 block mb-2 uppercase">{t('gang_shape')}</label>
                                  <div className="flex gap-2">
                                      {(['shield', 'circle', 'hexagon'] as const).map(s => (
                                          <button type="button" key={s} onClick={() => setNewIcon({...newIcon, shape: s})} className={`px-3 py-1 border text-xs uppercase font-bold ${newIcon.shape === s ? 'border-white bg-gray-700 text-white' : 'border-gray-700 text-gray-500'}`}>
                                              {s}
                                          </button>
                                      ))}
                                  </div>
                              </div>
                              <div>
                                  <label className="text-xs text-gray-500 block mb-2 uppercase">{t('gang_color')}</label>
                                  <div className="flex gap-2">
                                      {(['green', 'pink', 'blue', 'yellow'] as const).map(c => (
                                          <button type="button" key={c} onClick={() => setNewIcon({...newIcon, color: c})} className={`w-8 h-8 border-2 ${newIcon.color === c ? 'border-white scale-110' : 'border-transparent'} ${c === 'green' ? 'bg-lime-500' : c === 'pink' ? 'bg-fuchsia-500' : c === 'blue' ? 'bg-cyan-500' : 'bg-yellow-500'}`} />
                                      ))}
                                  </div>
                              </div>
                          </div>
                      </div>
                  </div>

                  {/* Details */}
                  <div className="space-y-4">
                      <div className="grid grid-cols-4 gap-4">
                          <div className="col-span-3">
                              <label className="text-xs text-gray-500 block mb-1 uppercase">{t('gang_name')}</label>
                              <input 
                                type="text" 
                                maxLength={20}
                                value={newName}
                                onChange={e => setNewName(e.target.value)}
                                className="w-full bg-gray-900 border border-gray-600 p-3 text-white font-bold focus:border-fuchsia-500 outline-none"
                                placeholder="e.g. Night City Ghosts"
                                required
                              />
                          </div>
                          <div className="col-span-1">
                              <label className="text-xs text-gray-500 block mb-1 uppercase">{t('gang_tag')}</label>
                              <input 
                                type="text" 
                                maxLength={4}
                                value={newTag}
                                onChange={e => setNewTag(e.target.value.toUpperCase())}
                                className="w-full bg-gray-900 border border-gray-600 p-3 text-white font-bold focus:border-fuchsia-500 outline-none text-center"
                                placeholder="TAG"
                                required
                              />
                          </div>
                      </div>
                      <div>
                          <label className="text-xs text-gray-500 block mb-1 uppercase">{t('gang_manifest')}</label>
                          <input 
                            type="text" 
                            maxLength={50}
                            value={newDesc}
                            onChange={e => setNewDesc(e.target.value)}
                            className="w-full bg-gray-900 border border-gray-600 p-3 text-gray-300 focus:border-fuchsia-500 outline-none"
                            placeholder="e.g. We own the net."
                            required
                          />
                      </div>
                  </div>

                  <button 
                    type="submit" 
                    disabled={user.creds < 1000 || user.level < 10}
                    className="w-full bg-fuchsia-600 hover:bg-fuchsia-500 disabled:bg-gray-800 disabled:text-gray-600 text-white font-bold py-4 text-xl uppercase tracking-widest shadow-[0_0_20px_rgba(192,38,211,0.4)] transition-all"
                  >
                      {t('gang_create_btn')}
                  </button>
              </form>
          </div>
      </div>
  );

  // --- VIEW: JOIN ---
  const renderJoin = () => (
      <div className="h-full flex flex-col items-center justify-center p-8">
          <div className="w-full max-w-md bg-gray-900 border border-cyan-500/50 p-8 shadow-[0_0_30px_rgba(6,182,212,0.2)]">
              <button onClick={() => setView('landing')} className="text-gray-500 hover:text-white mb-6 uppercase text-sm font-bold">&larr; {t('back')}</button>
              <h2 className="text-2xl font-cyber-header text-cyan-400 mb-6">{t('gang_input_code')}</h2>
              <form onSubmit={handleJoinSubmit}>
                  <input 
                    type="text" 
                    value={joinCode}
                    onChange={e => setJoinCode(e.target.value)}
                    className="w-full bg-black border-2 border-cyan-800 p-4 text-center text-cyan-400 font-mono text-xl focus:border-cyan-400 outline-none mb-6"
                    placeholder="GANG_ID_..."
                    required
                  />
                  <button type="submit" className="w-full bg-cyan-600 hover:bg-cyan-500 text-black font-bold py-3 uppercase tracking-widest">
                      {t('gang_join_btn')}
                  </button>
              </form>
          </div>
      </div>
  );

  // --- VIEW: HIDEOUT ---
  const renderHideout = () => {
      if (!gang) return null; // Should not happen
      const activeBoss = BOSSES.find(b => b.id === user.activeBossId);

      const getMemberStatus = (status: string, hp: number, maxHp: number) => {
          if (hp <= 0) return t('gang_status_combat'); // Dead/Defeated
          if (status === 'Leech') return t('gang_status_sleep');
          return t('gang_status_online');
      };

      return (
          <div className="h-full flex flex-col md:flex-row overflow-hidden">
              {/* LEFT: INFO & LOGS */}
              <div className="md:w-1/3 bg-black/40 border-r border-gray-700 flex flex-col">
                  {/* Gang Header */}
                  <div className="p-6 text-center border-b border-gray-700 bg-gradient-to-b from-gray-900 to-black relative overflow-hidden">
                      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20"></div>
                      <div className="relative z-10 flex flex-col items-center">
                          <GangEmblem icon={gang.icon} size="lg" />
                          <h2 className="text-3xl font-cyber-header text-white mt-4">{gang.name}</h2>
                          <div className="text-fuchsia-500 font-bold tracking-widest text-sm mb-2">{gang.tag}</div>
                          <p className="text-gray-400 text-xs italic">"{gang.description}"</p>
                      </div>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-3 border-b border-gray-700">
                      <div className="p-2 text-center border-r border-gray-700">
                          <div className="text-[10px] text-gray-500 uppercase">{t('gang_stats_rep')}</div>
                          <div className="text-xl font-bold text-white">{gang.stats.reputation}</div>
                      </div>
                      <div className="p-2 text-center border-r border-gray-700">
                          <div className="text-[10px] text-gray-500 uppercase">{t('gang_stats_kills')}</div>
                          <div className="text-xl font-bold text-red-500">{gang.stats.kills}</div>
                      </div>
                      <div className="p-2 text-center">
                          <div className="text-[10px] text-gray-500 uppercase">{t('gang_stats_streak')}</div>
                          <div className="text-xl font-bold text-yellow-500">{gang.stats.streak}</div>
                      </div>
                  </div>

                  {/* Raid Status */}
                  {activeBoss && (
                      <div className="p-4 bg-red-900/10 border-b border-red-900/30">
                          <div className="text-xs text-red-500 font-bold uppercase mb-1">{t('activeRaid')}</div>
                          <div className="flex justify-between text-white text-sm font-bold">
                              <span>{t(`boss_${BOSSES.find(b => b.id === user.activeBossId)?.id}_name`)}</span>
                              <span>{Math.round((user.bossProgress / activeBoss.maxHp) * 100)}%</span>
                          </div>
                      </div>
                  )}

                  {/* Invite Code */}
                  <div className="p-4 mt-auto">
                      <div className="text-xs text-gray-500 uppercase mb-2">{t('gang_invite_label')}</div>
                      <div className="bg-black border border-dashed border-gray-600 p-2 text-center font-mono text-xs text-gray-300 break-all select-all cursor-pointer hover:text-white" onClick={() => navigator.clipboard.writeText(`invite_${gang.id}`)}>
                          invite_{gang.id}
                      </div>
                  </div>
              </div>

              {/* RIGHT: MEMBERS (WANTED POSTERS) */}
              <div className="md:w-2/3 bg-gray-900/50 p-4 overflow-y-auto">
                  <h3 className="text-white font-bold mb-4 uppercase tracking-widest border-b border-gray-700 pb-2">{t('gang_roster')}</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {gang.members.map(member => (
                          <div key={member.id} className="bg-black border border-gray-600 p-2 flex gap-3 relative group hover:border-white transition-colors">
                              {/* Tape Effect */}
                              <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-12 h-4 bg-yellow-500/80 rotate-1 shadow-sm"></div>
                              
                              <img src={member.avatarUrl} className="w-20 h-20 object-cover border border-gray-700 grayscale group-hover:grayscale-0 transition-all" />
                              
                              <div className="flex-grow flex flex-col justify-between py-1">
                                  <div>
                                      <div className="flex justify-between items-start">
                                          <div className="font-bold text-white leading-none">{member.name}</div>
                                          <div className={`text-[10px] font-bold px-1 uppercase ${member.role === 'Prime' ? 'bg-yellow-600 text-black' : 'bg-gray-800 text-gray-400'}`}>
                                              {member.role}
                                          </div>
                                      </div>
                                      <div className="text-xs text-cyan-500 font-mono mt-1">{member.playerClass} Lvl.{member.level}</div>
                                  </div>
                                  
                                  <div className="mt-2">
                                      <div className="flex justify-between text-[10px] text-gray-500 mb-0.5">
                                          <span>STATUS</span>
                                          <span className={member.status === 'Active' ? 'text-green-500' : 'text-red-500'}>
                                              {getMemberStatus(member.status, member.hp, member.maxHp)}
                                          </span>
                                      </div>
                                      <div className="w-full bg-gray-800 h-1">
                                          <div className={`h-full ${member.hp < member.maxHp * 0.3 ? 'bg-red-500' : 'bg-green-500'}`} style={{ width: `${(member.hp / member.maxHp) * 100}%` }}></div>
                                      </div>
                                  </div>
                              </div>
                          </div>
                      ))}
                  </div>
              </div>
          </div>
      );
  };

  return (
    <div className="fixed inset-0 bg-black/95 backdrop-blur-md flex items-center justify-center z-50 p-2 sm:p-4" onClick={onClose}>
      <div className="bg-gray-900 border-2 border-fuchsia-600 w-full max-w-5xl h-[90vh] overflow-hidden flex flex-col shadow-[0_0_50px_rgba(192,38,211,0.2)]" onClick={e => e.stopPropagation()}>
        
        {/* Header */}
        <div className="p-4 border-b border-fuchsia-600/50 flex justify-between items-center bg-fuchsia-900/10">
          <div className="flex items-center gap-3">
              <NetworkIcon className="w-8 h-8 text-fuchsia-500" />
              <h2 className="text-2xl font-cyber-header text-fuchsia-500 cyber-glow-fuchsia uppercase tracking-widest">
                  {gang ? gang.name : t('theLink')}
              </h2>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white text-3xl">&times;</button>
        </div>

        <div className="flex-grow overflow-hidden">
            {activeView === 'landing' && renderLanding()}
            {activeView === 'create' && renderCreate()}
            {activeView === 'join' && renderJoin()}
            {activeView === 'hideout' && renderHideout()}
        </div>

      </div>
    </div>
  );
};
