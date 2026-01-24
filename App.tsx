import React, { useState, useEffect, useRef } from 'react';
import { Header } from './components/Header';
import { UserVitals } from './components/UserVitals';
import { TaskColumn } from './components/TaskColumn';
import { BottomNav } from './components/BottomNav';
import { CyberdeckModal } from './components/CyberdeckModal';
import { BlackMarketModal } from './components/BlackMarketModal';
import { StatsModal } from './components/StatsModal';
import { ActiveView } from './types';
import { useGameState } from './hooks/useGameState';
import { useGameSync } from './hooks/useGameSync';
import { PlusIcon } from './components/Icons';

const App: React.FC = () => {
  const { gameState: cloudState, saveGame, isLoading: isCloudLoading } = useGameSync();
  const { 
    user, tasks, gang, hydrateState, handleTaskAction, buyItem, equipItem, unequipItem 
  } = useGameState();

  const hasHydrated = useRef(false);

  // Синхронизация с облаком при загрузке
  useEffect(() => {
    if (!isCloudLoading && cloudState && !hasHydrated.current) {
      hydrateState(cloudState);
      hasHydrated.current = true;
    } else if (!isCloudLoading && !cloudState) {
      hasHydrated.current = true;
    }
  }, [cloudState, isCloudLoading, hydrateState]);

  // Автосохранение
  useEffect(() => {
    if (!hasHydrated.current || !user.name) return;

    const tgId = (window as any).Telegram?.WebApp?.initDataUnsafe?.user?.id || 999999;
    const savePacket = {
      userId: tgId,
      username: user.name,
      level: user.level,
      xp: user.xp,
      gold: user.creds,
      hp: user.hp,
      gameData: {
        tasks, equipment: user.equipment, inventory: user.inventory,
        baseStats: user.baseStats, stats: user.stats, gang
      }
    };
    saveGame(savePacket);
  }, [user, tasks, gang, saveGame]);

  const [activeView, setActiveView] = useState<ActiveView>(ActiveView.Contracts);
  const [isMarketOpen, setIsMarketOpen] = useState(false);
  const [isInventoryOpen, setIsInventoryOpen] = useState(false);

  const filteredTasks = tasks.filter(t => {
    if (activeView === ActiveView.Contracts) return t.type === 'ToDo';
    if (activeView === ActiveView.Dailies) return t.type === 'Daily';
    return t.type === 'Habit';
  });

  if (isCloudLoading) return (
    <div className="bg-black h-screen flex items-center justify-center text-cyan-400 font-mono">
      <div className="animate-pulse">CONNECTING TO NEURAL NETWORK...</div>
    </div>
  );

  return (
    <div className="bg-black text-white min-h-screen font-mono pb-24">
      <Header />
      <div className="p-4 max-w-2xl mx-auto">
        <UserVitals 
          user={user} 
          onOpenStats={() => {}} 
          onOpenMarket={() => setIsMarketOpen(true)}
          onOpenInventory={() => setIsInventoryOpen(true)}
        />
        
        <div className="mt-6 border-l-2 border-yellow-400 pl-4 mb-4">
           <h2 className="text-yellow-400 font-bold uppercase tracking-tighter">Current Protocols</h2>
        </div>

        <TaskColumn tasks={filteredTasks} onTaskAction={handleTaskAction} />
      </div>

      <button className="fixed bottom-24 right-6 bg-yellow-400 p-4 rounded-full text-black shadow-lg shadow-yellow-400/20">
        <PlusIcon className="w-6 h-6" />
      </button>

      <BottomNav activeView={activeView} setActiveView={setActiveView} />

      <BlackMarketModal 
        isOpen={isMarketOpen} 
        onClose={() => setIsMarketOpen(false)} 
        user={user} 
        onBuyItem={buyItem} 
      />

      <CyberdeckModal 
        isOpen={isInventoryOpen} 
        onClose={() => setIsInventoryOpen(false)} 
        user={user} 
        onEquip={equipItem} 
        onUnequip={unequipItem} 
      />
    </div>
  );
};

export default App;