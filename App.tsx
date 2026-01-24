import React, { useState, useEffect, useRef } from 'react';
import { Header } from './components/Header';
import { UserVitals } from './components/UserVitals';
import { TaskColumn } from './components/TaskColumn';
import { BottomNav } from './components/BottomNav';
import { AddTaskModal } from './components/AddTaskModal';
import { StatsModal } from './components/StatsModal';
import { BossBattleModal } from './components/BossBattleModal';
import { BlackMarketModal } from './components/BlackMarketModal';
import { CyberdeckModal } from './components/CyberdeckModal';
import { SocialModal } from './components/SocialModal';
import { GlitchOverlay } from './components/GlitchOverlay';
import { DebugModal } from './components/DebugModal';
import { LevelUpModal } from './components/LevelUpModal';
import { VictoryModal } from './components/VictoryModal';
import { AccessGrantedModal } from './components/AccessGrantedModal';
import { QuestWidget } from './components/QuestWidget'; 
import { ActiveView } from './types';
import { useGameState } from './hooks/useGameState';
import { useGameSync } from './hooks/useGameSync';
import { PlusIcon, FireIcon } from './components/Icons';
import { useLocalization } from './localization/LocalizationContext';
import { BOSSES } from './constants';

const App: React.FC = () => {
  const { gameState: cloudState, saveGame, isLoading: isCloudLoading } = useGameSync();
  const { 
    user, tasks, gang, currentQuest, hydrateState, handleTaskAction, addTask, 
    equipItem, unequipItem, buyItem, completeQuest, selectBoss, selectQuest,
    dismissGlitch, glitchMessage, levelUpEvent, dismissLevelUp, bossVictoryEvent, 
    dismissBossVictory, accessGrantedEvent, dismissAccessGranted, processDailyReset,
    debugResetDailies, debugAddTestTasks, triggerPrestige, spendStatPoint, setClass, useClassSkill
  } = useGameState();

  const hasHydrated = useRef(false);
  const { t } = useLocalization();

  // Загрузка
  useEffect(() => {
    if (!isCloudLoading && !hasHydrated.current) {
      if (cloudState) hydrateState(cloudState);
      hasHydrated.current = true;
    }
  }, [cloudState, isCloudLoading, hydrateState]);

  // Сохранение
  useEffect(() => {
    if (!hasHydrated.current || !user.name) return;
    const tgId = (window as any).Telegram?.WebApp?.initDataUnsafe?.user?.id || 999999;
    saveGame({
      userId: tgId, username: user.name, level: user.level, xp: user.xp, gold: user.creds, hp: user.hp,
      gameData: { 
          tasks, equipment: user.equipment, inventory: user.inventory, 
          baseStats: user.baseStats, stats: user.stats, gang, 
          activeBossId: user.activeBossId, bossProgress: user.bossProgress,
          activeQuestId: user.activeQuestId, questProgress: user.questProgress,
          completedQuestIds: user.completedQuestIds
      }
    });
  }, [user, tasks, gang, saveGame]);

  const [activeView, setActiveView] = useState<ActiveView>(ActiveView.Contracts);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isStatsModalOpen, setIsStatsModalOpen] = useState(false);
  const [isBossModalOpen, setIsBossModalOpen] = useState(false);
  const [isMarketModalOpen, setIsMarketModalOpen] = useState(false);
  const [isCyberdeckModalOpen, setIsCyberdeckModalOpen] = useState(false);
  const [isSocialModalOpen, setIsSocialModalOpen] = useState(false);
  const [isDebugModalOpen, setIsDebugModalOpen] = useState(false);

  const filteredTasks = tasks.filter(task => {
    if (activeView === ActiveView.Contracts) return task.type === 'ToDo';
    if (activeView === ActiveView.Dailies) return task.type === 'Daily';
    return task.type === 'Habit';
  }).sort((a, b) => (a.completed === b.completed ? 0 : a.completed ? 1 : -1));

  const currentBoss = BOSSES.find(b => b.id === user.activeBossId);

  if (isCloudLoading) return (
    <div className="bg-black h-screen flex items-center justify-center text-cyan-400 font-mono">
      <div className="animate-pulse tracking-tighter">INITIALIZING NEURAL LINK...</div>
    </div>
  );

  return (
    <div className="bg-black text-gray-200 min-h-screen w-full font-mono flex flex-col relative pb-32 overflow-x-hidden">
      <div className="fixed inset-0 bg-[url('https://picsum.photos/1920/1080?grayscale&blur=2')] bg-cover opacity-10 pointer-events-none z-0"></div>
      
      <div className="relative z-10 w-full max-w-4xl mx-auto flex flex-col p-0 sm:p-4">
        <Header />
        <main className="flex flex-col gap-4 p-2">
          <UserVitals 
            user={user} onPrestige={triggerPrestige} onOpenStats={() => setIsStatsModalOpen(true)}
            onSleep={processDailyReset} onOpenDebug={() => setIsDebugModalOpen(true)}
            onOpenMarket={() => setIsMarketModalOpen(true)} onOpenInventory={() => setIsCyberdeckModalOpen(true)}
          />
          
          {currentBoss && (
            <button onClick={() => setIsBossModalOpen(true)} className={`bg-gradient-to-r ${currentBoss.image} p-0.5 rounded-sm w-full`}>
              <div className="bg-black/80 backdrop-blur-sm p-3 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <FireIcon className="w-5 h-5 text-red-500 animate-pulse" />
                  <div className="text-left">
                    <div className="text-[10px] text-red-400 uppercase font-bold">{t('currentTarget')}</div>
                    <div className="font-cyber-header text-lg text-white leading-tight">{t(`boss_${currentBoss.id}_name`)}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-white">{user.bossProgress} HP</div>
                  <div className="w-24 h-1.5 bg-gray-700 mt-1"><div className="bg-red-500 h-full" style={{ width: `${(user.bossProgress / currentBoss.maxHp) * 100}%` }}></div></div>
                </div>
              </div>
            </button>
          )}

          <div className="bg-black/50 backdrop-blur-sm border-t border-yellow-400/20 p-2 sm:p-4">
            {activeView === ActiveView.Contracts && <QuestWidget quest={currentQuest} userProgress={user.questProgress} onComplete={completeQuest} />}
            <div className="sticky top-0 z-20 bg-black/90 p-3 mb-4 border-b border-yellow-400/20 flex justify-between items-center">
               <h2 className="text-xl font-cyber-header text-yellow-400 uppercase tracking-tighter">{activeView}</h2>
               <div className="text-[10px] text-gray-500 font-bold">{filteredTasks.length} NODES</div>
            </div>
            <TaskColumn tasks={filteredTasks} onTaskAction={handleTaskAction} />
          </div>
        </main>
      </div>

      <button onClick={() => setIsModalOpen(true)} className="fixed bottom-24 right-4 z-40 bg-yellow-400 text-black rounded-full p-4 border-2 border-white shadow-[0_0_15px_rgba(250,204,21,0.4)] hover:scale-110 active:scale-95 transition-transform"><PlusIcon className="w-8 h-8" /></button>
      
      <BottomNav activeView={activeView} setActiveView={setActiveView} />

      {/* MODALS */}
      <AddTaskModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onAddTask={addTask} activeView={activeView} />
      <StatsModal isOpen={isStatsModalOpen} onClose={() => setIsStatsModalOpen(false)} user={user} onSpendPoint={spendStatPoint} onSetClass={setClass} onUseSkill={useClassSkill} />
      <BossBattleModal isOpen={isBossModalOpen} onClose={() => setIsBossModalOpen(false)} user={user} onSelectBoss={selectBoss} onSelectQuest={selectQuest} />
      <BlackMarketModal isOpen={isMarketModalOpen} onClose={() => setIsMarketModalOpen(false)} user={user} onBuyItem={buyItem} onBuyRealLifeReward={() => {}} onAddRealLifeReward={() => {}} onGoToInventory={() => { setIsMarketModalOpen(false); setIsCyberdeckModalOpen(true); }} />
      <CyberdeckModal isOpen={isCyberdeckModalOpen} onClose={() => setIsCyberdeckModalOpen(false)} user={user} onEquip={equipItem} onUnequip={unequipItem} onUseConsumable={() => {}} onCompileDrone={() => {}} />
      <SocialModal isOpen={isSocialModalOpen} onClose={() => setIsSocialModalOpen(false)} user={user} gang={gang} onCreateGang={() => {}} onJoinGang={() => {}} />
      <DebugModal isOpen={isDebugModalOpen} onClose={() => setIsDebugModalOpen(false)} onResetDailies={debugResetDailies} onForceNight={processDailyReset} onAddTaskPack={debugAddTestTasks} />
      
      <LevelUpModal level={levelUpEvent?.level || null} onDismiss={dismissLevelUp} />
      <VictoryModal boss={bossVictoryEvent} onDismiss={dismissBossVictory} />
      <AccessGrantedModal reward={accessGrantedEvent} onDismiss={dismissAccessGranted} />
      <GlitchOverlay message={glitchMessage} onDismiss={dismissGlitch} />
    </div>
  );
};

export default App;