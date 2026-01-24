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
import { PlusIcon, FireIcon } from './components/Icons';
import { useLocalization } from './localization/LocalizationContext';
import { BOSSES } from './constants';
import { useGameSync } from './hooks/useGameSync';

const App: React.FC = () => {
  // 1. Хук синхронизации (Вебхуки n8n)
  const { gameState: cloudState, saveGame, isLoading: isCloudLoading } = useGameSync();

  // 2. Локальная логика игры
  const { 
    user, tasks, gang, currentQuest, completeQuest, handleTaskAction, addTask,
    triggerPrestige, spendStatPoint, setClass, useClassSkill, selectBoss, selectQuest,
    buyItem, equipItem, unequipItem, useConsumable, compileDrone, createGang, joinGang,
    addRealLifeReward, buyRealLifeReward, glitchMessage, dismissGlitch, levelUpEvent,
    dismissLevelUp, bossVictoryEvent, dismissBossVictory, accessGrantedEvent,
    dismissAccessGranted, processDailyReset, debugResetDailies, debugAddTestTasks,
    hydrateState // Наша новая функция
  } = useGameState();

  // Флаг, который не дает сохранять, пока мы не загрузились
  const hasHydrated = useRef(false);

  // 3. ЭФФЕКТ: Гидратация (заливаем данные из облака в игру один раз при старте)
  useEffect(() => {
    if (!isCloudLoading && cloudState && !hasHydrated.current) {
        hydrateState(cloudState);
        hasHydrated.current = true;
    } else if (!isCloudLoading && !cloudState) {
        // Если юзера вообще нет в базе (новый игрок)
        hasHydrated.current = true; 
    }
  }, [cloudState, isCloudLoading, hydrateState]);

  // 4. ЭФФЕКТ: Авто-сохранение (только после гидратации!)
  useEffect(() => {
    if (!hasHydrated.current) return; // Ждем загрузки из облака

    const tgId = (window as any).Telegram?.WebApp?.initDataUnsafe?.user?.id || 999999;
    const tgUsername = (window as any).Telegram?.WebApp?.initDataUnsafe?.user?.username || "V";

    const dataToSave = {
      user_id: tgId,
      username: tgUsername,
      level: user.level,
      xp: user.xp,
      gold: user.creds, // В базе gold, в игре creds
      hp: user.hp,
      game_data: {
        tasks: tasks,
        inventory: user.inventory,
        gang: gang,
        stats: user.stats,
        baseStats: user.baseStats,
        equipment: user.equipment,
        activeBossId: user.activeBossId,
        bossProgress: user.bossProgress,
        activeQuestId: user.activeQuestId,
        questProgress: user.questProgress,
        completedQuestIds: user.completedQuestIds,
        realLifeRewards: user.realLifeRewards,
        pets: user.pets,
        playerClass: user.playerClass
      }
    };

    saveGame(dataToSave);
  }, [user, tasks, gang, saveGame]);

  // --- UI STATE ---
  const [activeView, setActiveView] = useState<ActiveView>(ActiveView.Contracts);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isStatsModalOpen, setIsStatsModalOpen] = useState(false);
  const [isBossModalOpen, setIsBossModalOpen] = useState(false);
  const [isMarketModalOpen, setIsMarketModalOpen] = useState(false);
  const [isCyberdeckModalOpen, setIsCyberdeckModalOpen] = useState(false);
  const [isSocialModalOpen, setIsSocialModalOpen] = useState(false);
  const [isDebugModalOpen, setIsDebugModalOpen] = useState(false);

  const { t } = useLocalization();

  React.useEffect(() => {
      if (activeView === ActiveView.Market) setIsMarketModalOpen(true);
      else if (activeView === ActiveView.Cyberdeck) setIsCyberdeckModalOpen(true);
      else if (activeView === ActiveView.Social) setIsSocialModalOpen(true);
  }, [activeView]);

  const handleModalClose = () => {
      setIsMarketModalOpen(false);
      setIsCyberdeckModalOpen(false);
      setIsSocialModalOpen(false);
      if ([ActiveView.Market, ActiveView.Cyberdeck, ActiveView.Social].includes(activeView)) {
          setActiveView(ActiveView.Contracts);
      }
  };

  const filteredTasks = tasks.filter(task => {
    if (activeView === ActiveView.Contracts) return task.type === 'ToDo';
    if (activeView === ActiveView.Dailies) return task.type === 'Daily';
    if (activeView === ActiveView.Habits) return task.type === 'Habit';
    return false;
  }).sort((a, b) => a.completed === b.completed ? 0 : (a.completed ? 1 : -1));

  const currentBoss = BOSSES.find(b => b.id === user.activeBossId);

  if (isCloudLoading) {
    return (
        <div className="bg-black h-screen flex flex-col items-center justify-center text-cyan-400 font-mono gap-4">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cyan-400"></div>
            <p className="animate-pulse">SYNCHRONIZING NEURAL LINK...</p>
        </div>
    );
  }

  return (
    <div className="bg-black text-gray-200 min-h-screen w-full font-mono flex flex-col relative pb-32">
      <div className="fixed inset-0 bg-[url('https://picsum.photos/1920/1080?grayscale&blur=2')] bg-cover opacity-10 pointer-events-none z-0"></div>
      
      <div className="relative z-10 w-full max-w-4xl mx-auto flex flex-col p-0 sm:p-4">
        <Header />
        
        <main className="flex flex-col gap-4 p-2 sm:p-0">
          <UserVitals 
            user={user} 
            onPrestige={triggerPrestige} 
            onOpenStats={() => setIsStatsModalOpen(true)}
            onSleep={processDailyReset}
            onOpenDebug={() => setIsDebugModalOpen(true)}
            onOpenMarket={() => setIsMarketModalOpen(true)}
            onOpenInventory={() => setIsCyberdeckModalOpen(true)}
          />
          
          {currentBoss && (
              <button 
                onClick={() => setIsBossModalOpen(true)}
                className={`bg-gradient-to-r ${currentBoss.image} p-0.5 shadow-lg transform transition-transform hover:scale-[1.01] rounded-sm w-full`}
              >
                  <div className="bg-black/80 backdrop-blur-sm p-3 px-4 flex justify-between items-center text-left">
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                          <div className={`p-2 rounded-full bg-black border border-white/20 flex-shrink-0`}>
                             <FireIcon className="w-5 h-5 text-red-500 animate-pulse" />
                          </div>
                          <div className="min-w-0 overflow-hidden">
                              <div className="text-[10px] text-red-400 uppercase font-bold tracking-widest">{t('currentTarget')}</div>
                              <div className="font-cyber-header text-xl text-white leading-none truncate">{t(`boss_${currentBoss.id}_name`)}</div>
                          </div>
                      </div>
                      <div className="text-right flex-shrink-0 ml-4">
                          <div className="text-sm font-bold text-white font-cyber-header">{user.bossProgress} HP</div>
                          <div className="w-24 h-1.5 bg-gray-700 mt-1">
                              <div className="bg-red-500 h-full" style={{ width: `${(user.bossProgress / currentBoss.maxHp) * 100}%` }}></div>
                          </div>
                      </div>
                  </div>
              </button>
          )}

          <div className="bg-black/50 backdrop-blur-sm border-t border-yellow-400/20 p-2 sm:p-4">
            {activeView === ActiveView.Contracts && (
                <QuestWidget quest={currentQuest} userProgress={user.questProgress} onComplete={completeQuest} />
            )}
            <div className="sticky top-0 z-20 bg-black/90 backdrop-blur-md p-3 -mx-2 -mt-2 mb-4 border-b border-yellow-400/20 shadow-lg flex justify-between items-center">
               <h2 className="text-xl font-cyber-header text-yellow-400 cyber-glow-yellow truncate">
                 {activeView === ActiveView.Contracts ? t('contractsTitle') : activeView === ActiveView.Dailies ? t('dailiesTitle') : t('habitsTitle')}
               </h2>
               <div className="text-xs text-gray-500 font-bold uppercase tracking-widest">{filteredTasks.length} ITEMS</div>
            </div>
            <TaskColumn tasks={filteredTasks} onTaskAction={handleTaskAction} />
          </div>
        </main>
      </div>

      <div className="fixed bottom-24 right-4 z-40 flex flex-col gap-3">
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-yellow-400 text-black rounded-full p-4 shadow-[0_0_20px_theme(colors.yellow.400)] hover:scale-110 border-2 border-white"
        >
          <PlusIcon className="w-8 h-8" strokeWidth={2.5} />
        </button>
      </div>

      <BottomNav activeView={activeView} setActiveView={setActiveView} />

      <AddTaskModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onAddTask={addTask} activeView={activeView} />
      <StatsModal isOpen={isStatsModalOpen} onClose={() => setIsStatsModalOpen(false)} user={user} onSpendPoint={spendStatPoint} onSetClass={setClass} onUseSkill={useClassSkill} />
      <BossBattleModal isOpen={isBossModalOpen} onClose={() => setIsBossModalOpen(false)} user={user} onSelectBoss={selectBoss} onSelectQuest={selectQuest} />
      <BlackMarketModal isOpen={isMarketModalOpen} onClose={handleModalClose} user={user} onBuyItem={buyItem} onBuyRealLifeReward={buyRealLifeReward} onAddRealLifeReward={addRealLifeReward} onGoToInventory={() => { setIsMarketModalOpen(false); setActiveView(ActiveView.Cyberdeck); }} />
      <CyberdeckModal isOpen={isCyberdeckModalOpen} onClose={handleModalClose} user={user} onEquip={equipItem} onUnequip={unequipItem} onUseConsumable={useConsumable} onCompileDrone={compileDrone} />
      <SocialModal isOpen={isSocialModalOpen} onClose={handleModalClose} user={user} gang={gang} onCreateGang={createGang} onJoinGang={joinGang} />
      <DebugModal isOpen={isDebugModalOpen} onClose={() => setIsDebugModalOpen(false)} onResetDailies={debugResetDailies} onForceNight={processDailyReset} onAddTaskPack={debugAddTestTasks} />
      <LevelUpModal level={levelUpEvent ? levelUpEvent.level : null} onDismiss={dismissLevelUp} />
      <VictoryModal boss={bossVictoryEvent} onDismiss={dismissBossVictory} />
      <AccessGrantedModal reward={accessGrantedEvent} onDismiss={dismissAccessGranted} />
      <GlitchOverlay message={glitchMessage} onDismiss={dismissGlitch} />
    </div>
  );
};

export default App;