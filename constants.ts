
import { User, Task, PlayerClass, Difficulty, TaskType, HabitType, Boss, BossTier, Quest, Item, EquipmentSlot, Gang, RealLifeReward } from './types';
import { v4 as uuidv4 } from 'uuid';

// URLs for Lottie Animations
// Note: Previous URLs returned 403. Setting to undefined to trigger fallback icons.
const LOTTIE_TECH_CUBE = undefined; 
const LOTTIE_POTION = undefined;
const LOTTIE_DRONE = undefined;
const LOTTIE_CHIP = undefined;
const LOTTIE_WEAPON = undefined;

// --- DRONE RECIPES ---
// Map: [SchematicID][DriverID] -> ResultItemID
export const DRONE_RECIPES: Record<string, Record<string, string>> = {
    'schema_trashcan': {
        'driver_neon': 'pet_d10_berserk',
        'driver_matrix': 'pet_d10_bank',
        'driver_cyber': 'pet_d10_support'
    },
    'schema_bug': {
        'driver_neon': 'pet_bug_widow',
        'driver_matrix': 'pet_bug_loot',
        'driver_cyber': 'pet_bug_net'
    },
    'schema_raptor': {
        'driver_neon': 'pet_raptor_alpha',
        'driver_matrix': 'pet_raptor_scav',
        'driver_cyber': 'pet_raptor_hound'
    },
    'schema_aero': {
        'driver_neon': 'pet_aero_hk',
        'driver_matrix': 'pet_aero_cargo',
        'driver_cyber': 'pet_aero_awacs'
    },
    'schema_replica': {
        'driver_neon': 'pet_replica_angel',
        'driver_matrix': 'pet_replica_fortune',
        'driver_cyber': 'pet_replica_architect'
    }
};

// --- ITEMS (Market & Drops) ---
export const ITEMS: Record<string, Item> = {
  // MATERIALS (Drops)
  'servo_motor': { id: 'servo_motor', name: 'Servo-motor', type: 'material', description: 'Component for robotics.', price: 10, animationUrl: "https://lottie.host/5a7d6569-42d4-4b51-9311-664d9304380a/H3Qx193Q31.json" },
  'neon_tube': { id: 'neon_tube', name: 'Neon Tube', type: 'material', description: 'Glowing gas tube.', price: 15, animationUrl: LOTTIE_TECH_CUBE },
  'data_shard': { id: 'data_shard', name: 'Data Shard', type: 'material', description: 'Encrypted storage unit.', price: 20, animationUrl: LOTTIE_TECH_CUBE },
  
  // QUEST ITEMS
  'quest_chip_class': { id: 'quest_chip_class', name: 'Class Chip', type: 'material', description: 'Unlocks Class Selection.', price: 500, animationUrl: LOTTIE_CHIP },
  'quest_android_head': { id: 'quest_android_head', name: 'Android Head', type: 'material', description: 'Part of 2B.', price: 0, animationUrl: LOTTIE_DRONE },
  'quest_reset_key': { id: 'quest_reset_key', name: 'Reset Key', type: 'material', description: 'Admin access.', price: 0, animationUrl: LOTTIE_CHIP },

  // --- PETS (COMPILED DRONES) ---
  // Trashcan (Common)
  'pet_d10_berserk': { id: 'pet_d10_berserk', name: 'D-10 "Berserk"', type: 'pet', description: 'Knife taped to a vacuum cleaner.', price: 0, animationUrl: LOTTIE_DRONE, rarity: 'Common', bonus: '+2% DMG Boss' },
  'pet_d10_bank': { id: 'pet_d10_bank', name: 'D-10 "PiggyBank"', type: 'pet', description: 'Vacuums loose change.', price: 0, animationUrl: LOTTIE_DRONE, rarity: 'Common', bonus: '+3% Gold' },
  'pet_d10_support': { id: 'pet_d10_support', name: 'D-10 "Helper"', type: 'pet', description: 'Reminds you to drink water.', price: 0, animationUrl: LOTTIE_DRONE, rarity: 'Common', bonus: '+2% XP' },
  
  // Bug (Common)
  'pet_bug_widow': { id: 'pet_bug_widow', name: 'Widowmaker', type: 'pet', description: 'Injects poison into code.', price: 0, animationUrl: LOTTIE_DRONE, rarity: 'Common', bonus: '+1% Crit' },
  'pet_bug_loot': { id: 'pet_bug_loot', name: 'Loot-Bug', type: 'pet', description: 'Steals from pockets.', price: 0, animationUrl: LOTTIE_DRONE, rarity: 'Common', bonus: '+3% Drop Chance' },
  'pet_bug_net': { id: 'pet_bug_net', name: 'Net-Spider', type: 'pet', description: 'Webs data together.', price: 0, animationUrl: LOTTIE_DRONE, rarity: 'Common', bonus: '+10 Max RAM' },

  // Raptor (Rare)
  'pet_raptor_alpha': { id: 'pet_raptor_alpha', name: 'Alpha Raptor', type: 'pet', description: 'Pack leader.', price: 0, animationUrl: LOTTIE_DRONE, rarity: 'Rare', bonus: '+5% DMG Boss' },
  'pet_raptor_scav': { id: 'pet_raptor_scav', name: 'Scavenger', type: 'pet', description: 'Sniffs out creds.', price: 0, animationUrl: LOTTIE_DRONE, rarity: 'Rare', bonus: '+10% Gold' },
  'pet_raptor_hound': { id: 'pet_raptor_hound', name: 'Data-Hound', type: 'pet', description: 'Hunts for knowledge.', price: 0, animationUrl: LOTTIE_DRONE, rarity: 'Rare', bonus: '+10% XP' },

  // Aero (Epic)
  'pet_aero_hk': { id: 'pet_aero_hk', name: 'HK-Aerial', type: 'pet', description: 'Hunter-Killer drone.', price: 0, animationUrl: LOTTIE_DRONE, rarity: 'Epic', bonus: '+8% DMG, +2% Crit' },
  'pet_aero_cargo': { id: 'pet_aero_cargo', name: 'Cargo Drone', type: 'pet', description: 'Heavy lifter.', price: 0, animationUrl: LOTTIE_DRONE, rarity: 'Epic', bonus: '+15% Gold, +5% Drop' },
  'pet_aero_awacs': { id: 'pet_aero_awacs', name: 'AWACS', type: 'pet', description: 'Early warning system.', price: 0, animationUrl: LOTTIE_DRONE, rarity: 'Epic', bonus: '5% Block Dmg' },

  // Replica (Legendary)
  'pet_replica_angel': { id: 'pet_replica_angel', name: 'Battle Angel', type: 'pet', description: 'Combat Android.', price: 0, animationUrl: LOTTIE_DRONE, rarity: 'Legendary', bonus: 'Auto-Attack 50 DMG' },
  'pet_replica_fortune': { id: 'pet_replica_fortune', name: 'Fortune Bot', type: 'pet', description: 'Probability manipulator.', price: 0, animationUrl: LOTTIE_DRONE, rarity: 'Legendary', bonus: 'Weekly Gem Find' },
  'pet_replica_architect': { id: 'pet_replica_architect', name: 'Architect', type: 'pet', description: 'System designer.', price: 0, animationUrl: LOTTIE_DRONE, rarity: 'Legendary', bonus: 'Streak Saver (3 days)' },

  // PETS (Legacy/Rewards)
  'pet_neko': { id: 'pet_neko', name: 'Cyber-Neko', type: 'pet', description: 'Black cat with glowing circuits.', price: 0, animationUrl: undefined },
  'pet_drone': { id: 'pet_drone', name: 'Stealth Drone', type: 'pet', description: 'Makes avatar semi-transparent.', price: 0, animationUrl: LOTTIE_DRONE },
  'pet_trashbot': { id: 'pet_trashbot', name: 'Trash-Bot D-10', type: 'pet', description: 'Collected from the slums.', price: 0, animationUrl: LOTTIE_DRONE },
  'pet_2b': { id: 'pet_2b', name: 'Battle Android 2B', type: 'pet', description: 'Elite combat companion.', price: 0, animationUrl: LOTTIE_DRONE },
  
  // DRONE SCHEMATICS
  'schema_trashcan': { id: 'schema_trashcan', name: 'Schematic: D-10 Trashcan', type: 'schematic', description: 'Common utilitarian bot.', price: 200, rarity: 'Common', animationUrl: LOTTIE_CHIP },
  'schema_raptor': { id: 'schema_raptor', name: 'Schematic: V-Raptor', type: 'schematic', description: 'Predatory robotics.', price: 800, rarity: 'Rare', animationUrl: LOTTIE_CHIP },
  'schema_bug': { id: 'schema_bug', name: 'Schematic: Koma-Bug', type: 'schematic', description: 'Spy spider bot.', price: 200, rarity: 'Common', animationUrl: LOTTIE_CHIP },
  'schema_aero': { id: 'schema_aero', name: 'Schematic: Aero-Drone', type: 'schematic', description: 'Combat quadcopter.', price: 2000, rarity: 'Epic', animationUrl: LOTTIE_CHIP },
  'schema_replica': { id: 'schema_replica', name: 'Schematic: Replica', type: 'schematic', description: 'Android companion.', price: 5000, rarity: 'Legendary', animationUrl: LOTTIE_CHIP },

  // DRONE DRIVERS (Potions)
  'driver_neon': { id: 'driver_neon', name: 'Driver: Neon Red', type: 'driver', description: 'Aggressive behavior protocols.', price: 100, animationUrl: LOTTIE_POTION },
  'driver_matrix': { id: 'driver_matrix', name: 'Driver: Matrix Green', type: 'driver', description: 'Encryption protocols.', price: 100, animationUrl: LOTTIE_POTION },
  'driver_cyber': { id: 'driver_cyber', name: 'Driver: Cyber Blue', type: 'driver', description: 'Balanced protocols.', price: 100, animationUrl: LOTTIE_POTION },

  // CONSUMABLES
  'repair_kit': { id: 'repair_kit', name: 'Repair Kit.exe', type: 'consumable', description: 'Restores 30 HP immediately.', price: 50, effect: 'heal', value: 30, animationUrl: LOTTIE_POTION },
  'coolant': { id: 'coolant', name: 'Liquid Coolant', type: 'consumable', description: 'Restores 20 RAM.', price: 40, effect: 'restore_ram', value: 20, animationUrl: LOTTIE_POTION },
  'antivirus': { id: 'antivirus', name: 'Antivirus "Kaspar"', type: 'consumable', description: 'Cleanses all negative status effects.', price: 100, effect: 'cleanse', animationUrl: LOTTIE_POTION },

  // GEAR: SOLO (Weapon / Overclock)
  'knuckles': { id: 'knuckles', name: 'Steel Knuckles', type: 'gear', slot: EquipmentSlot.Weapon, stats: { overclock: 3 }, description: '+3 Overclock. Old school.', price: 150, animationUrl: LOTTIE_WEAPON },
  'monowire': { id: 'monowire', name: 'Mono-Wire', type: 'gear', slot: EquipmentSlot.Weapon, stats: { overclock: 15 }, description: '+15 Overclock. Slices through firewalls.', price: 1200, animationUrl: LOTTIE_WEAPON },
  'mantis_blades': { id: 'mantis_blades', name: 'Mantis Blades', type: 'gear', slot: EquipmentSlot.Weapon, stats: { overclock: 45 }, description: '+45 Overclock. Legendary lethality.', price: 15000, animationUrl: LOTTIE_WEAPON },
  'blade_truth': { id: 'blade_truth', name: 'Blade of Truth', type: 'gear', slot: EquipmentSlot.Weapon, stats: { overclock: 100 }, description: 'Legendary weapon.', price: 50000, animationUrl: LOTTIE_WEAPON },

  // GEAR: NETRUNNER (Neural Link / Bandwidth)
  'deck_basic': { id: 'deck_basic', name: 'Script-Kiddie Deck', type: 'gear', slot: EquipmentSlot.NeuralLink, stats: { bandwidth: 3 }, description: '+3 Bandwidth. Runs Minesweeper.', price: 150, animationUrl: LOTTIE_TECH_CUBE },
  'deck_raven': { id: 'deck_raven', name: 'Raven Microcyber', type: 'gear', slot: EquipmentSlot.NeuralLink, stats: { bandwidth: 15 }, description: '+15 Bandwidth. Professional grade.', price: 1200, animationUrl: LOTTIE_TECH_CUBE },
  'deck_soulkiller': { id: 'deck_soulkiller', name: 'Arasaka "Soulkiller"', type: 'gear', slot: EquipmentSlot.NeuralLink, stats: { bandwidth: 50 }, description: '+50 Bandwidth. Forbidden tech.', price: 15000, animationUrl: LOTTIE_TECH_CUBE },

  // GEAR: TECHIE (Optics / Data Mining)
  'scanner_basic': { id: 'scanner_basic', name: 'Basic Scanner', type: 'gear', slot: EquipmentSlot.Optics, stats: { dataMining: 3 }, description: '+3 Mining. Highlights loose change.', price: 150, animationUrl: LOTTIE_DRONE },
  'omnitool': { id: 'omnitool', name: 'Omni-Tool', type: 'gear', slot: EquipmentSlot.Optics, stats: { dataMining: 15 }, description: '+15 Mining. Fixes toasters and hacks banks.', price: 1200, animationUrl: LOTTIE_DRONE },
  'kiroshi': { id: 'kiroshi', name: 'Kiroshi "Oracle"', type: 'gear', slot: EquipmentSlot.Optics, stats: { dataMining: 45 }, description: '+45 Mining. See the matrix code.', price: 15000, animationUrl: LOTTIE_DRONE },

  // GEAR: RIPPERDOC (Armor / Firewall)
  'skin_synth': { id: 'skin_synth', name: 'Synthetic Skin', type: 'gear', slot: EquipmentSlot.Armor, stats: { firewall: 3 }, description: '+3 Firewall. Better than nothing.', price: 150, animationUrl: LOTTIE_TECH_CUBE },
  'plating': { id: 'plating', name: 'Subdermal Plating', type: 'gear', slot: EquipmentSlot.Armor, stats: { firewall: 15 }, description: '+15 Firewall. Kevlar under the skin.', price: 1200, animationUrl: LOTTIE_TECH_CUBE },
  'nanite_hive': { id: 'nanite_hive', name: 'Nanite Hive', type: 'gear', slot: EquipmentSlot.Armor, stats: { firewall: 50 }, description: '+50 Firewall. Real-time regeneration.', price: 15000, animationUrl: LOTTIE_TECH_CUBE },
  'hoodie_noob': { id: 'hoodie_noob', name: 'Noob Hoodie', type: 'gear', slot: EquipmentSlot.Armor, stats: { firewall: 2 }, description: 'Warm but flimsy.', price: 0, animationUrl: LOTTIE_TECH_CUBE },
  'mirror_cloak': { id: 'mirror_cloak', name: 'Mirror Cloak', type: 'gear', slot: EquipmentSlot.Armor, stats: { firewall: 30 }, description: 'Reflects laser and bad vibes.', price: 5000, animationUrl: LOTTIE_TECH_CUBE },
};

// --- QUESTS DEFINITIONS ---
export const MAIN_QUESTS: Record<string, Quest> = {
    // ACT 1: BOOT SEQUENCE
    'q_hello_world': {
        id: 'q_hello_world', act: 1,
        titleKey: 'q_hello_world_title', descriptionKey: 'q_hello_world_desc', glitchCommentaryKey: 'q_hello_world_glitch',
        reqType: 'complete_task', reqTarget: 2, // Simplified: Just complete 2 things
        rewards: { xp: 50, creds: 0, itemId: 'servo_motor' },
        nextQuestId: 'q_first_bug'
    },
    'q_first_bug': {
        id: 'q_first_bug', act: 1,
        titleKey: 'q_first_bug_title', descriptionKey: 'q_first_bug_desc', glitchCommentaryKey: 'q_first_bug_glitch',
        reqType: 'damage_boss', reqTarget: 150,
        rewards: { xp: 100, creds: 50 },
        nextQuestId: 'q_sync'
    },
    'q_sync': {
        id: 'q_sync', act: 1,
        titleKey: 'q_sync_title', descriptionKey: 'q_sync_desc', glitchCommentaryKey: 'q_sync_glitch',
        reqType: 'streak_days', reqTarget: 3,
        rewards: { xp: 150, creds: 100, itemId: 'hoodie_noob' },
        nextQuestId: 'q_class_path'
    },

    // ACT 2: THE SLUMS
    'q_class_path': {
        id: 'q_class_path', act: 2,
        titleKey: 'q_class_path_title', descriptionKey: 'q_class_path_desc', glitchCommentaryKey: 'q_class_path_glitch',
        reqType: 'earn_creds', reqTarget: 500, // Goal: Earn 500 to "buy" class
        rewards: { xp: 200, creds: 0, stats: 1 },
        nextQuestId: 'q_toxic_fallout'
    },
    'q_toxic_fallout': {
        id: 'q_toxic_fallout', act: 2,
        titleKey: 'q_toxic_fallout_title', descriptionKey: 'q_toxic_fallout_desc', glitchCommentaryKey: 'q_toxic_fallout_glitch',
        reqType: 'damage_boss', reqTarget: 1200,
        rewards: { xp: 300, creds: 200 },
        nextQuestId: 'q_scavenger'
    },
    'q_scavenger': {
        id: 'q_scavenger', act: 2,
        titleKey: 'q_scavenger_title', descriptionKey: 'q_scavenger_desc', glitchCommentaryKey: 'q_scavenger_glitch',
        reqType: 'collect_item', reqDetail: 'data_shard', reqTarget: 5, // Collect 5 shards
        rewards: { xp: 300, creds: 100, itemId: 'pet_trashbot' },
        nextQuestId: 'q_time_race'
    },

    // ACT 3: NEON CITY
    'q_time_race': {
        id: 'q_time_race', act: 3,
        titleKey: 'q_time_race_title', descriptionKey: 'q_time_race_desc', glitchCommentaryKey: 'q_time_race_glitch',
        reqType: 'damage_boss', reqTarget: 5000,
        rewards: { xp: 1000, creds: 500 },
        nextQuestId: 'q_social'
    },
    'q_social': {
        id: 'q_social', act: 3,
        titleKey: 'q_social_title', descriptionKey: 'q_social_desc', glitchCommentaryKey: 'q_social_glitch',
        reqType: 'join_gang', reqTarget: 1,
        rewards: { xp: 500, creds: 500 },
        nextQuestId: 'q_ghosts'
    },
    'q_ghosts': {
        id: 'q_ghosts', act: 3,
        titleKey: 'q_ghosts_title', descriptionKey: 'q_ghosts_desc', glitchCommentaryKey: 'q_ghosts_glitch',
        reqType: 'damage_boss', reqTarget: 8000,
        rewards: { xp: 2000, creds: 1000, itemId: 'mirror_cloak' },
        nextQuestId: 'q_imposter'
    },

    // ACT 4: CORPO PLAZA
    'q_imposter': {
        id: 'q_imposter', act: 4,
        titleKey: 'q_imposter_title', descriptionKey: 'q_imposter_desc', glitchCommentaryKey: 'q_imposter_glitch',
        reqType: 'damage_boss', reqTarget: 20000,
        rewards: { xp: 5000, creds: 2000, itemId: 'blade_truth' },
        nextQuestId: 'q_android'
    },
    'q_android': {
        id: 'q_android', act: 4,
        titleKey: 'q_android_title', descriptionKey: 'q_android_desc', glitchCommentaryKey: 'q_android_glitch',
        reqType: 'collect_item', reqDetail: 'quest_android_head', reqTarget: 1, // Simplified for demo
        rewards: { xp: 5000, creds: 0, itemId: 'pet_2b' },
        nextQuestId: 'q_burnout'
    },

    // ACT 5: SINGULARITY
    'q_burnout': {
        id: 'q_burnout', act: 5,
        titleKey: 'q_burnout_title', descriptionKey: 'q_burnout_desc', glitchCommentaryKey: 'q_burnout_glitch',
        reqType: 'damage_boss', reqTarget: 100000,
        rewards: { xp: 50000, creds: 10000, itemId: 'quest_reset_key' },
        nextQuestId: 'q_reset'
    },
    'q_reset': {
        id: 'q_reset', act: 5,
        titleKey: 'q_reset_title', descriptionKey: 'q_reset_desc', glitchCommentaryKey: 'q_reset_glitch',
        reqType: 'level_up', reqTarget: 100, // Reach lvl 100
        rewards: { xp: 0, creds: 0, stats: 5 },
    }
};

export const GIGS: Quest[] = [
    {
        id: 'gig_marathon', act: 'Gig',
        titleKey: 'gig_marathon_title', descriptionKey: 'gig_marathon_desc', glitchCommentaryKey: 'gig_generic_glitch',
        reqType: 'complete_task', reqTarget: 20,
        rewards: { xp: 200, creds: 200 }
    },
    {
        id: 'gig_bugs', act: 'Gig',
        titleKey: 'gig_bugs_title', descriptionKey: 'gig_bugs_desc', glitchCommentaryKey: 'gig_generic_glitch',
        reqType: 'damage_boss', reqTarget: 500,
        rewards: { xp: 100, creds: 100 }
    }
];

// --- BOSSES ---
export const BOSSES: Boss[] = [
  // TIER 1
  {
    id: 'adware_swarm',
    name: 'Ad-Ware Swarm',
    tier: BossTier.Tier1,
    hp: 300,
    maxHp: 300,
    damage: 4,
    description: 'Annoying spam drones distracting you from work.',
    mechanic: 'Pop-up: Takes 100% damage. Training dummy.',
    image: 'from-yellow-400 to-orange-500',
  },
  {
    id: 'sleep_daemon',
    name: 'Sleep_Mode Daemon',
    tier: BossTier.Tier1,
    hp: 450,
    maxHp: 450,
    damage: 6,
    description: 'The virus of laziness whispering "5 more minutes".',
    mechanic: 'Buffering: High HP pool. A battle of endurance.',
    image: 'from-blue-600 to-indigo-900',
  },
  {
    id: 'script_kiddie',
    name: 'Script Kiddie',
    tier: BossTier.Tier1,
    hp: 400,
    maxHp: 400,
    damage: 8,
    description: 'Imposter Syndrome personified.',
    mechanic: 'DDOS: Hits hard if you ignore him.',
    image: 'from-green-400 to-green-700',
  },
  // TIER 2
  {
    id: 'toxic_troll',
    name: 'Toxic Troll Mk.IV',
    tier: BossTier.Tier2,
    hp: 2500,
    maxHp: 2500,
    damage: 15,
    description: 'Feeds on internet arguments and anger.',
    mechanic: 'Flame War: Heals 50 HP when you trigger a Negative Habit.',
    image: 'from-red-600 to-fuchsia-900',
  },
  {
    id: 'deadline_drone',
    name: 'Deadline Drone',
    tier: BossTier.Tier2,
    hp: 1800,
    maxHp: 1800,
    damage: 12,
    description: 'Combat automaton with a countdown timer face.',
    mechanic: 'Time Crunch: Becomes deadlier every day it survives.',
    image: 'from-red-500 to-orange-600',
  },
  {
    id: 'echo_chamber',
    name: 'Echo Chamber',
    tier: BossTier.Tier2,
    hp: 3000,
    maxHp: 3000,
    damage: 10,
    description: 'Static noise taking the shape of your social anxiety.',
    mechanic: 'Isolation: High health pool requiring consistent damage.',
    image: 'from-gray-400 to-gray-800',
  },
  // TIER 3
  {
    id: 'project_burnout',
    name: 'Project: BURNOUT',
    tier: BossTier.Tier3,
    hp: 150000,
    maxHp: 150000,
    damage: 30,
    description: 'Experimental AI made of dead pixels and fire.',
    mechanic: 'System Overheat: Massive damage. Requires healing or extreme discipline.',
    image: 'from-orange-600 to-red-900',
  },
  {
    id: 'void_titan',
    name: 'The Void Titan',
    tier: BossTier.Tier3,
    hp: 300000,
    maxHp: 300000,
    damage: 20,
    description: 'Entity from the Deep Net representing apathy.',
    mechanic: 'Energy Drain: Drains 20 RAM on player failure.',
    image: 'from-black to-indigo-950',
  },
  // TIER 4 (Bonus for Quests)
  {
    id: 'doppelganger',
    name: 'Doppelganger',
    tier: BossTier.Tier3,
    hp: 20000,
    maxHp: 20000,
    damage: 25,
    description: 'Your dark reflection.',
    mechanic: 'Resist: 50% damage reduction.',
    image: 'from-gray-900 to-black',
  }
];

// --- INITIAL REAL LIFE REWARDS ---
const INITIAL_RL_REWARDS: RealLifeReward[] = [
    // TIER 1: Small Joys
    { id: 'rl_coffee', title: 'Кофеиновый Инжектор (Кофе)', price: 40, icon: 'coffee', description: 'Жидкий стимулятор для разгона ЦНС.' },
    { id: 'rl_snack', title: 'Глюкозный Бустер (Шоколадка)', price: 50, icon: 'pizza', description: 'Быстрые углеводы. Временно повышает настроение, но сажает аккумулятор.' },
    { id: 'rl_scroll', title: 'Думскроллинг (30 мин)', price: 60, icon: 'smartphone', description: 'Сжигание времени в соцсетях. Осторожно, вызывает деградацию нейронов.' },
    { id: 'rl_music', title: 'Аудио-Стрим (Альбом)', price: 30, icon: 'music', description: 'Прослушивание музыки без отвлечения на задачи.' },
    
    // TIER 2: Quality Rest
    { id: 'rl_game', title: 'Боевая Симуляция (1 час Игр)', price: 120, icon: 'gamepad', description: 'Запуск PS5/PC. Погружение в виртуальную реальность.' },
    { id: 'rl_watch', title: 'Загрузка Визуальных Данных (Серия)', price: 100, icon: 'video', description: '20-40 минут пассивного потребления контента.' },
    { id: 'rl_junk', title: 'Топливо: Junk Food (Фастфуд)', price: 250, icon: 'pizza', description: 'Высококалорийная биомасса. Вкусно, но вредно для оболочки.' },
    { id: 'rl_nap', title: 'Спящий Режим (Дневной сон 30 мин)', price: 150, icon: 'bed', description: 'Перезагрузка системы посреди дня. Восстанавливает ментальный ресурс.' },

    // TIER 3: Big Goals
    { id: 'rl_bar', title: 'Протокол "Социализация" (Бар)', price: 800, icon: 'beer', description: 'Выход в офлайн. Синхронизация с другими юнитами под воздействием этанола.' },
    { id: 'rl_sleep_in', title: 'Поздняя Загрузка (Выспаться)', price: 500, icon: 'bed', description: 'Разрешение проигнорировать утренний протокол запуска.' },
    { id: 'rl_cinema', title: 'Кинотеатр (Поход в кино)', price: 600, icon: 'video', description: 'Просмотр блокбастера на большом экране. Попкорн включен в стоимость.' },
    { id: 'rl_day_off', title: 'День без Задач (Выходной)', price: 2000, icon: 'sun', description: 'Полная остановка всех рабочих процессов на 24 часа. Иммунитет к урону.' },
];

export const INITIAL_USER: User = {
  id: uuidv4(),
  name: 'V',
  level: 1,
  hp: 50,
  maxHp: 50,
  ram: 100,
  maxRam: 100,
  xp: 0,
  xpToNextLevel: 250, 
  creds: 1350,
  avatarUrl: 'https://picsum.photos/seed/cyberavatar/100/100',
  prestige: 1,
  stats: { overclock: 0, bandwidth: 0, firewall: 0, dataMining: 0 },
  baseStats: { overclock: 0, bandwidth: 0, firewall: 0, dataMining: 0 },
  statPoints: 0,
  // New Initials
  status: 'Normal',
  activeBossId: 'adware_swarm',
  bossProgress: 300,
  
  // Quest Initials
  activeQuestId: 'q_hello_world', // Starts at Q1
  questProgress: 0,
  completedQuestIds: [],

  hasMetGlitch: true, // Tutorial Disabled
  inventory: {},
  equipment: {},
  pets: [],
  realLifeRewards: INITIAL_RL_REWARDS,
  gangId: null
};

// NOTE: Initial Party replaced by empty state or null, controlled by hook
export const INITIAL_GANG: Gang = {
    id: 'gang_demo',
    name: 'Neon Ronin',
    tag: '[RONIN]',
    description: 'We code in blood.',
    icon: { symbol: 'katana', shape: 'shield', color: 'blue' },
    members: [],
    logs: [],
    stats: {
        reputation: 1,
        kills: 0,
        streak: 0
    }
};


export const INITIAL_TASKS: Task[] = [
  {
    id: uuidv4(),
    title: 'Закончить главную страницу портфолио',
    notes: 'Клиент: Вакако Окада. Высокий приоритет.',
    type: TaskType.ToDo,
    difficulty: Difficulty.Medium,
    completed: false,
    value: 0,
    dueDate: new Date(new Date().getTime() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 2 days from now
    subtasks: [
        { id: uuidv4(), text: "Дизайн hero-секции", completed: true },
        { id: uuidv4(), text: "Верстка сетки проектов", completed: false },
        { id: uuidv4(), text: "Логика контактной формы", completed: false },
    ]
  },
  {
    id: uuidv4(),
    title: 'Биометрическая Калибровка',
    notes: 'Утренняя зарядка.',
    type: TaskType.Daily,
    difficulty: Difficulty.Easy,
    completed: false,
    streak: 3,
    value: 5,
  },
    {
    id: uuidv4(),
    title: 'Обслуживание Системы',
    notes: '15 минут уборки рабочего места.',
    type: TaskType.Daily,
    difficulty: Difficulty.Trivial,
    completed: true,
    streak: 8,
    value: 8,
  },
  {
    id: uuidv4(),
    title: 'Инъекция Токсина',
    notes: 'Съел вредную еду.',
    type: TaskType.Habit,
    habitType: HabitType.Negative,
    difficulty: Difficulty.Easy,
    completed: false,
    value: -3,
  },
  {
    id: uuidv4(),
    title: 'Апгрейд Нейросети',
    notes: 'Практика навыка (30 мин).',
    type: TaskType.Habit,
    habitType: HabitType.Positive,
    difficulty: Difficulty.Medium,
    completed: false,
    value: 0,
  },
];

export const DIFFICULTY_MULTIPLIERS = {
  [Difficulty.Trivial]: { xp: 5, creds: 5, damage: 5 },
  [Difficulty.Easy]: { xp: 10, creds: 10, damage: 10 },
  [Difficulty.Medium]: { xp: 20, creds: 25, damage: 15 },
  [Difficulty.Hard]: { xp: 40, creds: 50, damage: 25 },
};
