
import React, { useState } from 'react';
import { User, Item, RealLifeReward } from '../types';
import { ITEMS } from '../constants';
import { CredsIcon, NetworkIcon, GamepadIcon, CoffeeIcon, BedIcon, ShoppingIcon, BeerIcon, PlusIcon, PizzaIcon, MusicIcon, SmartphoneIcon, VideoIcon, SunIcon } from './Icons';
import { useLocalization } from '../localization/LocalizationContext';
import { AccessGrantedModal } from './AccessGrantedModal';
import { LottieItem } from './LottieItem';

interface BlackMarketModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User;
  onBuyItem: (itemId: string) => void;
  onBuyRealLifeReward?: (rewardId: string) => void;
  onAddRealLifeReward?: (reward: Omit<RealLifeReward, 'id'>) => void;
  onGoToInventory?: () => void;
}

export const BlackMarketModal: React.FC<BlackMarketModalProps> = ({ 
    isOpen, 
    onClose, 
    user, 
    onBuyItem, 
    onBuyRealLifeReward, 
    onAddRealLifeReward,
    onGoToInventory
}) => {
  const [activeTab, setActiveTab] = useState<'real_life' | 'gear' | 'consumable' | 'drone'>('real_life');
  const [isCreating, setIsCreating] = useState(false);
  const [purchasedItem, setPurchasedItem] = useState<Item | null>(null);
  const { t } = useLocalization();

  // Create Reward State
  const [newRewardTitle, setNewRewardTitle] = useState('');
  const [newRewardPrice, setNewRewardPrice] = useState(100);
  const [newRewardIcon, setNewRewardIcon] = useState<RealLifeReward['icon']>('gamepad');

  if (!isOpen) return null;

  // Filter items based on tab
  const itemList = Object.values(ITEMS).filter(item => {
      if (activeTab === 'gear') return item.type === 'gear';
      if (activeTab === 'consumable') return item.type === 'consumable';
      if (activeTab === 'drone') return item.type === 'schematic' || item.type === 'driver';
      return false;
  });

  const getTabLabel = (tab: typeof activeTab) => {
      switch(tab) {
          case 'gear': return t('tabGear');
          case 'consumable': return t('tabConsumable');
          case 'drone': return t('tabDrone');
          case 'real_life': return t('tabRealLife');
      }
  };

  const renderIcon = (iconName: string, className: string) => {
      switch(iconName) {
          case 'gamepad': return <GamepadIcon className={className} />;
          case 'coffee': return <CoffeeIcon className={className} />;
          case 'bed': return <BedIcon className={className} />;
          case 'shopping': return <ShoppingIcon className={className} />;
          case 'beer': return <BeerIcon className={className} />;
          case 'pizza': return <PizzaIcon className={className} />;
          case 'music': return <MusicIcon className={className} />;
          case 'smartphone': return <SmartphoneIcon className={className} />;
          case 'video': return <VideoIcon className={className} />;
          case 'sun': return <SunIcon className={className} />;
          default: return <NetworkIcon className={className} />;
      }
  };

  const handleCreateReward = (e: React.FormEvent) => {
      e.preventDefault();
      if (!newRewardTitle.trim() || !onAddRealLifeReward) return;
      onAddRealLifeReward({
          title: newRewardTitle,
          price: newRewardPrice,
          icon: newRewardIcon,
          description: 'User created protocol.'
      });
      setIsCreating(false);
      setNewRewardTitle('');
      setNewRewardPrice(100);
  };

  const handleBuy = (item: Item) => {
      if (user.creds >= item.price) {
          onBuyItem(item.id);
          setPurchasedItem(item);
      } else {
          onBuyItem(item.id); // Triggers insufficient funds logic in parent
      }
  };

  return (
    <div className="fixed inset-0 bg-black/95 backdrop-blur-md flex items-center justify-center z-50 p-2 sm:p-4" onClick={onClose}>
      
      {/* PURCHASE OVERLAY */}
      {purchasedItem && (
        <div className="absolute inset-0 bg-black/90 z-[60] flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in zoom-in duration-200" onClick={e => e.stopPropagation()}>
            <div className="bg-gray-900 border-2 border-green-500 p-6 max-w-sm w-full text-center shadow-[0_0_30px_rgba(34,197,94,0.3)] relative overflow-hidden">
                 {/* Scanline */}
                 <div className="absolute inset-0 bg-[linear-gradient(rgba(0,255,0,0.03)_50%,transparent_50%)] bg-[length:100%_4px] pointer-events-none"></div>
                 
                 <h3 className="text-2xl font-cyber-header text-green-500 mb-4 tracking-wider">{t('purchaseSuccess')}</h3>
                 
                 <div className="mb-6">
                     <div className="w-24 h-24 mx-auto bg-black/50 border border-green-700 mb-2 flex items-center justify-center relative">
                         <div className="absolute inset-0 bg-[radial-gradient(circle,rgba(34,197,94,0.2)_0%,transparent_70%)] animate-pulse"></div>
                         <LottieItem src={purchasedItem.animationUrl} className="w-full h-full relative z-10" />
                     </div>
                     <div className="text-white font-bold text-lg">{t(`item_${purchasedItem.id}_name`)}</div>
                     <div className="text-green-400/70 text-xs uppercase tracking-widest">{t('itemAcquired')}</div>
                 </div>

                 <div className="flex flex-col gap-3">
                     <button 
                        onClick={() => { setPurchasedItem(null); if(onGoToInventory) onGoToInventory(); }} 
                        className="w-full bg-green-600 hover:bg-green-500 text-black font-bold py-3 uppercase tracking-widest shadow-[0_0_15px_rgba(34,197,94,0.4)] transition-all transform hover:scale-[1.02]"
                     >
                         {t('goToInventory')}
                     </button>
                     <button 
                        onClick={() => setPurchasedItem(null)} 
                        className="w-full bg-transparent border border-gray-600 text-gray-400 hover:text-white hover:border-gray-400 py-2 uppercase tracking-widest text-xs transition-colors"
                     >
                         {t('stayInMarket')}
                     </button>
                 </div>
            </div>
        </div>
      )}

      <div className={`bg-gray-900 border-2 ${activeTab === 'real_life' ? 'border-amber-500 shadow-[0_0_50px_rgba(245,158,11,0.4)]' : 'border-yellow-500 shadow-[0_0_50px_rgba(234,179,8,0.4)]'} w-full max-w-4xl h-[90vh] flex flex-col transition-colors duration-500`} onClick={e => e.stopPropagation()}>
        
        {/* Header - Fixed Height */}
        <div className={`flex-shrink-0 p-4 border-b ${activeTab === 'real_life' ? 'border-amber-500/50 bg-amber-900/10' : 'border-yellow-500/50 bg-yellow-900/10'} flex justify-between items-center`}>
          <h2 className={`text-2xl sm:text-3xl font-cyber-header ${activeTab === 'real_life' ? 'text-amber-500 cyber-glow-amber' : 'text-yellow-500 cyber-glow-yellow'} uppercase tracking-widest truncate mr-2`}>
              {t('blackMarketTitle')}
          </h2>
          <div className="flex items-center gap-4">
             <div className={`flex items-center gap-2 text-lg sm:text-xl font-bold ${activeTab === 'real_life' ? 'text-amber-400 border-amber-500/50' : 'text-yellow-400 border-yellow-500/50'} border px-3 py-1 bg-black/50`}>
                <CredsIcon className="w-5 h-5" />
                {user.creds}
             </div>
             <button onClick={onClose} className="text-gray-400 hover:text-white text-3xl leading-none">&times;</button>
          </div>
        </div>

        {/* Tabs - Fixed Height */}
        <div className="flex-shrink-0 flex bg-black border-b border-gray-700 overflow-x-auto">
            {(['real_life', 'gear', 'consumable', 'drone'] as const).map(tab => (
                <button
                    key={tab}
                    onClick={() => { setActiveTab(tab); setIsCreating(false); }}
                    className={`flex-1 py-3 px-2 text-xs sm:text-sm font-bold uppercase tracking-wider transition-all whitespace-nowrap ${
                        activeTab === tab 
                        ? (tab === 'real_life' ? 'bg-amber-500/20 text-amber-400 border-b-2 border-amber-500' : 'bg-yellow-500/20 text-yellow-400 border-b-2 border-yellow-500')
                        : 'text-gray-500 hover:bg-gray-800'
                    }`}
                >
                    {getTabLabel(tab)}
                </button>
            ))}
        </div>

        {/* Content - Scrollable */}
        <div className="flex-grow overflow-y-auto p-4 bg-gray-900/50">
            
            {activeTab === 'real_life' && (
                <div className="mb-4">
                    {!isCreating ? (
                         <button 
                            onClick={() => setIsCreating(true)}
                            className="w-full py-3 bg-amber-900/20 border border-amber-500 text-amber-400 hover:bg-amber-500 hover:text-black font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2"
                        >
                            <PlusIcon className="w-5 h-5"/> {t('newProtocol')}
                        </button>
                    ) : (
                        <div className="bg-black border border-amber-500 p-4">
                            <h3 className="text-amber-400 font-bold mb-3 uppercase">{t('createRewardTitle')}</h3>
                            <form onSubmit={handleCreateReward} className="space-y-3">
                                <div>
                                    <label className="text-xs text-gray-500 block mb-1 uppercase">{t('rewardName')}</label>
                                    <input 
                                        type="text" 
                                        value={newRewardTitle} 
                                        onChange={(e) => setNewRewardTitle(e.target.value)}
                                        className="w-full bg-gray-900 border border-gray-700 text-white p-2 focus:border-amber-500 outline-none"
                                        maxLength={30}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="text-xs text-gray-500 block mb-1 uppercase">{t('rewardPrice')}</label>
                                    <input 
                                        type="number" 
                                        value={newRewardPrice} 
                                        onChange={(e) => setNewRewardPrice(Number(e.target.value))}
                                        className="w-full bg-gray-900 border border-gray-700 text-white p-2 focus:border-amber-500 outline-none"
                                        min={1}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="text-xs text-gray-500 block mb-1 uppercase">{t('rewardIcon')}</label>
                                    <div className="flex gap-2 flex-wrap">
                                        {(['gamepad', 'coffee', 'bed', 'shopping', 'beer', 'pizza', 'music', 'smartphone', 'video', 'sun'] as const).map(icon => (
                                            <button 
                                                key={icon} 
                                                type="button"
                                                onClick={() => setNewRewardIcon(icon)}
                                                className={`p-2 border ${newRewardIcon === icon ? 'border-amber-400 bg-amber-900/30 text-amber-400' : 'border-gray-700 text-gray-500 hover:text-white'}`}
                                            >
                                                {renderIcon(icon, 'w-6 h-6')}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <p className="text-xs text-amber-600/80 italic">{t('rewardHint')}</p>
                                <div className="flex justify-end gap-2 pt-2">
                                    <button type="button" onClick={() => setIsCreating(false)} className="text-gray-500 hover:text-white text-xs uppercase px-3">{t('cancel')}</button>
                                    <button type="submit" className="bg-amber-600 hover:bg-amber-500 text-white px-4 py-1 font-bold uppercase text-xs">{t('addDirective')}</button>
                                </div>
                            </form>
                        </div>
                    )}
                </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pb-4">
                
                {/* REAL LIFE REWARDS RENDER */}
                {activeTab === 'real_life' && user.realLifeRewards?.map(reward => (
                     <div key={reward.id} className="system-card border border-amber-600/50 hover:border-amber-400 transition-all p-0 flex flex-col justify-between group overflow-hidden h-full shadow-[0_0_15px_rgba(245,158,11,0.1)]">
                        {/* Golden Header */}
                        <div className="bg-amber-900/20 p-4 border-b border-amber-600/30 flex justify-between items-start h-24 relative overflow-hidden flex-shrink-0">
                            <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(245,158,11,0.1)_50%,transparent_75%)] bg-[length:10px_10px]"></div>
                            {renderIcon(reward.icon, 'w-12 h-12 text-amber-500 opacity-80 z-10')}
                            <div className="z-10 text-right">
                                <div className="text-[10px] text-amber-300 uppercase tracking-widest border border-amber-600/50 px-1 inline-block bg-black/50">Real Life</div>
                            </div>
                        </div>

                        <div className="p-4 flex-grow flex flex-col justify-between bg-black/40">
                            <div>
                                <h3 className="text-lg font-bold text-amber-400 leading-tight mb-2 break-words">{reward.title}</h3>
                                <p className="text-xs text-amber-200/60 mb-3 italic leading-snug">{reward.description || 'Dopamine protocol initiated.'}</p>
                            </div>
                            
                            <div className="mt-2 flex justify-between items-center pt-2 border-t border-amber-900/50">
                                <div className="text-white font-bold flex items-center gap-1 text-sm">
                                    <CredsIcon className="w-3 h-3 text-amber-500"/> {reward.price}
                                </div>
                                <button 
                                    onClick={() => onBuyRealLifeReward && onBuyRealLifeReward(reward.id)}
                                    disabled={user.creds < reward.price}
                                    className="bg-amber-600 hover:bg-amber-500 disabled:bg-gray-800 disabled:text-gray-600 text-black px-4 py-2 font-bold uppercase text-xs transition-colors shadow-[0_0_10px_rgba(245,158,11,0.3)]"
                                >
                                    {t('activate')}
                                </button>
                            </div>
                        </div>
                     </div>
                ))}

                {/* GAME ITEMS RENDER */}
                {activeTab !== 'real_life' && itemList.map(item => (
                    <div key={item.id} className="system-card border border-gray-700 hover:border-yellow-500/50 transition-all p-0 flex flex-col justify-between group overflow-hidden h-full">
                        
                        {/* Placeholder Image Container */}
                        <div className="relative w-full h-32 bg-black/80 border-b border-gray-800 flex items-center justify-center overflow-hidden flex-shrink-0">
                            <div className="absolute inset-0 bg-[radial-gradient(circle,rgba(234,179,8,0.1)_0%,transparent_70%)] opacity-0 group-hover:opacity-100 transition-opacity"></div>
                            
                            {/* Animated Lottie Preview */}
                            <div className="w-full h-full opacity-80 group-hover:opacity-100 transition-all group-hover:scale-110">
                                <LottieItem src={item.animationUrl} className="w-full h-full" fallbackIcon={<NetworkIcon className="w-10 h-10 text-yellow-600 mb-1 opacity-80" />} />
                            </div>
                        </div>

                        <div className="p-4 flex-grow flex flex-col justify-between">
                            <div>
                                <div className="flex justify-between items-start mb-2 gap-2">
                                    <h3 className="text-sm font-bold text-white leading-tight break-words">{t(`item_${item.id}_name`)}</h3>
                                    <span className="text-[10px] text-gray-500 uppercase border border-gray-700 px-1 whitespace-nowrap flex-shrink-0">{t(`type_${item.type}`)}</span>
                                </div>
                                <p className="text-xs text-gray-400 mb-3 italic leading-snug">{t(`item_${item.id}_desc`)}</p>
                                
                                {/* Stats Display */}
                                {item.stats && (
                                    <div className="grid grid-cols-2 gap-1 mb-2 text-[10px]">
                                        {Object.entries(item.stats).map(([key, val]) => (
                                            <div key={key} className="text-cyan-400 font-mono truncate">
                                                +{val} {t(key as any).toUpperCase()}
                                            </div>
                                        ))}
                                    </div>
                                )}
                                {item.effect && (
                                    <div className="text-[10px] text-green-400 mb-2 font-mono uppercase">
                                        {t('effect')} {item.effect} {item.value ? `(${item.value})` : ''}
                                    </div>
                                )}
                                {item.rarity && (
                                    <div className="text-[10px] text-fuchsia-400 mb-2 font-mono uppercase">
                                        {t('rarity')} {item.rarity}
                                    </div>
                                )}
                            </div>

                            <div className="mt-2 flex justify-between items-center pt-2 border-t border-gray-800">
                                <div className="text-yellow-400 font-bold flex items-center gap-1 text-sm">
                                    <CredsIcon className="w-3 h-3"/> {item.price}
                                </div>
                                <button 
                                    onClick={() => handleBuy(item)}
                                    disabled={user.creds < item.price}
                                    className="bg-yellow-600 hover:bg-yellow-500 disabled:bg-gray-700 disabled:text-gray-500 text-black px-3 py-1 font-bold uppercase text-xs transition-colors"
                                >
                                    {t('buy')}
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>

      </div>
    </div>
  );
};
