import React, { useState } from 'react';
import { 
  ShieldCheck, 
  X, 
  FileText, 
  Scale, 
  AlertCircle, 
  CheckCircle2, 
  Copy, 
  Check, 
  Mail,
  Lock,
  BookOpen,
  Sparkles,
  Terminal
} from 'lucide-react';

interface LegalIntellectualPropertyModalProps {
  isOpen: boolean;
  onClose: () => void;
  showToast: (msg: string) => void;
  isMandatoryOnboarding?: boolean;
  onAcceptOnboarding?: () => void;
}

export const CLEAN_SLATE_MASTER_PROMPT = `Build a full-stack React + TypeScript + Express web application called "TrainerDex — Tournament & Event Companion" with a dark esports control-room aesthetic (Slate-950 #020617 canvas, Slate-900 #0F172A surfaces, Emerald #10B981 and Cobalt #3B82F6 accents, Plus Jakarta Sans headings, and JetBrains Mono tabular-nums for all timers, dates, and quotas).

1. Upgraded Server-Side Gemini 4 Architecture (@google/genai):
- Deep Reasoning Profile (gemini-4-hydrogen with ThinkingLevel.HIGH):
  * POST /api/gemini/gameplay-assistant: Competitive VGC/TCG/GO Battle Turn Coach, 3-Pokémon Synergy Team Builder, Raid Boss Counter Strategist, and Meta Query Advisor.
  * POST /api/gemini/curate-profile: Multimodal Trainer Profile Extractor accepting either a Pokémon GO profile screenshot (inlineData base64) or raw text/friend code snippet.
- Rapid Response Profile (gemini-4-hydrogen with ThinkingLevel.LOW + gemini-3.5-flash-lite fallback):
  * POST /api/gemini/recommend: Personalized Event & Raid Strategy Curator scoring upcoming events (75–99) with Mega Evolution & Star Piece checklists.
  * POST /api/gemini/theme: Dynamic Companion Buddy Theme Engine generating bespoke Tailwind palettes and avatar coordination profiles.
- Cross-Platform Install Kits (Android APK / TWA, iOS Web Clip Profile, Windows 10/11 Desktop Installer).
- Server-Side Token Defense & Deterministic Fallback:
  * 24-hour in-memory LRU cache (MAX_CACHE_ENTRIES = 250) normalized by request hash so repeated queries consume 0 tokens.
  * Strict input sanitization (maxLength: 300) and automatic fallback to a deterministic local strategy engine.

2. Deterministic 24-Month Event Compilation Engine & Calendar Sync:
- Compile a rolling 24-month schedule of Regional Championships, International Championships, Local Premier Challenges, Community Days, and Raid Hours with deterministic IDs (\${templateId}-\${year}-\${month}), chronological sorting, and Set deduplication.
- Include universal RFC 5545 .ics Calendar Exports (single event, filtered view, or full schedule) and structured JSON Manifest export.

3. Mandatory First-Time Legal & Fair Use Onboarding Modal:
- Inspect localStorage ('poke_legal_compliance_v2') on launch. Require affirmative clickwrap acknowledgment of unofficial fan-made status, non-affiliation with Nintendo / Creatures Inc. / GAME FREAK / The Pokémon Company / Niantic, 17 U.S.C. § 107 Fair Use educational/informational scope, and an "As-Is" competitive liability waiver.

4. Strict Daily AI Token Quota & Visual Countdown Tracker:
- Enforce a 15-query/day per-user quota ('poke_daily_ai_quota_v2') with a color-coded progress ring (Emerald > 5, Amber 1–5, Rose 0), live tabular UTC reset countdown timer (HH:MM:SS), and instant toggle for "Local Zero-Token Strategy Mode".`;

export function LegalIntellectualPropertyModal({
  isOpen,
  onClose,
  showToast,
  isMandatoryOnboarding = false,
  onAcceptOnboarding
}: LegalIntellectualPropertyModalProps) {
  const [activeLegalTab, setActiveLegalTab] = useState<'ip' | 'fairuse' | 'terms' | 'dmca' | 'prompt'>('ip');
  const [copiedEmail, setCopiedEmail] = useState<boolean>(false);
  const [copiedPrompt, setCopiedPrompt] = useState<boolean>(false);
  const [acknowledgedCheckbox, setAcknowledgedCheckbox] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleCopyEmail = () => {
    navigator.clipboard.writeText("legal@trainerdex.app");
    setCopiedEmail(true);
    showToast("Legal contact email copied to clipboard!");
    setTimeout(() => setCopiedEmail(false), 2500);
  };

  const handleCopyMasterPrompt = () => {
    navigator.clipboard.writeText(CLEAN_SLATE_MASTER_PROMPT);
    setCopiedPrompt(true);
    showToast("Clean-Slate Gemini 4 Master Prompt copied!");
    setTimeout(() => setCopiedPrompt(false), 2500);
  };

  const handleConfirmAccept = () => {
    if (isMandatoryOnboarding && !acknowledgedCheckbox) {
      showToast("Please check the acknowledgment box to continue.");
      return;
    }
    try {
      localStorage.setItem(
        'poke_legal_compliance_v2',
        JSON.stringify({
          accepted: true,
          acceptedAt: new Date().toISOString(),
          version: '2.0',
          ipDisclosureRead: true
        })
      );
    } catch {}
    if (onAcceptOnboarding) {
      onAcceptOnboarding();
    } else {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-slate-900 border-2 border-slate-700 rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-5 relative max-h-[92vh] flex flex-col">
        
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-800 pb-4 shrink-0">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="bg-emerald-500/15 text-emerald-400 font-mono text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider border border-emerald-500/30">
                {isMandatoryOnboarding ? 'FIRST-RUN ONBOARDING GATE' : 'LEGAL & FAIR USE CENTER'}
              </span>
              <span className="text-slate-400 text-xs font-mono">17 U.S.C. § 107 • TOKEN GOVERNANCE v2.0</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-100 tracking-tight">
              {isMandatoryOnboarding
                ? 'Legal, Fair Use & AI Quota Acknowledgment'
                : 'Intellectual Property, Fair Use & Governance'}
            </h2>
            <p className="text-xs text-slate-400">
              {isMandatoryOnboarding
                ? 'Please review and acknowledge our independent fan-tool disclaimers and daily AI quota policy before entering TrainerDex.'
                : 'Trademark non-affiliation disclosures, 17 U.S.C. § 107 fair-use scope, and AI token governance.'}
            </p>
          </div>

          {!isMandatoryOnboarding && (
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white p-2 rounded-xl bg-slate-950 border border-slate-800 transition cursor-pointer"
              title="Close"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Legal Navigation Tabs */}
        <div className="grid grid-cols-5 gap-1.5 bg-slate-950 p-1.5 rounded-xl border border-slate-800 shrink-0 text-[11px] font-mono">
          <button
            type="button"
            onClick={() => setActiveLegalTab('ip')}
            className={`py-2 px-2 rounded-lg font-bold transition flex items-center justify-center gap-1 cursor-pointer truncate ${
              activeLegalTab === 'ip' ? 'bg-yellow-400 text-slate-950 shadow' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Scale className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">IP &amp; Marks</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveLegalTab('fairuse')}
            className={`py-2 px-2 rounded-lg font-bold transition flex items-center justify-center gap-1 cursor-pointer truncate ${
              activeLegalTab === 'fairuse' ? 'bg-yellow-400 text-slate-950 shadow' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Fair Use</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveLegalTab('terms')}
            className={`py-2 px-2 rounded-lg font-bold transition flex items-center justify-center gap-1 cursor-pointer truncate ${
              activeLegalTab === 'terms' ? 'bg-yellow-400 text-slate-950 shadow' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileText className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">AI &amp; Terms</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveLegalTab('dmca')}
            className={`py-2 px-2 rounded-lg font-bold transition flex items-center justify-center gap-1 cursor-pointer truncate ${
              activeLegalTab === 'dmca' ? 'bg-yellow-400 text-slate-950 shadow' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">DMCA</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveLegalTab('prompt')}
            className={`py-2 px-2 rounded-lg font-bold transition flex items-center justify-center gap-1 cursor-pointer truncate ${
              activeLegalTab === 'prompt' ? 'bg-emerald-400 text-slate-950 shadow' : 'text-emerald-400 hover:text-emerald-300'
            }`}
          >
            <Terminal className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Master Prompt</span>
          </button>
        </div>

        {/* Scrollable Body Content */}
        <div className="overflow-y-auto space-y-4 pr-1 text-xs text-slate-300 leading-relaxed font-sans">
          
          {/* TAB 1: TRADEMARKS & THIRD PARTY ATTRIBUTION */}
          {activeLegalTab === 'ip' && (
            <div className="space-y-4">
              <div className="p-4 bg-yellow-400/10 border border-yellow-400/30 rounded-xl space-y-2">
                <h4 className="font-bold text-yellow-300 text-sm flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  Mandatory Third-Party Trademark &amp; Non-Affiliation Disclaimer
                </h4>
                <p className="text-slate-300 text-[11px] leading-relaxed">
                  <strong>TrainerDex is an unofficial, independent fan-made companion application, tournament compiler, and calendar organizer.</strong> It is NOT affiliated with, endorsed, sponsored, or specifically approved by Nintendo Co., Ltd., Creatures Inc., GAME FREAK inc., The Pokémon Company, or Niantic, Inc.
                </p>
              </div>

              <div className="space-y-2">
                <h5 className="font-bold text-slate-100 uppercase font-mono text-[11px]">Registered Trademarks:</h5>
                <ul className="list-disc pl-5 space-y-1 text-slate-400 text-[11px]">
                  <li><strong>Pokémon</strong>, <strong>Poké Ball</strong>, and all Pokémon character names are trademarks of Nintendo, Creatures Inc., and GAME FREAK inc.</li>
                  <li><strong>Pokémon GO</strong> and <strong>Campfire</strong> are trademarks of Niantic, Inc. and The Pokémon Company.</li>
                  <li><strong>Nintendo Switch</strong> is a trademark of Nintendo of America Inc.</li>
                  <li>All factual species names, move statistics, and public community schedules referenced within this companion are used strictly for nominative informational identification.</li>
                </ul>
              </div>

              <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 space-y-1.5">
                <h5 className="font-bold text-slate-200 font-mono text-[11px]">Original Software &amp; Compilation Engine:</h5>
                <p className="text-[11px] text-slate-400">
                  The original TypeScript source code, 24-month deterministic schedule compiler, RFC 5545 .ICS calendar generator, and token governance architecture are original software works © 2026 TrainerDex.
                </p>
              </div>
            </div>
          )}

          {/* TAB 2: FAIR USE DOCTRINE */}
          {activeLegalTab === 'fairuse' && (
            <div className="space-y-4">
              <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
                <h4 className="font-bold text-slate-100 text-sm flex items-center gap-1.5">
                  <Scale className="w-4 h-4 text-emerald-400" />
                  Protection Under 17 U.S.C. § 107 (Fair Use &amp; Nominative Use)
                </h4>
                <p className="text-slate-300 text-[11px] leading-relaxed">
                  The indexing of factual tournament dates, public raid hours, Community Day windows, and mathematical type-effectiveness calculations constitutes protected fair use under 17 U.S.C. § 107:
                </p>
                <div className="grid grid-cols-2 gap-2 pt-1 font-mono text-[10px]">
                  <div className="p-2 bg-slate-900 rounded border border-slate-800 text-slate-300">
                    ✓ Factual schedule indexing &amp; .ICS export
                  </div>
                  <div className="p-2 bg-slate-900 rounded border border-slate-800 text-slate-300">
                    ✓ Community tournament coordination
                  </div>
                  <div className="p-2 bg-slate-900 rounded border border-slate-800 text-slate-300">
                    ✓ Educational strategy &amp; damage math
                  </div>
                  <div className="p-2 bg-slate-900 rounded border border-slate-800 text-slate-300">
                    ✓ Transformative analytical commentary
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <h5 className="font-bold text-slate-100 uppercase font-mono text-[11px]">Strict Non-Monetization of Game IP:</h5>
                <p className="text-slate-400 text-[11px] leading-relaxed">
                  <strong>TrainerDex does not sell, license, or monetize Pokémon game ROMs, proprietary artwork, virtual currency (PokéCoins), or in-game items.</strong> Any optional supporter contribution strictly defrays cloud hosting and API compute infrastructure.
                </p>
              </div>
            </div>
          )}

          {/* TAB 3: TERMS OF SERVICE & AI TOKEN GOVERNANCE */}
          {activeLegalTab === 'terms' && (
            <div className="space-y-3">
              <div className="p-3 bg-slate-950 rounded-xl border border-emerald-500/30 space-y-1">
                <strong className="text-emerald-400 block font-mono text-[11px]">1. Strict Daily AI Quota &amp; Zero-Token Local Mode</strong>
                <span className="text-slate-300 text-[11px] block">
                  To prevent runaway API token usage, each user is allocated a hard cap of <strong>15 Cloud AI queries per 24-hour UTC period</strong>, backed by a 24-hour server-side LRU response cache (cached hits consume 0 credits). When credits reach 0/15 or when Local Mode is toggled, the app automatically switches to its built-in deterministic strategy engine.
                </span>
              </div>

              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
                <strong className="text-slate-100 block font-mono text-[11px]">2. AI Strategy &amp; Schedule "As-Is" Advisory Waiver</strong>
                <span className="text-slate-400 text-[11px] block">
                  AI-generated battle coaching, team synergy rosters, and event recommendations (`gemini-4-hydrogen` with `gemini-3.5-flash-lite` fallback) are provided strictly for informational entertainment. Always verify official tournament check-in times with the venue organizer before traveling.
                </span>
              </div>

              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
                <strong className="text-slate-100 block font-mono text-[11px]">3. Privacy First &amp; Client-Side Storage</strong>
                <span className="text-slate-400 text-[11px] block">
                  TrainerDex never asks for your game account passwords. Profile stats, watchlists, and quota counters are stored locally in your browser's `localStorage`.
                </span>
              </div>

              <div className="p-3 bg-slate-950 rounded-xl border border-rose-500/20 bg-rose-500/5 space-y-1">
                <strong className="text-rose-400 block flex items-center gap-1.5 font-mono text-[11px]">
                  <Lock className="w-3.5 h-3.5" />
                  4. Limitation of Liability
                </strong>
                <span className="text-slate-400 text-[10px] block leading-normal">
                  TrainerDex is provided "AS IS" without warranties of any kind. In no event shall the developers or operators be liable for any damages arising from tournament travel, schedule adjustments, or reliance on AI gameplay commentary.
                </span>
              </div>
            </div>
          )}

          {/* TAB 4: DMCA NOTICE & CONTACT */}
          {activeLegalTab === 'dmca' && (
            <div className="space-y-4">
              <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
                <h4 className="font-bold text-slate-100 text-sm flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-yellow-400" />
                  Designated Copyright &amp; Takedown Agent (17 U.S.C. § 512)
                </h4>
                <p className="text-slate-300 text-[11px] leading-relaxed">
                  TrainerDex respects the intellectual property rights of all rights holders and responds expeditiously to valid notices under the Digital Millennium Copyright Act.
                </p>
              </div>

              <div className="p-4 bg-slate-900 rounded-xl border border-slate-800 space-y-3 font-mono">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 text-xs">Official Agent Email:</span>
                  <span className="text-yellow-400 font-bold text-xs">legal@trainerdex.app</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="flex-1 py-2 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer border border-slate-700"
                  >
                    {copiedEmail ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedEmail ? "Email Copied!" : "Copy Legal Email"}</span>
                  </button>

                  <a
                    href="mailto:legal@trainerdex.app?subject=TrainerDex%20Intellectual%20Property%20Inquiry"
                    className="py-2 px-3 bg-yellow-400 hover:bg-yellow-300 text-slate-950 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Open Email</span>
                  </a>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: COPY-READY MASTER REBUILD PROMPT */}
          {activeLegalTab === 'prompt' && (
            <div className="space-y-3">
              <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-center justify-between gap-3">
                <div>
                  <h4 className="font-bold text-emerald-300 text-xs flex items-center gap-1.5 font-mono uppercase">
                    <Sparkles className="w-3.5 h-3.5" />
                    Clean-Slate Rebuild Prompt (Gemini 4 Hydrogen)
                  </h4>
                  <p className="text-[11px] text-slate-300 mt-0.5">
                    Copy this architectural prompt to spin up a fresh instance of TrainerDex in any new AI Studio session.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopyMasterPrompt}
                  className="px-3 py-2 bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-mono font-black text-xs rounded-lg transition flex items-center gap-1.5 shrink-0 cursor-pointer shadow"
                >
                  {copiedPrompt ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedPrompt ? 'Copied!' : 'Copy Prompt'}</span>
                </button>
              </div>

              <pre className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl font-mono text-[10px] text-slate-300 whitespace-pre-wrap leading-relaxed max-h-60 overflow-y-auto select-all">
                {CLEAN_SLATE_MASTER_PROMPT}
              </pre>
            </div>
          )}

        </div>

        {/* Mandatory Onboarding Clickwrap Checkbox */}
        <div className="border-t border-slate-800 pt-4 space-y-3 shrink-0">
          <label className="flex items-start gap-2.5 p-3 bg-slate-950 border border-slate-800 hover:border-yellow-400/50 rounded-xl cursor-pointer transition">
            <input
              type="checkbox"
              checked={acknowledgedCheckbox}
              onChange={(e) => setAcknowledgedCheckbox(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-yellow-400 rounded cursor-pointer shrink-0"
            />
            <span className="text-[11px] text-slate-200 leading-snug">
              <strong>I acknowledge and agree:</strong> TrainerDex is an unofficial fan companion not affiliated with Nintendo, The Pokémon Company, Creatures Inc., GAME FREAK, or Niantic. I accept the 17 U.S.C. § 107 Fair Use terms, the "As-Is" liability waiver, and the 15-query/day AI token quota policy.
            </span>
          </label>

          <div className="flex items-center justify-between text-xs font-mono text-slate-400">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="text-[11px]">IP &amp; Token Governance v2.0</span>
            </div>

            <div className="flex items-center gap-2">
              {!isMandatoryOnboarding && (
                <button
                  type="button"
                  onClick={onClose}
                  className="py-2 px-4 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl font-bold transition cursor-pointer"
                >
                  Close
                </button>
              )}
              <button
                type="button"
                onClick={handleConfirmAccept}
                disabled={isMandatoryOnboarding && !acknowledgedCheckbox}
                className="py-2 px-5 bg-yellow-400 hover:bg-yellow-300 disabled:opacity-40 text-slate-950 rounded-xl font-black transition cursor-pointer shadow-lg shadow-yellow-400/10"
              >
                {isMandatoryOnboarding ? 'Acknowledge & Enter TrainerDex →' : 'Save Acknowledgment'}
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
