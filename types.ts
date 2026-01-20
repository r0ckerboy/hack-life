
export type Language = 'en' | 'ru';

export enum PlayerClass {
  Solo = 'SOLO',
  Netrunner = 'NETRUNNER',
  Techie = 'TECHIE',
  Ripperdoc = 'RIPPERDOC',
}

export enum Difficulty {
  Trivial = 'Trivial',
  Easy = 'Easy',
  Medium = 'Medium',
  Hard = 'Hard',
}

export enum TaskType {
  Habit = 'Habit',
  Daily = 'Daily',
  ToDo = 'ToDo',
}

export enum HabitType {
  Positive = 'Positive',
  Negative = 'Negative',
  Dual = 'Dual',
}

export interface PlayerStats {
  overclock: number; // STR
  bandwidth: number; // INT
  firewall: number;  // CON
  dataMining: number; // PER
}

// --- SOCIAL / GANGS ---

export type GangRole = 'Prime' | 'Officer' | 'Runner' | 'Ghost';

export interface GangIcon {
    symbol: 'skull' | 'katana' | 'lightning' | 'chip';
    shape: 'shield' | 'circle' | 'hexagon';
    color: 'green' | 'pink' | 'blue' | 'yellow';
}

export interface GangMember {
  id: string;
  name: string;
  playerClass: PlayerClass;
  level: number;
  hp: number;
  maxHp: number;
  avatarUrl: string;
  role: GangRole; // Replaces isLeader
  status: 'Active' | 'Leech';
}

export interface SocialLog {
  id: string;
  message: string;
  type: 'info' | 'damage' | 'heal' | 'loot';
  timestamp: number;
}

export interface Gang {
  id: string;
  name: string;
  tag: string; // [TAG]
  description: string; // Manifest
  icon: GangIcon;
  members: GangMember[];
  logs: SocialLog[];
  stats: {
      reputation: number; // Sum of levels
      kills: number; // Bosses killed
      streak: number;
  };
}

// --- ECONOMY & GEAR ---

export enum EquipmentSlot {
  NeuralLink = 'Neural Link',
  Optics = 'Optics',
  Weapon = 'Weapon',
  Armor = 'Dermal Armor',
  Accessory = 'Accessory',
}

export type ItemType = 'material' | 'pet' | 'gear' | 'consumable' | 'schematic' | 'driver';

export interface Item {
  id: string;
  name: string;
  type: ItemType;
  description: string;
  price: number; // In crypto
  animationUrl?: string; // NEW: Lottie Animation URL
  // Gear specific
  slot?: EquipmentSlot;
  stats?: Partial<PlayerStats>;
  // Consumable specific
  effect?: 'heal' | 'restore_ram' | 'cleanse';
  value?: number;
  // Drone specific
  rarity?: 'Common' | 'Rare' | 'Epic' | 'Legendary';
  bonus?: string; // Text description of the bonus
}

// --- REAL LIFE REWARDS ---
export interface RealLifeReward {
  id: string;
  title: string;
  price: number;
  icon: 'gamepad' | 'coffee' | 'bed' | 'shopping' | 'beer' | 'pizza' | 'music' | 'smartphone' | 'video' | 'sun';
  description?: string; // Auto-generated flavor text
}

// --- BESTIARY & QUESTS ---

export enum BossTier {
  Tier1 = 'Tier 1 (Glitches)',
  Tier2 = 'Tier 2 (Street Threats)',
  Tier3 = 'Tier 3 (Raid Bosses)',
}

export interface Boss {
  id: string;
  name: string;
  tier: BossTier;
  hp: number;
  maxHp: number;
  damage: number; 
  description: string;
  mechanic: string; 
  image: string; 
}

// NEW QUEST SYSTEM TYPES
export type QuestAct = 1 | 2 | 3 | 4 | 5 | 'Gig';

export type QuestRequirementType = 
    | 'create_habit' 
    | 'create_daily' 
    | 'complete_task' // Generic task completion count
    | 'streak_days'
    | 'damage_boss'
    | 'earn_creds' // Total accumulation or holding
    | 'collect_item'
    | 'join_gang'
    | 'level_up'
    | 'wait_day'; // Specific for time-gated

export interface QuestReward {
    xp: number;
    creds: number;
    itemId?: string; // Optional Item Drop
    stats?: number; // Stat points
}

export interface Quest {
  id: string;
  act: QuestAct;
  titleKey: string; // Key for translation
  descriptionKey: string;
  glitchCommentaryKey: string;
  
  reqType: QuestRequirementType;
  reqTarget: number; // The number to reach (e.g., 500 gold, 150 damage)
  reqDetail?: string; // Extra detail (e.g. itemId for collection)

  rewards: QuestReward;
  
  nextQuestId?: string; // Chain link
  isGig?: boolean; // If true, randomly generated
}

export type UserStatus = 'Normal' | 'Penalty';

export interface User {
  id: string; // Added ID for auth simulation
  name: string;
  level: number;
  playerClass?: PlayerClass;
  hp: number;
  maxHp: number;
  ram: number;
  maxRam: number;
  xp: number;
  xpToNextLevel: number;
  creds: number;
  avatarUrl: string;
  prestige: number;
  
  status: UserStatus;

  // Stats
  stats: PlayerStats; // Effective stats (Base + Gear)
  baseStats: PlayerStats; // Points allocated by user
  statPoints: number;
  
  // Game State
  activeBossId: string | null;
  bossProgress: number; 
  activeQuestId: string | null; // ID of the current MAIN story quest
  questProgress: number; // Numeric progress tracker for current quest
  completedQuestIds: string[];
  
  hasMetGlitch: boolean; // Narrative flag
  
  // Inventory & Gear
  inventory: Record<string, number>; // ItemId -> Count
  equipment: Partial<Record<EquipmentSlot, string>>; // Slot -> ItemId
  pets: string[]; // Owned Pet IDs

  // Real Life Rewards
  realLifeRewards: RealLifeReward[];
  
  // Gang
  gangId: string | null;
}

export interface Subtask {
  id: string;
  text: string;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  notes?: string;
  type: TaskType;
  difficulty: Difficulty;
  completed: boolean;
  habitType?: HabitType;
  streak?: number;
  value: number; // -20 (Critical) to +20 (Stable)
  dueDate?: string;
  subtasks?: Subtask[];
}

export enum ActiveView {
  Contracts = 'Contracts',
  Dailies = 'Dailies',
  Habits = 'Habits',
  Upgrades = 'Upgrades',
  Market = 'Market',
  Cyberdeck = 'Cyberdeck',
  Social = 'Social',
}

export type TaskAction = 'complete' | 'fail' | 'delete' | 'toggleSubtask';
