
import React, { useState } from 'react';
import { User, EquipmentSlot, Item, PlayerStats } from '../types';
import { ITEMS, DRONE_RECIPES } from '../constants';
import { BrainIcon, FireIcon, NetworkIcon, CredsIcon } from './Icons';
import { useLocalization } from '../localization/LocalizationContext';
import { LottieItem } from './LottieItem';

interface CyberdeckModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User;
  onEquip: (itemId: string) => void;
  onUnequip: (slot: EquipmentSlot) => void;
  onUseConsumable: (itemId: string) => void;
  onCompileDrone: (schemaId: string, driverId: string) => void;
}

export const CyberdeckModal: React.FC<CyberdeckModalProps> = ({ isOpen, onClose, user, onEquip, onUnequip, onUseConsumable, onCompileDrone }) => {
  const [activeTab, setActiveTab] = useState<'loadout' | 'inventory' | 'drone_lab'>('loadout');
  const [selectedSchema, setSelectedSchema] = useState<string | null>(null);
  const [selectedDriver, setSelectedDriver] = useState<string | null>(null);
  const { t } = useLocalization();

  if (!isOpen) return null;

  const getInventoryItems = (filter?: (i: Item) => boolean) => {
      return Object.entries(user.inventory).map(([id, count]) => {
          const item = ITEMS[id];
          if (!item) return null;
          if (filter && !filter(item)) return null;
          return { ...item, count };
      }).filter(Boolean) as (Item & { count: number })[];
  };

  const renderStatBlock = (label: string, val: number, color: string) => (
      <div className={`flex justify-between items-center text-xs p-1 bg-${color}-900/20 border-l-2 border-${color}-500`}>
          <span className="uppercase text-gray-400">{label}</span>
          <span className={`font-bold text-${color}-400`}>{val}</span>
      </div>
  );

  const getPreviewResult = () => {
      if (!selectedSchema || !selectedDriver) return null;
      const resultId = DRONE_RECIPES[selectedSchema]?.[selectedDriver];
      return resultId ? ITEMS[resultId] : null;
  };

  const previewItem = getPreviewResult();

  return (
    <div className="fixed inset-0 bg-black/95 backdrop-blur-md flex items-center justify-center z-50 p-2 sm:p-4" onClick={onClose}>
      <div className="bg-gray-900 border-2 border-blue-500 w-full max-w-5xl h-[90vh] overflow-hidden flex flex-col shadow-[0_0_50px_rgba(59,130,246,0.4)]" onClick={e => e.stopPropagation()}>
        
        {/* Header */}
        <div className="p-4 border-b border-blue-500/50 flex justify-between items-center bg-blue-900/10">
          <h2 className="text-3xl font-cyber-header text-blue-500 cyber-glow-cyan uppercase tracking-widest">{t('cyberdeckTitle')}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white text-3xl">&times;</button>
        </div>

        <div className="flex h-full overflow-hidden">
            {/* Sidebar Tabs */}
            <div className="w-40 bg-black border-r border-gray-700 flex flex-col">
                 <button onClick={() => setActiveTab('loadout')} className={`p-4 text-left font-bold uppercase ${activeTab === 'loadout' ? 'bg-blue-900/30 text-blue-400 border-l-4 border-blue-500' : 'text-gray-500 hover:text-white'}`}>{t('tabLoadout')}</button>
                 <button onClick={() => setActiveTab('inventory')} className={`p-4 text-left font-bold uppercase ${activeTab === 'inventory' ? 'bg-blue-900/30 text-blue-400 border-l-4 border-blue-500' : 'text-gray-500 hover:text-white'}`}>{t('tabStorage')}</button>
                 <button onClick={() => setActiveTab('drone_lab')} className={`p-4 text-left font-bold uppercase ${activeTab === 'drone_lab' ? 'bg-blue-900/30 text-blue-400 border-l-4 border-blue-500' : 'text-gray-500 hover:text-white'}`}>{t('tabLab')}</button>
            </div>

            {/* Content Area */}
            <div className="flex-grow p-6 overflow-y-auto bg-gray-900/80">
                
                {activeTab === 'loadout' && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Paper Doll */}
                        <div className="col-span-1 md:col-span-2 space-y-4">
                            <h3 className="text-xl font-bold text-white mb-4 border-b border-gray-700 pb-2">{t('installedCyberware')}</h3>
                            {Object.values(EquipmentSlot).map(slot => {
                                const itemId = user.equipment[slot];
                                const item = itemId ? ITEMS[itemId] : null;

                                return (
                                    <div key={slot} className="flex items-center gap-4 bg-black/40 border border-gray-700 p-2">
                                        <div className="w-20 text-xs font-bold text-gray-500 uppercase">{slot}</div>
                                        {item ? (
                                            <div className="flex-grow flex justify-between items-center">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 bg-black/50 border border-gray-600">
                                                        <LottieItem src={item.animationUrl} className="w-full h-full" fallbackIcon={<div className="w-2 h-2 bg-blue-500 rounded-full"/>} />
                                                    </div>
                                                    <div>
                                                        <div className="text-blue-400 font-bold text-sm">{t(`item_${item.id}_name`)}</div>
                                                        <div className="text-[10px] text-gray-400">{Object.keys(item.stats || {}).join(', ').toUpperCase()} {t('boost')}</div>
                                                    </div>
                                                </div>
                                                <button onClick={() => onUnequip(slot)} className="text-xs text-red-500 hover:text-red-400 uppercase border border-red-900 px-2 py-1">{t('uninstall')}</button>
                                            </div>
                                        ) : (
                                            <div className="text-gray-600 text-sm italic">{t('emptySlot')}</div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        {/* Stats Summary */}
                        <div className="bg-black border border-blue-500/30 p-4 h-fit">
                            <h3 className="text-lg font-bold text-blue-400 mb-4 text-center">{t('systemDiagnostics')}</h3>
                            <div className="space-y-2">
                                {renderStatBlock(t('overclock'), user.stats.overclock, 'red')}
                                {renderStatBlock(t('bandwidth'), user.stats.bandwidth, 'blue')}
                                {renderStatBlock(t('firewall'), user.stats.firewall, 'green')}
                                {renderStatBlock(t('dataMining'), user.stats.dataMining, 'yellow')}
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'inventory' && (
                    <div>
                         <h3 className="text-xl font-bold text-white mb-4 border-b border-gray-700 pb-2">{t('storageUnit')}</h3>
                         <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                             {getInventoryItems(i => i.type !== 'schematic' && i.type !== 'driver').map(item => (
                                 <div key={item.id} className="bg-black/40 border border-gray-700 p-3 flex flex-col justify-between">
                                     <div className="flex gap-3 mb-2">
                                        <div className="w-12 h-12 bg-black/60 border border-gray-600 flex-shrink-0">
                                            <LottieItem src={item.animationUrl} className="w-full h-full" />
                                        </div>
                                        <div>
                                            <div className="text-white font-bold text-sm">{t(`item_${item.id}_name`)}</div>
                                            <div className="text-gray-500 text-xs">x{item.count}</div>
                                            <div className="text-[10px] text-gray-400 uppercase">{t(`type_${item.type}`)}</div>
                                        </div>
                                     </div>
                                     <div className="text-xs text-gray-300 italic mb-2 line-clamp-2">{t(`item_${item.id}_desc`)}</div>
                                     
                                     <div className="mt-2">
                                        {item.type === 'gear' && (
                                            <button onClick={() => onEquip(item.id)} className="w-full bg-blue-600/20 text-blue-400 border border-blue-600 hover:bg-blue-600 hover:text-white text-xs py-1 uppercase font-bold transition-colors">{t('install')}</button>
                                        )}
                                        {item.type === 'consumable' && (
                                            <button onClick={() => onUseConsumable(item.id)} className="w-full bg-green-600/20 text-green-400 border border-green-600 hover:bg-green-600 hover:text-white text-xs py-1 uppercase font-bold transition-colors">{t('consume')}</button>
                                        )}
                                     </div>
                                 </div>
                             ))}
                             {getInventoryItems(i => i.type !== 'schematic' && i.type !== 'driver').length === 0 && (
                                 <div className="col-span-3 text-center text-gray-500 py-10">{t('storageEmpty')}</div>
                             )}
                         </div>
                    </div>
                )}

                {activeTab === 'drone_lab' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                         <div>
                             <h3 className="text-white font-bold mb-2">{t('selectSchematic')}</h3>
                             <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
                                 {getInventoryItems(i => i.type === 'schematic').map(item => (
                                     <button 
                                        key={item.id} 
                                        onClick={() => setSelectedSchema(item.id)}
                                        className={`w-full text-left p-2 border flex items-center gap-3 ${selectedSchema === item.id ? 'border-yellow-400 bg-yellow-900/20' : 'border-gray-700 bg-black/40'}`}
                                     >
                                        <div className="w-8 h-8 bg-black/50 border border-gray-600">
                                            <LottieItem src={item.animationUrl} className="w-full h-full" />
                                        </div>
                                        <div>
                                            <div className="font-bold text-sm text-gray-200">{t(`item_${item.id}_name`)}</div>
                                            <div className="text-xs text-gray-500">Count: {item.count}</div>
                                        </div>
                                     </button>
                                 ))}
                                 {getInventoryItems(i => i.type === 'schematic').length === 0 && <div className="text-gray-500 text-sm">{t('noSchematics')}</div>}
                             </div>
                         </div>

                         <div>
                             <h3 className="text-white font-bold mb-2">{t('selectDriver')}</h3>
                             <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
                                 {getInventoryItems(i => i.type === 'driver').map(item => (
                                     <button 
                                        key={item.id} 
                                        onClick={() => setSelectedDriver(item.id)}
                                        className={`w-full text-left p-2 border flex items-center gap-3 ${selectedDriver === item.id ? 'border-fuchsia-400 bg-fuchsia-900/20' : 'border-gray-700 bg-black/40'}`}
                                     >
                                         <div className="w-8 h-8 bg-black/50 border border-gray-600">
                                            <LottieItem src={item.animationUrl} className="w-full h-full" />
                                        </div>
                                        <div>
                                            <div className="font-bold text-sm text-gray-200">{t(`item_${item.id}_name`)}</div>
                                            <div className="text-xs text-gray-500">Count: {item.count}</div>
                                        </div>
                                     </button>
                                 ))}
                                 {getInventoryItems(i => i.type === 'driver').length === 0 && <div className="text-gray-500 text-sm">{t('noDrivers')}</div>}
                             </div>
                         </div>

                         <div className="col-span-1 md:col-span-2 border-t border-gray-700 pt-6">
                             {previewItem ? (
                                <div className="mb-6 bg-black/50 border border-cyan-500/50 p-4 text-center rounded relative overflow-hidden">
                                    <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent,rgba(0,255,255,0.05)_50%,transparent)] bg-[length:10px_10px]"></div>
                                    <div className="text-cyan-400 text-sm uppercase tracking-widest mb-3 font-bold border-b border-cyan-800 pb-1">{t('compilerPrediction')}</div>
                                    
                                    <div className="flex flex-col gap-2 relative z-10">
                                        <div className="text-2xl font-cyber-header text-white">
                                            {t('droneModel')}: <span className="text-yellow-400">{t(`item_${previewItem.id}_name`)}</span>
                                        </div>
                                        <div className="text-green-400 font-mono">
                                            {t('droneBonus')}: {previewItem.bonus || 'N/A'}
                                        </div>
                                        <div className="text-gray-400 text-xs italic">
                                            "{t(`item_${previewItem.id}_desc`)}"
                                        </div>
                                        <div className="text-fuchsia-400 text-xs font-bold mt-1">
                                            {t('droneChance')}: 100%
                                        </div>
                                    </div>
                                </div>
                             ) : (
                                 <div className="mb-6 text-center">
                                     <div className="text-gray-400 text-sm uppercase tracking-widest mb-2">{t('compilerOutput')}</div>
                                     <div className="text-2xl font-cyber-header text-white opacity-50 animate-pulse">
                                         {t('awaitingInput')}
                                     </div>
                                 </div>
                             )}

                             <div className="text-center">
                                <button 
                                    onClick={() => {
                                        if(selectedSchema && selectedDriver) {
                                            onCompileDrone(selectedSchema, selectedDriver);
                                            setSelectedSchema(null);
                                            setSelectedDriver(null);
                                        }
                                    }}
                                    disabled={!selectedSchema || !selectedDriver}
                                    className="bg-blue-600 hover:bg-blue-500 disabled:bg-gray-800 disabled:text-gray-600 text-white px-8 py-3 font-bold uppercase tracking-widest shadow-[0_0_20px_rgba(37,99,235,0.4)] transition-all w-full md:w-auto"
                                >
                                    {t('compileDrone')}
                                </button>
                             </div>
                         </div>
                         
                         {/* Pet List Display */}
                         <div className="col-span-1 md:col-span-2 mt-4">
                            <h3 className="text-white font-bold mb-2">{t('activeDrones')}</h3>
                            <div className="flex gap-2 flex-wrap">
                                {user.pets.map((petId, idx) => {
                                    // Try to resolve pet name via Item ID, fallback to raw string (legacy)
                                    const petItem = ITEMS[petId];
                                    const petName = petItem ? t(`item_${petId}_name`) : petId;
                                    
                                    return (
                                        <div key={idx} className="bg-gray-800 px-3 py-1 rounded text-xs text-cyan-300 border border-cyan-900 shadow-sm">
                                            {petName}
                                        </div>
                                    );
                                })}
                                {user.pets.length === 0 && <span className="text-gray-600 text-sm italic">{t('noActiveDrones')}</span>}
                            </div>
                         </div>
                    </div>
                )}

            </div>
        </div>
      </div>
    </div>
  );
};
