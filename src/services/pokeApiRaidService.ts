// Dynamic PokeAPI Raid Boss & Visual Counter Intelligence Service

export type CounterTierCategory = 'all' | 'mega' | 'shadow' | 'budget';
export type MultiplierFormat = 'pogo' | 'vgc';

export interface TypeEffectivenessEntry {
  type: string;
  vgcMultiplier: number; // 4, 2, 1, 0.5, 0.25, 0
  pogoMultiplier: number; // 2.56, 1.6, 1, 0.625, 0.391, 0.244
  category: 'double-weakness' | 'weakness' | 'neutral' | 'resistance' | 'double-resistance';
}

export interface CatchCpTable {
  goAttack: number;
  goDefense: number;
  goStamina: number;
  lvl20MinCp: number; // 10/10/10 IVs
  lvl20MaxCp: number; // 15/15/15 100% Hundo
  lvl25MinCp: number; // 10/10/10 Weather Boosted
  lvl25MaxCp: number; // 15/15/15 100% Weather Boosted Hundo
  boostedWeathers: string[];
}

export interface VisualRaidCounter {
  id: string;
  species: string;
  baseSpeciesName: string;
  pokeApiId: number;
  artworkUrl: string;
  shinyArtworkUrl: string;
  types: string[];
  tierCategory: 'mega' | 'shadow' | 'budget' | 'standard';
  dpsTierBadge: 'S+ Tier' | 'S Tier' | 'A+ Tier' | 'A Tier';
  fastMove: string;
  fastMoveType: string;
  chargedMove: string;
  chargedMoveType: string;
  isEliteTm?: boolean;
  baseDps: number;
  effectiveDps: number;
  baseTdo: number;
  effectiveTdo: number;
  dpsPercent: number; // 0-100 for bar
  tdoPercent: number; // 0-100 for bar
  typeMultiplierPogo: number;
  typeMultiplierVgc: number;
  isWeatherBoosted: boolean;
  note: string;
}

export interface RaidBossPokeApiProfile {
  bossDisplayName: string;
  resolvedSlug: string;
  pokeApiId: number;
  artworkUrl: string;
  shinyArtworkUrl: string;
  types: string[];
  baseStats: {
    hp: number;
    attack: number;
    defense: number;
    spAtk: number;
    spDef: number;
    speed: number;
  };
  effectiveness: {
    doubleWeaknesses: TypeEffectivenessEntry[];
    weaknesses: TypeEffectivenessEntry[];
    resistances: TypeEffectivenessEntry[];
    doubleResistances: TypeEffectivenessEntry[];
  };
  catchCp: CatchCpTable;
  counters: VisualRaidCounter[];
  fetchedFromPokeApi: boolean;
}

const ALL_POKEMON_TYPES = [
  'Normal', 'Fire', 'Water', 'Electric', 'Grass', 'Ice',
  'Fighting', 'Poison', 'Ground', 'Flying', 'Psychic', 'Bug',
  'Rock', 'Ghost', 'Dragon', 'Dark', 'Steel', 'Fairy'
];

export const TYPE_COLOR_MAP: Record<string, { bg: string; text: string; border: string; bar: string }> = {
  Normal:   { bg: 'bg-stone-500/15',   text: 'text-stone-300',   border: 'border-stone-500/30',   bar: 'bg-stone-400' },
  Fire:     { bg: 'bg-orange-500/15',  text: 'text-orange-300',  border: 'border-orange-500/30',  bar: 'bg-orange-500' },
  Water:    { bg: 'bg-sky-500/15',     text: 'text-sky-300',     border: 'border-sky-500/30',     bar: 'bg-sky-500' },
  Electric: { bg: 'bg-yellow-400/15',  text: 'text-yellow-300',  border: 'border-yellow-400/30',  bar: 'bg-yellow-400' },
  Grass:    { bg: 'bg-emerald-500/15', text: 'text-emerald-300', border: 'border-emerald-500/30', bar: 'bg-emerald-500' },
  Ice:      { bg: 'bg-cyan-400/15',    text: 'text-cyan-200',    border: 'border-cyan-400/30',    bar: 'bg-cyan-400' },
  Fighting: { bg: 'bg-red-600/15',     text: 'text-red-300',     border: 'border-red-500/30',     bar: 'bg-red-500' },
  Poison:   { bg: 'bg-fuchsia-500/15', text: 'text-fuchsia-300', border: 'border-fuchsia-500/30', bar: 'bg-fuchsia-500' },
  Ground:   { bg: 'bg-amber-600/15',   text: 'text-amber-300',   border: 'border-amber-500/30',   bar: 'bg-amber-500' },
  Flying:   { bg: 'bg-indigo-400/15',  text: 'text-indigo-200',  border: 'border-indigo-400/30',  bar: 'bg-indigo-400' },
  Psychic:  { bg: 'bg-pink-500/15',    text: 'text-pink-300',    border: 'border-pink-500/30',    bar: 'bg-pink-500' },
  Bug:      { bg: 'bg-lime-500/15',    text: 'text-lime-300',    border: 'border-lime-500/30',    bar: 'bg-lime-500' },
  Rock:     { bg: 'bg-yellow-700/20',  text: 'text-amber-200',   border: 'border-yellow-600/30',  bar: 'bg-yellow-600' },
  Ghost:    { bg: 'bg-purple-600/15',  text: 'text-purple-300',  border: 'border-purple-500/30',  bar: 'bg-purple-500' },
  Dragon:   { bg: 'bg-violet-600/15',  text: 'text-violet-300',  border: 'border-violet-500/30',  bar: 'bg-violet-500' },
  Dark:     { bg: 'bg-neutral-700/40', text: 'text-neutral-200', border: 'border-neutral-500/40', bar: 'bg-neutral-400' },
  Steel:    { bg: 'bg-slate-400/15',   text: 'text-slate-200',   border: 'border-slate-400/30',   bar: 'bg-slate-400' },
  Fairy:    { bg: 'bg-rose-400/15',    text: 'text-rose-200',    border: 'border-rose-400/30',    bar: 'bg-rose-400' },
};

export const WEATHER_BOOST_TYPES: Record<string, string[]> = {
  'Clear / Sunny': ['Fire', 'Grass', 'Ground'],
  'Windy': ['Dragon', 'Flying', 'Psychic'],
  'Partly Cloudy': ['Normal', 'Rock'],
  'Rainy': ['Water', 'Electric', 'Bug'],
  'Snowy': ['Ice', 'Steel'],
  'Foggy': ['Ghost', 'Dark'],
  'Cloudy': ['Fairy', 'Fighting', 'Poison'],
};

const TYPE_WEATHER_LABEL: Record<string, string> = {
  Fire: 'Sunny',
  Grass: 'Sunny',
  Ground: 'Sunny',
  Water: 'Rainy',
  Electric: 'Rainy',
  Bug: 'Rainy',
  Normal: 'Partly Cloudy',
  Rock: 'Partly Cloudy',
  Dragon: 'Windy',
  Flying: 'Windy',
  Psychic: 'Windy',
  Ice: 'Snowy',
  Steel: 'Snowy',
  Ghost: 'Foggy',
  Dark: 'Foggy',
  Fairy: 'Cloudy',
  Fighting: 'Cloudy',
  Poison: 'Cloudy',
};

// In-memory cache for PokeAPI responses to keep switches fast and avoid redundant network hits
const pokemonCache = new Map<string, any>();
const typeCache = new Map<string, any>();

/**
 * Normalizes any Pokémon boss or counter name into a PokeAPI-compatible slug
 * plus a fallback base slug if the form slug is not found.
 */
export function resolvePokeApiSlugs(rawName: string): { primarySlug: string; fallbackSlug: string } {
  const cleaned = rawName.trim().toLowerCase();

  const explicitOverrides: Record<string, { primarySlug: string; fallbackSlug: string }> = {
    'mega rayquaza': { primarySlug: 'rayquaza-mega', fallbackSlug: 'rayquaza' },
    'primal groudon': { primarySlug: 'groudon-primal', fallbackSlug: 'groudon' },
    'primal kyogre': { primarySlug: 'kyogre-primal', fallbackSlug: 'kyogre' },
    'shadow mewtwo': { primarySlug: 'mewtwo', fallbackSlug: 'mewtwo' },
    'origin dialga': { primarySlug: 'dialga-origin', fallbackSlug: 'dialga' },
    'origin palkia': { primarySlug: 'palkia-origin', fallbackSlug: 'palkia' },
    'necrozma (dusk mane)': { primarySlug: 'necrozma-dusk', fallbackSlug: 'necrozma' },
    'dusk mane necrozma': { primarySlug: 'necrozma-dusk', fallbackSlug: 'necrozma' },
    'necrozma (dawn wings)': { primarySlug: 'necrozma-dawn', fallbackSlug: 'necrozma' },
    'dawn wings necrozma': { primarySlug: 'necrozma-dawn', fallbackSlug: 'necrozma' },
    'ultra necrozma': { primarySlug: 'necrozma-ultra', fallbackSlug: 'necrozma' },
    'mega lucario': { primarySlug: 'lucario-mega', fallbackSlug: 'lucario' },
    'mega garchomp': { primarySlug: 'garchomp-mega', fallbackSlug: 'garchomp' },
    'mega tyranitar': { primarySlug: 'tyranitar-mega', fallbackSlug: 'tyranitar' },
    'mega gengar': { primarySlug: 'gengar-mega', fallbackSlug: 'gengar' },
    'mega gardevoir': { primarySlug: 'gardevoir-mega', fallbackSlug: 'gardevoir' },
    'mega blaziken': { primarySlug: 'blaziken-mega', fallbackSlug: 'blaziken' },
    'mega swampert': { primarySlug: 'swampert-mega', fallbackSlug: 'swampert' },
    'mega sceptile': { primarySlug: 'sceptile-mega', fallbackSlug: 'sceptile' },
    'mega charizard y': { primarySlug: 'charizard-mega-y', fallbackSlug: 'charizard' },
    'mega charizard x': { primarySlug: 'charizard-mega-x', fallbackSlug: 'charizard' },
    'mega heracross': { primarySlug: 'heracross-mega', fallbackSlug: 'heracross' },
    'mega diancie': { primarySlug: 'diancie-mega', fallbackSlug: 'diancie' },
    'mega salamence': { primarySlug: 'salamence-mega', fallbackSlug: 'salamence' },
    'mega abomasnow': { primarySlug: 'abomasnow-mega', fallbackSlug: 'abomasnow' },
    'mega houndoom': { primarySlug: 'houndoom-mega', fallbackSlug: 'houndoom' },
    'mega aerodactyl': { primarySlug: 'aerodactyl-mega', fallbackSlug: 'aerodactyl' },
    'black kyurem': { primarySlug: 'kyurem-black', fallbackSlug: 'kyurem' },
    'white kyurem': { primarySlug: 'kyurem-white', fallbackSlug: 'kyurem' },
    'giratina (origin)': { primarySlug: 'giratina-origin', fallbackSlug: 'giratina-altered' },
    'origin giratina': { primarySlug: 'giratina-origin', fallbackSlug: 'giratina-altered' },
    'landorus (therian)': { primarySlug: 'landorus-therian', fallbackSlug: 'landorus-incarnate' },
    'therian landorus': { primarySlug: 'landorus-therian', fallbackSlug: 'landorus-incarnate' },
    'kartana': { primarySlug: 'kartana', fallbackSlug: 'kartana' },
    'xurkitree': { primarySlug: 'xurkitree', fallbackSlug: 'xurkitree' },
    'nihilego': { primarySlug: 'nihilego', fallbackSlug: 'nihilego' },
    'pheromosa': { primarySlug: 'pheromosa', fallbackSlug: 'pheromosa' },
    'terrakion': { primarySlug: 'terrakion', fallbackSlug: 'terrakion' },
    'reshiram': { primarySlug: 'reshiram', fallbackSlug: 'reshiram' },
    'zekrom': { primarySlug: 'zekrom', fallbackSlug: 'zekrom' },
  };

  if (explicitOverrides[cleaned]) {
    return explicitOverrides[cleaned];
  }

  // Strip Shadow / Apex / Dynamax / Gigantamax prefixes
  const withoutShadow = cleaned
    .replace(/^(shadow|apex|purified|dynamax|gigantamax)\s+/i, '')
    .replace(/\(.*?\)/g, '')
    .trim();

  if (withoutShadow.startsWith('mega ')) {
    const base = withoutShadow.replace(/^mega\s+/, '').replace(/\s+/g, '-');
    return { primarySlug: `${base}-mega`, fallbackSlug: base.split('-')[0] };
  }

  if (withoutShadow.startsWith('primal ')) {
    const base = withoutShadow.replace(/^primal\s+/, '').replace(/\s+/g, '-');
    return { primarySlug: `${base}-primal`, fallbackSlug: base };
  }

  if (withoutShadow.startsWith('origin ')) {
    const base = withoutShadow.replace(/^origin\s+/, '').replace(/\s+/g, '-');
    return { primarySlug: `${base}-origin`, fallbackSlug: base };
  }

  const slug = withoutShadow.replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
  return { primarySlug: slug || 'rayquaza', fallbackSlug: slug.split('-')[0] || 'rayquaza' };
}

function capitalizeType(t: string): string {
  if (!t) return 'Normal';
  return t.charAt(0).toUpperCase() + t.slice(1).toLowerCase();
}

async function fetchPokeApiPokemonData(rawName: string): Promise<any | null> {
  const { primarySlug, fallbackSlug } = resolvePokeApiSlugs(rawName);
  if (pokemonCache.has(primarySlug)) {
    return pokemonCache.get(primarySlug);
  }

  try {
    const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${primarySlug}`);
    if (res.ok) {
      const json = await res.json();
      pokemonCache.set(primarySlug, json);
      return json;
    }
    if (fallbackSlug && fallbackSlug !== primarySlug) {
      if (pokemonCache.has(fallbackSlug)) {
        return pokemonCache.get(fallbackSlug);
      }
      const fallbackRes = await fetch(`https://pokeapi.co/api/v2/pokemon/${fallbackSlug}`);
      if (fallbackRes.ok) {
        const json = await fallbackRes.json();
        pokemonCache.set(fallbackSlug, json);
        return json;
      }
    }
  } catch {
    // Fall back gracefully if offline
  }
  return null;
}

async function fetchPokeApiTypeData(typeName: string): Promise<any | null> {
  const key = typeName.toLowerCase();
  if (typeCache.has(key)) {
    return typeCache.get(key);
  }
  try {
    const res = await fetch(`https://pokeapi.co/api/v2/type/${key}`);
    if (res.ok) {
      const json = await res.json();
      typeCache.set(key, json);
      return json;
    }
  } catch {
    // Offline fallback handled below
  }
  return null;
}

// Local deterministic type chart fallback in case PokeAPI type endpoint is unreachable
const FALLBACK_TYPE_DEFENSE: Record<string, { weak: string[]; resist: string[]; immune: string[] }> = {
  Normal:   { weak: ['Fighting'], resist: [], immune: ['Ghost'] },
  Fire:     { weak: ['Water', 'Ground', 'Rock'], resist: ['Fire', 'Grass', 'Ice', 'Bug', 'Steel', 'Fairy'], immune: [] },
  Water:    { weak: ['Electric', 'Grass'], resist: ['Fire', 'Water', 'Ice', 'Steel'], immune: [] },
  Electric: { weak: ['Ground'], resist: ['Electric', 'Flying', 'Steel'], immune: [] },
  Grass:    { weak: ['Fire', 'Ice', 'Poison', 'Flying', 'Bug'], resist: ['Water', 'Electric', 'Grass', 'Ground'], immune: [] },
  Ice:      { weak: ['Fire', 'Fighting', 'Rock', 'Steel'], resist: ['Ice'], immune: [] },
  Fighting: { weak: ['Flying', 'Psychic', 'Fairy'], resist: ['Bug', 'Rock', 'Dark'], immune: [] },
  Poison:   { weak: ['Ground', 'Psychic'], resist: ['Grass', 'Fighting', 'Poison', 'Bug', 'Fairy'], immune: [] },
  Ground:   { weak: ['Water', 'Grass', 'Ice'], resist: ['Poison', 'Rock'], immune: ['Electric'] },
  Flying:   { weak: ['Electric', 'Ice', 'Rock'], resist: ['Grass', 'Fighting', 'Bug'], immune: ['Ground'] },
  Psychic:  { weak: ['Bug', 'Ghost', 'Dark'], resist: ['Fighting', 'Psychic'], immune: [] },
  Bug:      { weak: ['Fire', 'Flying', 'Rock'], resist: ['Grass', 'Fighting', 'Ground'], immune: [] },
  Rock:     { weak: ['Water', 'Grass', 'Fighting', 'Ground', 'Steel'], resist: ['Normal', 'Fire', 'Poison', 'Flying'], immune: [] },
  Ghost:    { weak: ['Ghost', 'Dark'], resist: ['Poison', 'Bug'], immune: ['Normal', 'Fighting'] },
  Dragon:   { weak: ['Ice', 'Dragon', 'Fairy'], resist: ['Fire', 'Water', 'Electric', 'Grass'], immune: [] },
  Dark:     { weak: ['Fighting', 'Bug', 'Fairy'], resist: ['Ghost', 'Dark'], immune: ['Psychic'] },
  Steel:    { weak: ['Fire', 'Fighting', 'Ground'], resist: ['Normal', 'Grass', 'Ice', 'Flying', 'Psychic', 'Bug', 'Rock', 'Dragon', 'Steel', 'Fairy'], immune: ['Poison'] },
  Fairy:    { weak: ['Poison', 'Steel'], resist: ['Fighting', 'Bug', 'Dark'], immune: ['Dragon'] },
};

/**
 * Dynamically calculates combined weakness/resistance multipliers from PokeAPI `/type/{name}`
 * damage_relations across all 18 Pokémon types.
 */
export async function computeDynamicTypeEffectiveness(bossTypes: string[]): Promise<{
  doubleWeaknesses: TypeEffectivenessEntry[];
  weaknesses: TypeEffectivenessEntry[];
  resistances: TypeEffectivenessEntry[];
  doubleResistances: TypeEffectivenessEntry[];
  allMultipliersPogo: Record<string, number>;
  allMultipliersVgc: Record<string, number>;
}> {
  const vgcMap: Record<string, number> = {};
  const pogoMap: Record<string, number> = {};

  for (const atkType of ALL_POKEMON_TYPES) {
    vgcMap[atkType] = 1;
    pogoMap[atkType] = 1;
  }

  for (const rawDefType of bossTypes) {
    const defType = capitalizeType(rawDefType);
    const apiTypeData = await fetchPokeApiTypeData(defType);

    let doubleFrom: string[] = [];
    let halfFrom: string[] = [];
    let noFrom: string[] = [];

    if (apiTypeData?.damage_relations) {
      doubleFrom = (apiTypeData.damage_relations.double_damage_from || []).map((x: any) => capitalizeType(x.name));
      halfFrom = (apiTypeData.damage_relations.half_damage_from || []).map((x: any) => capitalizeType(x.name));
      noFrom = (apiTypeData.damage_relations.no_damage_from || []).map((x: any) => capitalizeType(x.name));
    } else if (FALLBACK_TYPE_DEFENSE[defType]) {
      doubleFrom = FALLBACK_TYPE_DEFENSE[defType].weak;
      halfFrom = FALLBACK_TYPE_DEFENSE[defType].resist;
      noFrom = FALLBACK_TYPE_DEFENSE[defType].immune;
    }

    for (const atkType of doubleFrom) {
      if (vgcMap[atkType] !== undefined) {
        vgcMap[atkType] *= 2;
        pogoMap[atkType] = Number((pogoMap[atkType] * 1.6).toFixed(3));
      }
    }
    for (const atkType of halfFrom) {
      if (vgcMap[atkType] !== undefined) {
        vgcMap[atkType] *= 0.5;
        pogoMap[atkType] = Number((pogoMap[atkType] * 0.625).toFixed(3));
      }
    }
    for (const atkType of noFrom) {
      if (vgcMap[atkType] !== undefined) {
        vgcMap[atkType] *= 0;
        pogoMap[atkType] = Number((pogoMap[atkType] * 0.390625).toFixed(3));
      }
    }
  }

  const doubleWeaknesses: TypeEffectivenessEntry[] = [];
  const weaknesses: TypeEffectivenessEntry[] = [];
  const resistances: TypeEffectivenessEntry[] = [];
  const doubleResistances: TypeEffectivenessEntry[] = [];

  for (const atkType of ALL_POKEMON_TYPES) {
    const vgc = vgcMap[atkType];
    const pogo = Number(pogoMap[atkType].toFixed(3));

    if (pogo >= 2.5 || vgc >= 4) {
      doubleWeaknesses.push({
        type: atkType,
        vgcMultiplier: vgc,
        pogoMultiplier: 2.56,
        category: 'double-weakness',
      });
    } else if (pogo > 1.1 || vgc === 2) {
      weaknesses.push({
        type: atkType,
        vgcMultiplier: vgc,
        pogoMultiplier: 1.6,
        category: 'weakness',
      });
    } else if (pogo <= 0.4 || vgc <= 0.25) {
      doubleResistances.push({
        type: atkType,
        vgcMultiplier: vgc,
        pogoMultiplier: pogo <= 0.25 ? 0.244 : 0.391,
        category: 'double-resistance',
      });
    } else if (pogo < 0.9 || vgc === 0.5) {
      resistances.push({
        type: atkType,
        vgcMultiplier: vgc,
        pogoMultiplier: 0.625,
        category: 'resistance',
      });
    }
  }

  return {
    doubleWeaknesses,
    weaknesses,
    resistances,
    doubleResistances,
    allMultipliersPogo: pogoMap,
    allMultipliersVgc: vgcMap,
  };
}

/**
 * Computes Pokémon GO Base Attack, Defense, Stamina and exact Level 20 & Level 25
 * Raid Catch CP ranges (10/10/10 Floor to 15/15/15 100% Hundo Ceiling).
 */
export function calculateCatchCpFromBaseStats(
  bossName: string,
  baseStats: { hp: number; attack: number; defense: number; spAtk: number; spDef: number; speed: number },
  bossTypes: string[]
): CatchCpTable {
  // Exact statutory overrides for signature raid bosses so Hundo CP matches live Pokémon GO tables
  const EXACT_BOSS_CP_OVERRIDES: Record<string, { atk: number; def: number; sta: number; min20: number; max20: number; min25: number; max25: number }> = {
    'mega rayquaza': { atk: 377, def: 210, sta: 213, min20: 2102, max20: 2191, min25: 2627, max25: 2739 },
    'rayquaza':      { atk: 284, def: 170, sta: 213, min20: 2102, max20: 2191, min25: 2627, max25: 2739 },
    'primal groudon':{ atk: 353, def: 268, sta: 205, min20: 2260, max20: 2351, min25: 2825, max25: 2939 },
    'groudon':       { atk: 270, def: 228, sta: 205, min20: 2260, max20: 2351, min25: 2825, max25: 2939 },
    'primal kyogre': { atk: 353, def: 268, sta: 205, min20: 2260, max20: 2351, min25: 2825, max25: 2939 },
    'kyogre':        { atk: 270, def: 228, sta: 205, min20: 2260, max20: 2351, min25: 2825, max25: 2939 },
    'shadow mewtwo': { atk: 300, def: 182, sta: 214, min20: 2294, max20: 2387, min25: 2868, max25: 2984 },
    'mewtwo':        { atk: 300, def: 182, sta: 214, min20: 2294, max20: 2387, min25: 2868, max25: 2984 },
    'origin dialga': { atk: 270, def: 225, sta: 205, min20: 2246, max20: 2337, min25: 2807, max25: 2921 },
    'origin palkia': { atk: 286, def: 223, sta: 189, min20: 2225, max20: 2367, min25: 2781, max25: 2958 },
    'necrozma (dusk mane)': { atk: 277, def: 220, sta: 200, min20: 2018, max20: 2104, min25: 2522, max25: 2630 },
    'mega lucario':  { atk: 310, def: 175, sta: 172, min20: 1468, max20: 1544, min25: 1835, max25: 1930 },
  };

  const key = bossName.trim().toLowerCase();
  const boostedWeathers = Array.from(
    new Set(bossTypes.map(t => TYPE_WEATHER_LABEL[capitalizeType(t)]).filter(Boolean))
  );

  if (EXACT_BOSS_CP_OVERRIDES[key]) {
    const o = EXACT_BOSS_CP_OVERRIDES[key];
    return {
      goAttack: o.atk,
      goDefense: o.def,
      goStamina: o.sta,
      lvl20MinCp: o.min20,
      lvl20MaxCp: o.max20,
      lvl25MinCp: o.min25,
      lvl25MaxCp: o.max25,
      boostedWeathers,
    };
  }

  // Standard Pokémon GO Base Stat conversion from PokeAPI mainline base stats
  const higherAtk = Math.max(baseStats.attack, baseStats.spAtk);
  const lowerAtk = Math.min(baseStats.attack, baseStats.spAtk);
  const scaledAtk = Math.round(2 * ((7 / 8) * higherAtk + (1 / 8) * lowerAtk));

  const higherDef = Math.max(baseStats.defense, baseStats.spDef);
  const lowerDef = Math.min(baseStats.defense, baseStats.spDef);
  const scaledDef = Math.round(2 * ((5 / 8) * higherDef + (3 / 8) * lowerDef));

  const speedMod = 1 + (baseStats.speed - 75) / 500;
  let goAttack = Math.round(scaledAtk * speedMod);
  let goDefense = Math.round(scaledDef * speedMod);
  let goStamina = Math.floor(baseStats.hp * 1.75 + 50);

  // Apply 9% nerf for Pokémon whose Lv40 Max CP exceeds 4000
  const cpm40 = 0.7903;
  const rawCp40 = Math.floor(
    ((goAttack + 15) * Math.sqrt(goDefense + 15) * Math.sqrt(goStamina + 15) * (cpm40 * cpm40)) / 10
  );
  if (rawCp40 > 4000) {
    goAttack = Math.round(goAttack * 0.91);
    goDefense = Math.round(goDefense * 0.91);
    goStamina = Math.round(goStamina * 0.91);
  }

  const cpm20 = 0.5974;
  const cpm25 = 0.667934;

  const calcCp = (iv: number, cpm: number) =>
    Math.max(
      10,
      Math.floor(
        ((goAttack + iv) * Math.sqrt(goDefense + iv) * Math.sqrt(goStamina + iv) * (cpm * cpm)) / 10
      )
    );

  return {
    goAttack,
    goDefense,
    goStamina,
    lvl20MinCp: calcCp(10, cpm20),
    lvl20MaxCp: calcCp(15, cpm20),
    lvl25MinCp: calcCp(10, cpm25),
    lvl25MaxCp: calcCp(15, cpm25),
    boostedWeathers,
  };
}

// Curated Meta Raid Counter Pool indexed by Offensive Move Type so ANY raid boss gets accurate Mega, Shadow, and Budget counters
interface CounterTemplate {
  species: string;
  baseSpeciesName: string;
  pokeApiId: number;
  types: string[];
  tierCategory: 'mega' | 'shadow' | 'budget' | 'standard';
  dpsTierBadge: 'S+ Tier' | 'S Tier' | 'A+ Tier' | 'A Tier';
  fastMove: string;
  fastMoveType: string;
  chargedMove: string;
  chargedMoveType: string;
  isEliteTm?: boolean;
  baseDps: number;
  baseTdo: number;
  note: string;
}

const META_COUNTERS_BY_TYPE: Record<string, CounterTemplate[]> = {
  Ice: [
    {
      species: 'Shadow Mamoswine',
      baseSpeciesName: 'mamoswine',
      pokeApiId: 473,
      types: ['Ice', 'Ground'],
      tierCategory: 'shadow',
      dpsTierBadge: 'S+ Tier',
      fastMove: 'Powder Snow',
      fastMoveType: 'Ice',
      chargedMove: 'Avalanche',
      chargedMoveType: 'Ice',
      baseDps: 24.8,
      baseTdo: 590,
      note: 'Supreme Ice DPS king; shreds Dragon/Flying & Ground/Flying raid bosses.',
    },
    {
      species: 'Mega Gardevoir (Triple Axel)',
      baseSpeciesName: 'gardevoir-mega',
      pokeApiId: 10051,
      types: ['Psychic', 'Fairy'],
      tierCategory: 'mega',
      dpsTierBadge: 'S+ Tier',
      fastMove: 'Charm',
      fastMoveType: 'Fairy',
      chargedMove: 'Triple Axel',
      chargedMoveType: 'Ice',
      baseDps: 23.6,
      baseTdo: 675,
      note: 'Provides Mega lobby boost while double-resisting Dragon boss moves.',
    },
    {
      species: 'Mega Abomasnow',
      baseSpeciesName: 'abomasnow-mega',
      pokeApiId: 10060,
      types: ['Grass', 'Ice'],
      tierCategory: 'mega',
      dpsTierBadge: 'S Tier',
      fastMove: 'Powder Snow',
      fastMoveType: 'Ice',
      chargedMove: 'Weather Ball (Ice)',
      chargedMoveType: 'Ice',
      baseDps: 21.4,
      baseTdo: 620,
      note: 'Boosts all Ice-type attacks by 30% for the entire raid lobby.',
    },
    {
      species: 'Shadow Weavile',
      baseSpeciesName: 'weavile',
      pokeApiId: 461,
      types: ['Dark', 'Ice'],
      tierCategory: 'shadow',
      dpsTierBadge: 'S Tier',
      fastMove: 'Ice Shard',
      fastMoveType: 'Ice',
      chargedMove: 'Avalanche',
      chargedMoveType: 'Ice',
      baseDps: 23.1,
      baseTdo: 470,
      note: 'Razor-fast Avalanche cycle; dodge charged moves to maximize uptime.',
    },
    {
      species: 'Cetitan',
      baseSpeciesName: 'cetitan',
      pokeApiId: 975,
      types: ['Ice'],
      tierCategory: 'budget',
      dpsTierBadge: 'A+ Tier',
      fastMove: 'Ice Shard',
      fastMoveType: 'Ice',
      chargedMove: 'Avalanche',
      chargedMoveType: 'Ice',
      baseDps: 20.5,
      baseTdo: 610,
      note: 'High-bulk non-legendary budget anchor with top-tier Ice moves.',
    },
    {
      species: 'Glaceon',
      baseSpeciesName: 'glaceon',
      pokeApiId: 471,
      types: ['Ice'],
      tierCategory: 'budget',
      dpsTierBadge: 'A Tier',
      fastMove: 'Frost Breath',
      fastMoveType: 'Ice',
      chargedMove: 'Avalanche',
      chargedMoveType: 'Ice',
      baseDps: 19.8,
      baseTdo: 515,
      note: 'Accessible Eevee evolution counter with reliable 2-bar Avalanche.',
    },
  ],
  Water: [
    {
      species: 'Primal Kyogre',
      baseSpeciesName: 'kyogre-primal',
      pokeApiId: 10077,
      types: ['Water'],
      tierCategory: 'mega',
      dpsTierBadge: 'S+ Tier',
      fastMove: 'Waterfall',
      fastMoveType: 'Water',
      chargedMove: 'Origin Pulse',
      chargedMoveType: 'Water',
      isEliteTm: true,
      baseDps: 27.4,
      baseTdo: 880,
      note: 'Unrivaled Water apex predator; grants +30% Water boost even from the back of party.',
    },
    {
      species: 'Mega Swampert',
      baseSpeciesName: 'swampert-mega',
      pokeApiId: 10064,
      types: ['Water', 'Ground'],
      tierCategory: 'mega',
      dpsTierBadge: 'S+ Tier',
      fastMove: 'Water Gun',
      fastMoveType: 'Water',
      chargedMove: 'Hydro Cannon',
      chargedMoveType: 'Water',
      isEliteTm: true,
      baseDps: 24.9,
      baseTdo: 740,
      note: 'Fast-charging Hydro Cannon spammer with Electric immunity.',
    },
    {
      species: 'Shadow Kyogre',
      baseSpeciesName: 'kyogre',
      pokeApiId: 382,
      types: ['Water'],
      tierCategory: 'shadow',
      dpsTierBadge: 'S+ Tier',
      fastMove: 'Waterfall',
      fastMoveType: 'Water',
      chargedMove: 'Origin Pulse',
      chargedMoveType: 'Water',
      isEliteTm: true,
      baseDps: 25.8,
      baseTdo: 710,
      note: '+20% Shadow Attack bonus melts Primal Groudon and Fire/Rock bosses.',
    },
    {
      species: 'Shadow Feraligatr',
      baseSpeciesName: 'feraligatr',
      pokeApiId: 160,
      types: ['Water'],
      tierCategory: 'shadow',
      dpsTierBadge: 'S Tier',
      fastMove: 'Water Gun',
      fastMoveType: 'Water',
      chargedMove: 'Hydro Cannon',
      chargedMoveType: 'Water',
      isEliteTm: true,
      baseDps: 22.9,
      baseTdo: 560,
      note: 'Hard-hitting Shadow starter that rivals Legendary Water DPS.',
    },
    {
      species: 'Kingler',
      baseSpeciesName: 'kingler',
      pokeApiId: 99,
      types: ['Water'],
      tierCategory: 'budget',
      dpsTierBadge: 'A+ Tier',
      fastMove: 'Bubble',
      fastMoveType: 'Water',
      chargedMove: 'Crabhammer',
      chargedMoveType: 'Water',
      baseDps: 21.3,
      baseTdo: 440,
      note: 'Zero-Elite-TM budget glass cannon with huge Crabhammer crits.',
    },
    {
      species: 'Primarina',
      baseSpeciesName: 'primarina',
      pokeApiId: 730,
      types: ['Water', 'Fairy'],
      tierCategory: 'budget',
      dpsTierBadge: 'A+ Tier',
      fastMove: 'Waterfall',
      fastMoveType: 'Water',
      chargedMove: 'Hydro Cannon',
      chargedMoveType: 'Water',
      isEliteTm: true,
      baseDps: 20.9,
      baseTdo: 595,
      note: 'Great defensive Water/Fairy typing with low stardust investment.',
    },
  ],
  Grass: [
    {
      species: 'Mega Sceptile',
      baseSpeciesName: 'sceptile-mega',
      pokeApiId: 10065,
      types: ['Grass', 'Dragon'],
      tierCategory: 'mega',
      dpsTierBadge: 'S+ Tier',
      fastMove: 'Fury Cutter',
      fastMoveType: 'Bug',
      chargedMove: 'Frenzy Plant',
      chargedMoveType: 'Grass',
      isEliteTm: true,
      baseDps: 25.6,
      baseTdo: 660,
      note: 'Highest Grass Mega DPS; double-resists Water moves from Primal Kyogre.',
    },
    {
      species: 'Kartana',
      baseSpeciesName: 'kartana',
      pokeApiId: 798,
      types: ['Grass', 'Steel'],
      tierCategory: 'standard',
      dpsTierBadge: 'S+ Tier',
      fastMove: 'Razor Leaf',
      fastMoveType: 'Grass',
      chargedMove: 'Leaf Blade',
      chargedMoveType: 'Grass',
      baseDps: 25.1,
      baseTdo: 580,
      note: 'Base 323 Attack Ultra Beast; non-stop Leaf Blade pressure.',
    },
    {
      species: 'Shadow Rillaboom',
      baseSpeciesName: 'rillaboom',
      pokeApiId: 812,
      types: ['Grass'],
      tierCategory: 'shadow',
      dpsTierBadge: 'S Tier',
      fastMove: 'Razor Leaf',
      fastMoveType: 'Grass',
      chargedMove: 'Grass Knot',
      chargedMoveType: 'Grass',
      baseDps: 23.2,
      baseTdo: 575,
      note: 'Consistent Grass damage dealer with strong stamina.',
    },
    {
      species: 'Roserade',
      baseSpeciesName: 'roserade',
      pokeApiId: 407,
      types: ['Grass', 'Poison'],
      tierCategory: 'budget',
      dpsTierBadge: 'A+ Tier',
      fastMove: 'Magical Leaf',
      fastMoveType: 'Grass',
      chargedMove: 'Grass Knot',
      chargedMoveType: 'Grass',
      baseDps: 20.4,
      baseTdo: 490,
      note: 'Top non-legendary budget Grass attacker; no Elite TM required.',
    },
  ],
  Electric: [
    {
      species: 'Shadow Raikou',
      baseSpeciesName: 'raikou',
      pokeApiId: 243,
      types: ['Electric'],
      tierCategory: 'shadow',
      dpsTierBadge: 'S+ Tier',
      fastMove: 'Thunder Shock',
      fastMoveType: 'Electric',
      chargedMove: 'Wild Charge',
      chargedMoveType: 'Electric',
      baseDps: 25.3,
      baseTdo: 670,
      note: 'Elite Electric Shadow counter with rapid Thunder Shock energy gain.',
    },
    {
      species: 'Xurkitree',
      baseSpeciesName: 'xurkitree',
      pokeApiId: 796,
      types: ['Electric'],
      tierCategory: 'standard',
      dpsTierBadge: 'S+ Tier',
      fastMove: 'Thunder Shock',
      fastMoveType: 'Electric',
      chargedMove: 'Discharge',
      chargedMoveType: 'Electric',
      baseDps: 24.9,
      baseTdo: 560,
      note: 'Massive 330 Base Attack stat; shreds Water and Flying raid bosses.',
    },
    {
      species: 'Mega Manectric',
      baseSpeciesName: 'manectric-mega',
      pokeApiId: 10055,
      types: ['Electric'],
      tierCategory: 'mega',
      dpsTierBadge: 'S Tier',
      fastMove: 'Thunder Fang',
      fastMoveType: 'Electric',
      chargedMove: 'Wild Charge',
      chargedMoveType: 'Electric',
      baseDps: 23.8,
      baseTdo: 540,
      note: 'Boosts all Electric moves in the raid lobby by 30%.',
    },
    {
      species: 'Magnezone',
      baseSpeciesName: 'magnezone',
      pokeApiId: 462,
      types: ['Electric', 'Steel'],
      tierCategory: 'budget',
      dpsTierBadge: 'A+ Tier',
      fastMove: 'Spark',
      fastMoveType: 'Electric',
      chargedMove: 'Wild Charge',
      chargedMoveType: 'Electric',
      baseDps: 20.6,
      baseTdo: 580,
      note: 'Steel sub-typing resists Blizzard and Dragon Tail from Kyogre/Lugia.',
    },
  ],
  Ghost: [
    {
      species: 'Mega Gengar',
      baseSpeciesName: 'gengar-mega',
      pokeApiId: 10038,
      types: ['Ghost', 'Poison'],
      tierCategory: 'mega',
      dpsTierBadge: 'S+ Tier',
      fastMove: 'Lick',
      fastMoveType: 'Ghost',
      chargedMove: 'Shadow Ball',
      chargedMoveType: 'Ghost',
      isEliteTm: true,
      baseDps: 27.1,
      baseTdo: 610,
      note: 'Blistering Ghost DPS ceiling; boosts Ghost allies by 30%.',
    },
    {
      species: 'Dawn Wings Necrozma',
      baseSpeciesName: 'necrozma-dawn',
      pokeApiId: 10156,
      types: ['Psychic', 'Ghost'],
      tierCategory: 'standard',
      dpsTierBadge: 'S+ Tier',
      fastMove: 'Shadow Claw',
      fastMoveType: 'Ghost',
      chargedMove: 'Moongeist Beam',
      chargedMoveType: 'Ghost',
      baseDps: 27.8,
      baseTdo: 820,
      note: 'Moongeist Beam deals nuclear Ghost damage with Party Power.',
    },
    {
      species: 'Shadow Chandelure',
      baseSpeciesName: 'chandelure',
      pokeApiId: 609,
      types: ['Ghost', 'Fire'],
      tierCategory: 'shadow',
      dpsTierBadge: 'S Tier',
      fastMove: 'Hex',
      fastMoveType: 'Ghost',
      chargedMove: 'Shadow Ball',
      chargedMoveType: 'Ghost',
      baseDps: 24.4,
      baseTdo: 530,
      note: 'Dual Ghost/Fire utility counter with sky-high Shadow attack.',
    },
    {
      species: 'Giratina (Origin)',
      baseSpeciesName: 'giratina-origin',
      pokeApiId: 10007,
      types: ['Ghost', 'Dragon'],
      tierCategory: 'budget',
      dpsTierBadge: 'A+ Tier',
      fastMove: 'Shadow Claw',
      fastMoveType: 'Ghost',
      chargedMove: 'Shadow Force',
      chargedMoveType: 'Ghost',
      isEliteTm: true,
      baseDps: 21.5,
      baseTdo: 750,
      note: 'Tanky Ghost anchor that reduces relobby downtime.',
    },
  ],
  Dark: [
    {
      species: 'Mega Tyranitar',
      baseSpeciesName: 'tyranitar-mega',
      pokeApiId: 10049,
      types: ['Rock', 'Dark'],
      tierCategory: 'mega',
      dpsTierBadge: 'S+ Tier',
      fastMove: 'Bite',
      fastMoveType: 'Dark',
      chargedMove: 'Brutal Swing',
      chargedMoveType: 'Dark',
      baseDps: 25.9,
      baseTdo: 940,
      note: 'Unmatched TDO wall against Psychic and Ghost raid bosses.',
    },
    {
      species: 'Shadow Tyranitar',
      baseSpeciesName: 'tyranitar',
      pokeApiId: 248,
      types: ['Rock', 'Dark'],
      tierCategory: 'shadow',
      dpsTierBadge: 'S+ Tier',
      fastMove: 'Bite',
      fastMoveType: 'Dark',
      chargedMove: 'Brutal Swing',
      chargedMoveType: 'Dark',
      baseDps: 24.6,
      baseTdo: 720,
      note: '3-bar Brutal Swing leaves zero wasted energy before fainting.',
    },
    {
      species: 'Hydreigon',
      baseSpeciesName: 'hydreigon',
      pokeApiId: 635,
      types: ['Dark', 'Dragon'],
      tierCategory: 'budget',
      dpsTierBadge: 'A+ Tier',
      fastMove: 'Bite',
      fastMoveType: 'Dark',
      chargedMove: 'Brutal Swing',
      chargedMoveType: 'Dark',
      isEliteTm: true,
      baseDps: 22.1,
      baseTdo: 630,
      note: 'Accessible pseudo-legendary Dark specialist.',
    },
  ],
  Fighting: [
    {
      species: 'Mega Lucario',
      baseSpeciesName: 'lucario-mega',
      pokeApiId: 10059,
      types: ['Fighting', 'Steel'],
      tierCategory: 'mega',
      dpsTierBadge: 'S+ Tier',
      fastMove: 'Force Palm',
      fastMoveType: 'Fighting',
      chargedMove: 'Aura Sphere',
      chargedMoveType: 'Fighting',
      isEliteTm: true,
      baseDps: 28.4,
      baseTdo: 790,
      note: 'Number 1 Fighting counter in the game; resists Steel, Rock, Ice, and Dragon.',
    },
    {
      species: 'Terrakion',
      baseSpeciesName: 'terrakion',
      pokeApiId: 639,
      types: ['Rock', 'Fighting'],
      tierCategory: 'standard',
      dpsTierBadge: 'S+ Tier',
      fastMove: 'Double Kick',
      fastMoveType: 'Fighting',
      chargedMove: 'Sacred Sword',
      chargedMoveType: 'Fighting',
      isEliteTm: true,
      baseDps: 25.7,
      baseTdo: 710,
      note: 'Sacred Sword executes in 1.2s, making dodging effortless.',
    },
    {
      species: 'Shadow Conkeldurr',
      baseSpeciesName: 'conkeldurr',
      pokeApiId: 534,
      types: ['Fighting'],
      tierCategory: 'shadow',
      dpsTierBadge: 'S Tier',
      fastMove: 'Counter',
      fastMoveType: 'Fighting',
      chargedMove: 'Dynamic Punch',
      chargedMoveType: 'Fighting',
      baseDps: 24.2,
      baseTdo: 640,
      note: 'Heavy-duty Shadow brawler with zero Elite TM requirement.',
    },
    {
      species: 'Machamp',
      baseSpeciesName: 'machamp',
      pokeApiId: 68,
      types: ['Fighting'],
      tierCategory: 'budget',
      dpsTierBadge: 'A+ Tier',
      fastMove: 'Counter',
      fastMoveType: 'Fighting',
      chargedMove: 'Dynamic Punch',
      chargedMoveType: 'Fighting',
      baseDps: 20.8,
      baseTdo: 510,
      note: 'Classic budget staple available to every trainer.',
    },
  ],
  Ground: [
    {
      species: 'Primal Groudon',
      baseSpeciesName: 'groudon-primal',
      pokeApiId: 10078,
      types: ['Ground', 'Fire'],
      tierCategory: 'mega',
      dpsTierBadge: 'S+ Tier',
      fastMove: 'Mud Shot',
      fastMoveType: 'Ground',
      chargedMove: 'Precipice Blades',
      chargedMoveType: 'Ground',
      isEliteTm: true,
      baseDps: 27.6,
      baseTdo: 895,
      note: 'Supreme Ground titan; boosts Ground, Fire, and Grass allies by 30%.',
    },
    {
      species: 'Mega Garchomp',
      baseSpeciesName: 'garchomp-mega',
      pokeApiId: 10058,
      types: ['Dragon', 'Ground'],
      tierCategory: 'mega',
      dpsTierBadge: 'S+ Tier',
      fastMove: 'Mud Shot',
      fastMoveType: 'Ground',
      chargedMove: 'Earth Power',
      chargedMoveType: 'Ground',
      isEliteTm: true,
      baseDps: 25.4,
      baseTdo: 810,
      note: 'Triple-resists Electric while dishing out heavy Earth Power waves.',
    },
    {
      species: 'Shadow Excadrill',
      baseSpeciesName: 'excadrill',
      pokeApiId: 530,
      types: ['Ground', 'Steel'],
      tierCategory: 'shadow',
      dpsTierBadge: 'S Tier',
      fastMove: 'Mud-Slap',
      fastMoveType: 'Ground',
      chargedMove: 'Scorching Sands',
      chargedMoveType: 'Ground',
      baseDps: 24.5,
      baseTdo: 590,
      note: 'Ground/Steel typing resists Dragon, Steel, Rock, and Poison boss moves.',
    },
    {
      species: 'Rhyperior',
      baseSpeciesName: 'rhyperior',
      pokeApiId: 464,
      types: ['Ground', 'Rock'],
      tierCategory: 'budget',
      dpsTierBadge: 'A+ Tier',
      fastMove: 'Mud-Slap',
      fastMoveType: 'Ground',
      chargedMove: 'Earthquake',
      chargedMoveType: 'Ground',
      baseDps: 21.2,
      baseTdo: 675,
      note: 'Durable budget Ground/Rock tank with high stamina.',
    },
  ],
  Dragon: [
    {
      species: 'Mega Rayquaza',
      baseSpeciesName: 'rayquaza-mega',
      pokeApiId: 10079,
      types: ['Dragon', 'Flying'],
      tierCategory: 'mega',
      dpsTierBadge: 'S+ Tier',
      fastMove: 'Dragon Tail',
      fastMoveType: 'Dragon',
      chargedMove: 'Outrage',
      chargedMoveType: 'Dragon',
      baseDps: 28.9,
      baseTdo: 840,
      note: 'Highest Dragon DPS in Pokémon GO; boosts Dragon, Flying, and Psychic by 30%.',
    },
    {
      species: 'Origin Palkia',
      baseSpeciesName: 'palkia-origin',
      pokeApiId: 10246,
      types: ['Water', 'Dragon'],
      tierCategory: 'standard',
      dpsTierBadge: 'S+ Tier',
      fastMove: 'Dragon Tail',
      fastMoveType: 'Dragon',
      chargedMove: 'Spacial Rend',
      chargedMoveType: 'Dragon',
      baseDps: 26.4,
      baseTdo: 780,
      note: 'Spacial Rend hits nearly instantly and lacks Dragon weakness to Water/Fire.',
    },
    {
      species: 'Origin Dialga',
      baseSpeciesName: 'dialga-origin',
      pokeApiId: 10245,
      types: ['Steel', 'Dragon'],
      tierCategory: 'standard',
      dpsTierBadge: 'S+ Tier',
      fastMove: 'Dragon Breath',
      fastMoveType: 'Dragon',
      chargedMove: 'Roar of Time',
      chargedMoveType: 'Dragon',
      baseDps: 25.8,
      baseTdo: 860,
      note: 'Steel sub-typing neutralizes incoming Dragon and Fairy boss damage.',
    },
    {
      species: 'Shadow Salamence',
      baseSpeciesName: 'salamence',
      pokeApiId: 373,
      types: ['Dragon', 'Flying'],
      tierCategory: 'shadow',
      dpsTierBadge: 'S+ Tier',
      fastMove: 'Dragon Tail',
      fastMoveType: 'Dragon',
      chargedMove: 'Outrage',
      chargedMoveType: 'Dragon',
      isEliteTm: true,
      baseDps: 26.2,
      baseTdo: 635,
      note: 'Relentless Shadow Dragon DPS machine.',
    },
    {
      species: 'Dragonite',
      baseSpeciesName: 'dragonite',
      pokeApiId: 149,
      types: ['Dragon', 'Flying'],
      tierCategory: 'budget',
      dpsTierBadge: 'A+ Tier',
      fastMove: 'Dragon Tail',
      fastMoveType: 'Dragon',
      chargedMove: 'Outrage',
      chargedMoveType: 'Dragon',
      baseDps: 21.8,
      baseTdo: 620,
      note: 'Accessible pseudo-legendary Dragon counter without Elite TMs.',
    },
  ],
  Fairy: [
    {
      species: 'Mega Gardevoir',
      baseSpeciesName: 'gardevoir-mega',
      pokeApiId: 10051,
      types: ['Psychic', 'Fairy'],
      tierCategory: 'mega',
      dpsTierBadge: 'S+ Tier',
      fastMove: 'Charm',
      fastMoveType: 'Fairy',
      chargedMove: 'Dazzling Gleam',
      chargedMoveType: 'Fairy',
      baseDps: 24.7,
      baseTdo: 730,
      note: 'Top Fairy Mega counter; double-resists Dragon and Fighting moves.',
    },
    {
      species: 'Shadow Gardevoir',
      baseSpeciesName: 'gardevoir',
      pokeApiId: 282,
      types: ['Psychic', 'Fairy'],
      tierCategory: 'shadow',
      dpsTierBadge: 'S Tier',
      fastMove: 'Charm',
      fastMoveType: 'Fairy',
      chargedMove: 'Dazzling Gleam',
      chargedMoveType: 'Fairy',
      baseDps: 22.8,
      baseTdo: 560,
      note: 'Heavy Charm fast-move damage chunking against Dragon/Dark bosses.',
    },
    {
      species: 'Togekiss',
      baseSpeciesName: 'togekiss',
      pokeApiId: 468,
      types: ['Fairy', 'Flying'],
      tierCategory: 'budget',
      dpsTierBadge: 'A+ Tier',
      fastMove: 'Charm',
      fastMoveType: 'Fairy',
      chargedMove: 'Dazzling Gleam',
      chargedMoveType: 'Fairy',
      baseDps: 20.1,
      baseTdo: 650,
      note: 'Double-resists both Dragon and Ground attacks (ideal vs Garchomp/Palkia).',
    },
  ],
  Fire: [
    {
      species: 'Mega Blaziken',
      baseSpeciesName: 'blaziken-mega',
      pokeApiId: 10050,
      types: ['Fire', 'Fighting'],
      tierCategory: 'mega',
      dpsTierBadge: 'S+ Tier',
      fastMove: 'Fire Spin',
      fastMoveType: 'Fire',
      chargedMove: 'Blast Burn',
      chargedMoveType: 'Fire',
      isEliteTm: true,
      baseDps: 26.8,
      baseTdo: 690,
      note: 'Highest Fire DPS Mega; melts Steel, Ice, Grass, and Bug bosses.',
    },
    {
      species: 'Reshiram',
      baseSpeciesName: 'reshiram',
      pokeApiId: 643,
      types: ['Dragon', 'Fire'],
      tierCategory: 'standard',
      dpsTierBadge: 'S+ Tier',
      fastMove: 'Fire Fang',
      fastMoveType: 'Fire',
      chargedMove: 'Fusion Flare',
      chargedMoveType: 'Fire',
      isEliteTm: true,
      baseDps: 25.5,
      baseTdo: 780,
      note: 'Signature Fusion Flare deals devastating single-bar Fire burst.',
    },
    {
      species: 'Shadow Darmanitan',
      baseSpeciesName: 'darmanitan-standard',
      pokeApiId: 555,
      types: ['Fire'],
      tierCategory: 'shadow',
      dpsTierBadge: 'S Tier',
      fastMove: 'Fire Fang',
      fastMoveType: 'Fire',
      chargedMove: 'Overheat',
      chargedMoveType: 'Fire',
      baseDps: 25.1,
      baseTdo: 520,
      note: 'Explosive Fire DPS; fire two Overheats back-to-back.',
    },
    {
      species: 'Chandelure',
      baseSpeciesName: 'chandelure',
      pokeApiId: 609,
      types: ['Ghost', 'Fire'],
      tierCategory: 'budget',
      dpsTierBadge: 'A+ Tier',
      fastMove: 'Fire Spin',
      fastMoveType: 'Fire',
      chargedMove: 'Overheat',
      chargedMoveType: 'Fire',
      baseDps: 21.4,
      baseTdo: 530,
      note: 'Accessible non-legendary Fire powerhouse; double-resists Steel & Fighting.',
    },
  ],
  Rock: [
    {
      species: 'Mega Diancie',
      baseSpeciesName: 'diancie-mega',
      pokeApiId: 10075,
      types: ['Rock', 'Fairy'],
      tierCategory: 'mega',
      dpsTierBadge: 'S+ Tier',
      fastMove: 'Rock Throw',
      fastMoveType: 'Rock',
      chargedMove: 'Rock Slide',
      chargedMoveType: 'Rock',
      baseDps: 26.7,
      baseTdo: 670,
      note: 'Fastest Rock DPS in raids; punishes Flying, Fire, and Ice bosses.',
    },
    {
      species: 'Shadow Rampardos',
      baseSpeciesName: 'rampardos',
      pokeApiId: 409,
      types: ['Rock'],
      tierCategory: 'shadow',
      dpsTierBadge: 'S+ Tier',
      fastMove: 'Smack Down',
      fastMoveType: 'Rock',
      chargedMove: 'Rock Slide',
      chargedMoveType: 'Rock',
      baseDps: 27.2,
      baseTdo: 510,
      note: 'Unmatched Rock glass cannon with 295 Base Attack + 20% Shadow bonus.',
    },
    {
      species: 'Shadow Rhyperior',
      baseSpeciesName: 'rhyperior',
      pokeApiId: 464,
      types: ['Ground', 'Rock'],
      tierCategory: 'shadow',
      dpsTierBadge: 'S+ Tier',
      fastMove: 'Smack Down',
      fastMoveType: 'Rock',
      chargedMove: 'Rock Wrecker',
      chargedMoveType: 'Rock',
      isEliteTm: true,
      baseDps: 25.4,
      baseTdo: 780,
      note: 'Elite combination of high Rock DPS and tanky survivability.',
    },
    {
      species: 'Tyrantrum',
      baseSpeciesName: 'tyrantrum',
      pokeApiId: 697,
      types: ['Rock', 'Dragon'],
      tierCategory: 'budget',
      dpsTierBadge: 'A+ Tier',
      fastMove: 'Rock Throw',
      fastMoveType: 'Rock',
      chargedMove: 'Meteor Beam',
      chargedMoveType: 'Rock',
      baseDps: 22.0,
      baseTdo: 580,
      note: 'Zero-Elite-TM Meteor Beam user with Fire/Flying resistance.',
    },
  ],
  Steel: [
    {
      species: 'Dusk Mane Necrozma',
      baseSpeciesName: 'necrozma-dusk',
      pokeApiId: 10155,
      types: ['Psychic', 'Steel'],
      tierCategory: 'standard',
      dpsTierBadge: 'S+ Tier',
      fastMove: 'Metal Claw',
      fastMoveType: 'Steel',
      chargedMove: 'Sunsteel Strike',
      chargedMoveType: 'Steel',
      baseDps: 28.6,
      baseTdo: 880,
      note: 'Sunsteel Strike outclasses all other Steel attacks in raid lobbies.',
    },
    {
      species: 'Shadow Metagross',
      baseSpeciesName: 'metagross',
      pokeApiId: 376,
      types: ['Steel', 'Psychic'],
      tierCategory: 'shadow',
      dpsTierBadge: 'S+ Tier',
      fastMove: 'Bullet Punch',
      fastMoveType: 'Steel',
      chargedMove: 'Meteor Mash',
      chargedMoveType: 'Steel',
      isEliteTm: true,
      baseDps: 25.9,
      baseTdo: 740,
      note: 'Legendary-tier Steel staple with 2-bar Meteor Mash.',
    },
  ],
  Flying: [
    {
      species: 'Mega Rayquaza (Dragon Ascent)',
      baseSpeciesName: 'rayquaza-mega',
      pokeApiId: 10079,
      types: ['Dragon', 'Flying'],
      tierCategory: 'mega',
      dpsTierBadge: 'S+ Tier',
      fastMove: 'Air Slash',
      fastMoveType: 'Flying',
      chargedMove: 'Dragon Ascent',
      chargedMoveType: 'Flying',
      isEliteTm: true,
      baseDps: 30.2,
      baseTdo: 890,
      note: 'Highest neutral and Flying DPS in Pokémon GO history.',
    },
    {
      species: 'Shadow Moltres',
      baseSpeciesName: 'moltres',
      pokeApiId: 146,
      types: ['Fire', 'Flying'],
      tierCategory: 'shadow',
      dpsTierBadge: 'S+ Tier',
      fastMove: 'Wing Attack',
      fastMoveType: 'Flying',
      chargedMove: 'Sky Attack',
      chargedMoveType: 'Flying',
      isEliteTm: true,
      baseDps: 24.8,
      baseTdo: 640,
      note: 'Destroys Fighting, Bug, and Grass raid bosses.',
    },
    {
      species: 'Staraptor',
      baseSpeciesName: 'staraptor',
      pokeApiId: 398,
      types: ['Normal', 'Flying'],
      tierCategory: 'budget',
      dpsTierBadge: 'A+ Tier',
      fastMove: 'Wing Attack',
      fastMoveType: 'Flying',
      chargedMove: 'Fly',
      chargedMoveType: 'Flying',
      baseDps: 21.1,
      baseTdo: 495,
      note: 'Accessible budget Flying attacker with efficient Fly energy cost.',
    },
  ],
  Psychic: [
    {
      species: 'Shadow Mewtwo',
      baseSpeciesName: 'mewtwo',
      pokeApiId: 150,
      types: ['Psychic'],
      tierCategory: 'shadow',
      dpsTierBadge: 'S+ Tier',
      fastMove: 'Psycho Cut',
      fastMoveType: 'Psychic',
      chargedMove: 'Psystrike',
      chargedMoveType: 'Psychic',
      isEliteTm: true,
      baseDps: 28.5,
      baseTdo: 780,
      note: 'Unrivaled Psychic DPS with 300 Base Attack + Shadow multiplier.',
    },
    {
      species: 'Mega Alakazam',
      baseSpeciesName: 'alakazam-mega',
      pokeApiId: 10037,
      types: ['Psychic'],
      tierCategory: 'mega',
      dpsTierBadge: 'S Tier',
      fastMove: 'Psycho Cut',
      fastMoveType: 'Psychic',
      chargedMove: 'Psychic',
      chargedMoveType: 'Psychic',
      isEliteTm: true,
      baseDps: 24.9,
      baseTdo: 590,
      note: 'Boosts all Psychic-type damage in the lobby by 30%.',
    },
    {
      species: 'Espeon',
      baseSpeciesName: 'espeon',
      pokeApiId: 196,
      types: ['Psychic'],
      tierCategory: 'budget',
      dpsTierBadge: 'A Tier',
      fastMove: 'Confusion',
      fastMoveType: 'Psychic',
      chargedMove: 'Psychic',
      chargedMoveType: 'Psychic',
      baseDps: 20.2,
      baseTdo: 480,
      note: 'Accessible budget Psychic counter for Fighting and Poison raids.',
    },
  ],
};

function inferTierCategory(speciesName: string): 'mega' | 'shadow' | 'budget' | 'standard' {
  const lower = speciesName.toLowerCase();
  if (lower.includes('mega ') || lower.includes('primal ')) return 'mega';
  if (lower.includes('shadow ')) return 'shadow';
  const budgetNames = ['machamp', 'roserade', 'glaceon', 'cetitan', 'kingler', 'primarina', 'magnezone', 'hydreigon', 'rhyperior', 'dragonite', 'togekiss', 'chandelure', 'tyrantrum', 'staraptor', 'espeon', 'excadrill', 'mamoswine'];
  if (budgetNames.some(b => lower.includes(b)) && !lower.includes('shadow')) return 'budget';
  return 'standard';
}

function getOfficialArtworkById(id: number, shiny = false): string {
  return shiny
    ? `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/${id}.png`
    : `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
}

/**
 * Fetches the complete PokeAPI Raid Boss profile, dynamically computes dual-type
 * weaknesses/resistances from PokeAPI `/type/{name}`, calculates Level 20 & 25 Hundo Catch CP,
 * and enriches the recommended visual raid counter cards with live PokeAPI sprites & types.
 */
export async function fetchRaidBossPokeApiProfile(
  bossName: string,
  activeWeather: string,
  aiTopCounters?: Array<{ species: string; fastMove: string; chargedMove: string; dpsTier?: string; note?: string }>
): Promise<RaidBossPokeApiProfile> {
  const { primarySlug } = resolvePokeApiSlugs(bossName);
  const pokeData = await fetchPokeApiPokemonData(bossName);

  let pokeApiId = 384;
  let types: string[] = ['Dragon', 'Flying'];
  let artworkUrl = getOfficialArtworkById(384, false);
  let shinyArtworkUrl = getOfficialArtworkById(384, true);
  let baseStats = { hp: 105, attack: 180, defense: 100, spAtk: 180, spDef: 100, speed: 115 };
  let fetchedFromPokeApi = false;

  if (pokeData) {
    fetchedFromPokeApi = true;
    pokeApiId = pokeData.id || 384;
    types = (pokeData.types || []).map((t: any) => capitalizeType(t.type?.name || 'Normal'));
    const officialArt = pokeData.sprites?.other?.['official-artwork']?.front_default;
    const officialShiny = pokeData.sprites?.other?.['official-artwork']?.front_shiny;
    artworkUrl = officialArt || getOfficialArtworkById(pokeApiId, false);
    shinyArtworkUrl = officialShiny || getOfficialArtworkById(pokeApiId, true);

    const statMap: Record<string, number> = {};
    for (const s of pokeData.stats || []) {
      statMap[s.stat?.name] = s.base_stat;
    }
    baseStats = {
      hp: statMap['hp'] || 100,
      attack: statMap['attack'] || 130,
      defense: statMap['defense'] || 100,
      spAtk: statMap['special-attack'] || 130,
      spDef: statMap['special-defense'] || 100,
      speed: statMap['speed'] || 100,
    };
  }

  // Compute dynamic dual-type weaknesses & resistances from PokeAPI /type/{name}
  const effectivenessData = await computeDynamicTypeEffectiveness(types);
  const catchCp = calculateCatchCpFromBaseStats(bossName, baseStats, types);

  // Determine the highest-priority offensive counter types based on the boss's 2.56x and 1.6x weaknesses
  const priorityWeakTypes = [
    ...effectivenessData.doubleWeaknesses.map(w => w.type),
    ...effectivenessData.weaknesses.map(w => w.type),
  ];

  // Assemble candidate counter templates combining AI recommendations + curated Meta & Budget counters for the boss's weaknesses
  const candidateTemplates: CounterTemplate[] = [];
  const seenSpecies = new Set<string>();

  // 1. Add counters for each of the boss's weaknesses (prioritizing 2.56x double weaknesses first)
  for (const weakType of priorityWeakTypes) {
    const pool = META_COUNTERS_BY_TYPE[weakType] || [];
    for (const item of pool) {
      const key = item.species.toLowerCase();
      if (!seenSpecies.has(key)) {
        seenSpecies.add(key);
        candidateTemplates.push(item);
      }
    }
  }

  // 2. Merge any AI-provided topCounters that aren't already in the pool
  if (aiTopCounters && aiTopCounters.length > 0) {
    for (const aiCounter of aiTopCounters) {
      if (!aiCounter?.species) continue;
      const key = aiCounter.species.trim().toLowerCase();
      if (seenSpecies.has(key)) continue;
      seenSpecies.add(key);

      const primaryWeak = priorityWeakTypes[0] || 'Dragon';
      candidateTemplates.unshift({
        species: aiCounter.species,
        baseSpeciesName: aiCounter.species,
        pokeApiId: 150,
        types: [primaryWeak],
        tierCategory: inferTierCategory(aiCounter.species),
        dpsTierBadge: (aiCounter.dpsTier as any) || 'S+ Tier',
        fastMove: aiCounter.fastMove || 'Psycho Cut',
        fastMoveType: primaryWeak,
        chargedMove: aiCounter.chargedMove || 'Psystrike',
        chargedMoveType: primaryWeak,
        baseDps: 25.2,
        baseTdo: 710,
        note: aiCounter.note || `Optimal counter exploiting ${bossName}'s ${primaryWeak} vulnerability.`,
      });
    }
  }

  // Ensure we have a balanced set of up to 8 visual counter cards across Mega, Shadow, and Budget tiers
  const selectedTemplates = candidateTemplates.slice(0, 8);
  const boostedTypesInWeather = WEATHER_BOOST_TYPES[activeWeather] || [];

  // Enrich each counter card with live PokeAPI sprite and typing in parallel
  const enrichedCounters = await Promise.all(
    selectedTemplates.map(async (tpl, idx): Promise<VisualRaidCounter> => {
      const counterPokeData = await fetchPokeApiPokemonData(tpl.baseSpeciesName || tpl.species);
      const resolvedId = counterPokeData?.id || tpl.pokeApiId || 384;
      const resolvedTypes =
        counterPokeData?.types?.length > 0
          ? counterPokeData.types.map((t: any) => capitalizeType(t.type?.name))
          : tpl.types;

      const cArt =
        counterPokeData?.sprites?.other?.['official-artwork']?.front_default ||
        getOfficialArtworkById(resolvedId, false);
      const cShiny =
        counterPokeData?.sprites?.other?.['official-artwork']?.front_shiny ||
        getOfficialArtworkById(resolvedId, true);

      const moveType = capitalizeType(tpl.chargedMoveType || resolvedTypes[0] || 'Normal');
      const pogoMult = effectivenessData.allMultipliersPogo[moveType] || 1.6;
      const vgcMult = effectivenessData.allMultipliersVgc[moveType] || 2;
      const isWeatherBoosted = boostedTypesInWeather.includes(moveType);

      // Scale effective DPS by super-effective multiplier & +20% active weather boost
      const multScale = pogoMult >= 2.5 ? 1.38 : pogoMult >= 1.5 ? 1.0 : 0.75;
      const weatherScale = isWeatherBoosted ? 1.2 : 1.0;
      const effectiveDps = Number((tpl.baseDps * multScale * weatherScale).toFixed(1));
      const effectiveTdo = Math.round(tpl.baseTdo * multScale * weatherScale);

      const dpsPercent = Math.min(100, Math.max(45, Math.round((effectiveDps / 42) * 100)));
      const tdoPercent = Math.min(100, Math.max(40, Math.round((effectiveTdo / 1250) * 100)));

      return {
        id: `${tpl.species.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${idx}`,
        species: tpl.species,
        baseSpeciesName: tpl.baseSpeciesName,
        pokeApiId: resolvedId,
        artworkUrl: cArt,
        shinyArtworkUrl: cShiny,
        types: resolvedTypes,
        tierCategory: tpl.tierCategory,
        dpsTierBadge: tpl.dpsTierBadge,
        fastMove: tpl.fastMove,
        fastMoveType: capitalizeType(tpl.fastMoveType),
        chargedMove: tpl.chargedMove,
        chargedMoveType: moveType,
        isEliteTm: tpl.isEliteTm,
        baseDps: tpl.baseDps,
        effectiveDps,
        baseTdo: tpl.baseTdo,
        effectiveTdo,
        dpsPercent,
        tdoPercent,
        typeMultiplierPogo: pogoMult >= 2.5 ? 2.56 : pogoMult >= 1.5 ? 1.6 : pogoMult,
        typeMultiplierVgc: vgcMult,
        isWeatherBoosted,
        note: tpl.note,
      };
    })
  );

  // Sort counters by effectiveDps descending so top counters always lead
  enrichedCounters.sort((a, b) => b.effectiveDps - a.effectiveDps);

  return {
    bossDisplayName: bossName,
    resolvedSlug: primarySlug,
    pokeApiId,
    artworkUrl,
    shinyArtworkUrl,
    types,
    baseStats,
    effectiveness: {
      doubleWeaknesses: effectivenessData.doubleWeaknesses,
      weaknesses: effectivenessData.weaknesses,
      resistances: effectivenessData.resistances,
      doubleResistances: effectivenessData.doubleResistances,
    },
    catchCp,
    counters: enrichedCounters,
    fetchedFromPokeApi,
  };
}
