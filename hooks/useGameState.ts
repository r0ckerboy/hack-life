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

  // --- ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ ---
  const calculateTotalStats = useCallback((baseStats: PlayerStats, equipment: Partial<Record<EquipmentSlot, string>>): PlayerStats => {
    const total = { ...baseStats };
    Object.values(equipment).forEach(itemId => {
      const item = itemId ? ITEMS[itemId as keyof typeof ITEMS] : null;
      if (item?.stats) {
        if (item.stats.overclock) total.overclock += item.stats.overclock;
        if (item.stats.bandwidth) total.bandwidth += item.stats.bandwidth;
        if (item.stats.firewall) total.firewall += item.stats.firewall;
        if (item.stats.dataMining) total.dataMining += item.stats.dataMining;
      }
    });
    return total;
  }, []);

  const getCurrentQuest = useCallback((): Quest | null => {
    if (!user.activeQuestId) return null;
    return MAIN_QUESTS[user.activeQuestId as keyof typeof MAIN_QUESTS] || GIGS.find(g => g.id === user.activeQuestId) || null;
  }, [user.activeQuestId]);

  // --- ЗАГРУЗКА ИЗ ТЕЛЕГРАМА ---
  useEffect(() => {
    const tg = (window as any).Telegram?.WebApp;
    if (tg?.initDataUnsafe?.user) {
      const u = tg.initDataUnsafe.user;
      setUser(prev => ({
        ...prev,
        name: u.username ? `@${u.username.toUpperCase()}` : u.first_name.toUpperCase(),
        avatarUrl: u.photo_url || prev.avatarUrl
      }));
    }
  }, []);

  // --- ГИДРАТАЦИЯ (ЗАГРУЗКА ИЗ ОБЛАКА) ---
  const hydrateState = useCallback((cloudData: any) => {
    if (!cloudData) return;
    const saved = cloudData.game_data || {};

    setUser(prev => {
      const baseStats = saved.baseStats || prev.baseStats;
      const equipment = saved.equipment || prev.equipment;
      return {
        ...prev,
        level: Number(cloudData.level) || prev.level,
        xp: Number(cloudData.xp) || prev.xp,
        creds: Number(cloudData.gold) || prev.creds,
        hp: Number(cloudData.hp) || prev.hp,
        inventory: saved.inventory || prev.inventory,
        baseStats,
        equipment,
        stats: calculateTotalStats(baseStats, equipment),
        activeBossId: saved.activeBossId || prev.activeBossId,
        bossProgress: saved.bossProgress || prev.bossProgress,
        activeQuestId: saved.activeQuestId || prev.activeQuestId,
        questProgress: saved.questProgress || prev.questProgress,
        completedQuestIds: saved.completedQuestIds || prev.completedQuestIds,
        realLifeRewards: saved.realLifeRewards || prev.realLifeRewards,
        pets: saved.pets || prev.pets,
        playerClass: saved.playerClass || prev.playerClass,
        hasMetGlitch: saved.hasMetGlitch ?? prev.hasMetGlitch
      };
    });

    if (saved.tasks) setTasks(saved.tasks);
    if (saved.gang) setGang(saved.gang);
  }, [calculateTotalStats]);

  // --- ИГРОВАЯ ЛОГИКА ---
  const handleTaskAction = (taskId: string, action: TaskAction) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task || task.completed) return;

    if (action === 'complete') {
      const mult = DIFFICULTY_MULTIPLIERS[task.difficulty];
      const xpGain = mult.xp * 10;
      const credsGain = mult.creds;
      const damageDealt = 10 + (user.stats.overclock * 2);

      setUser(u => {
        const newBossProgress = u.activeBossId ? Math.max(0, u.bossProgress - damageDealt) : u.bossProgress;
        if (newBossProgress === 0 && u.activeBossId) {
            const boss = BOSSES.find(b => b.id === u.activeBossId);
            if (boss) setBossVictoryEvent(boss);
        }

        return {
          ...u,
          xp: u.xp + xpGain,
          creds: u.creds + credsGain,
          bossProgress: newBossProgress,
          questProgress: u.activeQuestId ? u.questProgress + 1 : u.questProgress
        };
      });

      setTasks(ts => ts.map(t => t.id === taskId ? { ...t, completed: true, streak: (t.streak || 0) + 1 } : t));
    } else if (action === 'delete') {
      setTasks(ts => ts.filter(t => t.id !== taskId));
    }
  };

  const equipItem = (itemId: string) => {
    const item = ITEMS[itemId as keyof typeof ITEMS];
    if (!item || !item.slot) return;
    setUser(u => {
      const newInventory = { ...u.inventory };
      const newEquipment = { ...u.equipment };
      const oldItem = newEquipment[item.slot!];
      if (oldItem) newInventory[oldItem] = (newInventory[oldItem] || 0) + 1;
      
      if (newInventory[itemId] > 0) {
        newInventory[itemId]--;
        if (newInventory[itemId] === 0) delete newInventory[itemId];
        newEquipment[item.slot!] = itemId;
      }

      return { ...u, inventory: newInventory, equipment: newEquipment, stats: calculateTotalStats(u.baseStats, newEquipment) };
    });
  };

  const unequipItem = (slot: EquipmentSlot) => {
    setUser(u => {
      const itemId = u.equipment[slot];
      if (!itemId) return u;
      const newEquipment = { ...u.equipment };
      delete newEquipment[slot];
      const newInventory = { ...u.inventory, [itemId]: (u.inventory[itemId] || 0) + 1 };
      return { ...u, equipment: newEquipment, inventory: newInventory, stats: calculateTotalStats(u.baseStats, newEquipment) };
    });
  };

  const completeQuest = () => {
    const quest = getCurrentQuest();
    if (!quest || user.questProgress < quest.reqTarget) return;
    setUser(u => ({
      ...u,
      xp: u.xp + quest.rewards.xp,
      creds: u.creds + quest.rewards.creds,
      activeQuestId: quest.nextQuestId || null,
      questProgress: 0,
      completedQuestIds: [...u.completedQuestIds, quest.id]
    }));
  };

  const buyItem = (itemId: string) => {
    const item = ITEMS[itemId as keyof typeof ITEMS];
    if (item && user.creds >= item.price) {
      setUser(u => ({ ...u, creds: u.creds - item.price, inventory: { ...u.inventory, [itemId]: (u.inventory[itemId] || 0) + 1 } }));
    }
  };

  return {
    user, tasks, gang, hydrateState, handleTaskAction, equipItem, unequipItem, buyItem, completeQuest,
    currentQuest: getCurrentQuest(),
    addTask: (t: any) => setTasks(prev => [{ ...t, id: uuidv4(), completed: false }, ...prev]),
    selectBoss: (id: string) => {
      const b = BOSSES.find(x => x.id === id);
      if (b) setUser(u => ({ ...u, activeBossId: id, bossProgress: b.maxHp }));
    },
    dismissGlitch: () => setGlitchMessage(null), glitchMessage,
    levelUpEvent, dismissLevelUp: () => setLevelUpEvent(null),
    bossVictoryEvent, dismissBossVictory: () => setBossVictoryEvent(null),
    accessGrantedEvent, dismissAccessGranted: () => setAccessGrantedEvent(null),
    spendStatPoint: (s: any) => {}, setClass: (c: any) => {}, useConsumable: (i: any) => {},
    compileDrone: (s: any, d: any) => {}, createGang: (n: any, t: any, d: any, i: any) => {},
    joinGang: (c: any) => {}, addRealLifeReward: (r: any) => {}, buyRealLifeReward: (id: string) => {},
    processDailyReset: () => {}, debugResetDailies: () => {}, debugAddTestTasks: () => {},
    triggerPrestige: () => {}, useClassSkill: () => {}, selectQuest: (id: string) => setUser(u => ({...u, activeQuestId: id}))
  };
};