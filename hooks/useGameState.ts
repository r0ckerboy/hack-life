import { useState, useEffect, useCallback } from 'react';
import { User, Task, TaskAction, Difficulty, Subtask, PlayerClass, PlayerStats, Quest, HabitType, TaskType, EquipmentSlot, Gang, GangMember, SocialLog, Boss, RealLifeReward, GangIcon, QuestRequirementType } from '../types';
import { INITIAL_USER, INITIAL_TASKS, DIFFICULTY_MULTIPLIERS, BOSSES, ITEMS, MAIN_QUESTS, GIGS, DRONE_RECIPES } from '../constants';
import { v4 as uuidv4 } from 'uuid';
import { useLocalization } from '../localization/LocalizationContext';

interface ActiveBuffs {
    doubleRewards: boolean;
    damageImmunity: boolean;
}

export const useGameState = () => {
  const [user, setUser] = useState<User>(INITIAL_USER);
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [gang, setGang] = useState<Gang | null>(null);
  const [activeBuffs, setActiveBuffs] = useState<ActiveBuffs>({ doubleRewards: false, damageImmunity: false });
  const [glitchMessage, setGlitchMessage] = useState<string | null>(null);
  
  const [levelUpEvent, setLevelUpEvent] = useState<{ level: number } | null>(null);
  const [bossVictoryEvent, setBossVictoryEvent] = useState<Boss | null>(null);
  const [accessGrantedEvent, setAccessGrantedEvent] = useState<RealLifeReward | null>(null);

  const { t } = useLocalization();

  // --- МЕХАНИКА ГИДРАТАЦИИ (ЗАГРУЗКА ИЗ ОБЛАКА) ---
  const hydrateState = useCallback((cloudData: any) => {
    if (!cloudData) return;

    console.log("🛠 Integrating neural data into local system...");

    // 1. Восстанавливаем юзера
    setUser(prev => ({
        ...prev,
        level: cloudData.level || prev.level,
        xp: cloudData.xp || prev.xp,
        creds: cloudData.gold || prev.creds, // Мапим gold из БД в creds игры
        hp: cloudData.hp || prev.hp,
        // Сложные объекты лежат внутри game_data (JSONB)
        inventory: cloudData.game_data?.inventory || prev.inventory,
        stats: cloudData.game_data?.stats || prev.stats,
        baseStats: cloudData.game_data?.baseStats || prev.baseStats,
        equipment: cloudData.game_data?.equipment || prev.equipment,
        activeBossId: cloudData.game_data?.activeBossId || prev.activeBossId,
        bossProgress: cloudData.game_data?.bossProgress || prev.bossProgress,
        activeQuestId: cloudData.game_data?.activeQuestId || prev.activeQuestId,
        questProgress: cloudData.game_data?.questProgress || prev.questProgress,
        completedQuestIds: cloudData.game_data?.completedQuestIds || prev.completedQuestIds,
        realLifeRewards: cloudData.game_data?.realLifeRewards || prev.realLifeRewards,
        pets: cloudData.game_data?.pets || prev.pets,
        playerClass: cloudData.game_data?.playerClass || prev.playerClass,
        hasMetGlitch: cloudData.game_data?.hasMetGlitch !== undefined ? cloudData.game_data.hasMetGlitch : prev.hasMetGlitch
    }));

    // 2. Восстанавливаем задачи
    if (cloudData.game_data?.tasks) {
        setTasks(cloudData.game_data.tasks);
    }

    // 3. Восстанавливаем банду
    if (cloudData.game_data?.gang) {
        setGang(cloudData.game_data.gang);
    }
  }, []);

  const triggerGlitch = useCallback((keys: string[]) => {
      const randomKey = keys[Math.floor(Math.random() * keys.length)];
      setGlitchMessage(t(randomKey));
  }, [t]);

  const dismissGlitch = () => setGlitchMessage(null);
  const dismissLevelUp = () => setLevelUpEvent(null);
  const dismissBossVictory = () => setBossVictoryEvent(null);
  const dismissAccessGranted = () => setAccessGrantedEvent(null);

  const getCurrentQuest = useCallback((): Quest | null => {
      if (!user.activeQuestId) return null;
      return MAIN_QUESTS[user.activeQuestId] || GIGS.find(g => g.id === user.activeQuestId) || null;
  }, [user.activeQuestId]);

  const updateQuestProgress = useCallback((type: QuestRequirementType, amount: number, detail?: string) => {
      const currentQuest = getCurrentQuest();
      if (!currentQuest) return;
      if (currentQuest.reqType === type) {
          if (currentQuest.reqDetail && detail && currentQuest.reqDetail !== detail) return;
          setUser(u => {
              const newProgress = Math.min(currentQuest.reqTarget, u.questProgress + amount);
              return { ...u, questProgress: newProgress };
          });
      }
  }, [getCurrentQuest]);

  const completeQuest = () => {
      const currentQuest = getCurrentQuest();
      if (!currentQuest) return;
      setUser(u => {
          const newXp = u.xp + currentQuest.rewards.xp;
          const newCreds = u.creds + currentQuest.rewards.creds;
          let newInventory = { ...u.inventory };
          const newStatPoints = u.statPoints + (currentQuest.rewards.stats || 0);
          if (currentQuest.rewards.itemId) {
              newInventory[currentQuest.rewards.itemId] = (newInventory[currentQuest.rewards.itemId] || 0) + 1;
          }
          const completedIds = [...u.completedQuestIds, currentQuest.id];
          const nextQuestId = currentQuest.nextQuestId || null;
          return {
              ...u,
              xp: newXp,
              creds: newCreds,
              statPoints: newStatPoints,
              inventory: newInventory,
              activeQuestId: nextQuestId,
              questProgress: 0,
              completedQuestIds: completedIds
          };
      });
  };

  useEffect(() => {
    setUser(u => {
        const newMaxHp = 50 + (u.stats.firewall * 2) + (u.level * 2); 
        const newMaxRam = 100 + (u.stats.bandwidth * 5);
        if (newMaxHp !== u.maxHp || newMaxRam !== u.maxRam) {
            return {
                ...u,
                maxHp: newMaxHp,
                hp: Math.min(u.hp, newMaxHp),
                maxRam: newMaxRam,
                ram: Math.min(u.ram, newMaxRam)
            };
        }
        return u;
    });
  }, [user.stats, user.level]);

  const calculateXpToNextLevel = useCallback((level: number) => {
    const BASE = 200;
    const A = 4;
    const B = 2.2;
    const C = 1.5;
    let term2 = Math.pow(level, B) * C;
    if (level < 10) term2 = term2 / 2;
    return Math.floor(BASE * (1 + level / A) + term2);
  }, []);

  useEffect(() => {
    if (user.xp >= user.xpToNextLevel && user.level < 100) {
        const newLevel = user.level + 1;
        setLevelUpEvent({ level: newLevel });
        setUser(currentUser => {
            const newXpToNextLevel = calculateXpToNextLevel(newLevel);
            const pointsGained = newLevel >= 10 ? 2 : 0;
            return {
                ...currentUser,
                level: newLevel,
                xp: currentUser.xp - currentUser.xpToNextLevel,
                xpToNextLevel: newXpToNextLevel,
                hp: currentUser.maxHp,
                ram: currentUser.maxRam,
                statPoints: currentUser.statPoints + pointsGained
            };
        });
    }
  }, [user.xp, user.xpToNextLevel, calculateXpToNextLevel]);

  const spendStatPoint = (stat: keyof PlayerStats) => {
      setUser(u => {
          if (u.statPoints <= 0) return u;
          const newBaseStats = { ...u.baseStats, [stat]: u.baseStats[stat] + 1 };
          const total = { ...newBaseStats };
          Object.values(u.equipment).forEach((val) => {
    const itemId = val as string; 
    
    if (itemId && ITEMS[itemId as keyof typeof ITEMS]?.stats) {
        const s = ITEMS[itemId as keyof typeof ITEMS].stats!;
        if (s.overclock) total.overclock += s.overclock;
        if (s.bandwidth) total.bandwidth += s.bandwidth;
        if (s.firewall) total.firewall += s.firewall;
        if (s.dataMining) total.dataMining += s.dataMining;
    }
});
          return { ...u, statPoints: u.statPoints - 1, baseStats: newBaseStats, stats: total };
      });
  };

  const handleTaskAction = (taskId: string, action: TaskAction, subtaskId?: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;
    const multipliers = DIFFICULTY_MULTIPLIERS[task.difficulty];

    if (action === 'complete') {
        if (task.completed) return;
        const xpGain = multipliers.xp * 10;
        const credsGain = multipliers.creds;
        
        setUser(u => ({
            ...u,
            xp: u.xp + xpGain,
            creds: u.creds + credsGain,
            ram: Math.min(u.maxRam, u.ram + 10)
        }));
        setTasks(ts => ts.map(t => t.id === taskId ? { ...t, completed: true, streak: (t.streak || 0) + 1 } : t));
    } else if (action === 'delete') {
        setTasks(ts => ts.filter(t => t.id !== taskId));
    }
  };

  const addTask = (task: Omit<Task, 'id' | 'completed'>) => {
    const newTask: Task = { ...task, id: uuidv4(), completed: false, value: 0 };
    setTasks(prevTasks => [newTask, ...prevTasks]);
  };

  const selectBoss = (id: string) => {
      const boss = BOSSES.find(b => b.id === id);
      if (boss) setUser(u => ({ ...u, activeBossId: id, bossProgress: boss.maxHp }));
  };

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

  return { 
      user, tasks, gang, currentQuest: getCurrentQuest(), completeQuest, 
      handleTaskAction, addTask, triggerPrestige: () => {}, spendStatPoint,
      setClass: (c: PlayerClass) => setUser(u => ({ ...u, playerClass: c })),
      useClassSkill: () => {}, selectBoss, selectQuest: (id: string) => setUser(u => ({ ...u, activeQuestId: id })),
      buyItem, equipItem: (id: string) => {}, unequipItem: (s: EquipmentSlot) => {},
      useConsumable: (id: string) => {}, compileDrone: (s: string, d: string) => {},
      createGang: () => {}, joinGang: () => {}, addRealLifeReward: (r: any) => {}, buyRealLifeReward: (id: string) => {},
      glitchMessage, dismissGlitch, levelUpEvent, dismissLevelUp, bossVictoryEvent, dismissBossVictory,
      accessGrantedEvent, dismissAccessGranted, processDailyReset: () => {}, debugResetDailies: () => {},
      debugAddTestTasks: () => {}, hydrateState 
  };
};