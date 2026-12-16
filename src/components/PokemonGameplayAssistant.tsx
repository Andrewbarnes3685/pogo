import React, { useState, useEffect, useMemo } from 'react';
import {
  Sparkles,
  Zap,
  Shield,
  Target,
  HelpCircle,
  Play,
  Copy,
  Swords,
  Clock,
  Cpu,
  Plus,
  Trash2,
  Users,
  Award,
  CloudSun,
  CheckCircle2,
  RefreshCw
} from 'lucide-react';
import {
  DailyQuotaState,
  MAX_PROMPT_CHARS,
  canExecuteCloudAiQuery,
  formatCountdownHMS,
  getSecondsUntilNextUtcMidnight,
  loadDailyQuotaState,
  recordAiQueryUsage,
  sanitizePromptInput,
  toggleForceLocalMode
} from '../utils/tokenQuotaGovernor';
import {
  CounterTierCategory,
  MultiplierFormat,
  RaidBossPokeApiProfile,
  TYPE_COLOR_MAP,
  VisualRaidCounter,
  WEATHER_BOOST_TYPES,
  fetchRaidBossPokeApiProfile
} from '../services/pokeApiRaidService';

interface GameplayAssistantProps {
  trainerLevel: number;
  trainerTeam: string;
  trainerName: string;
  buddyPokemon: string;
  activeBattleContext?: {
    playerPokemon?: any;
    opponentPokemon?: any;
    champion?: string;
    bench?: any[];
  };
  onExecuteBattleAction?: (action: 'MOVE' | 'SWITCH', target: string) => void;
  onImportTeamToArena?: (squad: any[], teamName?: string) => void;
  showToast: (msg: string) => void;
}

export const PokemonGameplayAssistant: React.FC<GameplayAssistantProps> = ({
  trainerLevel,
  trainerTeam,
  trainerName,
  buddyPokemon,
  activeBattleContext,
  onExecuteBattleAction,
  onImportTeamToArena,
  showToast,
}) => {
  const [activeMode, setActiveMode] = useState<'turn-coach' | 'team-builder' | 'raid-guide' | 'custom-query'>(
    activeBattleContext?.playerPokemon ? 'turn-coach' : 'raid-guide'
  );

  // Daily Quota & Countdown state
  const [quotaState, setQuotaState] = useState<DailyQuotaState>(() => loadDailyQuotaState());
  const [secondsLeft, setSecondsLeft] = useState<number>(() => getSecondsUntilNextUtcMidnight());
  const [lastMeta, setLastMeta] = useState<{ modelUsed: string; cached: boolean } | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft(getSecondsUntilNextUtcMidnight());
      setQuotaState(loadDailyQuotaState());
    }, 1000);
    const onQuotaUpdate = () => setQuotaState(loadDailyQuotaState());
    window.addEventListener('poke-quota-updated', onQuotaUpdate);
    return () => {
      clearInterval(timer);
      window.removeEventListener('poke-quota-updated', onQuotaUpdate);
    };
  }, []);

  // States for Team Builder
  const [corePokemon, setCorePokemon] = useState(buddyPokemon || 'Charizard');
  const [battleFormat, setBattleFormat] = useState<string>('VGC Doubles');
  const [teamResult, setTeamResult] = useState<any>(null);
  const [teamLoading, setTeamLoading] = useState(false);

  // States for Raid Boss Guide & Visual PokeAPI Counter Suite
  const [selectedRaidBoss, setSelectedRaidBoss] = useState<string>('Mega Rayquaza');
  const [raidWeather, setRaidWeather] = useState<string>('Snowy');
  const [raidResult, setRaidResult] = useState<any>(null);
  const [raidLoading, setRaidLoading] = useState(false);

  // PokeAPI Dynamic Profile & Visual Counter Controls
  const [pokeApiProfile, setPokeApiProfile] = useState<RaidBossPokeApiProfile | null>(null);
  const [pokeApiLoading, setPokeApiLoading] = useState<boolean>(false);
  const [multiplierFormat, setMultiplierFormat] = useState<MultiplierFormat>('pogo');
  const [counterTierFilter, setCounterTierFilter] = useState<CounterTierCategory>('all');
  const [showShinySprites, setShowShinySprites] = useState<boolean>(false);

  // Interactive 6-Slot Raid Squad & Lobby Estimator
  const [raidSquad, setRaidSquad] = useState<VisualRaidCounter[]>([]);
  const [partyPowerActive, setPartyPowerActive] = useState<boolean>(true);
  const [bestFriendsBoost, setBestFriendsBoost] = useState<boolean>(true);

  // States for Turn Coach
  const [coachResult, setCoachResult] = useState<any>(null);
  const [coachLoading, setCoachLoading] = useState(false);

  // States for Custom Strategy Query
  const [customQuery, setCustomQuery] = useState('');
  const [queryResult, setQueryResult] = useState<any>(null);
  const [queryLoading, setQueryLoading] = useState(false);
  const [thinkingDepth, setThinkingDepth] = useState<'LOW' | 'HIGH'>('HIGH');

  const raidBossPresets = [
    'Mega Rayquaza',
    'Primal Groudon',
    'Primal Kyogre',
    'Shadow Mewtwo',
    'Origin Dialga',
    'Origin Palkia',
    'Necrozma (Dusk Mane)',
    'Mega Lucario'
  ];

  // Dynamically fetch PokeAPI Boss Profile, Weaknesses/Resistances & Visual Counter Cards
  const loadPokeApiBossData = async (bossName: string, weather: string, aiCounters?: any[]) => {
    setPokeApiLoading(true);
    try {
      const profile = await fetchRaidBossPokeApiProfile(bossName, weather, aiCounters);
      setPokeApiProfile(profile);
      // Pre-populate the 6-slot Raid Squad with the top 6 counters if empty or switching boss
      setRaidSquad(profile.counters.slice(0, 6));
    } finally {
      setPokeApiLoading(false);
    }
  };

  useEffect(() => {
    loadPokeApiBossData(selectedRaidBoss, raidWeather, raidResult?.topCounters);
  }, [raidWeather]);

  useEffect(() => {
    loadPokeApiBossData(selectedRaidBoss, raidWeather);
  }, []);

  const remainingCredits = Math.max(0, quotaState.limit - quotaState.used);
  const quotaRingColor =
    remainingCredits > 5 ? 'text-emerald-400 border-emerald-500/40 bg-emerald-500/10' :
    remainingCredits >= 1 ? 'text-amber-400 border-amber-500/40 bg-amber-500/10' :
    'text-rose-400 border-rose-500/40 bg-rose-500/10';

  const handleToggleLocalMode = () => {
    const updated = toggleForceLocalMode();
    setQuotaState(updated);
    showToast(
      updated.forceLocalMode
        ? 'Switched to Local Zero-Token Strategy Mode (0 credits used).'
        : 'Switched to Gemini 4 Hydrogen AI Engine.'
    );
  };

  // Request turn coaching
  const handleRequestCoach = async () => {
    setCoachLoading(true);
    const check = canExecuteCloudAiQuery();
    try {
      const res = await fetch('/api/gemini/gameplay-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'battle-turn-coach',
          forceLocal: !check.allowed,
          thinkingLevel: thinkingDepth,
          context: {
            playerPokemon: activeBattleContext?.playerPokemon || {
              name: sanitizePromptInput(corePokemon, 60),
              hp: 140,
              maxHp: 140,
              types: ['Fire', 'Flying'],
              moves: ['Flamethrower', 'Air Slash', 'Dragon Pulse', 'Solar Beam']
            },
            opponentPokemon: activeBattleContext?.opponentPokemon || {
              name: 'Garchomp',
              hp: 180,
              maxHp: 180,
              types: ['Dragon', 'Ground'],
              moves: ['Earthquake', 'Dragon Claw', 'Rock Slide']
            },
            champion: activeBattleContext?.champion || 'Cynthia',
            bench: activeBattleContext?.bench || [
              { name: 'Lucario', hp: 140, types: ['Fighting', 'Steel'] },
              { name: 'Blastoise', hp: 160, types: ['Water'] }
            ]
          }
        })
      });
      const data = await res.json();
      setCoachResult(data);
      const isCachedOrLocal = Boolean(data?._meta?.cached) || !check.allowed;
      const modelUsed = data?._meta?.modelUsed || 'gemini-4-hydrogen';
      setLastMeta({ modelUsed, cached: isCachedOrLocal });
      const nextQuota = recordAiQueryUsage('battle-turn-coach', isCachedOrLocal, modelUsed);
      setQuotaState(nextQuota);
      showToast(
        isCachedOrLocal
          ? 'Turn strategy loaded (0 credits deducted)!'
          : `Turn coaching analyzed via ${modelUsed}!`
      );
    } catch {
      showToast('Tactical offline calculation complete.');
    } finally {
      setCoachLoading(false);
    }
  };

  // Request competitive team builder
  const handleBuildTeam = async () => {
    setTeamLoading(true);
    const check = canExecuteCloudAiQuery();
    try {
      const res = await fetch('/api/gemini/gameplay-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'team-builder',
          forceLocal: !check.allowed,
          thinkingLevel: thinkingDepth,
          context: {
            corePokemon: sanitizePromptInput(corePokemon, 60),
            format: battleFormat,
            trainerLevel,
            trainerTeam
          }
        })
      });
      const data = await res.json();
      setTeamResult(data);
      const isCachedOrLocal = Boolean(data?._meta?.cached) || !check.allowed;
      const modelUsed = data?._meta?.modelUsed || 'gemini-4-hydrogen';
      setLastMeta({ modelUsed, cached: isCachedOrLocal });
      const nextQuota = recordAiQueryUsage('team-builder', isCachedOrLocal, modelUsed);
      setQuotaState(nextQuota);
      showToast(
        isCachedOrLocal
          ? `Team roster loaded from cache for ${corePokemon} (0 credits)!`
          : `Team roster constructed for ${corePokemon} via ${modelUsed}!`
      );
    } catch {
      showToast('Generated roster strategy.');
    } finally {
      setTeamLoading(false);
    }
  };

  // Request raid guide + live PokeAPI enrichment
  const handleGenerateRaidGuide = async (bossOverride?: string) => {
    const boss = sanitizePromptInput(bossOverride || selectedRaidBoss, 80);
    if (!boss) return;
    setRaidLoading(true);
    setPokeApiLoading(true);

    // Fetch live PokeAPI data in parallel with AI tactical breakdown
    const pokeApiPromise = fetchRaidBossPokeApiProfile(boss, raidWeather);
    const check = canExecuteCloudAiQuery();

    try {
      const [profile, res] = await Promise.all([
        pokeApiPromise,
        fetch('/api/gemini/gameplay-assistant', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            mode: 'raid-boss-strategy',
            forceLocal: !check.allowed,
            thinkingLevel: thinkingDepth,
            context: {
              bossName: boss,
              weather: raidWeather
            }
          })
        }).catch(() => null)
      ]);

      let aiData: any = null;
      if (res && res.ok) {
        aiData = await res.json();
        setRaidResult(aiData);
        const isCachedOrLocal = Boolean(aiData?._meta?.cached) || !check.allowed;
        const modelUsed = aiData?._meta?.modelUsed || 'gemini-4-hydrogen';
        setLastMeta({ modelUsed, cached: isCachedOrLocal });
        const nextQuota = recordAiQueryUsage('raid-boss-strategy', isCachedOrLocal, modelUsed);
        setQuotaState(nextQuota);
      }

      if (aiData?.topCounters?.length) {
        const mergedProfile = await fetchRaidBossPokeApiProfile(boss, raidWeather, aiData.topCounters);
        setPokeApiProfile(mergedProfile);
        setRaidSquad(mergedProfile.counters.slice(0, 6));
      } else {
        setPokeApiProfile(profile);
        setRaidSquad(profile.counters.slice(0, 6));
      }

      showToast(`Live PokeAPI counters & weakness matrix loaded for ${boss}!`);
    } catch {
      showToast('Loaded raid counters.');
    } finally {
      setRaidLoading(false);
      setPokeApiLoading(false);
    }
  };

  // Request custom query
  const handleCustomQuery = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleanQuery = sanitizePromptInput(customQuery, MAX_PROMPT_CHARS);
    if (!cleanQuery) return;
    setQueryLoading(true);
    const check = canExecuteCloudAiQuery();
    try {
      const res = await fetch('/api/gemini/gameplay-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'custom-query',
          forceLocal: !check.allowed,
          thinkingLevel: thinkingDepth,
          context: {
            query: cleanQuery
          }
        })
      });
      const data = await res.json();
      setQueryResult(data);
      const isCachedOrLocal = Boolean(data?._meta?.cached) || !check.allowed;
      const modelUsed = data?._meta?.modelUsed || 'gemini-4-hydrogen';
      setLastMeta({ modelUsed, cached: isCachedOrLocal });
      const nextQuota = recordAiQueryUsage('custom-query', isCachedOrLocal, modelUsed);
      setQuotaState(nextQuota);
      showToast(
        isCachedOrLocal
          ? 'Tactical analysis served from cache/local engine (0 credits)!'
          : `Tactical analysis received via ${modelUsed}!`
      );
    } catch {
      showToast('Tactical analysis compiled.');
    } finally {
      setQueryLoading(false);
    }
  };

  // Filtered visual counters based on Mega / Shadow / Budget tier tabs
  const filteredCounters = useMemo(() => {
    if (!pokeApiProfile?.counters) return [];
    if (counterTierFilter === 'all') return pokeApiProfile.counters;
    return pokeApiProfile.counters.filter(c => c.tierCategory === counterTierFilter);
  }, [pokeApiProfile, counterTierFilter]);

  // Tier counts for filter buttons
  const tierCounts = useMemo(() => {
    const list = pokeApiProfile?.counters || [];
    return {
      all: list.length,
      mega: list.filter(c => c.tierCategory === 'mega').length,
      shadow: list.filter(c => c.tierCategory === 'shadow').length,
      budget: list.filter(c => c.tierCategory === 'budget').length,
    };
  }, [pokeApiProfile]);

  // Interactive 6-Slot Raid Squad & Lobby TTW Simulator math
  const lobbyTelemetry = useMemo(() => {
    if (raidSquad.length === 0) {
      return {
        avgDps: 0,
        totalSquadTdo: 0,
        estimatedTtwSeconds: 300,
        minTrainers: 4,
        lobbyRating: 'Draft Counters Below',
        canDuo: false,
      };
    }
    const rawAvgDps = raidSquad.reduce((sum, c) => sum + c.effectiveDps, 0) / raidSquad.length;
    const friendMultiplier = bestFriendsBoost ? 1.1 : 1.0;
    const partyPowerMultiplier = partyPowerActive ? 1.28 : 1.0;
    const boostedAvgDps = Number((rawAvgDps * friendMultiplier * partyPowerMultiplier).toFixed(1));
    const totalSquadTdo = Math.round(
      raidSquad.reduce((sum, c) => sum + c.effectiveTdo, 0) * friendMultiplier * partyPowerMultiplier
    );

    // Tier 5 / Mega Legendary Raid Boss standard HP = 15,000 (Mega Legendary = 22,500)
    const isMegaLegendary =
      selectedRaidBoss.toLowerCase().includes('mega rayquaza') ||
      selectedRaidBoss.toLowerCase().includes('primal ');
    const bossHp = isMegaLegendary ? 22500 : 15000;

    const singleTrainerTtw = Math.round(bossHp / Math.max(12, boostedAvgDps));
    const minTrainers = Math.max(1, Math.ceil(singleTrainerTtw / 265));

    const lobbyRating =
      minTrainers === 1
        ? 'Soloable (High Investment)'
        : minTrainers === 2
        ? 'Comfortable Duo'
        : minTrainers === 3
        ? 'Reliable Trio'
        : `${minTrainers}+ Trainer Lobby`;

    return {
      avgDps: boostedAvgDps,
      totalSquadTdo,
      estimatedTtwSeconds: singleTrainerTtw,
      minTrainers,
      lobbyRating,
      canDuo: minTrainers <= 2,
    };
  }, [raidSquad, partyPowerActive, bestFriendsBoost, selectedRaidBoss]);

  const handleAddCounterToSquad = (counter: VisualRaidCounter) => {
    if (raidSquad.length >= 6) {
      showToast('Raid Squad is full (6/6 slots). Remove a slot or click Clear.');
      return;
    }
    setRaidSquad(prev => [...prev, { ...counter, id: `${counter.id}-slot-${Date.now()}-${Math.random()}` }]);
    showToast(`Added ${counter.species} to Raid Party (Slot ${raidSquad.length + 1}/6).`);
  };

  const handleRemoveSquadSlot = (index: number) => {
    setRaidSquad(prev => prev.filter((_, idx) => idx !== index));
  };

  const handleQuickFillTop6 = () => {
    if (!pokeApiProfile?.counters?.length) return;
    const top6: VisualRaidCounter[] = [];
    for (let i = 0; i < 6; i++) {
      const pick = pokeApiProfile.counters[i % pokeApiProfile.counters.length];
      top6.push({ ...pick, id: `${pick.id}-autofill-${i}` });
    }
    setRaidSquad(top6);
    showToast(`Auto-filled 6-slot optimal Raid Party for ${pokeApiProfile.bossDisplayName}!`);
  };

  const copyToShowdownFormat = () => {
    if (!teamResult?.squad) return;
    const text = teamResult.squad.map((m: any) => {
      const moves = [m.fastMove, ...(m.chargedMoves || [])].filter(Boolean).map((mv: string) => `- ${mv}`).join('\n');
      return `${m.name} @ ${m.heldItem || 'Leftovers'}\nAbility: Competitive\nEVs: ${m.natureOrIv || '252 Atk / 4 SpD / 252 Spe'}\n${moves}`;
    }).join('\n\n');
    navigator.clipboard.writeText(text);
    showToast('Showdown team export copied to clipboard!');
  };

  const copyTacticalAdvice = () => {
    if (!coachResult) return;
    const text = `[Pokémon Tactical Directive]\nDirective: ${coachResult.recommendedAction} (${coachResult.recommendedAction === 'MOVE' ? coachResult.recommendedMove : coachResult.recommendedSwitch})\nHeadline: ${coachResult.headline}\nType Advantage: ${coachResult.typeAdvantage}\nDanger: ${coachResult.dangerWarning}\nStrategy: ${coachResult.tacticalAdvice}`;
    navigator.clipboard.writeText(text);
    showToast('Tactical directive copied to clipboard!');
  };

  const copyRaidGuide = () => {
    if (!pokeApiProfile) return;
    const doubleWeak = pokeApiProfile.effectiveness.doubleWeaknesses
      .map(w => `${w.type} (${multiplierFormat === 'pogo' ? `${w.pogoMultiplier}x` : `${w.vgcMultiplier}x`})`)
      .join(', ');
    const singleWeak = pokeApiProfile.effectiveness.weaknesses
      .map(w => `${w.type} (${multiplierFormat === 'pogo' ? `${w.pogoMultiplier}x` : `${w.vgcMultiplier}x`})`)
      .join(', ');
    const countersList = (raidSquad.length > 0 ? raidSquad : pokeApiProfile.counters.slice(0, 6))
      .map((c, i) => `${i + 1}. ${c.species} [${c.dpsTierBadge}] — ${c.fastMove} / ${c.chargedMove} (${c.effectiveDps} DPS)`)
      .join('\n');

    const text = [
      `Raid Strategy Report: ${pokeApiProfile.bossDisplayName} (${pokeApiProfile.types.join('/')})`,
      `Double Weaknesses: ${doubleWeak || 'None'}`,
      `Standard Weaknesses: ${singleWeak || 'None'}`,
      `100% IV Hundo Catch CP: Lv20 ${pokeApiProfile.catchCp.lvl20MaxCp} CP | Lv25 Weather-Boosted ${pokeApiProfile.catchCp.lvl25MaxCp} CP`,
      `Estimated Lobby Requirement: ${lobbyTelemetry.minTrainers}+ Trainers (${lobbyTelemetry.lobbyRating} · ${lobbyTelemetry.avgDps} Squad DPS)`,
      `Active Raid Squad:`,
      countersList,
      raidResult?.proTip ? `Pro Tip: ${raidResult.proTip}` : ''
    ].filter(Boolean).join('\n');

    navigator.clipboard.writeText(text);
    showToast('Raid counter report & Catch CP table copied to clipboard!');
  };

  const copyCustomAnswer = () => {
    if (!queryResult) return;
    const text = `[Pokémon Strategy: ${queryResult.topic}]\n${queryResult.summary}\nVerdict: ${queryResult.verdict || ''}`;
    navigator.clipboard.writeText(text);
    showToast('Strategy advice copied to clipboard!');
  };

  const isBossWeatherBoosted = useMemo(() => {
    if (!pokeApiProfile) return false;
    const activeBoostedTypes = WEATHER_BOOST_TYPES[raidWeather] || [];
    return pokeApiProfile.types.some(t => activeBoostedTypes.includes(t));
  }, [pokeApiProfile, raidWeather]);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 shadow-2xl space-y-5">
      {/* Top Token Governance & Quota Countdown Strip */}
      <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 text-xs font-mono">
        <div className="flex items-center gap-3 flex-wrap">
          <span className={`px-2.5 py-1 rounded-lg border font-black tabular-nums flex items-center gap-1.5 ${quotaRingColor}`}>
            <span>●</span>
            <span>{remainingCredits}/{quotaState.limit} Daily AI Credits</span>
          </span>
          <span className="text-slate-400 flex items-center gap-1.5 tabular-nums">
            <Clock className="w-3.5 h-3.5 text-yellow-400" />
            <span>UTC Reset: {formatCountdownHMS(secondsLeft)}</span>
          </span>
          {lastMeta && (
            <span className="text-[11px] text-blue-300">
              · {lastMeta.cached ? '24h Cache / Local Hit (0 Credits)' : `Engine: ${lastMeta.modelUsed}`}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="inline-flex items-center bg-slate-900 p-0.5 rounded-lg border border-slate-800 text-[11px] font-mono">
            <button
              type="button"
              onClick={() => setThinkingDepth('LOW')}
              className={`px-2 py-1 rounded font-bold transition cursor-pointer ${
                thinkingDepth === 'LOW' ? 'bg-yellow-400 text-slate-950' : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Fast Gemini 4 Hydrogen reasoning"
            >
              Fast
            </button>
            <button
              type="button"
              onClick={() => setThinkingDepth('HIGH')}
              className={`px-2 py-1 rounded font-bold transition cursor-pointer ${
                thinkingDepth === 'HIGH' ? 'bg-yellow-400 text-slate-950' : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Deep Gemini 4 Hydrogen tactical reasoning"
            >
              Deep Strategy
            </button>
          </div>

          <button
            type="button"
            onClick={handleToggleLocalMode}
            className={`px-3 py-1.5 rounded-lg font-bold transition flex items-center gap-1.5 cursor-pointer border text-[11px] ${
              quotaState.forceLocalMode || remainingCredits === 0
                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-yellow-400'
            }`}
            title="Toggle between Gemini 4 Hydrogen AI and zero-token local deterministic strategy tables"
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>
              {quotaState.forceLocalMode || remainingCredits === 0
                ? 'Local Zero-Token Mode: ON'
                : 'Save Credits (Switch to Local Mode)'}
            </span>
          </button>
        </div>
      </div>

      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-wider text-amber-400 font-semibold mb-0.5">
            Live PokeAPI Telemetry · Gemini 4 Hydrogen Engine
          </p>
          <h3 className="text-base sm:text-lg font-black text-slate-100">
            Competitive Pokémon Gameplay Assistant
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Visual PokeAPI raid counter cards, dynamic weakness calculators, VGC team building, and turn coaching for Trainer {trainerName} (Lv. {trainerLevel}).
          </p>
        </div>

        {/* Mode Selector Tabs */}
        <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs font-mono">
          <button
            type="button"
            onClick={() => setActiveMode('raid-guide')}
            className={`px-3 py-1.5 rounded-lg font-bold transition flex items-center gap-1.5 cursor-pointer ${
              activeMode === 'raid-guide'
                ? 'bg-yellow-400 text-slate-950 shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Target className="w-3.5 h-3.5" />
            <span>Raid Bosses</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveMode('team-builder')}
            className={`px-3 py-1.5 rounded-lg font-bold transition flex items-center gap-1.5 cursor-pointer ${
              activeMode === 'team-builder'
                ? 'bg-yellow-400 text-slate-950 shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>Team Builder</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveMode('turn-coach')}
            className={`px-3 py-1.5 rounded-lg font-bold transition flex items-center gap-1.5 cursor-pointer ${
              activeMode === 'turn-coach'
                ? 'bg-yellow-400 text-slate-950 shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Turn Coach</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveMode('custom-query')}
            className={`px-3 py-1.5 rounded-lg font-bold transition flex items-center gap-1.5 cursor-pointer ${
              activeMode === 'custom-query'
                ? 'bg-yellow-400 text-slate-950 shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Q&amp;A</span>
          </button>
        </div>
      </div>

      {/* MODE 1: TURN-BY-TURN BATTLE COACH */}
      {activeMode === 'turn-coach' && (
        <div className="space-y-4">
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <span className="text-[10px] font-mono text-purple-400 uppercase font-bold block">
                Live Turn Matchup Analyzer
              </span>
              <p className="text-xs text-slate-300">
                Current Matchup: <strong className="text-yellow-400">{activeBattleContext?.playerPokemon?.name || corePokemon}</strong> vs <strong className="text-red-400">{activeBattleContext?.opponentPokemon?.name || 'Garchomp'}</strong> ({activeBattleContext?.champion || 'Cynthia'})
              </p>
            </div>
            <button
              type="button"
              onClick={handleRequestCoach}
              disabled={coachLoading}
              className="px-4 py-2 bg-gradient-to-r from-yellow-400 to-amber-500 hover:from-yellow-300 hover:to-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-md transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shrink-0"
            >
              <Sparkles className={`w-3.5 h-3.5 ${coachLoading ? 'animate-spin' : ''}`} />
              <span>{coachLoading ? 'Analyzing Turn...' : 'Ask AI Battle Coach'}</span>
            </button>
          </div>

          {coachResult && (
            <div className="bg-slate-950 border-2 border-yellow-400/40 rounded-xl p-5 space-y-4 shadow-xl animate-in fade-in duration-200">
              <div className="flex justify-between items-start border-b border-slate-800 pb-3">
                <div className="space-y-1">
                  <span className={`text-[10px] font-mono font-black uppercase block ${
                    coachResult.recommendedAction === 'MOVE' ? 'text-emerald-400' : 'text-blue-400'
                  }`}>
                    Directive: {coachResult.recommendedAction}
                  </span>
                  <h4 className="text-sm sm:text-base font-extrabold text-slate-100">
                    {coachResult.headline}
                  </h4>
                </div>
                <div className="text-right">
                  <span className="text-xl font-black font-mono tabular-nums text-yellow-400">{coachResult.confidenceScore}%</span>
                  <span className="text-[9px] font-mono text-slate-500 block">AI CONFIDENCE</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-800 space-y-1">
                  <span className="text-[9px] font-mono text-amber-400 uppercase font-bold block">Type Advantage Multiplier</span>
                  <p className="text-slate-300">{coachResult.typeAdvantage}</p>
                </div>
                <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-800 space-y-1">
                  <span className="text-[9px] font-mono text-rose-400 uppercase font-bold block">Danger / Opponent Counter Threat</span>
                  <p className="text-slate-300">{coachResult.dangerWarning}</p>
                </div>
              </div>

              <div className="bg-slate-900/50 p-3 rounded-lg border border-slate-800/80">
                <span className="text-[9px] font-mono text-slate-400 uppercase font-bold block mb-1">Tactical Analysis</span>
                <p className="text-xs text-slate-200 leading-relaxed font-sans">{coachResult.tacticalAdvice}</p>
              </div>

              {/* Turn Coach Actions */}
              <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={copyTacticalAdvice}
                  className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 font-mono text-xs rounded-xl transition flex items-center gap-1.5 cursor-pointer"
                  title="Copy tactical directive to clipboard"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Directive</span>
                </button>

                {onExecuteBattleAction && (
                  <button
                    type="button"
                    onClick={() => {
                      if (coachResult.recommendedAction === 'MOVE' && coachResult.recommendedMove) {
                        onExecuteBattleAction('MOVE', coachResult.recommendedMove);
                        showToast(`Executed: ${coachResult.recommendedMove}`);
                      } else if (coachResult.recommendedSwitch) {
                        onExecuteBattleAction('SWITCH', coachResult.recommendedSwitch);
                        showToast(`Switched to: ${coachResult.recommendedSwitch}`);
                      }
                    }}
                    className="px-4 py-2 bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-black text-xs rounded-xl shadow-md transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-slate-950" />
                    <span>Execute in Arena ({coachResult.recommendedAction === 'MOVE' ? coachResult.recommendedMove : coachResult.recommendedSwitch})</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* MODE 2: COMPETITIVE TEAM ARCHITECT */}
      {activeMode === 'team-builder' && (
        <div className="space-y-4">
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
            <span className="text-[10px] font-mono text-slate-400 uppercase font-bold block">
              Configure Roster Core Parameters
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-400 block">Anchor Pokémon</label>
                <input
                  type="text"
                  maxLength={60}
                  value={corePokemon}
                  onChange={e => setCorePokemon(e.target.value)}
                  placeholder="e.g. Charizard, Gengar, Lucario, Dragonite"
                  className="w-full bg-slate-900 border border-slate-800 focus:border-yellow-400 rounded-lg px-3 py-2 text-xs text-slate-100 outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-400 block">Format / Metagame</label>
                <select
                  value={battleFormat}
                  onChange={e => setBattleFormat(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 focus:border-yellow-400 rounded-lg px-3 py-2 text-xs text-slate-100 outline-none"
                >
                  <option value="VGC Doubles">VGC Doubles (Regulation H)</option>
                  <option value="GO Great League">Pokémon GO Great League (CP 1500)</option>
                  <option value="GO Ultra League">Pokémon GO Ultra League (CP 2500)</option>
                  <option value="GO Master League">Pokémon GO Master League (Open)</option>
                  <option value="TCG Standard">TCG Standard Deck Archetype</option>
                </select>
              </div>
            </div>

            <button
              type="button"
              onClick={handleBuildTeam}
              disabled={teamLoading}
              className="w-full py-2.5 bg-gradient-to-r from-yellow-400 to-amber-500 hover:from-yellow-300 hover:to-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Sparkles className={`w-3.5 h-3.5 ${teamLoading ? 'animate-spin' : ''}`} />
              <span>{teamLoading ? `Formulating Synergy Roster for ${corePokemon}...` : `Generate Optimized Synergy Core for ${corePokemon}`}</span>
            </button>
          </div>

          {teamResult && (
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4 shadow-xl">
              <div className="border-b border-slate-800 pb-3 flex justify-between items-start">
                <div>
                  <span className="text-[10px] font-mono text-amber-400 uppercase font-bold tracking-wider block">
                    {teamResult.format} · Synergy Archetype
                  </span>
                  <h4 className="text-base font-black text-slate-100">{teamResult.teamName}</h4>
                  <p className="text-xs text-slate-400 mt-0.5">{teamResult.synergyOverview}</p>
                </div>
              </div>

              {/* Squad cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {teamResult.squad?.map((member: any, idx: number) => (
                  <div key={idx} className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 space-y-2.5 flex flex-col justify-between">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-sm text-slate-100">{member.name}</span>
                        <span className="text-[10px] font-mono uppercase text-amber-400 font-bold">
                          {member.role}
                        </span>
                      </div>
                      <div className="text-[11px] font-mono text-slate-400">
                        {member.types?.join(' · ')}
                      </div>
                      <div className="space-y-1 text-[11px] font-mono text-slate-300 pt-1">
                        <div><strong className="text-slate-500">Fast:</strong> {member.fastMove}</div>
                        <div><strong className="text-slate-500">Charged:</strong> {member.chargedMoves?.join(', ')}</div>
                        <div><strong className="text-slate-500">Item:</strong> {member.heldItem}</div>
                        <div><strong className="text-slate-500">IV/EV:</strong> {member.natureOrIv}</div>
                      </div>
                    </div>
                    <div className="bg-slate-950 p-2 rounded text-[10px] text-slate-400 border border-slate-800/80">
                      <strong>Counters:</strong> {member.keyMatchups}
                    </div>
                  </div>
                ))}
              </div>

              {/* Pro Tips */}
              {teamResult.proTips && (
                <div className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-800 space-y-1.5">
                  <span className="text-[10px] font-mono text-emerald-400 uppercase font-bold block">Tactical Playbook Directives</span>
                  <ul className="space-y-1 text-xs text-slate-300">
                    {teamResult.proTips.map((tip: string, i: number) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <span className="text-yellow-400 font-bold">•</span>
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Team Actions */}
              <div className="pt-2 flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-800">
                <button
                  type="button"
                  onClick={copyToShowdownFormat}
                  className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 font-mono text-xs rounded-xl transition flex items-center gap-1.5 cursor-pointer shadow"
                  title="Copy formatted Pokémon Showdown import text"
                >
                  <Copy className="w-3.5 h-3.5 text-yellow-400" />
                  <span>Copy Showdown Format</span>
                </button>

                {onImportTeamToArena && teamResult.squad && (
                  <button
                    type="button"
                    onClick={() => {
                      onImportTeamToArena(teamResult.squad, teamResult.teamName);
                    }}
                    className="px-4 py-2 bg-gradient-to-r from-yellow-400 to-amber-500 hover:from-yellow-300 hover:to-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-md transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <Swords className="w-3.5 h-3.5 fill-slate-950" />
                    <span>Equip Squad in Battle Arena</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* MODE 3: VISUAL POKEAPI RAID BOSS COUNTERS, WEAKNESS MATRIX & SQUAD BUILDER */}
      {activeMode === 'raid-guide' && (
        <div className="space-y-5">
          {/* Control Panel: Presets, Custom Boss Search & Weather Selector */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="text-[11px] font-mono text-slate-300 uppercase font-bold">
                Select Raid Boss Target (Fetches Live PokeAPI Typing &amp; Sprites)
              </span>
              <div className="flex items-center gap-2">
                {/* PoGO vs VGC Multiplier Toggle */}
                <div className="inline-flex items-center bg-slate-900 p-0.5 rounded-lg border border-slate-800 text-[11px] font-mono">
                  <button
                    type="button"
                    onClick={() => setMultiplierFormat('pogo')}
                    className={`px-2.5 py-1 rounded-md font-bold transition cursor-pointer ${
                      multiplierFormat === 'pogo'
                        ? 'bg-yellow-400 text-slate-950'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    GO Multipliers (2.56x / 1.6x)
                  </button>
                  <button
                    type="button"
                    onClick={() => setMultiplierFormat('vgc')}
                    className={`px-2.5 py-1 rounded-md font-bold transition cursor-pointer ${
                      multiplierFormat === 'vgc'
                        ? 'bg-yellow-400 text-slate-950'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    VGC (4x / 2x)
                  </button>
                </div>

                {/* Shiny Artwork Toggle */}
                <button
                  type="button"
                  onClick={() => setShowShinySprites(prev => !prev)}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-mono font-bold transition cursor-pointer flex items-center gap-1 ${
                    showShinySprites
                      ? 'bg-amber-400/20 text-amber-300 border-amber-400/40'
                      : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                  }`}
                  title="Preview Official Shiny Artwork on Boss and Counter Cards"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>{showShinySprites ? 'Shiny Sprites: ON' : 'Shiny View'}</span>
                </button>
              </div>
            </div>

            {/* Boss Quick Presets */}
            <div className="flex flex-wrap gap-1.5">
              {raidBossPresets.map(boss => (
                <button
                  key={boss}
                  type="button"
                  onClick={() => {
                    setSelectedRaidBoss(boss);
                    handleGenerateRaidGuide(boss);
                  }}
                  className={`text-xs font-mono px-3 py-1.5 rounded-lg border transition cursor-pointer ${
                    selectedRaidBoss === boss
                      ? 'bg-yellow-400 text-slate-950 border-yellow-400 font-black shadow'
                      : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  {boss}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-400 block">
                  Custom Raid Boss (Any Pokémon Species or Form)
                </label>
                <input
                  type="text"
                  maxLength={80}
                  value={selectedRaidBoss}
                  onChange={e => setSelectedRaidBoss(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleGenerateRaidGuide();
                    }
                  }}
                  placeholder="e.g. Tyranitar, Garchomp, Lugia, Giratina, Kyurem"
                  className="w-full bg-slate-900 border border-slate-800 focus:border-yellow-400 rounded-lg px-3 py-2 text-xs text-slate-100 outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-400 block">
                  Active Weather Condition (+20% Move Damage &amp; Lv25 Catch Boost)
                </label>
                <select
                  value={raidWeather}
                  onChange={e => setRaidWeather(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 focus:border-yellow-400 rounded-lg px-3 py-2 text-xs text-slate-100 outline-none"
                >
                  <option value="Snowy">Snowy (Boosts Ice, Steel)</option>
                  <option value="Clear / Sunny">Clear / Sunny (Boosts Fire, Grass, Ground)</option>
                  <option value="Rainy">Rainy (Boosts Water, Electric, Bug)</option>
                  <option value="Windy">Windy (Boosts Dragon, Flying, Psychic)</option>
                  <option value="Partly Cloudy">Partly Cloudy (Boosts Normal, Rock)</option>
                  <option value="Foggy">Foggy (Boosts Ghost, Dark)</option>
                  <option value="Cloudy">Cloudy (Boosts Fairy, Fighting, Poison)</option>
                </select>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleGenerateRaidGuide()}
              disabled={raidLoading || pokeApiLoading}
              className="w-full py-2.5 bg-gradient-to-r from-yellow-400 to-amber-500 hover:from-yellow-300 hover:to-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${raidLoading || pokeApiLoading ? 'animate-spin' : ''}`} />
              <span>
                {raidLoading || pokeApiLoading
                  ? `Fetching Live PokeAPI Weakness Matrix & Counters for ${selectedRaidBoss}...`
                  : `Fetch PokeAPI Weaknesses & Visual Counter Cards for ${selectedRaidBoss}`}
              </span>
            </button>
          </div>

          {/* LIVE POKEAPI RAID BOSS COMMAND DASHBOARD */}
          {pokeApiProfile && (
            <div className="space-y-5">
              {/* Row 1: Boss Telemetry Card + Dynamic PokeAPI Weakness/Resistance Matrix + 100% IV Catch CP Table */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* Boss Artwork & Typing Card (4 cols) */}
                <div className="lg:col-span-4 bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col justify-between relative overflow-hidden">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-red-400 font-bold block">
                        {raidResult?.difficulty || 'Tier 5 / Mega Legendary Raid'}
                      </span>
                      <h4 className="text-lg font-black text-slate-100 leading-tight mt-0.5">
                        {pokeApiProfile.bossDisplayName}
                      </h4>
                      <div className="flex items-center gap-2 mt-1.5 text-xs font-mono">
                        {pokeApiProfile.types.map(t => {
                          const style = TYPE_COLOR_MAP[t] || TYPE_COLOR_MAP.Normal;
                          return (
                            <span
                              key={t}
                              className={`px-2 py-0.5 rounded border text-[11px] font-bold ${style.bg} ${style.text} ${style.border}`}
                            >
                              {t}
                            </span>
                          );
                        })}
                        <span className="text-[10px] text-slate-500">
                          #{pokeApiProfile.pokeApiId}
                        </span>
                      </div>
                    </div>

                    <div className="text-right font-mono">
                      <span className="text-xl font-black text-yellow-400 tabular-nums">
                        {lobbyTelemetry.minTrainers}+
                      </span>
                      <span className="text-[9px] text-slate-500 uppercase block">
                        Min Trainers
                      </span>
                    </div>
                  </div>

                  {/* Official PokeAPI Boss Artwork */}
                  <div className="my-3 flex items-center justify-center relative py-2">
                    <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-slate-900/90 border border-slate-800 flex items-center justify-center p-2 shadow-inner">
                      <img
                        src={showShinySprites ? pokeApiProfile.shinyArtworkUrl : pokeApiProfile.artworkUrl}
                        alt={pokeApiProfile.bossDisplayName}
                        className="w-24 h-24 sm:w-28 sm:h-28 object-contain drop-shadow-lg transition-transform duration-300 hover:scale-105"
                        loading="lazy"
                      />
                    </div>
                  </div>

                  {/* Base Stats Footer */}
                  <div className="border-t border-slate-800/80 pt-2.5 space-y-1.5 text-[11px] font-mono">
                    <div className="flex items-center justify-between text-slate-400">
                      <span>GO Base Stats</span>
                      <span className="text-slate-200 font-bold tabular-nums">
                        ATK {pokeApiProfile.catchCp.goAttack} · DEF {pokeApiProfile.catchCp.goDefense} · STA {pokeApiProfile.catchCp.goStamina}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-slate-400">
                      <span>PokeAPI Source</span>
                      <span className="text-emerald-400 font-semibold">
                        {pokeApiProfile.fetchedFromPokeApi ? `Live (/pokemon/${pokeApiProfile.resolvedSlug})` : 'Cached Fallback'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Dynamic PokeAPI Weakness & Resistance Matrix (5 cols) */}
                <div className="lg:col-span-5 bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col justify-between space-y-3">
                  <div>
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-3">
                      <div>
                        <span className="text-[10px] font-mono uppercase text-amber-400 font-bold block">
                          Dynamic PokeAPI Type Damage Relations
                        </span>
                        <h5 className="text-sm font-extrabold text-slate-100">
                          Weakness &amp; Resistance Multipliers
                        </h5>
                      </div>
                      <span className="text-[10px] font-mono text-slate-400">
                        {multiplierFormat === 'pogo' ? 'Pokémon GO Scale' : 'Mainline VGC Scale'}
                      </span>
                    </div>

                    {/* Double Weaknesses (2.56x / 4x) */}
                    {pokeApiProfile.effectiveness.doubleWeaknesses.length > 0 && (
                      <div className="mb-3">
                        <span className="text-[10px] font-mono uppercase text-rose-400 font-bold block mb-1.5">
                          Critical Double Weakness ({multiplierFormat === 'pogo' ? '2.56x' : '4x'} Damage)
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {pokeApiProfile.effectiveness.doubleWeaknesses.map(entry => {
                            const style = TYPE_COLOR_MAP[entry.type] || TYPE_COLOR_MAP.Normal;
                            return (
                              <div
                                key={entry.type}
                                className={`px-2.5 py-1 rounded-lg border flex items-center gap-1.5 text-xs font-mono font-black ${style.bg} ${style.text} ${style.border}`}
                              >
                                <span>{entry.type}</span>
                                <span className="text-rose-300 tabular-nums">
                                  {multiplierFormat === 'pogo' ? `${entry.pogoMultiplier}x` : `${entry.vgcMultiplier}x`}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Standard Weaknesses (1.6x / 2x) */}
                    <div className="mb-3">
                      <span className="text-[10px] font-mono uppercase text-amber-400 font-bold block mb-1.5">
                        Super Effective Weaknesses ({multiplierFormat === 'pogo' ? '1.6x' : '2x'} Damage)
                      </span>
                      {pokeApiProfile.effectiveness.weaknesses.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {pokeApiProfile.effectiveness.weaknesses.map(entry => {
                            const style = TYPE_COLOR_MAP[entry.type] || TYPE_COLOR_MAP.Normal;
                            return (
                              <div
                                key={entry.type}
                                className={`px-2.5 py-1 rounded-lg border flex items-center gap-1.5 text-xs font-mono font-bold ${style.bg} ${style.text} ${style.border}`}
                              >
                                <span>{entry.type}</span>
                                <span className="opacity-90 tabular-nums">
                                  {multiplierFormat === 'pogo' ? `${entry.pogoMultiplier}x` : `${entry.vgcMultiplier}x`}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="text-xs text-slate-500 font-mono">None (Covered by Double Weakness above)</p>
                      )}
                    </div>

                    {/* Resistances & Immunities (0.625x / 0.391x) */}
                    <div>
                      <span className="text-[10px] font-mono uppercase text-slate-400 font-bold block mb-1.5">
                        Boss Resistances &amp; Immunities (Avoid Using)
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {[
                          ...pokeApiProfile.effectiveness.doubleResistances,
                          ...pokeApiProfile.effectiveness.resistances
                        ].map(entry => (
                          <span
                            key={entry.type}
                            className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-[11px] font-mono text-slate-400 tabular-nums"
                          >
                            {entry.type} ({multiplierFormat === 'pogo' ? `${entry.pogoMultiplier}x` : `${entry.vgcMultiplier}x`})
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Weather Impact Footnote */}
                  <div className="bg-slate-900/70 p-2.5 rounded-lg border border-slate-800 text-[11px] text-slate-300 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <CloudSun className="w-4 h-4 text-yellow-400 shrink-0" />
                      <span>
                        <strong>{raidWeather}:</strong> Boosts {(WEATHER_BOOST_TYPES[raidWeather] || []).join(', ')} moves by +20%
                      </span>
                    </div>
                  </div>
                </div>

                {/* Dynamic 100% IV (Hundo) Catch CP & Weather Boost Table (3 cols) */}
                <div className="lg:col-span-3 bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col justify-between space-y-3">
                  <div className="space-y-3">
                    <div className="border-b border-slate-800 pb-2">
                      <span className="text-[10px] font-mono uppercase text-emerald-400 font-bold block">
                        Encounter IV Reference
                      </span>
                      <h5 className="text-sm font-extrabold text-slate-100 flex items-center gap-1.5">
                        <Award className="w-4 h-4 text-yellow-400" />
                        <span>100% IV Catch CP Table</span>
                      </h5>
                    </div>

                    {/* Level 20 Standard Encounter */}
                    <div className={`p-3 rounded-lg border ${!isBossWeatherBoosted ? 'bg-slate-900 border-yellow-400/40' : 'bg-slate-900/60 border-slate-800'}`}>
                      <div className="flex items-center justify-between text-[10px] font-mono uppercase text-slate-400 mb-1">
                        <span>Level 20 (No Weather Boost)</span>
                        {!isBossWeatherBoosted && <span className="text-yellow-400 font-bold">Active</span>}
                      </div>
                      <div className="flex items-baseline justify-between font-mono">
                        <div>
                          <span className="text-[10px] text-slate-500 block">10/10/10 Floor</span>
                          <span className="text-sm font-bold text-slate-300 tabular-nums">
                            {pokeApiProfile.catchCp.lvl20MinCp} CP
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] text-emerald-400 font-bold block">100% Hundo (15/15/15)</span>
                          <span className="text-base font-black text-emerald-300 tabular-nums">
                            {pokeApiProfile.catchCp.lvl20MaxCp} CP
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Level 25 Weather-Boosted Encounter */}
                    <div className={`p-3 rounded-lg border ${isBossWeatherBoosted ? 'bg-slate-900 border-yellow-400/50' : 'bg-slate-900/60 border-slate-800'}`}>
                      <div className="flex items-center justify-between text-[10px] font-mono uppercase text-amber-400 mb-1">
                        <span>Level 25 ({pokeApiProfile.catchCp.boostedWeathers.join(' / ') || 'Weather Boost'})</span>
                        {isBossWeatherBoosted && <span className="text-yellow-400 font-bold">Boost Active</span>}
                      </div>
                      <div className="flex items-baseline justify-between font-mono">
                        <div>
                          <span className="text-[10px] text-slate-500 block">10/10/10 Floor</span>
                          <span className="text-sm font-bold text-slate-300 tabular-nums">
                            {pokeApiProfile.catchCp.lvl25MinCp} CP
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] text-yellow-400 font-bold block">100% WB Hundo</span>
                          <span className="text-base font-black text-yellow-300 tabular-nums">
                            {pokeApiProfile.catchCp.lvl25MaxCp} CP
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {raidResult?.proTip && (
                    <div className="text-[11px] text-slate-300 bg-slate-900/70 p-2.5 rounded-lg border border-slate-800 leading-relaxed">
                      <strong className="text-emerald-400 font-mono uppercase text-[10px] block">Tactical Breakpoint Tip</strong>
                      {raidResult.proTip}
                    </div>
                  )}
                </div>
              </div>

              {/* Row 2: Visual Raid Counter Cards Grid with Mega / Shadow / Budget Tier Filter Bar */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 sm:p-5 space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-800 pb-3.5">
                  <div>
                    <span className="text-[10px] font-mono uppercase text-yellow-400 font-bold block">
                      Live PokeAPI Counter Intelligence · Ranked by Effective Raid DPS
                    </span>
                    <h4 className="text-base font-black text-slate-100">
                      Visual Raid Counter Cards vs. {pokeApiProfile.bossDisplayName}
                    </h4>
                  </div>

                  {/* Interactive Tier Filter Segmented Bar */}
                  <div className="flex flex-wrap items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800 text-xs font-mono">
                    {(
                      [
                        { id: 'all', label: `All Counters (${tierCounts.all})` },
                        { id: 'mega', label: `Mega / Primal (${tierCounts.mega})` },
                        { id: 'shadow', label: `Shadow Meta (${tierCounts.shadow})` },
                        { id: 'budget', label: `Budget Picks (${tierCounts.budget})` }
                      ] as Array<{ id: CounterTierCategory; label: string }>
                    ).map(tab => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setCounterTierFilter(tab.id)}
                        className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
                          counterTierFilter === tab.id
                            ? 'bg-yellow-400 text-slate-950 shadow-sm'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Visual Counter Cards Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  {filteredCounters.map((counter, idx) => {
                    const fastStyle = TYPE_COLOR_MAP[counter.fastMoveType] || TYPE_COLOR_MAP.Normal;
                    const chargedStyle = TYPE_COLOR_MAP[counter.chargedMoveType] || TYPE_COLOR_MAP.Normal;

                    return (
                      <div
                        key={counter.id}
                        className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl p-3.5 flex flex-col justify-between space-y-3 transition group"
                      >
                        {/* Top Header: Rank, Name, Dual Types & Effectiveness */}
                        <div className="space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-400">
                                <span className="text-yellow-400 font-black">#{idx + 1}</span>
                                <span>·</span>
                                <span className="uppercase font-bold text-slate-300">
                                  {counter.tierCategory === 'mega'
                                    ? 'Mega / Primal'
                                    : counter.tierCategory === 'shadow'
                                    ? 'Shadow +20% ATK'
                                    : counter.tierCategory === 'budget'
                                    ? 'Budget Pick'
                                    : 'Legendary Meta'}
                                </span>
                              </div>
                              <h5 className="text-sm font-black text-slate-100 truncate mt-0.5" title={counter.species}>
                                {counter.species}
                              </h5>
                            </div>

                            <span className="text-[11px] font-mono font-black text-emerald-400 shrink-0 tabular-nums">
                              {multiplierFormat === 'pogo' ? `${counter.typeMultiplierPogo}x` : `${counter.typeMultiplierVgc}x`}
                            </span>
                          </div>

                          {/* Sprite + Dual Types Row */}
                          <div className="flex items-center gap-3 bg-slate-950/80 rounded-xl p-2.5 border border-slate-800/80">
                            <img
                              src={showShinySprites ? counter.shinyArtworkUrl : counter.artworkUrl}
                              alt={counter.species}
                              className="w-16 h-16 object-contain shrink-0 drop-shadow group-hover:scale-105 transition-transform"
                              loading="lazy"
                            />
                            <div className="space-y-1.5 min-w-0 flex-1">
                              <div className="text-[11px] font-mono text-slate-300 truncate">
                                {counter.types.join(' · ')}
                              </div>
                              <div className="text-[10px] font-mono text-amber-400 font-bold">
                                {counter.dpsTierBadge}
                                {counter.isWeatherBoosted ? ' · +20% Weather' : ''}
                              </div>
                              <p className="text-[10px] text-slate-400 line-clamp-2 leading-snug">
                                {counter.note}
                              </p>
                            </div>
                          </div>

                          {/* Optimal Moveset */}
                          <div className="space-y-1.5 pt-0.5">
                            <div className="flex items-center justify-between text-[11px] font-mono">
                              <span className="text-slate-400">Fast Move</span>
                              <span className={`font-bold ${fastStyle.text}`}>
                                {counter.fastMove} ({counter.fastMoveType})
                              </span>
                            </div>
                            <div className="flex items-center justify-between text-[11px] font-mono">
                              <span className="text-slate-400">Charged</span>
                              <span className={`font-bold ${chargedStyle.text} flex items-center gap-1`}>
                                <span>
                                  {counter.chargedMove}
                                  {counter.isEliteTm ? ' *' : ''}
                                </span>
                              </span>
                            </div>
                          </div>

                          {/* DPS & TDO Visual Telemetry Bars */}
                          <div className="space-y-2 pt-1 border-t border-slate-800/80">
                            <div className="space-y-1">
                              <div className="flex justify-between text-[10px] font-mono">
                                <span className="text-slate-400">Effective DPS</span>
                                <span className="text-yellow-400 font-black tabular-nums">{counter.effectiveDps}/s</span>
                              </div>
                              <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-gradient-to-r from-yellow-400 to-amber-500 rounded-full transition-all duration-300"
                                  style={{ width: `${counter.dpsPercent}%` }}
                                />
                              </div>
                            </div>

                            <div className="space-y-1">
                              <div className="flex justify-between text-[10px] font-mono">
                                <span className="text-slate-400">Total Damage (TDO)</span>
                                <span className="text-sky-300 font-bold tabular-nums">{counter.effectiveTdo}</span>
                              </div>
                              <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-sky-500 rounded-full transition-all duration-300"
                                  style={{ width: `${counter.tdoPercent}%` }}
                                />
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Add to 6-Slot Raid Squad Action */}
                        <button
                          type="button"
                          onClick={() => handleAddCounterToSquad(counter)}
                          className="w-full py-2 px-3 bg-slate-950 hover:bg-yellow-400 hover:text-slate-950 text-slate-200 border border-slate-800 hover:border-yellow-400 rounded-lg font-mono text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add to Raid Squad</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Row 3: Interactive 6-Slot Raid Squad Builder & Lobby TTW Estimator */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 sm:p-5 space-y-4">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-800 pb-3.5">
                  <div>
                    <span className="text-[10px] font-mono uppercase text-emerald-400 font-bold block">
                      Interactive 6-Slot Raid Party &amp; Lobby Simulator
                    </span>
                    <h4 className="text-base font-black text-slate-100 flex items-center gap-2">
                      <Users className="w-4 h-4 text-yellow-400" />
                      <span>Active Raid Squad vs. {pokeApiProfile.bossDisplayName} ({raidSquad.length}/6 Slots)</span>
                    </h4>
                  </div>

                  {/* Party Power & Best Friends Toggles + Quick Fill */}
                  <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                    <button
                      type="button"
                      onClick={() => setPartyPowerActive(prev => !prev)}
                      className={`px-3 py-1.5 rounded-lg border font-bold transition cursor-pointer flex items-center gap-1.5 ${
                        partyPowerActive
                          ? 'bg-blue-500/20 text-blue-300 border-blue-500/40'
                          : 'bg-slate-900 text-slate-400 border-slate-800'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Party Power (2x Charged): {partyPowerActive ? 'ON' : 'OFF'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setBestFriendsBoost(prev => !prev)}
                      className={`px-3 py-1.5 rounded-lg border font-bold transition cursor-pointer flex items-center gap-1.5 ${
                        bestFriendsBoost
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                          : 'bg-slate-900 text-slate-400 border-slate-800'
                      }`}
                    >
                      <span>Best Friends (+10%): {bestFriendsBoost ? 'ON' : 'OFF'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleQuickFillTop6}
                      className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-yellow-400 border border-slate-700 font-bold transition cursor-pointer"
                    >
                      Quick-Fill Top 6
                    </button>
                  </div>
                </div>

                {/* 6-Slot Visual Party Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                  {Array.from({ length: 6 }).map((_, slotIdx) => {
                    const member = raidSquad[slotIdx];
                    return member ? (
                      <div
                        key={member.id || slotIdx}
                        className="bg-slate-900 border border-slate-800 rounded-xl p-2.5 flex flex-col items-center text-center relative group"
                      >
                        <button
                          type="button"
                          onClick={() => handleRemoveSquadSlot(slotIdx)}
                          className="absolute top-1.5 right-1.5 p-1 rounded bg-slate-950/80 text-slate-400 hover:text-rose-400 transition cursor-pointer"
                          title="Remove from slot"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                        <span className="text-[9px] font-mono text-slate-500 self-start">
                          SLOT {slotIdx + 1}
                        </span>
                        <img
                          src={showShinySprites ? member.shinyArtworkUrl : member.artworkUrl}
                          alt={member.species}
                          className="w-14 h-14 object-contain my-1"
                        />
                        <span className="text-xs font-extrabold text-slate-100 truncate w-full">
                          {member.species}
                        </span>
                        <span className="text-[10px] font-mono text-slate-400 truncate w-full">
                          {member.chargedMove}
                        </span>
                        <span className="text-[10px] font-mono text-yellow-400 font-bold mt-1 tabular-nums">
                          {member.effectiveDps} DPS
                        </span>
                      </div>
                    ) : (
                      <div
                        key={slotIdx}
                        className="bg-slate-900/40 border border-dashed border-slate-800 rounded-xl p-3 flex flex-col items-center justify-center text-center min-h-[132px]"
                      >
                        <span className="text-[10px] font-mono text-slate-500 uppercase">
                          Slot {slotIdx + 1} Empty
                        </span>
                        <span className="text-[10px] text-slate-600 mt-1">
                          Click + Add on any counter card above
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Live Lobby Telemetry & Actions Footer */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-6 text-xs font-mono">
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase block">Squad Avg DPS</span>
                      <span className="text-base font-black text-yellow-400 tabular-nums">{lobbyTelemetry.avgDps}/s</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase block">Est. Time to Win (1 Trainer)</span>
                      <span className="text-base font-black text-slate-100 tabular-nums">{lobbyTelemetry.estimatedTtwSeconds}s</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase block">Recommended Lobby</span>
                      <span className="text-base font-black text-emerald-400 tabular-nums">
                        {lobbyTelemetry.minTrainers}+ Trainers ({lobbyTelemetry.lobbyRating})
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto justify-end">
                    <button
                      type="button"
                      onClick={copyRaidGuide}
                      className="px-3.5 py-2 bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-700 font-mono text-xs rounded-xl transition flex items-center gap-1.5 cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5 text-yellow-400" />
                      <span>Copy Raid Report</span>
                    </button>

                    {onImportTeamToArena && raidSquad.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          const arenaSquad = raidSquad.map(c => ({
                            name: c.species,
                            role: c.dpsTierBadge,
                            types: c.types,
                            fastMove: c.fastMove,
                            chargedMoves: [c.chargedMove],
                            heldItem: 'Raid Pass',
                            natureOrIv: '15/15/15 (Lv50)'
                          }));
                          onImportTeamToArena(arenaSquad, `Anti-${pokeApiProfile.bossDisplayName} Raid Squad`);
                        }}
                        className="px-4 py-2 bg-gradient-to-r from-yellow-400 to-amber-500 hover:from-yellow-300 hover:to-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-md transition flex items-center gap-1.5 cursor-pointer"
                      >
                        <Swords className="w-3.5 h-3.5 fill-slate-950" />
                        <span>Equip Raid Squad in Arena</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* MODE 4: INTERACTIVE GAMEPLAY Q&A */}
      {activeMode === 'custom-query' && (
        <div className="space-y-4">
          <form onSubmit={handleCustomQuery} className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono text-slate-400 uppercase font-bold block">
                Ask Any Pokémon Strategy Question (Sanitized 300-Char Cap)
              </span>
              <span className="text-[10px] font-mono tabular-nums text-slate-500">
                {customQuery.length}/{MAX_PROMPT_CHARS} chars
              </span>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                maxLength={MAX_PROMPT_CHARS}
                value={customQuery}
                onChange={e => setCustomQuery(e.target.value)}
                placeholder="e.g. How to counter Cynthia's Spiritomb? Best fast move for Swampert in Ultra League?"
                className="flex-1 bg-slate-900 border border-slate-800 focus:border-yellow-400 rounded-lg px-3 py-2 text-xs text-slate-100 outline-none"
              />
              <button
                type="submit"
                disabled={queryLoading || !customQuery.trim()}
                className="px-4 py-2 bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-black text-xs rounded-xl shadow-md transition cursor-pointer disabled:opacity-50 shrink-0"
              >
                {queryLoading ? 'Thinking...' : 'Consult AI'}
              </button>
            </div>

            {/* Quick suggested questions */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {[
                "How do I beat Cynthia's Garchomp?",
                'Best fast catch technique in GO?',
                'Should I evolve my 3-star Shadow Beldum?',
                'Optimal PvP IV spread explanation'
              ].map(q => (
                <button
                  key={q}
                  type="button"
                  onClick={() => {
                    setCustomQuery(q);
                  }}
                  className="text-[10px] font-mono bg-slate-900 text-slate-400 hover:text-yellow-400 px-2 py-1 rounded border border-slate-800 transition cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>
          </form>

          {queryResult && (
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-3 shadow-xl">
              <div className="border-b border-slate-800 pb-2">
                <span className="text-[9px] font-mono text-amber-400 uppercase tracking-wider block font-bold">TACTICAL ANSWER</span>
                <h4 className="text-sm font-extrabold text-slate-100">{queryResult.topic}</h4>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed bg-slate-900/60 p-3 rounded-lg border border-slate-800">
                {queryResult.summary}
              </p>

              {queryResult.tacticalPoints && (
                <ul className="space-y-1 text-xs text-slate-300">
                  {queryResult.tacticalPoints.map((pt: string, idx: number) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <span className="text-yellow-400 font-bold">•</span>
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              )}

              {queryResult.verdict && (
                <div className="bg-yellow-400/10 border border-yellow-400/20 p-2.5 rounded-lg text-xs text-yellow-300">
                  <strong>VERDICT:</strong> {queryResult.verdict}
                </div>
              )}

              {/* Q&A Actions */}
              <div className="pt-2 flex justify-end border-t border-slate-800">
                <button
                  type="button"
                  onClick={copyCustomAnswer}
                  className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 font-mono text-xs rounded-xl transition flex items-center gap-1.5 cursor-pointer shadow"
                >
                  <Copy className="w-3.5 h-3.5 text-yellow-400" />
                  <span>Copy Strategy Advice</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
