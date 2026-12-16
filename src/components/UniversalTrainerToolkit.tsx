import React, { useState, useMemo } from 'react';
import {
  Shield,
  Zap,
  Sparkles,
  Scale,
  Users,
  Plus,
  Trash2,
  Download,
  Compass,
  Award,
  Flame,
  ArrowRight,
  CheckSquare
} from 'lucide-react';

export type PokemonType =
  | 'Normal'
  | 'Fire'
  | 'Water'
  | 'Electric'
  | 'Grass'
  | 'Ice'
  | 'Fighting'
  | 'Poison'
  | 'Ground'
  | 'Flying'
  | 'Psychic'
  | 'Bug'
  | 'Rock'
  | 'Ghost'
  | 'Dragon'
  | 'Dark'
  | 'Steel'
  | 'Fairy';

const ALL_TYPES: PokemonType[] = [
  'Normal', 'Fire', 'Water', 'Electric', 'Grass', 'Ice',
  'Fighting', 'Poison', 'Ground', 'Flying', 'Psychic', 'Bug',
  'Rock', 'Ghost', 'Dragon', 'Dark', 'Steel', 'Fairy'
];

const TYPE_STYLES: Record<PokemonType, { bg: string; border: string; text: string }> = {
  Normal: { bg: 'bg-stone-500/20', border: 'border-stone-400/40', text: 'text-stone-200' },
  Fire: { bg: 'bg-orange-500/20', border: 'border-orange-400/50', text: 'text-orange-300' },
  Water: { bg: 'bg-blue-500/20', border: 'border-blue-400/50', text: 'text-blue-300' },
  Electric: { bg: 'bg-yellow-400/20', border: 'border-yellow-400/50', text: 'text-yellow-300' },
  Grass: { bg: 'bg-emerald-500/20', border: 'border-emerald-400/50', text: 'text-emerald-300' },
  Ice: { bg: 'bg-cyan-400/20', border: 'border-cyan-400/50', text: 'text-cyan-200' },
  Fighting: { bg: 'bg-red-600/20', border: 'border-red-500/50', text: 'text-red-300' },
  Poison: { bg: 'bg-purple-500/20', border: 'border-purple-400/50', text: 'text-purple-300' },
  Ground: { bg: 'bg-amber-600/20', border: 'border-amber-500/50', text: 'text-amber-300' },
  Flying: { bg: 'bg-indigo-400/20', border: 'border-indigo-400/50', text: 'text-indigo-200' },
  Psychic: { bg: 'bg-pink-500/20', border: 'border-pink-400/50', text: 'text-pink-300' },
  Bug: { bg: 'bg-lime-500/20', border: 'border-lime-400/50', text: 'text-lime-300' },
  Rock: { bg: 'bg-yellow-700/25', border: 'border-yellow-600/50', text: 'text-yellow-200' },
  Ghost: { bg: 'bg-violet-600/20', border: 'border-violet-400/50', text: 'text-violet-300' },
  Dragon: { bg: 'bg-indigo-600/25', border: 'border-indigo-400/60', text: 'text-indigo-200' },
  Dark: { bg: 'bg-neutral-700/40', border: 'border-neutral-500/50', text: 'text-neutral-200' },
  Steel: { bg: 'bg-slate-400/20', border: 'border-slate-300/50', text: 'text-slate-200' },
  Fairy: { bg: 'bg-rose-400/20', border: 'border-rose-400/50', text: 'text-rose-200' },
};

const OFFENSIVE_CHART: Record<PokemonType, Partial<Record<PokemonType, number>>> = {
  Normal: { Rock: 0.5, Ghost: 0, Steel: 0.5 },
  Fire: { Fire: 0.5, Water: 0.5, Grass: 2, Ice: 2, Bug: 2, Rock: 0.5, Dragon: 0.5, Steel: 2 },
  Water: { Fire: 2, Water: 0.5, Grass: 0.5, Ground: 2, Rock: 2, Dragon: 0.5 },
  Electric: { Water: 2, Electric: 0.5, Grass: 0.5, Ground: 0, Flying: 2, Dragon: 0.5 },
  Grass: { Fire: 0.5, Water: 2, Grass: 0.5, Poison: 0.5, Ground: 2, Flying: 0.5, Bug: 0.5, Rock: 2, Dragon: 0.5, Steel: 0.5 },
  Ice: { Fire: 0.5, Water: 0.5, Grass: 2, Ice: 0.5, Ground: 2, Flying: 2, Dragon: 2, Steel: 0.5 },
  Fighting: { Normal: 2, Ice: 2, Poison: 0.5, Flying: 0.5, Psychic: 0.5, Bug: 0.5, Rock: 2, Ghost: 0, Dark: 2, Steel: 2, Fairy: 0.5 },
  Poison: { Grass: 2, Poison: 0.5, Ground: 0.5, Rock: 0.5, Ghost: 0.5, Steel: 0, Fairy: 2 },
  Ground: { Fire: 2, Electric: 2, Grass: 0.5, Poison: 2, Flying: 0, Bug: 0.5, Rock: 2, Steel: 2 },
  Flying: { Electric: 0.5, Grass: 2, Fighting: 2, Bug: 2, Rock: 0.5, Steel: 0.5 },
  Psychic: { Fighting: 2, Poison: 2, Psychic: 0.5, Dark: 0, Steel: 0.5 },
  Bug: { Fire: 0.5, Grass: 2, Fighting: 0.5, Poison: 0.5, Flying: 0.5, Psychic: 2, Ghost: 0.5, Dark: 2, Steel: 0.5, Fairy: 0.5 },
  Rock: { Fire: 2, Ice: 2, Fighting: 0.5, Ground: 0.5, Flying: 2, Bug: 2, Steel: 0.5 },
  Ghost: { Normal: 0, Psychic: 2, Ghost: 2, Dark: 0.5 },
  Dragon: { Dragon: 2, Steel: 0.5, Fairy: 0 },
  Dark: { Fighting: 0.5, Psychic: 2, Ghost: 2, Dark: 0.5, Fairy: 0.5 },
  Steel: { Fire: 0.5, Water: 0.5, Electric: 0.5, Ice: 2, Rock: 2, Steel: 0.5, Fairy: 2 },
  Fairy: { Fire: 0.5, Fighting: 2, Poison: 0.5, Dragon: 2, Dark: 2, Steel: 0.5 }
};

const POPULAR_TYPE_PRESETS: { name: string; primary: PokemonType; secondary: PokemonType | 'None'; role: string }[] = [
  { name: 'Charizard / Moltres', primary: 'Fire', secondary: 'Flying', role: 'Mega / Raid Boss' },
  { name: 'Garchomp / Primal Groudon', primary: 'Dragon', secondary: 'Ground', role: 'Master League & Raid' },
  { name: 'Lucario / Cobalion', primary: 'Fighting', secondary: 'Steel', role: 'Top Raid Attacker' },
  { name: 'Zacian (Crowned)', primary: 'Fairy', secondary: 'Steel', role: 'VGC & Master League' },
  { name: 'Gengar / Pecharunt', primary: 'Ghost', secondary: 'Poison', role: 'Glass Cannon' },
  { name: 'Rayquaza / Dragonite', primary: 'Dragon', secondary: 'Flying', role: 'Mega Raid Boss' },
  { name: 'Swampert / Quagsire', primary: 'Water', secondary: 'Ground', role: 'Great/Ultra League' },
  { name: 'Mewtwo / Alakazam', primary: 'Psychic', secondary: 'None', role: 'Shadow Raid Boss' }
];

interface RaidBossEntry {
  boss: string;
  tier: 'Tier 5 Legendary' | 'Mega Raid' | 'Shadow Raid' | 'Primal / Elite';
  types: PokemonType[];
  hundoLvl20: number;
  hundoLvl25: number;
  weatherBoost: string;
  topCounters: string;
}

const RAID_BOSS_HUNDO_DIRECTORY: RaidBossEntry[] = [
  {
    boss: 'Mewtwo (Shadow / Regular)',
    tier: 'Tier 5 Legendary',
    types: ['Psychic'],
    hundoLvl20: 2387,
    hundoLvl25: 2984,
    weatherBoost: 'Windy',
    topCounters: 'Dawn Wings Necrozma, Mega Tyranitar, Hydreigon, Chandelure'
  },
  {
    boss: 'Rayquaza (Mega)',
    tier: 'Mega Raid',
    types: ['Dragon', 'Flying'],
    hundoLvl20: 2191,
    hundoLvl25: 2739,
    weatherBoost: 'Windy',
    topCounters: 'Shadow Mamoswine, Galarian Darmanitan, Baxcalibur, Glaceon'
  },
  {
    boss: 'Kyogre (Primal)',
    tier: 'Primal / Elite',
    types: ['Water'],
    hundoLvl20: 2351,
    hundoLvl25: 2939,
    weatherBoost: 'Rainy',
    topCounters: 'Mega Sceptile, Kartana, Zekrom, Xurkitree, Zarude'
  },
  {
    boss: 'Groudon (Primal)',
    tier: 'Primal / Elite',
    types: ['Ground', 'Fire'],
    hundoLvl20: 2351,
    hundoLvl25: 2939,
    weatherBoost: 'Sunny / Clear',
    topCounters: 'Primal Kyogre, Mega Swampert, Shadow Feraligatr, Gyarados'
  },
  {
    boss: 'Dialga (Origin Forme)',
    tier: 'Tier 5 Legendary',
    types: ['Steel', 'Dragon'],
    hundoLvl20: 2337,
    hundoLvl25: 2921,
    weatherBoost: 'Snow / Windy',
    topCounters: 'Primal Groudon, Mega Lucario, Terrakion, Keldeo'
  },
  {
    boss: 'Palkia (Origin Forme)',
    tier: 'Tier 5 Legendary',
    types: ['Water', 'Dragon'],
    hundoLvl20: 2367,
    hundoLvl25: 2958,
    weatherBoost: 'Rainy / Windy',
    topCounters: 'Mega Rayquaza, Origin Dialga, Mega Gardevoir, Enamorus'
  },
  {
    boss: 'Necrozma (Dusk Mane / Dawn Wings)',
    tier: 'Tier 5 Legendary',
    types: ['Psychic', 'Steel'],
    hundoLvl20: 2104,
    hundoLvl25: 2630,
    weatherBoost: 'Windy / Snow',
    topCounters: 'Mega Tyranitar, Primal Groudon, Reshiram, Shadow Chandelure'
  },
  {
    boss: 'Lucario (Mega)',
    tier: 'Mega Raid',
    types: ['Fighting', 'Steel'],
    hundoLvl20: 1544,
    hundoLvl25: 1930,
    weatherBoost: 'Cloudy / Snow',
    topCounters: 'Primal Groudon, Mega Blaziken, Reshiram, Terrakion'
  }
];

interface TradeCardItem {
  id: string;
  name: string;
  set: string;
  basePriceUsd: number;
  condition: 'NM' | 'LP' | 'MP' | 'PSA 9' | 'PSA 10';
  qty: number;
}

const CONDITION_MULTIPLIERS: Record<TradeCardItem['condition'], { label: string; mult: number }> = {
  NM: { label: 'Raw Near Mint (1.0x)', mult: 1.0 },
  LP: { label: 'Lightly Played (0.82x)', mult: 0.82 },
  MP: { label: 'Moderately Played (0.65x)', mult: 0.65 },
  'PSA 9': { label: 'Graded PSA 9 (1.45x)', mult: 1.45 },
  'PSA 10': { label: 'Graded PSA 10 Gem (2.6x)', mult: 2.6 }
};

const POPULAR_TCG_PRESETS: { name: string; set: string; basePriceUsd: number }[] = [
  { name: 'Umbreon ex (Special Illustration Rare)', set: 'Prismatic Evolutions', basePriceUsd: 420 },
  { name: 'Charizard ex (SIR #199)', set: 'Scarlet & Violet 151', basePriceUsd: 185 },
  { name: 'Pikachu ex (Hyper Gold / SIR)', set: 'Surging Sparks', basePriceUsd: 240 },
  { name: 'Greninja ex (SIR #214)', set: 'Twilight Masquerade', basePriceUsd: 165 },
  { name: 'Giratina V (Alt Art)', set: 'Lost Origin', basePriceUsd: 340 },
  { name: 'Fezandipiti ex (Playable Staple)', set: 'Shrouded Fable', basePriceUsd: 14 },
  { name: 'Prime Catcher (ACE SPEC)', set: 'Temporal Forces', basePriceUsd: 18 },
  { name: 'Lugia V (Alt Art)', set: 'Silver Tempest', basePriceUsd: 195 }
];

interface UniversalTrainerToolkitProps {
  onApplyQuickEventPreset: (preset: {
    platform?: string;
    costFilter?: 'ALL' | 'FREE' | 'PAID';
    searchQuery?: string;
    label: string;
  }) => void;
  showToast: (msg: string) => void;
}

export const UniversalTrainerToolkit: React.FC<UniversalTrainerToolkitProps> = ({
  onApplyQuickEventPreset,
  showToast
}) => {
  const [activeTool, setActiveTool] = useState<'type-matrix' | 'pogo-calc' | 'tcg-ledger' | 'family-guide'>('type-matrix');

  // Tool 1: 18-Type Calculator State
  const [primaryType, setPrimaryType] = useState<PokemonType>('Dragon');
  const [secondaryType, setSecondaryType] = useState<PokemonType | 'None'>('Ground');

  // Tool 2: Pokémon GO Raid & Lucky Trade State
  const [raidSearch, setRaidSearch] = useState<string>('');
  const [friendshipTier, setFriendshipTier] = useState<'good' | 'great' | 'ultra' | 'best'>('best');
  const [tradeCategory, setTradeCategory] = useState<'standard' | 'registered-special' | 'unregistered-special'>('registered-special');
  const [grindHours, setGrindHours] = useState<number>(3);
  const [catchesPerHour, setCatchesPerHour] = useState<number>(120);
  const [eventXpMultiplier, setEventXpMultiplier] = useState<number>(3);
  const [useLuckyEgg, setUseLuckyEgg] = useState<boolean>(true);
  const [useStarPiece, setUseStarPiece] = useState<boolean>(true);

  // Tool 3: TCG Trade Ledger & Grading ROI State
  const [sideACards, setSideACards] = useState<TradeCardItem[]>([
    { id: 'a-1', name: 'Charizard ex (SIR #199)', set: 'SV 151', basePriceUsd: 185, condition: 'NM', qty: 1 }
  ]);
  const [sideBCards, setSideBCards] = useState<TradeCardItem[]>([
    { id: 'b-1', name: 'Greninja ex (SIR #214)', set: 'Twilight Masquerade', basePriceUsd: 165, condition: 'NM', qty: 1 },
    { id: 'b-2', name: 'Prime Catcher (ACE SPEC)', set: 'Temporal Forces', basePriceUsd: 18, condition: 'NM', qty: 1 }
  ]);
  const [newCardSide, setNewCardSide] = useState<'A' | 'B'>('A');
  const [newCardName, setNewCardName] = useState<string>('');
  const [newCardSet, setNewCardSet] = useState<string>('Scarlet & Violet');
  const [newCardPrice, setNewCardPrice] = useState<string>('25');
  const [newCardCondition, setNewCardCondition] = useState<TradeCardItem['condition']>('NM');

  // Grading ROI estimator state
  const [rawCardCost, setRawCardCost] = useState<number>(85);
  const [gradingServiceFee, setGradingServiceFee] = useState<number>(25);
  const [expectedPsa10Price, setExpectedPsa10Price] = useState<number>(240);

  // Tool 4: Family & Beginner Checklist State
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({
    'player-id': true,
    'sleeves': false,
    'trade-binder': false,
    'power-bank': true,
    'venue-checkin': false,
    'parent-guardian': false
  });

  // Compute defensive matchups for selected Primary + Secondary types
  const defensiveMatchups = useMemo(() => {
    const quadWeak: { type: PokemonType; mult: number }[] = [];
    const weak: { type: PokemonType; mult: number }[] = [];
    const neutral: { type: PokemonType; mult: number }[] = [];
    const resist: { type: PokemonType; mult: number }[] = [];
    const doubleResist: { type: PokemonType; mult: number }[] = [];
    const immune: { type: PokemonType; mult: number }[] = [];

    for (const atkType of ALL_TYPES) {
      const m1 = OFFENSIVE_CHART[atkType]?.[primaryType] ?? 1;
      const m2 =
        secondaryType !== 'None' && secondaryType !== primaryType
          ? OFFENSIVE_CHART[atkType]?.[secondaryType] ?? 1
          : 1;
      const total = m1 * m2;

      if (total === 0) immune.push({ type: atkType, mult: 0 });
      else if (total >= 4) quadWeak.push({ type: atkType, mult: 4 });
      else if (total >= 2) weak.push({ type: atkType, mult: 2 });
      else if (total <= 0.25) doubleResist.push({ type: atkType, mult: 0.25 });
      else if (total <= 0.5) resist.push({ type: atkType, mult: 0.5 });
      else neutral.push({ type: atkType, mult: 1 });
    }

    return { quadWeak, weak, neutral, resist, doubleResist, immune };
  }, [primaryType, secondaryType]);

  // Compute Stardust cost for Pokémon GO Trade
  const tradeDustCalculation = useMemo(() => {
    const baseTable: Record<typeof tradeCategory, Record<typeof friendshipTier, number>> = {
      standard: { good: 100, great: 100, ultra: 100, best: 100 },
      'registered-special': { good: 20000, great: 16000, ultra: 1600, best: 800 },
      'unregistered-special': { good: 1000000, great: 800000, ultra: 80000, best: 40000 }
    };
    const cost = baseTable[tradeCategory][friendshipTier];
    const maxCost = baseTable[tradeCategory].good;
    const saved = Math.max(0, maxCost - cost);
    const ivFloor =
      friendshipTier === 'best'
        ? '5/5/5 Standard (12/12/12 Lucky Friend)'
        : friendshipTier === 'ultra'
        ? '3/3/3 Standard (12/12/12 if Lucky)'
        : friendshipTier === 'great'
        ? '2/2/2 Standard'
        : '1/1/1 Standard';
    return { cost, saved, ivFloor };
  }, [friendshipTier, tradeCategory]);

  // Compute Community Day / Grind Yield
  const grindYield = useMemo(() => {
    const totalCatches = Math.max(1, grindHours * catchesPerHour);
    const baseXpPerCatch = 1100;
    const eggMult = useLuckyEgg ? 2 : 1;
    const totalXp = totalCatches * baseXpPerCatch * eventXpMultiplier * eggMult;

    const baseDustPerCatch = 125;
    const starPieceMult = useStarPiece ? 1.5 : 1;
    const totalDust = Math.round(totalCatches * baseDustPerCatch * starPieceMult * (eventXpMultiplier >= 3 ? 2 : 1));
    const expectedShinies = Math.max(1, Math.round(totalCatches / 25));

    return { totalCatches, totalXp, totalDust, expectedShinies };
  }, [grindHours, catchesPerHour, eventXpMultiplier, useLuckyEgg, useStarPiece]);

  // Compute TCG Trade Totals
  const tradeTotals = useMemo(() => {
    const sumA = sideACards.reduce(
      (acc, item) => acc + item.basePriceUsd * CONDITION_MULTIPLIERS[item.condition].mult * item.qty,
      0
    );
    const sumB = sideBCards.reduce(
      (acc, item) => acc + item.basePriceUsd * CONDITION_MULTIPLIERS[item.condition].mult * item.qty,
      0
    );
    const diff = sumB - sumA;
    const maxSide = Math.max(sumA, sumB, 1);
    const diffPct = Math.abs(diff / maxSide) * 100;
    const isFair = diffPct <= 8;
    return { sumA, sumB, diff, diffPct, isFair };
  }, [sideACards, sideBCards]);

  const handleAddTradeCard = (e: React.FormEvent) => {
    e.preventDefault();
    const price = parseFloat(newCardPrice);
    if (!newCardName.trim() || isNaN(price) || price <= 0) {
      showToast('Enter a valid card name and USD market price.');
      return;
    }
    const item: TradeCardItem = {
      id: `card-${Date.now()}`,
      name: newCardName.trim(),
      set: newCardSet.trim() || 'Promo / Set',
      basePriceUsd: price,
      condition: newCardCondition,
      qty: 1
    };
    if (newCardSide === 'A') {
      setSideACards(prev => [...prev, item]);
    } else {
      setSideBCards(prev => [...prev, item]);
    }
    setNewCardName('');
    showToast(`Added ${item.name} to Side ${newCardSide}!`);
  };

  const handleQuickAddPresetCard = (preset: { name: string; set: string; basePriceUsd: number }, side: 'A' | 'B') => {
    const item: TradeCardItem = {
      id: `preset-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: preset.name,
      set: preset.set,
      basePriceUsd: preset.basePriceUsd,
      condition: 'NM',
      qty: 1
    };
    if (side === 'A') setSideACards(prev => [...prev, item]);
    else setSideBCards(prev => [...prev, item]);
    showToast(`Added ${preset.name} ($${preset.basePriceUsd}) to Side ${side}`);
  };

  const handleExportTradeReceipt = () => {
    const lines = [
      '====================================================',
      '   TRAINERDEX VERIFIED TCG FAIR-TRADE RECEIPT       ',
      '====================================================',
      `Timestamp: ${new Date().toLocaleString()}`,
      '',
      '--- SIDE A (YOUR OFFER) ---',
      ...sideACards.map(
        c =>
          `• ${c.qty}x ${c.name} [${c.set}] (${c.condition}) = $${(
            c.basePriceUsd *
            CONDITION_MULTIPLIERS[c.condition].mult *
            c.qty
          ).toFixed(2)}`
      ),
      `SIDE A TOTAL: $${tradeTotals.sumA.toFixed(2)}`,
      '',
      '--- SIDE B (PARTNER OFFER) ---',
      ...sideBCards.map(
        c =>
          `• ${c.qty}x ${c.name} [${c.set}] (${c.condition}) = $${(
            c.basePriceUsd *
            CONDITION_MULTIPLIERS[c.condition].mult *
            c.qty
          ).toFixed(2)}`
      ),
      `SIDE B TOTAL: $${tradeTotals.sumB.toFixed(2)}`,
      '',
      `NET DIFFERENTIAL: $${Math.abs(tradeTotals.diff).toFixed(2)} (${tradeTotals.diffPct.toFixed(1)}% variance)`,
      `VERDICT: ${
        tradeTotals.isFair
          ? 'FAIR & BALANCED TRADE (WITHIN 8% TOLERANCE)'
          : tradeTotals.diff > 0
          ? 'FAVORS SIDE A (PARTNER OVERPAYING)'
          : 'FAVORS SIDE B (YOU ARE OVERPAYING)'
      }`,
      '===================================================='
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `trainerdex_tcg_trade_${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Downloaded TCG Trade Ledger Receipt!');
  };

  const filteredRaidBosses = useMemo(() => {
    if (!raidSearch.trim()) return RAID_BOSS_HUNDO_DIRECTORY;
    const q = raidSearch.toLowerCase();
    return RAID_BOSS_HUNDO_DIRECTORY.filter(
      r =>
        r.boss.toLowerCase().includes(q) ||
        r.types.some(t => t.toLowerCase().includes(q)) ||
        r.topCounters.toLowerCase().includes(q)
    );
  }, [raidSearch]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-5 bg-gradient-to-br from-slate-900 via-[#13141a] to-slate-950 border border-yellow-400/30 rounded-2xl shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                ⚡ ZERO-TOKEN INSTANT ENGINE
              </span>
              <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-yellow-400/15 text-yellow-300 border border-yellow-400/30">
                ALL PLAYER PERSONAS
              </span>
            </div>
            <h2
              className="text-xl sm:text-2xl font-extrabold text-slate-100 tracking-tight"
              style={{ fontFamily: 'Syne, sans-serif' }}
            >
              Universal Trainer Utility &amp; Collector Hub
            </h2>
            <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">
              Built for the entire Pokémon community—casual battlers checking type weaknesses, Pokémon GO commuters looking up 100% Hundo Raid CPs, TCG collectors balancing card trades, and parents planning safe family league weekends.
            </p>
          </div>

          <div className="bg-slate-950/90 border border-slate-800 rounded-xl px-3.5 py-2.5 text-right font-mono shrink-0">
            <span className="text-[9px] text-slate-500 uppercase block">Offline Speed</span>
            <span className="text-sm font-black text-emerald-400 tabular-nums">0.0ms • 0 AI Credits</span>
          </div>
        </div>

        {/* 4-Pillar Navigation Tabs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 mt-5 pt-4 border-t border-slate-800/80">
          {[
            {
              id: 'type-matrix',
              title: '18-Type Weakness Matrix',
              subtitle: 'Instant Dual-Type Counters',
              icon: <Shield className="w-4 h-4 text-yellow-400" />
            },
            {
              id: 'pogo-calc',
              title: 'GO Raid CP & Lucky Trade',
              subtitle: 'Hundo CPs, Dust & XP Yield',
              icon: <Zap className="w-4 h-4 text-blue-400" />
            },
            {
              id: 'tcg-ledger',
              title: 'TCG Trade & Grading Calc',
              subtitle: 'Fair-Trade & PSA 10 ROI',
              icon: <Scale className="w-4 h-4 text-emerald-400" />
            },
            {
              id: 'family-guide',
              title: 'Family & Beginner Hub',
              subtitle: 'Free Leagues & Safety Guide',
              icon: <Users className="w-4 h-4 text-purple-400" />
            }
          ].map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTool(tab.id as any)}
              className={`p-3 rounded-xl border text-left transition cursor-pointer flex items-start gap-2.5 ${
                activeTool === tab.id
                  ? 'bg-yellow-400/15 border-yellow-400 text-slate-100 shadow-lg shadow-yellow-500/10'
                  : 'bg-slate-950/80 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
              }`}
            >
              <div className="p-2 bg-slate-900 rounded-lg border border-slate-800 shrink-0 mt-0.5">
                {tab.icon}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-black truncate">{tab.title}</div>
                <div className="text-[10px] font-mono text-slate-400 truncate mt-0.5">{tab.subtitle}</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* =================================================================== */}
      {/* TOOL 1: 18-TYPE INTERACTIVE WEAKNESS & DUAL-TYPE COVERAGE MATRIX    */}
      {/* =================================================================== */}
      {activeTool === 'type-matrix' && (
        <div className="space-y-5">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="text-xs font-mono uppercase text-slate-400 font-bold">
                Quick-Load Popular Raid &amp; Meta Type Combinations:
              </span>
              <span className="text-[10px] font-mono text-yellow-400">
                Select any 1 or 2 Defending Types below
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {POPULAR_TYPE_PRESETS.map(preset => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => {
                    setPrimaryType(preset.primary);
                    setSecondaryType(preset.secondary);
                    showToast(`Loaded ${preset.name} (${preset.primary}${preset.secondary !== 'None' ? `/${preset.secondary}` : ''})`);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-yellow-400/50 text-xs font-mono text-slate-200 transition cursor-pointer flex items-center gap-1.5"
                >
                  <span className="font-bold text-yellow-400">{preset.name}</span>
                  <span className="text-[10px] text-slate-400">
                    [{preset.primary}{preset.secondary !== 'None' ? `/${preset.secondary}` : ''}]
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold uppercase text-slate-300">
                  1. Primary Defending Type
                </span>
                <span className={`text-xs font-mono font-black px-2.5 py-0.5 rounded border ${TYPE_STYLES[primaryType].bg} ${TYPE_STYLES[primaryType].border} ${TYPE_STYLES[primaryType].text}`}>
                  {primaryType.toUpperCase()}
                </span>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                {ALL_TYPES.map(t => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setPrimaryType(t)}
                    className={`py-1.5 px-2 rounded-lg border text-[11px] font-mono font-bold transition cursor-pointer ${
                      primaryType === t
                        ? `${TYPE_STYLES[t].bg} ${TYPE_STYLES[t].border} ${TYPE_STYLES[t].text} ring-2 ring-yellow-400`
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold uppercase text-slate-300">
                  2. Secondary Defending Type (Optional)
                </span>
                <button
                  type="button"
                  onClick={() => setSecondaryType('None')}
                  className={`text-[10px] font-mono px-2.5 py-0.5 rounded border cursor-pointer ${
                    secondaryType === 'None'
                      ? 'bg-yellow-400 text-slate-950 border-yellow-400 font-black'
                      : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                  }`}
                >
                  Single-Type Only (None)
                </button>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                {ALL_TYPES.map(t => (
                  <button
                    key={t}
                    type="button"
                    disabled={t === primaryType}
                    onClick={() => setSecondaryType(t)}
                    className={`py-1.5 px-2 rounded-lg border text-[11px] font-mono font-bold transition cursor-pointer disabled:opacity-30 ${
                      secondaryType === t
                        ? `${TYPE_STYLES[t].bg} ${TYPE_STYLES[t].border} ${TYPE_STYLES[t].text} ring-2 ring-yellow-400`
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Flame className="w-5 h-5 text-yellow-400" />
                <h3 className="text-base font-black text-slate-100 font-mono">
                  Defensive Vulnerability &amp; Counter Report:{' '}
                  <span className="text-yellow-400">
                    {primaryType}
                    {secondaryType !== 'None' && secondaryType !== primaryType ? ` / ${secondaryType}` : ''}
                  </span>
                </h3>
              </div>
              <span className="text-xs font-mono text-slate-400 tabular-nums">
                {defensiveMatchups.quadWeak.length + defensiveMatchups.weak.length} Weaknesses •{' '}
                {defensiveMatchups.resist.length + defensiveMatchups.doubleResist.length + defensiveMatchups.immune.length} Resistances/Immunities
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-rose-950/30 border border-rose-500/40 space-y-2">
                <div className="flex items-center justify-between font-mono">
                  <span className="text-xs font-black text-rose-300 uppercase">4.0x Critical Weakness</span>
                  <span className="text-xs font-bold text-rose-400 tabular-nums">[{defensiveMatchups.quadWeak.length}]</span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Bring these attack types first—deals quadruple super-effective damage!
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {defensiveMatchups.quadWeak.length === 0 ? (
                    <span className="text-xs font-mono text-slate-500">None (No 4x weakness)</span>
                  ) : (
                    defensiveMatchups.quadWeak.map(item => (
                      <span
                        key={item.type}
                        className={`px-2.5 py-1 rounded-lg border text-xs font-mono font-black ${TYPE_STYLES[item.type].bg} ${TYPE_STYLES[item.type].border} ${TYPE_STYLES[item.type].text}`}
                      >
                        {item.type} (4x)
                      </span>
                    ))
                  )}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-amber-950/25 border border-amber-500/40 space-y-2">
                <div className="flex items-center justify-between font-mono">
                  <span className="text-xs font-black text-amber-300 uppercase">2.0x Super Effective</span>
                  <span className="text-xs font-bold text-amber-400 tabular-nums">[{defensiveMatchups.weak.length}]</span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Reliable raid &amp; gym counters that deal double damage.
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {defensiveMatchups.weak.length === 0 ? (
                    <span className="text-xs font-mono text-slate-500">None</span>
                  ) : (
                    defensiveMatchups.weak.map(item => (
                      <span
                        key={item.type}
                        className={`px-2.5 py-1 rounded-lg border text-xs font-mono font-bold ${TYPE_STYLES[item.type].bg} ${TYPE_STYLES[item.type].border} ${TYPE_STYLES[item.type].text}`}
                      >
                        {item.type} (2x)
                      </span>
                    ))
                  )}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-emerald-950/25 border border-emerald-500/40 space-y-2">
                <div className="flex items-center justify-between font-mono">
                  <span className="text-xs font-black text-emerald-300 uppercase">Resistances &amp; Immunities</span>
                  <span className="text-xs font-bold text-emerald-400 tabular-nums">
                    [{defensiveMatchups.immune.length + defensiveMatchups.doubleResist.length + defensiveMatchups.resist.length}]
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Avoid using these attack types against this Pokémon.
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {defensiveMatchups.immune.map(item => (
                    <span
                      key={item.type}
                      className="px-2.5 py-1 rounded-lg border border-purple-400/50 bg-purple-500/20 text-purple-200 text-xs font-mono font-black"
                    >
                      {item.type} (0x Immune)
                    </span>
                  ))}
                  {defensiveMatchups.doubleResist.map(item => (
                    <span
                      key={item.type}
                      className="px-2.5 py-1 rounded-lg border border-emerald-400/50 bg-emerald-500/20 text-emerald-200 text-xs font-mono font-bold"
                    >
                      {item.type} (0.25x)
                    </span>
                  ))}
                  {defensiveMatchups.resist.map(item => (
                    <span
                      key={item.type}
                      className="px-2.5 py-1 rounded-lg border border-slate-700 bg-slate-950 text-slate-300 text-xs font-mono"
                    >
                      {item.type} (0.5x)
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TOOL 2: POKÉMON GO RAID HUNDO CP, LUCKY TRADE & XP PLANNER          */}
      {/* =================================================================== */}
      {activeTool === 'pogo-calc' && (
        <div className="space-y-5">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-black text-slate-100 font-mono flex items-center gap-2">
                  <Zap className="w-4 h-4 text-yellow-400" />
                  <span>100% IV (Hundo) Raid Catch CP Quick-Reference</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Memorize or check the exact Level 20 (Standard) and Level 25 (Weather Boosted) CPs before throwing your Premier Balls.
                </p>
              </div>
              <input
                type="text"
                placeholder="Filter boss or type (e.g. Rayquaza, Dragon)..."
                value={raidSearch}
                onChange={e => setRaidSearch(e.target.value)}
                className="w-full sm:w-64 bg-slate-950 border border-slate-800 focus:border-yellow-400 rounded-xl px-3 py-2 text-xs text-slate-100 font-mono outline-none"
              />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse font-mono text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-[10px] uppercase text-slate-400">
                    <th className="py-2.5 px-3">Raid Boss</th>
                    <th className="py-2.5 px-3">Typing</th>
                    <th className="py-2.5 px-3 text-right">Lvl 20 Hundo CP</th>
                    <th className="py-2.5 px-3 text-right">Lvl 25 Weather CP</th>
                    <th className="py-2.5 px-3">Boost Weather</th>
                    <th className="py-2.5 px-3">Best Counters</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredRaidBosses.map(boss => (
                    <tr key={boss.boss} className="hover:bg-slate-950/60 transition">
                      <td className="py-3 px-3 font-bold text-slate-100">
                        <div>{boss.boss}</div>
                        <span className="text-[10px] text-slate-500 font-normal">{boss.tier}</span>
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex flex-wrap gap-1">
                          {boss.types.map(t => (
                            <span
                              key={t}
                              className={`px-2 py-0.5 rounded text-[10px] border ${TYPE_STYLES[t].bg} ${TYPE_STYLES[t].border} ${TYPE_STYLES[t].text}`}
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-right font-black text-emerald-400 tabular-nums text-sm">
                        {boss.hundoLvl20} CP
                      </td>
                      <td className="py-3 px-3 text-right font-black text-yellow-400 tabular-nums text-sm">
                        {boss.hundoLvl25} CP
                      </td>
                      <td className="py-3 px-3 text-slate-300">{boss.weatherBoost}</td>
                      <td className="py-3 px-3 text-slate-400 text-[11px] max-w-xs">{boss.topCounters}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
              <h4 className="text-sm font-black text-slate-100 font-mono uppercase flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-yellow-400" />
                <span>Special &amp; Lucky Trade Stardust Estimator</span>
              </h4>

              <div className="space-y-3">
                <div>
                  <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1.5">
                    Friendship Level with Trading Partner
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {[
                      { id: 'good', label: 'Good (1 Day)' },
                      { id: 'great', label: 'Great (7 Days)' },
                      { id: 'ultra', label: 'Ultra (30 Days)' },
                      { id: 'best', label: 'Best (90 Days)' }
                    ].map(f => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setFriendshipTier(f.id as any)}
                        className={`py-2 px-2.5 rounded-lg border text-xs font-mono font-bold transition cursor-pointer ${
                          friendshipTier === f.id
                            ? 'bg-yellow-400 text-slate-950 border-yellow-400'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1.5">
                    Pokémon Trade Classification
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                    {[
                      { id: 'standard', label: 'Standard Pokédex' },
                      { id: 'registered-special', label: 'Registered Shiny/Legend' },
                      { id: 'unregistered-special', label: 'Unregistered Shiny/Legend' }
                    ].map(c => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setTradeCategory(c.id as any)}
                        className={`py-2 px-2.5 rounded-lg border text-[11px] font-mono font-bold transition cursor-pointer ${
                          tradeCategory === c.id
                            ? 'bg-blue-500/20 text-blue-300 border-blue-400'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        {c.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 grid grid-cols-2 gap-3 font-mono">
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase block">Required Stardust</span>
                    <span className="text-lg font-black text-yellow-400 tabular-nums">
                      {tradeDustCalculation.cost.toLocaleString()} Dust
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase block">Friendship Savings</span>
                    <span className="text-lg font-black text-emerald-400 tabular-nums">
                      -{tradeDustCalculation.saved.toLocaleString()} Dust
                    </span>
                  </div>
                  <div className="col-span-2 pt-2 border-t border-slate-900 text-[11px] text-slate-300">
                    <strong>IV Floor Guarantee:</strong> {tradeDustCalculation.ivFloor}
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
              <h4 className="text-sm font-black text-slate-100 font-mono uppercase flex items-center gap-2">
                <Award className="w-4 h-4 text-emerald-400" />
                <span>Community Day XP &amp; Stardust Yield Planner</span>
              </h4>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 font-mono text-xs">
                <div>
                  <label className="block text-[10px] text-slate-400 uppercase mb-1">Hours Played</label>
                  <input
                    type="number"
                    min={1}
                    max={12}
                    value={grindHours}
                    onChange={e => setGrindHours(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-slate-100 tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 uppercase mb-1">Catches / Hr</label>
                  <input
                    type="number"
                    min={10}
                    max={400}
                    value={catchesPerHour}
                    onChange={e => setCatchesPerHour(Math.max(10, Number(e.target.value) || 60))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-slate-100 tabular-nums"
                  />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-[10px] text-slate-400 uppercase mb-1">Event Bonus</label>
                  <select
                    value={eventXpMultiplier}
                    onChange={e => setEventXpMultiplier(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-100"
                  >
                    <option value={1}>1x Standard</option>
                    <option value={2}>2x Bonus</option>
                    <option value={3}>3x Comm Day</option>
                    <option value={4}>4x Ultra Unlock</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-3 font-mono text-xs">
                <label className="flex items-center gap-2 cursor-pointer text-slate-300">
                  <input
                    type="checkbox"
                    checked={useLuckyEgg}
                    onChange={e => setUseLuckyEgg(e.target.checked)}
                    className="accent-yellow-400"
                  />
                  <span>Lucky Egg (2x XP)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-slate-300">
                  <input
                    type="checkbox"
                    checked={useStarPiece}
                    onChange={e => setUseStarPiece(e.target.checked)}
                    className="accent-yellow-400"
                  />
                  <span>Star Piece (1.5x Dust)</span>
                </label>
              </div>

              <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 grid grid-cols-3 gap-2 font-mono text-center">
                <div>
                  <span className="text-[10px] text-slate-500 uppercase block">Projected XP</span>
                  <span className="text-sm sm:text-base font-black text-emerald-400 tabular-nums">
                    +{grindYield.totalXp.toLocaleString()}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 uppercase block">Stardust Gained</span>
                  <span className="text-sm sm:text-base font-black text-yellow-400 tabular-nums">
                    +{grindYield.totalDust.toLocaleString()}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 uppercase block">Est. Shinies</span>
                  <span className="text-sm sm:text-base font-black text-purple-300 tabular-nums">
                    ~{grindYield.expectedShinies} Shiny
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TOOL 3: TCG COLLECTOR FAIR-TRADE LEDGER & GRADING ROI ESTIMATOR     */}
      {/* =================================================================== */}
      {activeTool === 'tcg-ledger' && (
        <div className="space-y-5">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="text-xs font-mono font-bold uppercase text-slate-300">
                One-Click Add Popular TCG Chase &amp; Meta Staples:
              </span>
              <button
                type="button"
                onClick={handleExportTradeReceipt}
                className="px-3 py-1.5 bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-mono font-black text-xs rounded-lg transition flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Trade Receipt (.TXT)</span>
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              {POPULAR_TCG_PRESETS.map(card => (
                <div
                  key={card.name}
                  className="p-2.5 bg-slate-950 border border-slate-800 rounded-xl flex flex-col justify-between gap-2"
                >
                  <div>
                    <div className="text-xs font-bold text-slate-100 leading-snug">{card.name}</div>
                    <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 mt-1">
                      <span>{card.set}</span>
                      <span className="text-emerald-400 font-bold tabular-nums">${card.basePriceUsd}</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => handleQuickAddPresetCard(card, 'A')}
                      className="py-1 bg-blue-500/15 hover:bg-blue-500/25 text-blue-300 border border-blue-500/30 rounded text-[10px] font-mono font-bold cursor-pointer"
                    >
                      + Your Side A
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickAddPresetCard(card, 'B')}
                      className="py-1 bg-purple-500/15 hover:bg-purple-500/25 text-purple-300 border border-purple-500/30 rounded text-[10px] font-mono font-bold cursor-pointer"
                    >
                      + Partner Side B
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-slate-900 border border-blue-500/30 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2.5 font-mono">
                <span className="text-xs font-black uppercase text-blue-300">Side A — Your Cards Offered</span>
                <span className="text-base font-black text-slate-100 tabular-nums">
                  ${tradeTotals.sumA.toFixed(2)}
                </span>
              </div>
              <div className="space-y-2">
                {sideACards.length === 0 ? (
                  <p className="text-xs font-mono text-slate-500 py-4 text-center">No cards added to Side A yet.</p>
                ) : (
                  sideACards.map(item => (
                    <div
                      key={item.id}
                      className="p-2.5 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-between gap-2 text-xs font-mono"
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-slate-100 truncate">{item.name}</div>
                        <div className="text-[10px] text-slate-400">
                          {item.set} • Base ${item.basePriceUsd}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <select
                          value={item.condition}
                          onChange={e => {
                            const val = e.target.value as TradeCardItem['condition'];
                            setSideACards(prev =>
                              prev.map(c => (c.id === item.id ? { ...c, condition: val } : c))
                            );
                          }}
                          className="bg-slate-900 border border-slate-700 rounded px-1.5 py-1 text-[10px] text-slate-200"
                        >
                          <option value="NM">NM (1x)</option>
                          <option value="LP">LP (0.82x)</option>
                          <option value="MP">MP (0.65x)</option>
                          <option value="PSA 9">PSA 9 (1.45x)</option>
                          <option value="PSA 10">PSA 10 (2.6x)</option>
                        </select>
                        <span className="font-black text-blue-300 tabular-nums w-16 text-right">
                          ${(item.basePriceUsd * CONDITION_MULTIPLIERS[item.condition].mult * item.qty).toFixed(2)}
                        </span>
                        <button
                          type="button"
                          onClick={() => setSideACards(prev => prev.filter(c => c.id !== item.id))}
                          className="text-slate-500 hover:text-rose-400 p-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="bg-slate-900 border border-purple-500/30 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2.5 font-mono">
                <span className="text-xs font-black uppercase text-purple-300">Side B — Partner Cards Offered</span>
                <span className="text-base font-black text-slate-100 tabular-nums">
                  ${tradeTotals.sumB.toFixed(2)}
                </span>
              </div>
              <div className="space-y-2">
                {sideBCards.length === 0 ? (
                  <p className="text-xs font-mono text-slate-500 py-4 text-center">No cards added to Side B yet.</p>
                ) : (
                  sideBCards.map(item => (
                    <div
                      key={item.id}
                      className="p-2.5 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-between gap-2 text-xs font-mono"
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-slate-100 truncate">{item.name}</div>
                        <div className="text-[10px] text-slate-400">
                          {item.set} • Base ${item.basePriceUsd}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <select
                          value={item.condition}
                          onChange={e => {
                            const val = e.target.value as TradeCardItem['condition'];
                            setSideBCards(prev =>
                              prev.map(c => (c.id === item.id ? { ...c, condition: val } : c))
                            );
                          }}
                          className="bg-slate-900 border border-slate-700 rounded px-1.5 py-1 text-[10px] text-slate-200"
                        >
                          <option value="NM">NM (1x)</option>
                          <option value="LP">LP (0.82x)</option>
                          <option value="MP">MP (0.65x)</option>
                          <option value="PSA 9">PSA 9 (1.45x)</option>
                          <option value="PSA 10">PSA 10 (2.6x)</option>
                        </select>
                        <span className="font-black text-purple-300 tabular-nums w-16 text-right">
                          ${(item.basePriceUsd * CONDITION_MULTIPLIERS[item.condition].mult * item.qty).toFixed(2)}
                        </span>
                        <button
                          type="button"
                          onClick={() => setSideBCards(prev => prev.filter(c => c.id !== item.id))}
                          className="text-slate-500 hover:text-rose-400 p-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div
              className={`p-5 rounded-2xl border flex flex-col justify-between space-y-3 ${
                tradeTotals.isFair
                  ? 'bg-emerald-950/30 border-emerald-500/40'
                  : 'bg-amber-950/30 border-amber-500/40'
              }`}
            >
              <div className="flex items-center justify-between font-mono">
                <span className="text-xs font-black uppercase tracking-wider text-slate-200">
                  Trade Balance Verdict
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded text-xs font-black ${
                    tradeTotals.isFair
                      ? 'bg-emerald-400 text-slate-950'
                      : 'bg-amber-400 text-slate-950'
                  }`}
                >
                  {tradeTotals.isFair ? '✓ FAIR TRADE (≤8% GAP)' : '⚠️ VALUE IMBALANCE'}
                </span>
              </div>

              <div className="text-sm font-mono text-slate-200">
                Value Difference:{' '}
                <strong className="text-yellow-400 tabular-nums">
                  ${Math.abs(tradeTotals.diff).toFixed(2)} ({tradeTotals.diffPct.toFixed(1)}%)
                </strong>
                <p className="text-xs text-slate-400 mt-1">
                  {tradeTotals.isFair
                    ? 'Both binders are within standard community fair-trade tolerance. Safe to shake hands!'
                    : tradeTotals.diff > 0
                    ? `Partner (Side B) is offering $${tradeTotals.diff.toFixed(2)} more value than Side A.`
                    : `You (Side A) are offering $${Math.abs(tradeTotals.diff).toFixed(2)} more value than Side B. Ask for a throw-in card to balance!`}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-800/80 space-y-2 font-mono">
                <span className="text-[10px] uppercase text-yellow-400 font-bold block">
                  PSA Grading Profit / ROI Quick-Check
                </span>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <label className="text-[9px] text-slate-400 block">Raw Card ($)</label>
                    <input
                      type="number"
                      value={rawCardCost}
                      onChange={e => setRawCardCost(Number(e.target.value) || 0)}
                      className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-100 tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] text-slate-400 block">Grading Fee ($)</label>
                    <input
                      type="number"
                      value={gradingServiceFee}
                      onChange={e => setGradingServiceFee(Number(e.target.value) || 0)}
                      className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-100 tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] text-slate-400 block">PSA 10 Comp ($)</label>
                    <input
                      type="number"
                      value={expectedPsa10Price}
                      onChange={e => setExpectedPsa10Price(Number(e.target.value) || 0)}
                      className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-100 tabular-nums"
                    />
                  </div>
                </div>
                <div className="text-[11px] text-slate-300 flex items-center justify-between pt-1">
                  <span>All-In Cost: <strong className="tabular-nums">${(rawCardCost + gradingServiceFee).toFixed(2)}</strong></span>
                  <span className="text-emerald-400 font-bold tabular-nums">
                    PSA 10 Net Profit: +${(expectedPsa10Price - rawCardCost - gradingServiceFee).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            <form
              onSubmit={handleAddTradeCard}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 font-mono"
            >
              <h4 className="text-xs font-black uppercase text-slate-200">
                + Add Custom Card to Trade Binder
              </h4>
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">Target Side</label>
                  <select
                    value={newCardSide}
                    onChange={e => setNewCardSide(e.target.value as 'A' | 'B')}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-100"
                  >
                    <option value="A">Side A (Your Offer)</option>
                    <option value="B">Side B (Partner Offer)</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">Condition / Grade</label>
                  <select
                    value={newCardCondition}
                    onChange={e => setNewCardCondition(e.target.value as TradeCardItem['condition'])}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-100"
                  >
                    <option value="NM">Near Mint (1.0x)</option>
                    <option value="LP">Lightly Played (0.82x)</option>
                    <option value="MP">Moderately Played (0.65x)</option>
                    <option value="PSA 9">PSA 9 Mint (1.45x)</option>
                    <option value="PSA 10">PSA 10 Gem Mint (2.6x)</option>
                  </select>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="text-[10px] text-slate-400 block mb-1">Card Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Rayquaza VMAX Alt"
                    value={newCardName}
                    onChange={e => setNewCardName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-100"
                  />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="text-[10px] text-slate-400 block mb-1">Raw Market Value ($ USD)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={newCardPrice}
                    onChange={e => setNewCardPrice(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-100 tabular-nums"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-2.5 bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-black text-xs uppercase rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Card to Side {newCardSide}</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TOOL 4: FAMILY, CASUAL & BEGINNER QUICK-START EVENT FINDER          */}
      {/* =================================================================== */}
      {activeTool === 'family-guide' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
              <div>
                <h3 className="text-base font-black text-slate-100 font-mono flex items-center gap-2">
                  <Compass className="w-4 h-4 text-yellow-400" />
                  <span>One-Click Event Finder by Player Persona</span>
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Don&apos;t want to configure complex filters? Tap your style below to jump directly to matching events on the 24-month calendar.
                </p>
              </div>

              <div className="space-y-2.5">
                {[
                  {
                    title: '👨‍👩‍👧‍👦 Family & Kids Free Weekend Meetups',
                    desc: '100% Free admission community events, Junior division leagues, and promo giveaways.',
                    preset: { platform: 'ALL', costFilter: 'FREE' as const, searchQuery: '', label: 'Free Family & Community Events' }
                  },
                  {
                    title: '🃏 Casual TCG Trade Nights & Pre-Releases',
                    desc: 'Local card shop trade tables, beginner deck clinics, and Scarlet & Violet / Mega Evolution prereleases.',
                    preset: { platform: 'TCG', costFilter: 'ALL' as const, searchQuery: '', label: 'Pokémon TCG Local Leagues & Trade Nights' }
                  },
                  {
                    title: '📱 Pokémon GO Park Raid Trains & Community Days',
                    desc: 'Public city parks, botanical gardens, and downtown 20-player raid hours.',
                    preset: { platform: 'Pokémon GO', costFilter: 'FREE' as const, searchQuery: '', label: 'Free Pokémon GO Park Meetups' }
                  },
                  {
                    title: '🎮 Nintendo Switch VGC & Console Tournaments',
                    desc: 'Sanctioned Regulation Set console battles and regional championship qualifiers.',
                    preset: { platform: 'Console / VGC', costFilter: 'ALL' as const, searchQuery: '', label: 'Console & VGC Championships' }
                  }
                ].map(item => (
                  <button
                    key={item.title}
                    type="button"
                    onClick={() => onApplyQuickEventPreset(item.preset)}
                    className="w-full p-3.5 bg-slate-950 hover:bg-slate-900 border border-slate-800 hover:border-yellow-400/50 rounded-xl text-left transition cursor-pointer flex items-center justify-between gap-3 group"
                  >
                    <div>
                      <div className="text-xs font-black text-slate-100 group-hover:text-yellow-400 transition">
                        {item.title}
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">{item.desc}</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-yellow-400 shrink-0" />
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
              <div>
                <h3 className="text-base font-black text-slate-100 font-mono flex items-center gap-2">
                  <CheckSquare className="w-4 h-4 text-emerald-400" />
                  <span>First-Timer &amp; Parent Event Readiness Checklist</span>
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Everything you or your child need before walking into your first Local Game Store league or park Community Day.
                </p>
              </div>

              <div className="space-y-2">
                {[
                  {
                    id: 'player-id',
                    title: 'Play! Pokémon Player ID Number',
                    desc: 'Free to generate at pokemon.com or at the store counter so you earn Championship Points and Play! packs.'
                  },
                  {
                    id: 'sleeves',
                    title: '60-Card Deck in Opaque Matte Sleeves (Plus 4–5 Spare Sleeves)',
                    desc: 'Required for TCG events so card backs are uniform and free of markings.'
                  },
                  {
                    id: 'trade-binder',
                    title: 'Clear Value Labels on Your Trade Binder',
                    desc: 'Use the TCG Trade Ledger tab above before agreeing to high-value trades with strangers.'
                  },
                  {
                    id: 'power-bank',
                    title: '10,000mAh+ USB-C Power Bank & Charging Cable',
                    desc: 'Essential for 3-hour Pokémon GO Community Days and RK9 online pair check-ins.'
                  },
                  {
                    id: 'venue-checkin',
                    title: 'Arrive 25 Minutes Before Round 1 Pairings',
                    desc: 'Gives tournament judges time to verify your decklist or register Junior/Senior division players.'
                  },
                  {
                    id: 'parent-guardian',
                    title: 'Parent / Guardian On-Site Check for Junior Division (Under 13)',
                    desc: 'Official Play! Pokémon leagues require a parent or guardian to remain on premises for Junior trainers.'
                  }
                ].map(chk => {
                  const isDone = Boolean(checkedItems[chk.id]);
                  return (
                    <div
                      key={chk.id}
                      onClick={() => setCheckedItems(prev => ({ ...prev, [chk.id]: !prev[chk.id] }))}
                      className={`p-3 rounded-xl border transition cursor-pointer flex items-start gap-3 ${
                        isDone
                          ? 'bg-emerald-950/20 border-emerald-500/40 text-slate-100'
                          : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isDone}
                        onChange={() => {}}
                        className="mt-0.5 accent-emerald-400"
                      />
                      <div>
                        <div className={`text-xs font-bold ${isDone ? 'text-emerald-300 line-through' : 'text-slate-100'}`}>
                          {chk.title}
                        </div>
                        <p className="text-[11px] text-slate-400 mt-0.5">{chk.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
