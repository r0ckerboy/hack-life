import { useState, useEffect, useCallback } from 'react';
import { User, Task, TaskAction, Difficulty, PlayerClass, PlayerStats, Quest, TaskType, EquipmentSlot, Gang, Boss, RealLifeReward, QuestRequirementType } from '../types';
import { INITIAL_USER, INITIAL_TASKS, DIFFICULTY_MULTIPLIERS, BOSSES, ITEMS, MAIN_QUESTS, GIGS, DRONE_RECIPES } from '../constants';
import { v4 as uuidv4 } from 'uuid';
import { useLocalization } from '../localization/LocalizationContext';

export const useGameState = () => {
  const [user, setUser] = useState<User>(INITIAL_USER);
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [gang, setGang] = useState<Gang | null>(null);
  const [glitchMessage, setGlitchMessage] = useState<string | null>(null);
  const [levelUpEvent, setLevelUpEvent] = useState<{ level: number } | null>(null);
  const [bossVictoryEvent, setBossVictoryEvent] = useState<Boss | null>(null);
  const [accessGrantedEvent, setAccessGrantedEvent] = useState<RealLifeReward | null>(null);

  const { t } = useLocalization();

  // --- ТЕЛЕГРАМ: ОПРЕДЕЛЕНИЕ ЛИЧНОСТИ ---
  useEffect(() => {
    const tg = (window as any).Telegram?.WebApp;
    if (tg?.initDataUnsafe?.user) {
      const tgUser = tg.initDataUnsafe.user;
      setUser(prev => ({
        ...prev,
        name: tgUser.username ? `@${tgUser.username.toUpperCase()}` : tgUser.first_name.toUpperCase(),
        avatarUrl: tgUser.photo_url || prev.avatarUrl
      }));
    }
  }, []);

  // --- СИСТЕМА СТАТОВ: ПЕРЕСЧЕТ ОТ ШМОТОК ---
  const calculateTotalStats = useCallback((baseStats: PlayerStats, equipment: Partial<Record<EquipmentSlot, string>>): PlayerStats => {
    const total = { ...baseStats };
    Object.values(equipment).forEach(itemId => {
      if (itemId && ITEMS[itemId]?.stats) {
        const s = ITEMS[itemId].stats!;
        if (s.overclock) total.overclock += s.overclock;
        if (s.bandwidth) total.bandwidth += s.bandwidth;
        if (s.firewall) total.firewall += s.firewall;
        if (s.dataMining) total.dataMining += s.dataMining;
      }
    });
    return total;
  }, []);

  // --- ОБЛАКО: ЗАГРУЗКА ДАННЫХ ---
  const hydrateState = useCallback((cloudData: any) => {
    if (!cloudData) return;
    console.log("💾 Neural Link established. Syncing...", cloudData);

    const savedGame = cloudData.game_data || {};

    setUser(prev => {
      const baseStats = savedGame.baseStats || prev.baseStats;
      const equipment = savedGame.equipment || prev.equipment;
      return {
        ...prev,
        level: Number(cloudData.level) || prev.level,
        xp: Number(cloudData.xp) || prev.xp,
        creds: Number(cloudData.gold) || prev.creds,
        hp: Number(cloudData.hp) || prev.hp,
        inventory: savedGame.inventory || prev.inventory,
        baseStats: baseStats,
        equipment: equipment,
        stats: calculateTotalStats(baseStats, equipment),
        activeBossId: savedGame.activeBossId || prev.activeBossId,
        bossProgress: savedGame.bossProgress || prev.bossProgress,
        activeQuestId: savedGame.activeQuestId || prev.activeQuestId,
        questProgress: savedGame.questProgress || prev.questProgress,
        completedQuestIds: savedGame.completedQuestIds || prev.completedQuestIds,
        realLifeRewards: savedGame.realLifeRewards || prev.realLifeRewards,
        pets: savedGame.pets || prev.pets,
        playerClass: savedGame.playerClass || prev.playerClass,
      };
    });

    if (savedGame.tasks) setTasks(savedGame.tasks);
    if (savedGame.gang) setGang(savedGame.gang);
  }, [calculateTotalStats]);

  // --- ИНВЕНТАРЬ И МАГАЗИН (ТЕПЕРЬ РАБОТАЕТ) ---
  const buyItem = (itemId: string) => {
    const item = ITEMS[itemId];
    if (item && user.creds >= item.price) {
      setUser(u => ({
        ...u,
        creds: u.creds - item.price,
        inventory: { ...u.inventory, [itemId]: (u.inventory[itemId] || 0) + 1 }
      }));
    }
  };

  const equipItem = (itemId: string) => {
    const item = ITEMS[itemId];
    if (!item || !item.slot) return;
    setUser(u => {
      if (!u.inventory[itemId]) return u;
      const newInventory = { ...u.inventory };
      const newEquipment = { ...u.equipment };
      
      // Снимаем старую шмотку если есть
      const oldItem = newEquipment[item.slot!];
      if (oldItem) newInventory[oldItem] = (newInventory[oldItem] || 0) + 1;
      
      // Надеваем новую
      newInventory[itemId]--;
      if (newInventory[itemId] <= 0) delete newInventory[itemId];
      newEquipment[item.slot!] = itemId;

      return {
        ...u,
        inventory: newInventory,
        equipment: newEquipment,
        stats: calculateTotalStats(u.baseStats, newEquipment)
      };
    });
  };

  const unequipItem = (slot: EquipmentSlot) => {
    setUser(u => {
      const itemId = u.equipment[slot];
      if (!itemId) return u;
      const newEquipment = { ...u.equipment };
      delete newEquipment[slot];
      const newInventory = { ...u.inventory, [itemId]: (u.inventory[itemId] || 0) + 1 };
      return {
        ...u,
        equipment: newEquipment,
        inventory: newInventory,
        stats: calculateTotalStats(u.baseStats, newEquipment)
      };
    });
  };

  // --- КВЕСТЫ И ЗАДАЧИ ---
  const handleTaskAction = (taskId: string, action: TaskAction) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task || task.completed) return;

    if (action === 'complete') {
      const mult = DIFFICULTY_MULTIPLIERS[task.difficulty];
      const xpGain = mult.xp * 10;
      const credsGain = mult.creds;

      setUser(u => ({
        ...u,
        xp: u.xp + xpGain,
        creds: u.creds + credsGain,
        questProgress: u.activeQuestId ? u.questProgress + 1 : u.questProgress
      }));
      setTasks(ts => ts.map(t => t.id === taskId ? { ...t, completed: true } : t));
    }
  };

  return {
    user, tasks, gang, hydrateState, buyItem, equipItem, unequipItem, handleTaskAction,
    glitchMessage, dismissGlitch: () => setGlitchMessage(null),
    levelUpEvent, dismissLevelUp: () => setLevelUpEvent(null),
    bossVictoryEvent, dismissBossVictory: () => setBossVictoryEvent(null),
    accessGrantedEvent, dismissAccessGranted: () => setAccessGrantedEvent(null),
    completeQuest: () => {}, selectBoss: (id: string) => {}, 
    addTask: (t: any) => {}, spendStatPoint: (s: any) => {}, 
    setClass: (c: any) => {}, useConsumable: (i: any) => {},
    compileDrone: (s: any, d: any) => {}, createGang: (n: any, t: any, d: any, i: any) => {},
    joinGang: (c: any) => {}, addRealLifeReward: (r: any) => {},
    buyRealLifeReward: (id: string) => {}, processDailyReset: () => {},
    debugResetDailies: () => {}, debugAddTestTasks: () => {}, triggerPrestige: () => {},
    useClassSkill: () => {}, selectQuest: (id: string) => {}, currentQuest: null
  };
};