
import { useState, useEffect, useCallback } from 'react';
import { User, Task, TaskAction, Difficulty, Subtask, PlayerClass, PlayerStats, Quest, HabitType, TaskType, EquipmentSlot, Gang, GangMember, SocialLog, Boss, RealLifeReward, GangIcon, QuestRequirementType } from '../types';
import { INITIAL_USER, INITIAL_TASKS, DIFFICULTY_MULTIPLIERS, BOSSES, ITEMS, MAIN_QUESTS, GIGS, DRONE_RECIPES } from '../constants';
import { v4 as uuidv4 } from 'uuid';
import { useLocalization } from '../localization/LocalizationContext';

interface ActiveBuffs {
    doubleRewards: boolean; // Techie Backdoor
    damageImmunity: boolean; // Netrunner Lag Switch
}

export const useGameState = () => {
  const [user, setUser] = useState<User>(INITIAL_USER);
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [gang, setGang] = useState<Gang | null>(null); // Replaces Party
  const [activeBuffs, setActiveBuffs] = useState<ActiveBuffs>({ doubleRewards: false, damageImmunity: false });
  const [glitchMessage, setGlitchMessage] = useState<string | null>(null);
  
  // New States for Modals
  const [levelUpEvent, setLevelUpEvent] = useState<{ level: number } | null>(null);
  const [bossVictoryEvent, setBossVictoryEvent] = useState<Boss | null>(null);
  const [accessGrantedEvent, setAccessGrantedEvent] = useState<RealLifeReward | null>(null);

  const { t } = useLocalization();

  // Helper to trigger random glitch message from a list of keys
  const triggerGlitch = useCallback((keys: string[]) => {
      const randomKey = keys[Math.floor(Math.random() * keys.length)];
      setGlitchMessage(t(randomKey));
  }, [t]);

  const dismissGlitch = () => setGlitchMessage(null);
  const dismissLevelUp = () => setLevelUpEvent(null);
  const dismissBossVictory = () => setBossVictoryEvent(null);
  const dismissAccessGranted = () => setAccessGrantedEvent(null);

  // --- QUEST ENGINE HELPERS ---
  const getCurrentQuest = useCallback((): Quest | null => {
      if (!user.activeQuestId) return null;
      return MAIN_QUESTS[user.activeQuestId] || GIGS.find(g => g.id === user.activeQuestId) || null;
  }, [user.activeQuestId]);

  const updateQuestProgress = useCallback((type: QuestRequirementType, amount: number, detail?: string) => {
      const currentQuest = getCurrentQuest();
      if (!currentQuest) return;

      if (currentQuest.reqType === type) {
          // Check detail match if required (e.g. specific item or boss)
          if (currentQuest.reqDetail && detail && currentQuest.reqDetail !== detail) return;
          
          setUser(u => {
              // Cap progress at target
              const newProgress = Math.min(currentQuest.reqTarget, u.questProgress + amount);
              return { ...u, questProgress: newProgress };
          });
      }
  }, [getCurrentQuest]);

  const completeQuest = () => {
      const currentQuest = getCurrentQuest();
      if (!currentQuest) return;

      setUser(u => {
          // Grant Rewards
          const newXp = u.xp + currentQuest.rewards.xp;
          const newCreds = u.creds + currentQuest.rewards.creds;
          let newInventory = { ...u.inventory };
          const newStatPoints = u.statPoints + (currentQuest.rewards.stats || 0);

          if (currentQuest.rewards.itemId) {
              newInventory[currentQuest.rewards.itemId] = (newInventory[currentQuest.rewards.itemId] || 0) + 1;
              const itemName = t(`item_${currentQuest.rewards.itemId}_name`);
              alert(t('lootDrop').replace('{item}', itemName));
          }

          // Advance Quest
          const completedIds = [...u.completedQuestIds, currentQuest.id];
          const nextQuestId = currentQuest.nextQuestId || null;

          return {
              ...u,
              xp: newXp,
              creds: newCreds,
              statPoints: newStatPoints,
              inventory: newInventory,
              activeQuestId: nextQuestId,
              questProgress: 0, // Reset for next
              completedQuestIds: completedIds
          };
      });
      
      // Trigger Glitch quote for next quest if exists
      if (currentQuest.nextQuestId) {
          const nextQ = MAIN_QUESTS[currentQuest.nextQuestId];
          if (nextQ) {
              setTimeout(() => {
                  setGlitchMessage(t(nextQ.glitchCommentaryKey));
              }, 1000);
          }
      }
  };

  // Telegram Integration
  useEffect(() => {
      const tg = (window as any).Telegram?.WebApp;
      if (tg) {
          try {
            tg.ready();
            tg.expand();
            const tgUser = tg.initDataUnsafe?.user;
            if (tgUser) {
                let displayName = user.name;
                if (tgUser.username) {
                    displayName = `@${tgUser.username.toUpperCase()}`;
                } else if (tgUser.first_name) {
                    displayName = tgUser.first_name.toUpperCase().slice(0, 12);
                }

                setUser(prev => ({
                    ...prev,
                    name: displayName,
                    avatarUrl: tgUser.photo_url || prev.avatarUrl
                }));
            }
          } catch (e) {
              console.log('Telegram WebApp not available or failed to load user.');
          }
      }
  }, [user.name]);

  const completeTutorial = () => {
      setUser(u => ({ ...u, hasMetGlitch: true }));
  };

  // Sync Max HP/RAM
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

  // Level Up Logic
  useEffect(() => {
    if (user.xp >= user.xpToNextLevel && user.level < 100) {
        triggerGlitch(['glitch_levelup_1', 'glitch_levelup_2', 'glitch_levelup_3']);
        const newLevel = user.level + 1;
        setLevelUpEvent({ level: newLevel });
        
        // Quest Check: Level Up
        const q = getCurrentQuest();
        if (q && q.reqType === 'level_up') {
             updateQuestProgress('level_up', newLevel); // Set directly to current level
        }

        setUser(currentUser => {
            const newXpToNextLevel = calculateXpToNextLevel(newLevel);
            const excessXp = currentUser.xp - currentUser.xpToNextLevel;
            const pointsGained = newLevel >= 10 ? 2 : 0;
            const techieBonus = currentUser.playerClass === PlayerClass.Techie && Math.random() < 0.1 ? 500 : 0;
            
            return {
                ...currentUser,
                level: newLevel,
                xp: excessXp,
                xpToNextLevel: newXpToNextLevel,
                hp: currentUser.maxHp,
                ram: currentUser.maxRam,
                statPoints: currentUser.statPoints + pointsGained,
                creds: currentUser.creds + techieBonus
            };
        });
    } else if (user.level >= 100 && user.xp > user.xpToNextLevel) {
        setUser(u => ({ ...u, xp: u.xpToNextLevel }));
    }
  }, [user.xp, user.xpToNextLevel, user.level, calculateXpToNextLevel, user.playerClass, triggerGlitch, getCurrentQuest, updateQuestProgress]);

  const handleDeath = () => {
      setUser(u => {
          const isNewbie = u.level < 10;
          const newLevel = isNewbie ? u.level : Math.max(1, u.level - 1);
          return {
              ...u,
              hp: Math.floor(u.maxHp * 0.5),
              creds: Math.floor(u.creds * 0.5),
              level: newLevel,
              xp: 0,
              xpToNextLevel: calculateXpToNextLevel(newLevel)
          };
      });
  };

  const triggerPrestige = () => {
    if (user.level < 100) return;
    setUser(u => ({
        ...INITIAL_USER,
        name: u.name,
        avatarUrl: u.avatarUrl,
        prestige: u.prestige + 1,
        pets: u.pets,
        inventory: u.inventory,
        equipment: u.equipment,
        hasMetGlitch: true,
        // Reset Quests on Prestige? Optional. For now, we reset main quest line.
        activeQuestId: 'q_hello_world',
        completedQuestIds: [],
        questProgress: 0
    }));
  };

  const spendStatPoint = (stat: keyof PlayerStats) => {
      setUser(u => {
          if (u.statPoints <= 0) return u;
          const newBaseStats = { ...u.baseStats, [stat]: u.baseStats[stat] + 1 };
          return {
              ...u,
              statPoints: u.statPoints - 1,
              baseStats: newBaseStats,
              stats: calculateTotalStats(newBaseStats, u.equipment)
          }
      });
  };

  const calculateTotalStats = (baseStats: PlayerStats, equipment: Partial<Record<EquipmentSlot, string>>): PlayerStats => {
      const total = { ...baseStats };
      Object.values(equipment).forEach(itemId => {
          if (itemId && ITEMS[itemId] && ITEMS[itemId].stats) {
              const itemStats = ITEMS[itemId].stats!;
              if (itemStats.overclock) total.overclock += itemStats.overclock;
              if (itemStats.bandwidth) total.bandwidth += itemStats.bandwidth;
              if (itemStats.firewall) total.firewall += itemStats.firewall;
              if (itemStats.dataMining) total.dataMining += itemStats.dataMining;
          }
      });
      return total;
  };

  const setClass = (newClass: PlayerClass) => {
      setUser(u => ({ ...u, playerClass: newClass }));
  };

  // --- ECONOMY & INVENTORY ---

  const buyItem = (itemId: string) => {
      const item = ITEMS[itemId];
      if (!item) return;
      
      setUser(u => {
          if (u.creds < item.price) {
              triggerGlitch(['glitch_rl_poor']);
              return u;
          }
          const newInventory = { ...u.inventory };
          newInventory[itemId] = (newInventory[itemId] || 0) + 1;
          
          return {
              ...u,
              creds: u.creds - item.price,
              inventory: newInventory
          };
      });
      if (Math.random() > 0.5) {
          triggerGlitch(['glitch_shop_1', 'glitch_shop_2', 'glitch_shop_3', 'glitch_shop_4']);
      }
  };

  const equipItem = (itemId: string) => {
      const item = ITEMS[itemId];
      if (!item || !item.slot) return;
      setUser(u => {
          if (!u.inventory[itemId] || u.inventory[itemId] <= 0) return u;
          const newInventory = { ...u.inventory };
          const newEquipment = { ...u.equipment };
          const currentEquippedId = newEquipment[item.slot!];
          if (currentEquippedId) {
              newInventory[currentEquippedId] = (newInventory[currentEquippedId] || 0) + 1;
          }
          newInventory[itemId] = Math.max(0, newInventory[itemId] - 1);
          if (newInventory[itemId] === 0) delete newInventory[itemId];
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
          const newInventory = { ...u.inventory };
          newInventory[itemId] = (newInventory[itemId] || 0) + 1;
          return {
              ...u,
              equipment: newEquipment,
              inventory: newInventory,
              stats: calculateTotalStats(u.baseStats, newEquipment)
          };
      });
  };

  const useConsumable = (itemId: string) => {
      const item = ITEMS[itemId];
      if (!item || item.type !== 'consumable') return;
      setUser(u => {
          if (!u.inventory[itemId]) return u;
          let newState = { ...u };
          const newInventory = { ...u.inventory };
          newInventory[itemId]--;
          if (newInventory[itemId] <= 0) delete newInventory[itemId];
          newState.inventory = newInventory;
          if (item.effect === 'heal') {
              newState.hp = Math.min(newState.maxHp, newState.hp + (item.value || 0));
              alert(t('restoredHp').replace('{val}', (item.value || 0).toString()));
          } else if (item.effect === 'restore_ram') {
              newState.ram = Math.min(newState.maxRam, newState.ram + (item.value || 0));
               alert(t('restoredRam').replace('{val}', (item.value || 0).toString()));
          }
          return newState;
      });
  };

  const compileDrone = (schematicId: string, driverId: string) => {
      setUser(u => {
          if (!u.inventory[schematicId] || !u.inventory[driverId]) {
              alert(t('missingComponents'));
              return u;
          }
          
          // Lookup Result
          const resultId = DRONE_RECIPES[schematicId]?.[driverId];
          const resultItem = resultId ? ITEMS[resultId] : null;
          
          // Fallback if recipe not found (shouldn't happen with correct data)
          const newPetId = resultId || uuidv4(); 

          const newInventory = { ...u.inventory };
          newInventory[schematicId]--;
          newInventory[driverId]--;
          if (newInventory[schematicId] <= 0) delete newInventory[schematicId];
          if (newInventory[driverId] <= 0) delete newInventory[driverId];
          
          return { ...u, inventory: newInventory, pets: [...u.pets, newPetId] };
      });
      alert(t('droneCompiled'));
  };

  // --- SOCIAL / GANG LOGIC ---
  const createGang = (name: string, tag: string, desc: string, icon: GangIcon) => {
      if (user.level < 10) return; 
      if (user.creds < 1000) return;
      const newGangId = uuidv4();
      const newMember: GangMember = {
          id: user.id,
          name: user.name,
          playerClass: user.playerClass || PlayerClass.Solo,
          level: user.level,
          hp: user.hp,
          maxHp: user.maxHp,
          avatarUrl: user.avatarUrl,
          role: 'Prime',
          status: 'Active'
      };
      const newGang: Gang = {
          id: newGangId,
          name,
          tag: `[${tag.toUpperCase()}]`,
          description: desc,
          icon,
          members: [newMember],
          logs: [{ id: uuidv4(), message: `${user.name} established the syndicate ${name}.`, type: 'info', timestamp: Date.now() }],
          stats: { reputation: user.level, kills: 0, streak: 0 }
      };
      setUser(u => ({ ...u, creds: u.creds - 1000, gangId: newGangId }));
      setGang(newGang);
      // Quest Check
      updateQuestProgress('join_gang', 1);
  };

  const joinGang = (code: string) => {
      const demoGangId = 'gang_joined_' + uuidv4();
      const newMember: GangMember = {
          id: user.id,
          name: user.name,
          playerClass: user.playerClass || PlayerClass.Solo,
          level: user.level,
          hp: user.hp,
          maxHp: user.maxHp,
          avatarUrl: user.avatarUrl,
          role: 'Runner',
          status: 'Active'
      };
      const newGang: Gang = {
          id: demoGangId,
          name: 'Cyber Ronin',
          tag: '[RONIN]',
          description: 'We code in blood.',
          icon: { symbol: 'katana', shape: 'shield', color: 'blue' },
          members: [newMember, { id: 'bot_1', name: 'Kael', playerClass: PlayerClass.Solo, level: 12, hp: 100, maxHp: 100, avatarUrl: 'https://picsum.photos/seed/kael/100/100', role: 'Prime', status: 'Active' }],
          logs: [{ id: uuidv4(), message: `${user.name} joined the family.`, type: 'info', timestamp: Date.now() }],
          stats: { reputation: 50, kills: 12, streak: 5 }
      };
      setUser(u => ({ ...u, gangId: demoGangId }));
      setGang(newGang);
      // Quest Check
      updateQuestProgress('join_gang', 1);
  };

  // --- DEBUG & UTILS ---
  const processDailyReset = useCallback(() => {
        let damageTaken = 0;
        let streaksLost = 0;

        setTasks(prevTasks => prevTasks.map(t => {
            if (t.type === TaskType.Daily) {
                if (!t.completed) {
                    damageTaken += DIFFICULTY_MULTIPLIERS[t.difficulty].damage;
                    if ((t.streak || 0) > 0) streaksLost++;
                    return { ...t, completed: false, streak: 0 };
                }
                return { ...t, completed: false }; // Reset completion for next day
            }
            return t;
        }));

        if (damageTaken > 0) {
            setUser(u => ({ ...u, hp: Math.max(0, u.hp - damageTaken) }));
            triggerGlitch(['glitch_night_damage']);
            alert(t('nightlyReport').replace('{dmg}', damageTaken.toString()).replace('{streak}', streaksLost.toString()));
        } else {
            // Restore some resources if day was good
            setUser(u => ({ ...u, hp: Math.min(u.maxHp, u.hp + 10), ram: u.maxRam }));
        }
  }, [t, triggerGlitch]);

  const debugResetDailies = () => {
        setTasks(ts => ts.map(t => t.type === TaskType.Daily ? { ...t, completed: false } : t));
  };

  const debugAddTestTasks = () => {
        const newTasks = Array.from({ length: 5 }).map((_, i) => ({
            id: uuidv4(),
            title: `Protocol Test #${i + 1}`,
            type: TaskType.ToDo,
            difficulty: Difficulty.Easy,
            completed: false,
            value: 0
        }));
        setTasks(prev => [...prev, ...newTasks]);
  };

  // --- GAMEPLAY ACTION LOGIC ---
  const handleTaskAction = (taskId: string, action: TaskAction, subtaskId?: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    const multipliers = DIFFICULTY_MULTIPLIERS[task.difficulty];
    const prestigeMultiplier = 1 + (user.prestige - 1) * 0.1;
    const activeBoss = BOSSES.find(b => b.id === user.activeBossId);

    const xpBonusPct = user.stats.bandwidth * 0.002;
    const credsBonusPct = user.stats.dataMining * 0.01;
    const critChance = user.stats.overclock * 0.005;
    const isCrit = Math.random() < critChance;
    const critMultiplier = isCrit ? 1.5 : 1;

    if (action === 'complete') {
        if (task.completed) return;
        
        let stabilityMultiplier = 1;
        if (task.value <= -5) {
            stabilityMultiplier = 2.5; 
            triggerGlitch(['glitch_red_alert']);
        } else if (task.value >= 5) {
            stabilityMultiplier = 0.5;
            if (Math.random() > 0.8) triggerGlitch(['glitch_cyan_boring']);
        } else {
            if (Math.random() > 0.6) triggerGlitch(['glitch_success_1', 'glitch_success_2', 'glitch_success_3']);
        }
        
        let xpGain = Math.floor(multipliers.xp * 10 * prestigeMultiplier * (1 + xpBonusPct) * critMultiplier * stabilityMultiplier);
        let credsGain = Math.floor(multipliers.creds * prestigeMultiplier * (1 + credsBonusPct) * critMultiplier * stabilityMultiplier);

        if (activeBuffs.doubleRewards) {
            xpGain *= 2;
            credsGain *= 2;
            setActiveBuffs(b => ({ ...b, doubleRewards: false }));
        }

        let damageDealt = multipliers.xp + (user.stats.overclock * 2);
        if (isCrit) damageDealt *= 1.5;
        
        let newBossProgress = user.bossProgress;
        if (activeBoss && user.bossProgress > 0) {
             newBossProgress = Math.max(0, user.bossProgress - damageDealt);
             
             // QUEST CHECK: Damage Boss
             updateQuestProgress('damage_boss', damageDealt, activeBoss.id); // Check specific ID
             updateQuestProgress('damage_boss', damageDealt); // Check generic

             if (newBossProgress === 0) {
                 triggerGlitch(['glitch_social_win']);
                 setBossVictoryEvent(activeBoss);
             } 
        }

        // Quest Check: Complete Task
        updateQuestProgress('complete_task', 1);
        if (task.type === TaskType.Daily && (task.streak || 0) + 1 >= 3) {
            updateQuestProgress('streak_days', (task.streak || 0) + 1);
        }

        // Quest Check: Earn Creds (Simulated here if tracking pure earnings)
        if (credsGain > 0) updateQuestProgress('earn_creds', credsGain);

        // Drops
        const dropChance = 0.10 + (user.stats.dataMining * 0.002);
        let droppedItem: string | null = null;
        if (Math.random() < dropChance) {
             // Logic to check specific quest item drops
             const q = getCurrentQuest();
             if (q && q.reqType === 'collect_item' && q.reqDetail) {
                 droppedItem = q.reqDetail;
                 updateQuestProgress('collect_item', 1, q.reqDetail);
             } else {
                 // Random junk
                 const items = ['servo_motor', 'neon_tube', 'data_shard'];
                 droppedItem = items[Math.floor(Math.random() * items.length)];
                 updateQuestProgress('collect_item', 1, droppedItem); // Check generic collection
             }
        }

        const newInventory = { ...user.inventory };
        if (droppedItem) newInventory[droppedItem] = (newInventory[droppedItem] || 0) + 1;

        const ramRegenBase = 10;
        const ramRegen = user.playerClass === PlayerClass.Netrunner ? Math.floor(ramRegenBase * 1.2) : ramRegenBase;
        const healAmount = (isCrit && user.playerClass === PlayerClass.Solo) ? 5 : 0;

        setUser(u => ({
            ...u,
            xp: u.xp + xpGain,
            creds: u.creds + credsGain,
            ram: Math.min(u.maxRam, u.ram + ramRegen),
            hp: Math.min(u.maxHp, u.hp + healAmount),
            bossProgress: newBossProgress,
            inventory: newInventory
        }));
        
        setTasks(ts => ts.map(t => t.id === taskId ? { 
            ...t, 
            completed: true, 
            streak: (t.streak || 0) + 1,
            value: Math.min(20, (t.value || 0) + 1)
        } : t));
        
        if (droppedItem) {
             const itemName = t(`item_${droppedItem}_name`);
             alert(t('lootDrop').replace('{item}', itemName));
        }

    } else if (action === 'fail') {
        // Negative Habit Trigger
        let damage = 5;
        if (task.difficulty === Difficulty.Medium) damage = 10;
        if (task.difficulty === Difficulty.Hard) damage = 20;
        
        // Check for Immunity Buff (Netrunner Lag Switch)
        if (activeBuffs.damageImmunity) {
            damage = 0;
        }

        // Boss Mechanic: Toxic Troll heals on negative habits
        const activeBoss = BOSSES.find(b => b.id === user.activeBossId);
        let bossHeal = 0;
        if (activeBoss && activeBoss.id === 'toxic_troll') {
            bossHeal = 50;
             setUser(u => ({ 
                 ...u, 
                 hp: Math.max(0, u.hp - damage),
                 bossProgress: Math.min(activeBoss.maxHp, u.bossProgress + bossHeal)
             }));
        } else {
             setUser(u => ({ ...u, hp: Math.max(0, u.hp - damage) }));
        }

        setTasks(ts => ts.map(t => t.id === taskId ? { ...t, value: Math.max(-20, (t.value || 0) - 1) } : t));
        
        if (damage > 0) triggerGlitch(['glitch_fail_1', 'glitch_fail_2', 'glitch_fail_3', 'glitch_fail_4']);

    } else if (action === 'delete') {
        setTasks(ts => ts.filter(t => t.id !== taskId));
    
    } else if (action === 'toggleSubtask' && subtaskId) {
        setTasks(ts => ts.map(t => {
            if (t.id === taskId && t.subtasks) {
                return {
                    ...t,
                    subtasks: t.subtasks.map(st => 
                        st.id === subtaskId ? { ...st, completed: !st.completed } : st
                    )
                };
            }
            return t;
        }));
    }
  };

  const addTask = (task: Omit<Task, 'id' | 'completed'>) => {
    const newTask: Task = { ...task, id: uuidv4(), completed: false, value: 0 };
    if (task.type === 'Daily' || task.type === 'Habit') newTask.streak = 0;
    setTasks(prevTasks => [newTask, ...prevTasks]);
    
    // Quest Check
    if (task.type === TaskType.Habit) updateQuestProgress('create_habit', 1);
    if (task.type === TaskType.Daily) updateQuestProgress('create_daily', 1);
  };

  // Other Placeholders needed for existing calls
  const selectBoss = (id: string) => {
      const boss = BOSSES.find(b => b.id === id);
      if (boss) {
          setUser(u => ({ ...u, activeBossId: id, bossProgress: boss.maxHp }));
      }
  };
  const selectQuest = (id: string) => setUser(u => ({ ...u, activeQuestId: id })); // Legacy support
  const addRealLifeReward = (reward: Omit<RealLifeReward, 'id'>) => {
      setUser(u => ({...u, realLifeRewards: [...u.realLifeRewards, { ...reward, id: uuidv4() }] }));
  };
  const buyRealLifeReward = (id: string) => {
      const r = user.realLifeRewards.find(i => i.id === id);
      if(r && user.creds >= r.price) {
          setUser(u => ({ ...u, creds: u.creds - r.price }));
          setAccessGrantedEvent(r);
      }
  };
  const useClassSkill = () => {}; // Placeholder for simplicity here
  
  return { 
      user, 
      tasks, 
      gang,
      currentQuest: getCurrentQuest(),
      completeQuest, // Exposed for widget
      handleTaskAction, 
      addTask, 
      triggerPrestige,
      spendStatPoint,
      setClass,
      useClassSkill,
      selectBoss,
      selectQuest,
      buyItem,
      equipItem,
      unequipItem,
      useConsumable,
      compileDrone,
      createGang,
      joinGang,
      addRealLifeReward,
      buyRealLifeReward,
      glitchMessage, 
      dismissGlitch,
      levelUpEvent,
      dismissLevelUp,
      bossVictoryEvent,
      dismissBossVictory,
      accessGrantedEvent,
      dismissAccessGranted,
      processDailyReset,
      debugResetDailies,
      debugAddTestTasks,
      completeTutorial // Export new function
  };
};
