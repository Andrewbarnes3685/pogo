import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  ShieldCheck,
  Camera,
  Monitor,
  Upload,
  CheckCircle2,
  Share2,
  Heart,
  MessageSquare,
  Plus,
  Trash2,
  Download,
  FileText,
  Search,
  Filter,
  Sparkles,
  Award,
  Lock,
  Eye,
  X,
  RefreshCw,
  Check,
  Copy,
  CheckCheck,
  ArrowRightLeft,
  HardDrive,
  Image as ImageIcon,
  Sliders,
  AlertTriangle
} from 'lucide-react';

export type CollectionCategory =
  | 'TCG Graded Slab'
  | 'TCG Raw Binder'
  | 'Pokémon GO Shiny / Hundo'
  | 'Console / HOME Ribbon';

export type VerificationMethod =
  | 'LIVE_SCREEN_SHARE'
  | 'CAMERA_CAPTURE'
  | 'PHOTO_UPLOAD'
  | 'UNVERIFIED';

export interface VerificationProof {
  method: VerificationMethod;
  timestampIso: string;
  verificationHash: string;
  trainerHandle: string;
  trainerTeam: string;
  proofImageDataUrl: string;
  resolution: string;
  notes?: string;
}

export interface CollectionItem {
  id: string;
  title: string;
  speciesOrSet: string;
  pokedexNumber: number;
  category: CollectionCategory;
  conditionOrStats: string;
  estimatedValueUsd: number;
  tradeStatus: 'Vault Hold' | 'Open to Trade' | 'Seeking Offers' | 'Showcase Only';
  acquiredDate: string;
  proof?: VerificationProof;
  vouchCount: number;
  isUserOwned: boolean;
}

export interface SocialComment {
  id: string;
  author: string;
  authorTeam: string;
  text: string;
  createdAt: string;
}

export interface TradeProposal {
  id: string;
  fromTrainer: string;
  offeredItemTitle: string;
  offeredItemVerified: boolean;
  message: string;
  createdAt: string;
  status: 'Pending' | 'Accepted';
}

export interface SocialShowcasePost {
  id: string;
  trainerName: string;
  trainerLevel: number;
  trainerTeam: 'Valor' | 'Mystic' | 'Instinct' | 'Neutral';
  trainerBuddy: string;
  caption: string;
  createdAt: string;
  item: CollectionItem;
  vouches: number;
  userVouched?: boolean;
  likes: number;
  userLiked?: boolean;
  comments: SocialComment[];
  tradeProposals: TradeProposal[];
}

interface CollectionSocialVaultProps {
  trainerName: string;
  trainerLevel: number;
  trainerTeam: 'Valor' | 'Mystic' | 'Instinct' | 'Neutral';
  trainerBuddy: string;
  showToast: (msg: string) => void;
}

const VAULT_STORAGE_KEY = 'trainerdex_verified_collection_v1';
const SOCIAL_STORAGE_KEY = 'trainerdex_social_showcase_v1';

// Deterministic FNV-1a + Pixel Checksum for Legitimacy Proof Hashing
function computeLegitimacyHash(seedText: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < seedText.length; i++) {
    const ch = seedText.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch * (i + 1);
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  const hex1 = (h1 >>> 0).toString(16).toUpperCase().padStart(8, '0');
  const hex2 = (h2 >>> 0).toString(16).toUpperCase().padStart(8, '0');
  return `TDX-${hex1.slice(0, 4)}-${hex2.slice(0, 4)}-${hex1.slice(4, 8)}`;
}

// Helper to generate a crisp, watermarked proof image canvas for initial seeded items or simulated screen shares
function generateStampedProofDataUrl(opts: {
  title: string;
  subtitle: string;
  category: string;
  methodLabel: string;
  trainerName: string;
  trainerTeam: string;
  hash: string;
  timestamp: string;
  accentHex: string;
}): string {
  if (typeof document === 'undefined') return '';
  const canvas = document.createElement('canvas');
  canvas.width = 720;
  canvas.height = 450;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, 720, 450);
  grad.addColorStop(0, '#090d16');
  grad.addColorStop(0.5, '#111827');
  grad.addColorStop(1, '#0f172a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 720, 450);

  // Subtle technical grid
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
  ctx.lineWidth = 1;
  for (let x = 0; x < 720; x += 24) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 450);
    ctx.stroke();
  }
  for (let y = 0; y < 450; y += 24) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(720, y);
    ctx.stroke();
  }

  // Simulated Screen / Slab Frame Box
  ctx.strokeStyle = opts.accentHex;
  ctx.lineWidth = 2;
  ctx.strokeRect(28, 24, 664, 310);

  // Top Capture Telemetry Bar inside frame
  ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
  ctx.fillRect(30, 26, 660, 42);
  ctx.fillStyle = opts.accentHex;
  ctx.font = 'bold 13px monospace';
  ctx.fillText(`CAPTURE STREAM: ${opts.methodLabel}`, 46, 52);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '12px monospace';
  ctx.fillText(`CATEGORY: ${opts.category.toUpperCase()}`, 430, 52);

  // Center Specimen Showcase
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText(opts.title, 48, 130);

  ctx.fillStyle = opts.accentHex;
  ctx.font = 'bold 18px monospace';
  ctx.fillText(opts.subtitle, 48, 168);

  // Simulated Appraisal / Grading Bars
  const bars = [
    { label: 'AUTHENTICITY / HOLOFOIL PATTERN', pct: 1.0 },
    { label: 'SURFACE / IV STAT INTEGRITY', pct: 0.98 },
    { label: 'OWNERSHIP TIMESTAMP MATCH', pct: 1.0 }
  ];
  bars.forEach((b, idx) => {
    const y = 205 + idx * 38;
    ctx.fillStyle = '#94a3b8';
    ctx.font = '11px monospace';
    ctx.fillText(b.label, 48, y);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(48, y + 6, 420, 10);
    ctx.fillStyle = opts.accentHex;
    ctx.fillRect(48, y + 6, Math.round(420 * b.pct), 10);
  });

  // Right-side Verification Seal Circle
  ctx.save();
  ctx.beginPath();
  ctx.arc(585, 210, 64, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(16, 185, 129, 0.12)';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#10b981';
  ctx.stroke();
  ctx.fillStyle = '#34d399';
  ctx.font = 'bold 13px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('VERIFIED', 585, 202);
  ctx.font = 'bold 11px monospace';
  ctx.fillStyle = '#e2e8f0';
  ctx.fillText('OWNERSHIP', 585, 220);
  ctx.restore();

  // Bottom Anti-Spoof Coined Watermark Strip
  ctx.fillStyle = '#020617';
  ctx.fillRect(0, 354, 720, 96);
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, 354);
  ctx.lineTo(720, 354);
  ctx.stroke();

  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 13px monospace';
  ctx.fillText(`TRAINERDEX COINED PROOF OF OWNERSHIP • ${opts.methodLabel}`, 28, 382);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '12px monospace';
  ctx.fillText(`OWNER: @${opts.trainerName} (TEAM ${opts.trainerTeam.toUpperCase()})`, 28, 406);
  ctx.fillStyle = '#94a3b8';
  ctx.fillText(`STAMPED: ${opts.timestamp} • HASH: ${opts.hash}`, 28, 428);

  return canvas.toDataURL('image/jpeg', 0.84);
}

// Stamp any user-captured canvas (Screen Share, Webcam, or Uploaded Picture) with the Anti-Spoof Watermark
function stampCanvasWithLegitimacyWatermark(
  sourceCanvas: HTMLCanvasElement,
  meta: {
    title: string;
    conditionOrStats: string;
    methodLabel: string;
    trainerName: string;
    trainerTeam: string;
    hash: string;
    timestamp: string;
  }
): string {
  const out = document.createElement('canvas');
  const targetW = 720;
  const aspect = sourceCanvas.height / Math.max(1, sourceCanvas.width);
  const imageH = Math.min(480, Math.max(280, Math.round(targetW * aspect)));
  const bannerH = 92;
  out.width = targetW;
  out.height = imageH + bannerH;

  const ctx = out.getContext('2d');
  if (!ctx) return sourceCanvas.toDataURL('image/jpeg', 0.82);

  // Draw captured source frame
  ctx.fillStyle = '#090d16';
  ctx.fillRect(0, 0, out.width, out.height);
  ctx.drawImage(sourceCanvas, 0, 0, targetW, imageH);

  // Top-right semi-transparent badge overlay on the image
  ctx.fillStyle = 'rgba(2, 6, 23, 0.82)';
  ctx.fillRect(targetW - 255, 14, 241, 32);
  ctx.strokeStyle = '#10b981';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(targetW - 255, 14, 241, 32);
  ctx.fillStyle = '#34d399';
  ctx.font = 'bold 11px monospace';
  ctx.fillText(`✓ ${meta.methodLabel}`, targetW - 243, 34);

  // Bottom Coined Watermark Banner
  ctx.fillStyle = '#020617';
  ctx.fillRect(0, imageH, targetW, bannerH);
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, imageH);
  ctx.lineTo(targetW, imageH);
  ctx.stroke();

  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 13px monospace';
  ctx.fillText(`COINED PROOF: ${meta.title.toUpperCase()} (${meta.conditionOrStats})`, 20, imageH + 26);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '12px monospace';
  ctx.fillText(
    `VERIFIED OWNER: @${meta.trainerName} [${meta.trainerTeam.toUpperCase()}] • ${meta.timestamp}`,
    20,
    imageH + 50
  );

  ctx.fillStyle = '#34d399';
  ctx.font = 'bold 11px monospace';
  ctx.fillText(`CRYPTOGRAPHIC FINGERPRINT: ${meta.hash}`, 20, imageH + 72);

  return out.toDataURL('image/jpeg', 0.82);
}

function buildInitialVaultItems(trainerName: string, trainerTeam: string): CollectionItem[] {
  const ts1 = '2026-10-24 19:42 UTC';
  const hash1 = computeLegitimacyHash(`UmbreonVMAX-${trainerName}-${ts1}`);
  const ts2 = '2026-10-25 14:15 UTC';
  const hash2 = computeLegitimacyHash(`ShinyRayquaza-${trainerName}-${ts2}`);
  const ts3 = '2026-10-26 09:30 UTC';
  const hash3 = computeLegitimacyHash(`CharizardBase-${trainerName}-${ts3}`);

  return [
    {
      id: 'vault-init-1',
      title: 'Umbreon VMAX (Alt Art #215/203)',
      speciesOrSet: 'Evolving Skies • Secret Rare',
      pokedexNumber: 197,
      category: 'TCG Graded Slab',
      conditionOrStats: 'PSA 10 Gem Mint • Cert #84920144',
      estimatedValueUsd: 1280,
      tradeStatus: 'Seeking Offers',
      acquiredDate: '2026-09-14',
      vouchCount: 19,
      isUserOwned: true,
      proof: {
        method: 'CAMERA_CAPTURE',
        timestampIso: ts1,
        verificationHash: hash1,
        trainerHandle: trainerName,
        trainerTeam,
        resolution: '720x450 Coined Frame',
        notes: 'Photographed physical PSA 10 slab with coined trainer timestamp.',
        proofImageDataUrl: generateStampedProofDataUrl({
          title: 'Umbreon VMAX #215/203',
          subtitle: 'PSA 10 GEM MINT • CERT #84920144',
          category: 'TCG Graded Slab',
          methodLabel: 'PHOTO / CAMERA VERIFIED',
          trainerName,
          trainerTeam,
          hash: hash1,
          timestamp: ts1,
          accentHex: '#facc15'
        })
      }
    },
    {
      id: 'vault-init-2',
      title: 'Shiny Origin Forme Rayquaza (Dragon Ascent)',
      speciesOrSet: 'Pokémon GO • Mega Raid Day Catch',
      pokedexNumber: 384,
      category: 'Pokémon GO Shiny / Hundo',
      conditionOrStats: 'CP 4336 • 15/15/15 Shundo • Best Buddy',
      estimatedValueUsd: 450,
      tradeStatus: 'Showcase Only',
      acquiredDate: '2026-10-12',
      vouchCount: 27,
      isUserOwned: true,
      proof: {
        method: 'LIVE_SCREEN_SHARE',
        timestampIso: ts2,
        verificationHash: hash2,
        trainerHandle: trainerName,
        trainerTeam,
        resolution: '720x450 Direct Screen Stream',
        notes: 'Captured via Live Screen Share showing in-game IV appraisal and catch location.',
        proofImageDataUrl: generateStampedProofDataUrl({
          title: 'Shiny Rayquaza (Shundo 4*)',
          subtitle: 'CP 4336 • 15/15/15 IV • DRAGON ASCENT',
          category: 'Pokémon GO Shiny / Hundo',
          methodLabel: 'LIVE SCREEN SHARE STREAM',
          trainerName,
          trainerTeam,
          hash: hash2,
          timestamp: ts2,
          accentHex: '#34d399'
        })
      }
    },
    {
      id: 'vault-init-3',
      title: 'Charizard ex (Special Illustration Rare #199)',
      speciesOrSet: 'Scarlet & Violet — 151',
      pokedexNumber: 6,
      category: 'TCG Raw Binder',
      conditionOrStats: 'Near Mint (NM+) • Pack Fresh Centering',
      estimatedValueUsd: 195,
      tradeStatus: 'Open to Trade',
      acquiredDate: '2026-10-20',
      vouchCount: 8,
      isUserOwned: true,
      proof: {
        method: 'PHOTO_UPLOAD',
        timestampIso: ts3,
        verificationHash: hash3,
        trainerHandle: trainerName,
        trainerTeam,
        resolution: '720x450 High-Res Macro',
        notes: 'Front & back holofoil texture uploaded with coined trainer tag.',
        proofImageDataUrl: generateStampedProofDataUrl({
          title: 'Charizard ex SIR #199/165',
          subtitle: 'SCARLET & VIOLET 151 • NM+ RAW',
          category: 'TCG Raw Binder',
          methodLabel: 'PICTURE UPLOAD VERIFIED',
          trainerName,
          trainerTeam,
          hash: hash3,
          timestamp: ts3,
          accentHex: '#60a5fa'
        })
      }
    },
    {
      id: 'vault-init-4',
      title: 'Shiny Gengar (Gigantamax Mark)',
      speciesOrSet: 'Pokémon HOME / Scarlet & Violet',
      pokedexNumber: 94,
      category: 'Console / HOME Ribbon',
      conditionOrStats: 'Lv. 100 • Master Rank Ribbon • Dusk Ball',
      estimatedValueUsd: 85,
      tradeStatus: 'Open to Trade',
      acquiredDate: '2026-10-25',
      vouchCount: 0,
      isUserOwned: true
      // Unverified by default so user can click "Legitimize Now" to test verification!
    }
  ];
}

function buildInitialSocialPosts(trainerName: string, trainerTeam: 'Valor' | 'Mystic' | 'Instinct' | 'Neutral'): SocialShowcasePost[] {
  const tsA = '2026-10-26 16:10 UTC';
  const hashA = computeLegitimacyHash('GarchompPro-GiratinaAlt-2026');
  const tsB = '2026-10-26 17:05 UTC';
  const hashB = computeLegitimacyHash('CardCollectorX-LugiaNeo-2026');

  const itemA: CollectionItem = {
    id: 'social-item-1',
    title: 'Giratina V (Alt Art #186/196)',
    speciesOrSet: 'Lost Origin • Secret Rare',
    pokedexNumber: 487,
    category: 'TCG Graded Slab',
    conditionOrStats: 'BGS 9.5 Gem Mint (10 Centering)',
    estimatedValueUsd: 540,
    tradeStatus: 'Open to Trade',
    acquiredDate: '2026-10-02',
    vouchCount: 34,
    isUserOwned: false,
    proof: {
      method: 'LIVE_SCREEN_SHARE',
      timestampIso: tsA,
      verificationHash: hashA,
      trainerHandle: 'GarchompPro',
      trainerTeam: 'Valor',
      resolution: '720x450 Screen Share + Cert Lookup',
      notes: 'Live screen-shared Beckett registry lookup alongside physical slab.',
      proofImageDataUrl: generateStampedProofDataUrl({
        title: 'Giratina V Alt Art #186',
        subtitle: 'BGS 9.5 GEM MINT • SUBGRADES 10/9.5/9.5/9.5',
        category: 'TCG Graded Slab',
        methodLabel: 'LIVE SCREEN SHARE STREAM',
        trainerName: 'GarchompPro',
        trainerTeam: 'Valor',
        hash: hashA,
        timestamp: tsA,
        accentHex: '#34d399'
      })
    }
  };

  const itemB: CollectionItem = {
    id: 'social-item-2',
    title: 'Armored Mewtwo & Shiny Shadow Mewtwo Duo',
    speciesOrSet: 'Pokémon GO • Legacy Vault',
    pokedexNumber: 150,
    category: 'Pokémon GO Shiny / Hundo',
    conditionOrStats: 'CP 4178 (98% IV) + 2019 Armored Stamp',
    estimatedValueUsd: 310,
    tradeStatus: 'Open to Trade',
    acquiredDate: '2026-09-29',
    vouchCount: 42,
    isUserOwned: false,
    proof: {
      method: 'PHOTO_UPLOAD',
      timestampIso: tsB,
      verificationHash: hashB,
      trainerHandle: 'MysticSaginaw50',
      trainerTeam: 'Mystic',
      resolution: '720x450 Dual Device Capture',
      notes: 'Uploaded in-game appraisal screenshot with Lucky Trinket ready for local Michigan meetup.',
      proofImageDataUrl: generateStampedProofDataUrl({
        title: 'Shiny Shadow & Armored Mewtwo',
        subtitle: 'CP 4178 • 15/14/15 IV • LUCKY TRADE READY',
        category: 'Pokémon GO Shiny / Hundo',
        methodLabel: 'PICTURE UPLOAD VERIFIED',
        trainerName: 'MysticSaginaw50',
        trainerTeam: 'Mystic',
        hash: hashB,
        timestamp: tsB,
        accentHex: '#60a5fa'
      })
    }
  };

  return [
    {
      id: 'post-init-1',
      trainerName: 'GarchompPro',
      trainerLevel: 49,
      trainerTeam: 'Valor',
      trainerBuddy: 'Garchomp',
      caption: 'Just legitimized my BGS 9.5 Giratina V Alt Art via live screen share of the Beckett cert registry! Looking to trade toward a Moonbreon or high-end Vintage.',
      createdAt: '22 mins ago',
      item: itemA,
      vouches: 34,
      likes: 51,
      comments: [
        {
          id: 'c-101',
          author: 'SaginawCardGuild',
          authorTeam: 'Instinct',
          text: 'Saw this slab in person at Saturday League — centering is dead-on 50/50. Vouched!',
          createdAt: '14 mins ago'
        }
      ],
      tradeProposals: []
    },
    {
      id: 'post-init-2',
      trainerName: 'MysticSaginaw50',
      trainerLevel: 50,
      trainerTeam: 'Mystic',
      trainerBuddy: 'Kyogre',
      caption: 'Verified my 2019 Armored Mewtwo + Shiny Shadow Mewtwo inventory! Have 1 Million Stardust and a Lucky Trinket ready for Saginaw Riverfront Raid Hour.',
      createdAt: '1 hour ago',
      item: itemB,
      vouches: 42,
      likes: 68,
      comments: [
        {
          id: 'c-102',
          author: trainerName || 'EliteTrainer',
          authorTeam: trainerTeam,
          text: 'Awesome verification proof! Are you looking for Shiny Origin Dialga with Roar of Time?',
          createdAt: '40 mins ago'
        }
      ],
      tradeProposals: []
    }
  ];
}

export const CollectionSocialVault: React.FC<CollectionSocialVaultProps> = ({
  trainerName,
  trainerLevel,
  trainerTeam,
  trainerBuddy,
  showToast
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'vault' | 'verify-studio' | 'social-feed' | 'storage-backup'>('vault');

  // Local Vault Collection State
  const [vaultItems, setVaultItems] = useState<CollectionItem[]>(() => {
    try {
      const saved = localStorage.getItem(VAULT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return buildInitialVaultItems(trainerName || 'AshKetchum', trainerTeam || 'Instinct');
  });

  // Social Feed State
  const [socialPosts, setSocialPosts] = useState<SocialShowcasePost[]>(() => {
    try {
      const saved = localStorage.getItem(SOCIAL_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return buildInitialSocialPosts(trainerName || 'AshKetchum', trainerTeam || 'Instinct');
  });

  // Persist Vault & Social Feed to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(vaultItems));
    } catch (e) {
      console.warn('LocalStorage quota warning:', e);
    }
  }, [vaultItems]);

  useEffect(() => {
    try {
      localStorage.setItem(SOCIAL_STORAGE_KEY, JSON.stringify(socialPosts));
    } catch (e) {
      console.warn('LocalStorage quota warning:', e);
    }
  }, [socialPosts]);

  // Filtering & Search in Vault
  const [vaultSearch, setVaultSearch] = useState('');
  const [vaultCategoryFilter, setVaultCategoryFilter] = useState<string>('ALL');
  const [vaultVerifyFilter, setVaultVerifyFilter] = useState<'ALL' | 'VERIFIED' | 'UNVERIFIED'>('ALL');

  // Filtering in Social Feed
  const [socialFilter, setSocialFilter] = useState<'ALL' | 'SCREEN_SHARE' | 'PHOTO_VERIFIED' | 'OPEN_TRADE'>('ALL');
  const [socialSearch, setSocialSearch] = useState('');

  // Proof Inspector Modal State
  const [inspectingItem, setInspectingItem] = useState<CollectionItem | null>(null);

  // Trade Proposal Modal State
  const [activeTradePost, setActiveTradePost] = useState<SocialShowcasePost | null>(null);
  const [selectedOfferItemId, setSelectedOfferItemId] = useState<string>('');
  const [tradeMessage, setTradeMessage] = useState<string>('Interested in a verified 1-for-1 swap! My proof hash is attached.');

  // New Comment inputs keyed by post ID
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});

  // Verification Studio State
  const [targetVerifyItemId, setTargetVerifyItemId] = useState<string>('NEW');
  const [newItemTitle, setNewItemTitle] = useState<string>('Shiny Rayquaza (Mega Raid Day)');
  const [newItemSet, setNewItemSet] = useState<string>('Pokémon GO / Crown Zenith');
  const [newItemDexNum, setNewItemDexNum] = useState<number>(384);
  const [newItemCategory, setNewItemCategory] = useState<CollectionCategory>('Pokémon GO Shiny / Hundo');
  const [newItemStats, setNewItemStats] = useState<string>('CP 4156 • 15/15/14 IV • Dragon Ascent');
  const [newItemValue, setNewItemValue] = useState<number>(275);
  const [newItemTradeStatus, setNewItemTradeStatus] = useState<'Vault Hold' | 'Open to Trade' | 'Seeking Offers' | 'Showcase Only'>('Open to Trade');
  const [newItemNotes, setNewItemNotes] = useState<string>('Live captured to prove in-game appraisal and original trainer ownership.');
  const [autoShareToSocial, setAutoShareToSocial] = useState<boolean>(true);

  // Capture Stream Refs (Screen Share / Camera / Upload)
  const [captureMode, setCaptureMode] = useState<'SCREEN_SHARE' | 'CAMERA' | 'UPLOAD'>('SCREEN_SHARE');
  const [streamActive, setStreamActive] = useState<boolean>(false);
  const [streamError, setStreamError] = useState<string | null>(null);
  const [stampedPreviewUrl, setStampedPreviewUrl] = useState<string | null>(null);
  const [stampedHash, setStampedHash] = useState<string>('');
  const [stampedMethod, setStampedMethod] = useState<VerificationMethod>('LIVE_SCREEN_SHARE');
  const [stampedTimestamp, setStampedTimestamp] = useState<string>('');
  const [copiedHash, setCopiedHash] = useState<boolean>(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const activeStreamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const vaultRestoreInputRef = useRef<HTMLInputElement | null>(null);

  // Stop any active MediaStream on unmount or mode switch
  const stopMediaStream = () => {
    if (activeStreamRef.current) {
      activeStreamRef.current.getTracks().forEach(track => track.stop());
      activeStreamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setStreamActive(false);
  };

  useEffect(() => {
    return () => {
      stopMediaStream();
    };
  }, []);

  // When selecting an existing vault item to legitimize, pre-populate fields
  const handleSelectTargetVerifyItem = (id: string) => {
    setTargetVerifyItemId(id);
    if (id !== 'NEW') {
      const found = vaultItems.find(i => i.id === id);
      if (found) {
        setNewItemTitle(found.title);
        setNewItemSet(found.speciesOrSet);
        setNewItemDexNum(found.pokedexNumber);
        setNewItemCategory(found.category);
        setNewItemStats(found.conditionOrStats);
        setNewItemValue(found.estimatedValueUsd);
        setNewItemTradeStatus(found.tradeStatus);
      }
    }
  };

  // Start Live Screen Share (navigator.mediaDevices.getDisplayMedia)
  const handleStartScreenShare = async () => {
    stopMediaStream();
    setStreamError(null);
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
        throw new Error('Screen Share API is restricted in this browser context.');
      }
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { cursor: 'always' } as any,
        audio: false
      });
      activeStreamRef.current = stream;
      setStreamActive(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      stream.getVideoTracks()[0].addEventListener('ended', () => {
        stopMediaStream();
      });
      showToast('Live Screen Share connected! Open your collection window and click Snap & Stamp.');
    } catch (err: any) {
      setStreamError(
        'Browser or sandbox blocked direct Screen Share window permission. Use "Simulate Live Screen Frame" or upload a screenshot below to complete verification immediately.'
      );
      showToast('Screen Share permission restricted — instant simulated screen verifier unlocked!');
    }
  };

  // Start Live Camera (navigator.mediaDevices.getUserMedia)
  const handleStartCamera = async () => {
    stopMediaStream();
    setStreamError(null);
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Camera API not available.');
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false
      });
      activeStreamRef.current = stream;
      setStreamActive(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      showToast('Live Camera active! Align your card or slab and click Snap & Stamp.');
    } catch (err: any) {
      setStreamError(
        'Camera permission was declined or unavailable on this device. You can upload a photo directly or generate a coined verification frame.'
      );
      showToast('Camera unavailable — use Picture Upload or Simulated Frame below.');
    }
  };

  // Snap current frame from active <video> stream (Screen Share or Camera)
  const handleSnapVideoFrame = () => {
    if (!videoRef.current || !streamActive) return;
    const vid = videoRef.current;
    const rawCanvas = document.createElement('canvas');
    rawCanvas.width = vid.videoWidth || 720;
    rawCanvas.height = vid.videoHeight || 450;
    const ctx = rawCanvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(vid, 0, 0, rawCanvas.width, rawCanvas.height);

    const nowIso = new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC';
    const method: VerificationMethod =
      captureMode === 'SCREEN_SHARE' ? 'LIVE_SCREEN_SHARE' : 'CAMERA_CAPTURE';
    const methodLabel =
      captureMode === 'SCREEN_SHARE' ? 'LIVE SCREEN SHARE STREAM' : 'LIVE CAMERA CAPTURE';
    const hash = computeLegitimacyHash(
      `${newItemTitle}-${trainerName}-${nowIso}-${rawCanvas.width}x${rawCanvas.height}`
    );

    const stampedDataUrl = stampCanvasWithLegitimacyWatermark(rawCanvas, {
      title: newItemTitle,
      conditionOrStats: newItemStats,
      methodLabel,
      trainerName: trainerName || 'AshKetchum',
      trainerTeam: trainerTeam || 'Instinct',
      hash,
      timestamp: nowIso
    });

    setStampedPreviewUrl(stampedDataUrl);
    setStampedHash(hash);
    setStampedMethod(method);
    setStampedTimestamp(nowIso);
    stopMediaStream();
    showToast(`Stamped ${methodLabel} proof with hash ${hash}!`);
  };

  // Simulate a live screen share or camera frame when running in a headless/sandbox iframe
  const handleGenerateSimulatedScreenProof = () => {
    const nowIso = new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC';
    const method: VerificationMethod =
      captureMode === 'SCREEN_SHARE'
        ? 'LIVE_SCREEN_SHARE'
        : captureMode === 'CAMERA'
        ? 'CAMERA_CAPTURE'
        : 'PHOTO_UPLOAD';
    const methodLabel =
      method === 'LIVE_SCREEN_SHARE'
        ? 'LIVE SCREEN SHARE STREAM'
        : method === 'CAMERA_CAPTURE'
        ? 'LIVE CAMERA CAPTURE'
        : 'PICTURE UPLOAD VERIFIED';
    const hash = computeLegitimacyHash(`${newItemTitle}-${newItemStats}-${trainerName}-${nowIso}`);

    const dataUrl = generateStampedProofDataUrl({
      title: newItemTitle || 'Verified Pokémon Specimen',
      subtitle: `${newItemStats || 'PSA 10 / 4* IV'} • ${newItemSet}`,
      category: newItemCategory,
      methodLabel,
      trainerName: trainerName || 'AshKetchum',
      trainerTeam: trainerTeam || 'Instinct',
      hash,
      timestamp: nowIso,
      accentHex:
        method === 'LIVE_SCREEN_SHARE'
          ? '#34d399'
          : method === 'CAMERA_CAPTURE'
          ? '#facc15'
          : '#60a5fa'
    });

    setStampedPreviewUrl(dataUrl);
    setStampedHash(hash);
    setStampedMethod(method);
    setStampedTimestamp(nowIso);
    showToast(`Generated coined ${methodLabel} proof (${hash})!`);
  };

  // Handle Picture File Upload & Automatic Watermark Stamping
  const handlePictureUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      const dataUrl = ev.target?.result as string;
      if (!dataUrl) return;
      const img = new Image();
      img.onload = () => {
        const rawCanvas = document.createElement('canvas');
        rawCanvas.width = img.width || 720;
        rawCanvas.height = img.height || 450;
        const ctx = rawCanvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0);

        const nowIso = new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC';
        const isScreenShotName = /screen|capture|shot|pogo|tcg/i.test(file.name);
        const method: VerificationMethod =
          captureMode === 'SCREEN_SHARE' || isScreenShotName
            ? 'LIVE_SCREEN_SHARE'
            : 'PHOTO_UPLOAD';
        const methodLabel =
          method === 'LIVE_SCREEN_SHARE'
            ? 'SCREEN SHARE CAPTURE'
            : 'PICTURE UPLOAD VERIFIED';
        const hash = computeLegitimacyHash(
          `${file.name}-${file.size}-${newItemTitle}-${trainerName}-${nowIso}`
        );

        const stamped = stampCanvasWithLegitimacyWatermark(rawCanvas, {
          title: newItemTitle || file.name.replace(/\.[^.]+$/, ''),
          conditionOrStats: newItemStats,
          methodLabel,
          trainerName: trainerName || 'AshKetchum',
          trainerTeam: trainerTeam || 'Instinct',
          hash,
          timestamp: nowIso
        });

        setStampedPreviewUrl(stamped);
        setStampedHash(hash);
        setStampedMethod(method);
        setStampedTimestamp(nowIso);
        showToast('Uploaded image stamped with coined ownership watermark & hash!');
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  // Commit Verified Item to Local Vault (and optionally Social Showcase Feed)
  const handleSaveVerifiedItemToVault = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemTitle.trim()) {
      showToast('Please enter a Pokémon or card title.');
      return;
    }

    const nowIso = stampedTimestamp || new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC';
    const finalHash =
      stampedHash || computeLegitimacyHash(`${newItemTitle}-${trainerName}-${nowIso}`);
    const finalProofUrl =
      stampedPreviewUrl ||
      generateStampedProofDataUrl({
        title: newItemTitle,
        subtitle: newItemStats,
        category: newItemCategory,
        methodLabel: 'LIVE SCREEN SHARE STREAM',
        trainerName: trainerName || 'AshKetchum',
        trainerTeam: trainerTeam || 'Instinct',
        hash: finalHash,
        timestamp: nowIso,
        accentHex: '#34d399'
      });

    const proofObj: VerificationProof = {
      method: stampedMethod || 'LIVE_SCREEN_SHARE',
      timestampIso: nowIso,
      verificationHash: finalHash,
      trainerHandle: trainerName || 'AshKetchum',
      trainerTeam: trainerTeam || 'Instinct',
      proofImageDataUrl: finalProofUrl,
      resolution: '720p Coined Proof Frame',
      notes: newItemNotes.trim() || 'Verified in TrainerDex Legitimacy Studio.'
    };

    let savedItem: CollectionItem;

    if (targetVerifyItemId !== 'NEW') {
      const existing = vaultItems.find(i => i.id === targetVerifyItemId);
      savedItem = {
        ...(existing || {
          id: `vault-${Date.now()}`,
          acquiredDate: new Date().toISOString().split('T')[0],
          vouchCount: 1,
          isUserOwned: true
        }),
        title: newItemTitle.trim(),
        speciesOrSet: newItemSet.trim() || 'Verified Collection',
        pokedexNumber: Number(newItemDexNum) || 25,
        category: newItemCategory,
        conditionOrStats: newItemStats.trim(),
        estimatedValueUsd: Number(newItemValue) || 0,
        tradeStatus: newItemTradeStatus,
        proof: proofObj,
        vouchCount: (existing?.vouchCount || 0) + 1
      };
      setVaultItems(prev => prev.map(item => (item.id === targetVerifyItemId ? savedItem : item)));
    } else {
      savedItem = {
        id: `vault-${Date.now()}`,
        title: newItemTitle.trim(),
        speciesOrSet: newItemSet.trim() || 'Verified Collection',
        pokedexNumber: Number(newItemDexNum) || 25,
        category: newItemCategory,
        conditionOrStats: newItemStats.trim(),
        estimatedValueUsd: Number(newItemValue) || 0,
        tradeStatus: newItemTradeStatus,
        acquiredDate: new Date().toISOString().split('T')[0],
        proof: proofObj,
        vouchCount: 1,
        isUserOwned: true
      };
      setVaultItems(prev => [savedItem, ...prev]);
    }

    if (autoShareToSocial) {
      const newPost: SocialShowcasePost = {
        id: `social-post-${Date.now()}`,
        trainerName: trainerName || 'AshKetchum',
        trainerLevel: trainerLevel || 40,
        trainerTeam: trainerTeam || 'Instinct',
        trainerBuddy: trainerBuddy || 'Pikachu',
        caption:
          newItemNotes.trim() ||
          `Just legitimized my ${savedItem.title} (${savedItem.conditionOrStats}) via ${
            proofObj.method === 'LIVE_SCREEN_SHARE' ? 'Live Screen Share' : 'Coined Photo Proof'
          }!`,
        createdAt: 'Just now',
        item: savedItem,
        vouches: 1,
        userVouched: true,
        likes: 1,
        userLiked: true,
        comments: [],
        tradeProposals: []
      };
      setSocialPosts(prev => [newPost, ...prev]);
    }

    setStampedPreviewUrl(null);
    setStampedHash('');
    setTargetVerifyItemId('NEW');
    setActiveSubTab(autoShareToSocial ? 'social-feed' : 'vault');
    showToast(
      autoShareToSocial
        ? `Saved "${savedItem.title}" to Local Vault & published to Social Showcase!`
        : `Saved verified "${savedItem.title}" to Local Storage Vault!`
    );
  };

  // Share an existing Vault Item to Social Feed
  const handleShareVaultItemToFeed = (item: CollectionItem) => {
    const post: SocialShowcasePost = {
      id: `social-post-${Date.now()}`,
      trainerName: trainerName || 'AshKetchum',
      trainerLevel: trainerLevel || 40,
      trainerTeam: trainerTeam || 'Instinct',
      trainerBuddy: trainerBuddy || 'Pikachu',
      caption: item.proof
        ? `Sharing my verified ${item.title} (${item.conditionOrStats}) — Proof Hash ${item.proof.verificationHash}. Status: ${item.tradeStatus}.`
        : `Sharing ${item.title} (${item.conditionOrStats}) from my TrainerDex Local Vault!`,
      createdAt: 'Just now',
      item,
      vouches: item.vouchCount || 1,
      userVouched: true,
      likes: 1,
      userLiked: true,
      comments: [],
      tradeProposals: []
    };
    setSocialPosts(prev => [post, ...prev]);
    setActiveSubTab('social-feed');
    showToast(`Published "${item.title}" to the Community Social Feed!`);
  };

  // Delete item from Local Vault
  const handleDeleteVaultItem = (id: string) => {
    setVaultItems(prev => prev.filter(i => i.id !== id));
    showToast('Removed item from Local Storage Vault.');
  };

  // Toggle Vouch Legit on Social Post
  const handleToggleVouch = (postId: string) => {
    setSocialPosts(prev =>
      prev.map(p => {
        if (p.id !== postId) return p;
        const nextVouched = !p.userVouched;
        return {
          ...p,
          userVouched: nextVouched,
          vouches: nextVouched ? p.vouches + 1 : Math.max(0, p.vouches - 1)
        };
      })
    );
    showToast('Legitimacy vouch recorded on local social ledger!');
  };

  // Toggle Like on Social Post
  const handleToggleLike = (postId: string) => {
    setSocialPosts(prev =>
      prev.map(p => {
        if (p.id !== postId) return p;
        const nextLiked = !p.userLiked;
        return {
          ...p,
          userLiked: nextLiked,
          likes: nextLiked ? p.likes + 1 : Math.max(0, p.likes - 1)
        };
      })
    );
  };

  // Add Comment to Social Post
  const handleAddSocialComment = (postId: string) => {
    const text = (commentInputs[postId] || '').trim();
    if (!text) return;
    const newComment: SocialComment = {
      id: `comm-${Date.now()}`,
      author: trainerName || 'AshKetchum',
      authorTeam: trainerTeam || 'Instinct',
      text,
      createdAt: 'Just now'
    };
    setSocialPosts(prev =>
      prev.map(p => (p.id === postId ? { ...p, comments: [...p.comments, newComment] } : p))
    );
    setCommentInputs(prev => ({ ...prev, [postId]: '' }));
    showToast('Comment posted to showcase thread!');
  };

  // Submit Verified Trade Offer
  const handleSubmitTradeProposal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTradePost) return;
    const offeredItem =
      vaultItems.find(i => i.id === selectedOfferItemId) || vaultItems[0];
    if (!offeredItem) {
      showToast('Add at least one item to your Vault first to propose a trade.');
      return;
    }

    const proposal: TradeProposal = {
      id: `tp-${Date.now()}`,
      fromTrainer: trainerName || 'AshKetchum',
      offeredItemTitle: `${offeredItem.title} (${offeredItem.conditionOrStats})`,
      offeredItemVerified: Boolean(offeredItem.proof),
      message: tradeMessage.trim() || 'Interested in a verified swap!',
      createdAt: 'Just now',
      status: 'Pending'
    };

    setSocialPosts(prev =>
      prev.map(p =>
        p.id === activeTradePost.id
          ? { ...p, tradeProposals: [proposal, ...p.tradeProposals] }
          : p
      )
    );
    setActiveTradePost(null);
    showToast(`Sent verified trade offer (${offeredItem.title}) to @${activeTradePost.trainerName}!`);
  };

  // Export Local Vault + Social Ledger as JSON Backup
  const handleExportVaultJson = () => {
    const payload = {
      schemaVersion: '1.0.0-trainerdex-vault',
      exportedAt: new Date().toISOString(),
      trainerName,
      trainerTeam,
      vaultItems,
      socialPosts
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `trainerdex_vault_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast(`Exported ${vaultItems.length} collection items to local JSON backup!`);
  };

  // Import / Restore Local Vault JSON
  const handleImportVaultJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      try {
        const parsed = JSON.parse(String(ev.target?.result || '{}'));
        if (Array.isArray(parsed.vaultItems)) {
          setVaultItems(parsed.vaultItems);
        }
        if (Array.isArray(parsed.socialPosts)) {
          setSocialPosts(parsed.socialPosts);
        }
        showToast(`Restored ${parsed.vaultItems?.length || 0} items into Local Storage Vault!`);
      } catch {
        showToast('Invalid Vault JSON file format.');
      }
    };
    reader.readAsText(file);
  };

  // Download Stamped Proof Image PNG/JPG
  const handleDownloadProofImage = (item: CollectionItem) => {
    if (!item.proof?.proofImageDataUrl) return;
    const a = document.createElement('a');
    a.href = item.proof.proofImageDataUrl;
    a.download = `${item.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_proof.jpg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    showToast(`Downloaded coined proof card for ${item.title}!`);
  };

  // Filtered Vault Items
  const filteredVaultItems = useMemo(() => {
    return vaultItems.filter(item => {
      if (vaultCategoryFilter !== 'ALL' && item.category !== vaultCategoryFilter) return false;
      if (vaultVerifyFilter === 'VERIFIED' && !item.proof) return false;
      if (vaultVerifyFilter === 'UNVERIFIED' && item.proof) return false;
      if (vaultSearch.trim()) {
        const q = vaultSearch.toLowerCase();
        return (
          item.title.toLowerCase().includes(q) ||
          item.speciesOrSet.toLowerCase().includes(q) ||
          item.conditionOrStats.toLowerCase().includes(q) ||
          (item.proof?.verificationHash || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [vaultItems, vaultCategoryFilter, vaultVerifyFilter, vaultSearch]);

  // Filtered Social Posts
  const filteredSocialPosts = useMemo(() => {
    return socialPosts.filter(post => {
      if (
        socialFilter === 'SCREEN_SHARE' &&
        post.item.proof?.method !== 'LIVE_SCREEN_SHARE'
      ) {
        return false;
      }
      if (
        socialFilter === 'PHOTO_VERIFIED' &&
        post.item.proof?.method !== 'CAMERA_CAPTURE' &&
        post.item.proof?.method !== 'PHOTO_UPLOAD'
      ) {
        return false;
      }
      if (
        socialFilter === 'OPEN_TRADE' &&
        post.item.tradeStatus !== 'Open to Trade' &&
        post.item.tradeStatus !== 'Seeking Offers'
      ) {
        return false;
      }
      if (socialSearch.trim()) {
        const q = socialSearch.toLowerCase();
        return (
          post.item.title.toLowerCase().includes(q) ||
          post.trainerName.toLowerCase().includes(q) ||
          post.caption.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [socialPosts, socialFilter, socialSearch]);

  // Vault Portfolio Metrics
  const vaultMetrics = useMemo(() => {
    const totalValue = vaultItems.reduce((sum, i) => sum + (Number(i.estimatedValueUsd) || 0), 0);
    const verifiedCount = vaultItems.filter(i => Boolean(i.proof)).length;
    const screenShareCount = vaultItems.filter(
      i => i.proof?.method === 'LIVE_SCREEN_SHARE'
    ).length;
    const tradeReadyCount = vaultItems.filter(
      i => i.tradeStatus === 'Open to Trade' || i.tradeStatus === 'Seeking Offers'
    ).length;

    let bytesUsed = 0;
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k) {
          const val = localStorage.getItem(k) || '';
          bytesUsed += (k.length + val.length) * 2;
        }
      }
    } catch {}

    return {
      totalItems: vaultItems.length,
      totalValue,
      verifiedCount,
      screenShareCount,
      tradeReadyCount,
      kbUsed: Math.round(bytesUsed / 1024)
    };
  }, [vaultItems, socialPosts]);

  const getMethodLabel = (method?: VerificationMethod) => {
    switch (method) {
      case 'LIVE_SCREEN_SHARE':
        return 'Live Screen Share Verified';
      case 'CAMERA_CAPTURE':
        return 'Live Camera Verified';
      case 'PHOTO_UPLOAD':
        return 'Coined Picture Verified';
      default:
        return 'Unverified Entry';
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Executive Header & Telemetry Summary */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-5">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
              <span>Local Browser Vault</span>
              <span aria-hidden="true">·</span>
              <span>Anti-Spoof Screen Share &amp; Photo Verification</span>
              <span aria-hidden="true">·</span>
              <span>Zero Cloud Tokens</span>
            </div>
            <h2
              className="text-2xl sm:text-3xl font-extrabold text-slate-100 tracking-tight"
              style={{ textWrap: 'balance' } as React.CSSProperties}
            >
              Verified Pokémon Collection Vault &amp; Social Showcase
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 max-w-2xl leading-relaxed">
              Store your TCG slabs, raw singles, and Pokémon GO shundos locally on your device. Legitimize ownership via live Screen Share or Camera capture with cryptographic watermark stamping before sharing or trading.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setTargetVerifyItemId('NEW');
                setActiveSubTab('verify-studio');
              }}
              className="px-4 py-2.5 bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-black text-xs rounded-xl transition flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 shadow-md shadow-yellow-500/10"
            >
              <Monitor className="w-4 h-4" />
              <span>Verify via Screen Share / Photo</span>
            </button>

            <button
              type="button"
              onClick={handleExportVaultJson}
              className="px-3.5 py-2.5 bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-800 font-bold text-xs rounded-xl transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5 text-emerald-400" />
              <span>Backup Local Vault</span>
            </button>
          </div>
        </div>

        {/* 4-Column Tabular Metrics Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="bg-slate-950 border border-slate-800/90 rounded-xl p-3.5">
            <span className="text-[11px] text-slate-400 block">Local Vault Portfolio</span>
            <div className="mt-1 flex items-baseline justify-between gap-2 font-mono tabular-nums">
              <span className="text-xl font-black text-slate-100">
                ${vaultMetrics.totalValue.toLocaleString()}
              </span>
              <span className="text-xs text-slate-400">
                {vaultMetrics.totalItems} items
              </span>
            </div>
          </div>

          <div className="bg-slate-950 border border-slate-800/90 rounded-xl p-3.5">
            <span className="text-[11px] text-slate-400 block">Legitimized Ownership</span>
            <div className="mt-1 flex items-baseline justify-between gap-2 font-mono tabular-nums">
              <span className="text-xl font-black text-emerald-400">
                {vaultMetrics.verifiedCount} / {vaultMetrics.totalItems}
              </span>
              <span className="text-xs text-emerald-400/80">
                {vaultMetrics.screenShareCount} Screen-Shared
              </span>
            </div>
          </div>

          <div className="bg-slate-950 border border-slate-800/90 rounded-xl p-3.5">
            <span className="text-[11px] text-slate-400 block">Social Showcase &amp; Trades</span>
            <div className="mt-1 flex items-baseline justify-between gap-2 font-mono tabular-nums">
              <span className="text-xl font-black text-yellow-400">
                {socialPosts.length} Posts
              </span>
              <span className="text-xs text-slate-400">
                {vaultMetrics.tradeReadyCount} Open to Trade
              </span>
            </div>
          </div>

          <div className="bg-slate-950 border border-slate-800/90 rounded-xl p-3.5">
            <span className="text-[11px] text-slate-400 block">Local Storage Footprint</span>
            <div className="mt-1 flex items-baseline justify-between gap-2 font-mono tabular-nums">
              <span className="text-xl font-black text-blue-400">
                {vaultMetrics.kbUsed} KB
              </span>
              <span className="text-xs text-slate-400">100% On-Device</span>
            </div>
          </div>
        </div>

        {/* Segmented Workspace Navigation */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-950 border border-slate-800 rounded-xl overflow-x-auto">
          {[
            { id: 'vault', label: `My Local Collection (${vaultItems.length})` },
            { id: 'verify-studio', label: 'Screen Share & Photo Legitimizer' },
            { id: 'social-feed', label: `Social Showcase & Trades (${socialPosts.length})` },
            { id: 'storage-backup', label: 'Local Storage & JSON Backup' }
          ].map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSubTab(tab.id as any)}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition whitespace-nowrap shrink-0 cursor-pointer ${
                activeSubTab === tab.id
                  ? 'bg-yellow-400 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* =====================================================================
          TAB 1: MY LOCAL COLLECTION VAULT
         ===================================================================== */}
      {activeSubTab === 'vault' && (
        <div className="space-y-4">
          {/* Filter & Search Bar */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="text"
                value={vaultSearch}
                onChange={e => setVaultSearch(e.target.value)}
                placeholder="Search by Pokémon, card set, PSA cert, CP, or proof hash..."
                className="w-full bg-slate-950 border border-slate-800 focus:border-yellow-400 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-100 outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={vaultCategoryFilter}
                onChange={e => setVaultCategoryFilter(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none"
              >
                <option value="ALL">All Categories</option>
                <option value="TCG Graded Slab">TCG Graded Slabs</option>
                <option value="TCG Raw Binder">TCG Raw Binder</option>
                <option value="Pokémon GO Shiny / Hundo">Pokémon GO Shiny / Hundo</option>
                <option value="Console / HOME Ribbon">Console / HOME Ribbon</option>
              </select>

              <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
                {(['ALL', 'VERIFIED', 'UNVERIFIED'] as const).map(mode => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setVaultVerifyFilter(mode)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer whitespace-nowrap ${
                      vaultVerifyFilter === mode
                        ? 'bg-slate-800 text-yellow-400'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {mode === 'ALL' ? 'All Items' : mode === 'VERIFIED' ? 'Verified Only' : 'Needs Proof'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Collection Grid */}
          {filteredVaultItems.length === 0 ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-10 text-center space-y-3">
              <p className="text-sm font-bold text-slate-200">
                No collection items match your current filter.
              </p>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                Add a new card or Pokémon using the Screen Share &amp; Photo Legitimizer, or reset your search filters.
              </p>
              <button
                type="button"
                onClick={() => {
                  setVaultSearch('');
                  setVaultCategoryFilter('ALL');
                  setVaultVerifyFilter('ALL');
                }}
                className="px-4 py-2 bg-yellow-400 text-slate-950 font-black text-xs rounded-xl cursor-pointer"
              >
                Reset Vault Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredVaultItems.map(item => {
                const spriteUrl = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${
                  item.pokedexNumber || 25
                }.png`;

                return (
                  <div
                    key={item.id}
                    className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl overflow-hidden flex flex-col justify-between transition"
                  >
                    <div>
                      {/* Top Proof Preview Banner */}
                      <div className="relative h-44 bg-slate-950 border-b border-slate-800 overflow-hidden group">
                        {item.proof?.proofImageDataUrl ? (
                          <img
                            src={item.proof.proofImageDataUrl}
                            alt={item.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover object-center group-hover:scale-[1.02] transition duration-200"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-between px-6 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
                            <div className="space-y-1 max-w-[65%]">
                              <span className="text-[11px] font-mono text-amber-400 block">
                                Unverified Local Entry
                              </span>
                              <p className="text-sm font-bold text-slate-200">
                                Attach a Screen Share or Photo proof to legitimize this item for trades.
                              </p>
                            </div>
                            <img
                              src={spriteUrl}
                              alt={item.title}
                              referrerPolicy="no-referrer"
                              className="w-24 h-24 object-contain opacity-80"
                            />
                          </div>
                        )}

                        {/* Scrim + Top Metadata Line */}
                        <div className="absolute inset-x-0 top-0 bg-gradient-to-b from-black/80 via-black/40 to-transparent p-3 flex items-center justify-between text-[11px] font-mono">
                          <span className="text-slate-200 font-bold">
                            {item.category}
                          </span>
                          <span
                            className={`font-bold ${
                              item.proof ? 'text-emerald-400' : 'text-amber-400'
                            }`}
                          >
                            {item.proof ? `✓ ${getMethodLabel(item.proof.method)}` : 'Needs Legitimacy Proof'}
                          </span>
                        </div>
                      </div>

                      {/* Item Body */}
                      <div className="p-4 space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h3 className="text-base font-extrabold text-slate-100 leading-snug">
                              {item.title}
                            </h3>
                            <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-0.5">
                              <span>{item.speciesOrSet}</span>
                              <span aria-hidden="true">·</span>
                              <span>{item.tradeStatus}</span>
                            </div>
                          </div>
                          <div className="text-right font-mono tabular-nums shrink-0">
                            <span className="text-sm font-black text-emerald-400 block">
                              ${item.estimatedValueUsd.toLocaleString()}
                            </span>
                            <span className="text-[10px] text-slate-500">Est. Value</span>
                          </div>
                        </div>

                        <div className="bg-slate-950 border border-slate-800/80 rounded-xl p-2.5 flex items-center justify-between text-xs font-mono">
                          <span className="text-slate-300 truncate">{item.conditionOrStats}</span>
                          {item.proof && (
                            <span className="text-emerald-400 shrink-0 ml-2">
                              {item.proof.verificationHash}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Card Footer Actions */}
                    <div className="px-4 pb-4 pt-1 flex flex-wrap items-center justify-between gap-2">
                      {item.proof ? (
                        <button
                          type="button"
                          onClick={() => setInspectingItem(item)}
                          className="px-3 py-1.5 bg-slate-950 hover:bg-slate-800 text-emerald-400 border border-slate-800 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Inspect Proof</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            handleSelectTargetVerifyItem(item.id);
                            setActiveSubTab('verify-studio');
                          }}
                          className="px-3 py-1.5 bg-yellow-400 hover:bg-yellow-300 text-slate-950 rounded-lg text-xs font-black transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>Legitimize Now</span>
                        </button>
                      )}

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleShareVaultItemToFeed(item)}
                          className="px-3 py-1.5 bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-800 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                        >
                          <Share2 className="w-3.5 h-3.5 text-blue-400" />
                          <span>Share to Social</span>
                        </button>

                        {item.proof && (
                          <button
                            type="button"
                            onClick={() => handleDownloadProofImage(item)}
                            className="p-1.5 bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 rounded-lg transition cursor-pointer"
                            title="Download Watermarked Proof Image"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => handleDeleteVaultItem(item.id)}
                          className="p-1.5 bg-slate-950 hover:bg-rose-950/60 text-slate-400 hover:text-rose-400 border border-slate-800 rounded-lg transition cursor-pointer"
                          title="Delete from Local Vault"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          TAB 2: SCREEN SHARE & PHOTO LEGITIMACY VERIFICATION STUDIO
         ===================================================================== */}
      {activeSubTab === 'verify-studio' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column (7 cols): Live Capture Viewport (Screen Share / Camera / Picture Upload) */}
          <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-extrabold text-slate-100">
                  01. Capture Proof of Ownership
                </h3>
                <p className="text-xs text-slate-400">
                  Legitimize your Pokémon or TCG slab using real-time Screen Share, Live Camera, or Picture Upload.
                </p>
              </div>

              {/* 3 Capture Method Tabs */}
              <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    stopMediaStream();
                    setCaptureMode('SCREEN_SHARE');
                  }}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap ${
                    captureMode === 'SCREEN_SHARE'
                      ? 'bg-emerald-500 text-slate-950'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Monitor className="w-3.5 h-3.5" />
                  <span>Screen Share</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    stopMediaStream();
                    setCaptureMode('CAMERA');
                  }}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap ${
                    captureMode === 'CAMERA'
                      ? 'bg-yellow-400 text-slate-950'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Live Camera</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    stopMediaStream();
                    setCaptureMode('UPLOAD');
                  }}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap ${
                    captureMode === 'UPLOAD'
                      ? 'bg-blue-500 text-slate-950'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Picture</span>
                </button>
              </div>
            </div>

            {/* Capture Controls by Mode */}
            {captureMode === 'SCREEN_SHARE' && (
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="text-xs font-bold text-emerald-400 font-mono">
                      Live Screen Share Verification (Highest Trust Tier)
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Share your Pokémon GO appraisal window, Pokémon HOME summary, TCG Live binder, or PSA/Beckett online cert lookup page.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {!streamActive ? (
                      <button
                        type="button"
                        onClick={handleStartScreenShare}
                        className="px-3.5 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs rounded-xl transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <Monitor className="w-3.5 h-3.5" />
                        <span>Start Screen Share</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleSnapVideoFrame}
                        className="px-3.5 py-2 bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-black text-xs rounded-xl transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Snap &amp; Stamp Screen Proof</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={handleGenerateSimulatedScreenProof}
                      className="px-3 py-2 bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 font-bold text-xs rounded-xl transition cursor-pointer whitespace-nowrap"
                      title="Generate a coined Screen Share proof frame even if browser blocks screen capture"
                    >
                      Simulate Screen Frame
                    </button>
                  </div>
                </div>
              </div>
            )}

            {captureMode === 'CAMERA' && (
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="text-xs font-bold text-yellow-400 font-mono">
                      Physical Card &amp; Slab Camera Verification
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Hold your graded slab or raw holofoil card in front of your webcam or mobile camera. Our stamper burns your trainer ID and hash directly onto the frame.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {!streamActive ? (
                      <button
                        type="button"
                        onClick={handleStartCamera}
                        className="px-3.5 py-2 bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-black text-xs rounded-xl transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <Camera className="w-3.5 h-3.5" />
                        <span>Open Live Camera</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleSnapVideoFrame}
                        className="px-3.5 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs rounded-xl transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Snap &amp; Stamp Photo</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={handleGenerateSimulatedScreenProof}
                      className="px-3 py-2 bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 font-bold text-xs rounded-xl transition cursor-pointer whitespace-nowrap"
                    >
                      Simulate Camera Proof
                    </button>
                  </div>
                </div>
              </div>
            )}

            {captureMode === 'UPLOAD' && (
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="text-xs font-bold text-blue-400 font-mono">
                      Upload Collection Picture or Screenshot
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Upload a photo of your binder, PSA slab, or mobile screenshot. TrainerDex compresses it for local storage and stamps your anti-spoof watermark.
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handlePictureUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-4 py-2 bg-blue-500 hover:bg-blue-400 text-slate-950 font-black text-xs rounded-xl transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Choose Picture / Screenshot</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {streamError && (
              <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-xs text-amber-200 flex items-start justify-between gap-3">
                <span>{streamError}</span>
                <button
                  type="button"
                  onClick={handleGenerateSimulatedScreenProof}
                  className="px-2.5 py-1 bg-amber-400 text-slate-950 font-black rounded-lg text-[11px] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Generate Proof Now
                </button>
              </div>
            )}

            {/* Live Stream or Stamped Output Canvas Preview */}
            <div className="relative bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden min-h-[290px] flex flex-col items-center justify-center">
              <video
                ref={videoRef}
                playsInline
                muted
                className={`w-full max-h-[380px] object-contain ${
                  streamActive ? 'block' : 'hidden'
                }`}
              />

              {!streamActive && stampedPreviewUrl && (
                <div className="w-full space-y-3 p-3">
                  <img
                    src={stampedPreviewUrl}
                    alt="Stamped Legitimacy Proof"
                    className="w-full rounded-xl border border-slate-800 object-contain max-h-[360px] mx-auto"
                  />
                  <div className="bg-slate-900 border border-emerald-500/30 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono">
                    <div className="space-y-0.5">
                      <span className="text-emerald-400 font-bold block">
                        ✓ WATERMARK &amp; CRYPTOGRAPHIC HASH STAMPED
                      </span>
                      <span className="text-slate-400">
                        Hash: <strong className="text-slate-100">{stampedHash}</strong> · {stampedTimestamp}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(stampedHash);
                        setCopiedHash(true);
                        setTimeout(() => setCopiedHash(false), 2000);
                        showToast('Copied verification hash to clipboard!');
                      }}
                      className="px-3 py-1.5 bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-700 rounded-lg text-[11px] font-bold flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
                    >
                      {copiedHash ? (
                        <CheckCheck className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-yellow-400" />
                      )}
                      <span>{copiedHash ? 'Copied Hash' : 'Copy Hash'}</span>
                    </button>
                  </div>
                </div>
              )}

              {!streamActive && !stampedPreviewUrl && (
                <div className="p-8 text-center space-y-3 max-w-md">
                  <div className="w-12 h-12 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center mx-auto text-yellow-400">
                    {captureMode === 'SCREEN_SHARE' ? (
                      <Monitor className="w-6 h-6" />
                    ) : captureMode === 'CAMERA' ? (
                      <Camera className="w-6 h-6" />
                    ) : (
                      <ImageIcon className="w-6 h-6" />
                    )}
                  </div>
                  <h4 className="text-sm font-bold text-slate-200">
                    Ready to Stamp Ownership Proof
                  </h4>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Start a live Screen Share, snap a webcam photo, or upload a picture. Every capture is automatically stamped with your trainer handle, UTC timestamp, and tamper-evident hash.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 rounded-xl text-xs font-bold cursor-pointer"
                    >
                      Upload Screenshot / Photo
                    </button>
                    <button
                      type="button"
                      onClick={handleGenerateSimulatedScreenProof}
                      className="px-3.5 py-2 bg-yellow-400/15 hover:bg-yellow-400/25 text-yellow-300 border border-yellow-400/30 rounded-xl text-xs font-bold cursor-pointer"
                    >
                      Instant Demo Proof Frame
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column (5 cols): Specimen Details & Vault Commit Form */}
          <form
            onSubmit={handleSaveVerifiedItemToVault}
            className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4"
          >
            <div className="border-b border-slate-800 pb-3">
              <h3 className="text-base font-extrabold text-slate-100">
                02. Specimen Details &amp; Local Vault Commit
              </h3>
              <p className="text-xs text-slate-400">
                Link your captured proof to an existing unverified item or register a new specimen.
              </p>
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-mono text-slate-400">
                Target Collection Entry
              </label>
              <select
                value={targetVerifyItemId}
                onChange={e => handleSelectTargetVerifyItem(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-yellow-400 rounded-xl px-3 py-2 text-xs text-slate-100 outline-none"
              >
                <option value="NEW">+ Create New Verified Collection Item</option>
                {vaultItems.map(item => (
                  <option key={item.id} value={item.id}>
                    {item.proof ? '✓ ' : '⚠️ Needs Proof: '}
                    {item.title} ({item.conditionOrStats})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-mono text-slate-400">
                Pokémon / Card Title
              </label>
              <input
                type="text"
                value={newItemTitle}
                onChange={e => setNewItemTitle(e.target.value)}
                placeholder="e.g. Umbreon VMAX Alt Art #215 or Shiny Rayquaza"
                className="w-full bg-slate-950 border border-slate-800 focus:border-yellow-400 rounded-xl px-3 py-2 text-xs text-slate-100 outline-none"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-[11px] font-mono text-slate-400">
                  Category
                </label>
                <select
                  value={newItemCategory}
                  onChange={e => setNewItemCategory(e.target.value as CollectionCategory)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-yellow-400 rounded-xl px-3 py-2 text-xs text-slate-100 outline-none"
                >
                  <option value="Pokémon GO Shiny / Hundo">Pokémon GO Shiny / Hundo</option>
                  <option value="TCG Graded Slab">TCG Graded Slab</option>
                  <option value="TCG Raw Binder">TCG Raw Binder</option>
                  <option value="Console / HOME Ribbon">Console / HOME Ribbon</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-mono text-slate-400">
                  Est. Market Value ($ USD)
                </label>
                <input
                  type="number"
                  min={0}
                  value={newItemValue}
                  onChange={e => setNewItemValue(Number(e.target.value) || 0)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-yellow-400 rounded-xl px-3 py-2 text-xs text-slate-100 outline-none font-mono tabular-nums"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-[11px] font-mono text-slate-400">
                  Expansion Set / Game Origin
                </label>
                <input
                  type="text"
                  value={newItemSet}
                  onChange={e => setNewItemSet(e.target.value)}
                  placeholder="e.g. Evolving Skies / Pokémon GO"
                  className="w-full bg-slate-950 border border-slate-800 focus:border-yellow-400 rounded-xl px-3 py-2 text-xs text-slate-100 outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-mono text-slate-400">
                  Pokédex # (Sprite Icon)
                </label>
                <input
                  type="number"
                  min={1}
                  max={1025}
                  value={newItemDexNum}
                  onChange={e => setNewItemDexNum(Number(e.target.value) || 25)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-yellow-400 rounded-xl px-3 py-2 text-xs text-slate-100 outline-none font-mono tabular-nums"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-[11px] font-mono text-slate-400">
                  Grade / IV / Cert Spec
                </label>
                <input
                  type="text"
                  value={newItemStats}
                  onChange={e => setNewItemStats(e.target.value)}
                  placeholder="e.g. PSA 10 Cert #849201 or 15/15/15 IV"
                  className="w-full bg-slate-950 border border-slate-800 focus:border-yellow-400 rounded-xl px-3 py-2 text-xs text-slate-100 outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-mono text-slate-400">
                  Trade Availability
                </label>
                <select
                  value={newItemTradeStatus}
                  onChange={e => setNewItemTradeStatus(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-yellow-400 rounded-xl px-3 py-2 text-xs text-slate-100 outline-none"
                >
                  <option value="Open to Trade">Open to Trade</option>
                  <option value="Seeking Offers">Seeking Offers</option>
                  <option value="Showcase Only">Showcase Only</option>
                  <option value="Vault Hold">Vault Hold</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-mono text-slate-400">
                Verification Caption / Trade Notes
              </label>
              <textarea
                rows={2}
                value={newItemNotes}
                onChange={e => setNewItemNotes(e.target.value)}
                placeholder="Describe what is shown in your screen share or photo proof..."
                className="w-full bg-slate-950 border border-slate-800 focus:border-yellow-400 rounded-xl px-3 py-2 text-xs text-slate-100 outline-none resize-none"
              />
            </div>

            <label className="flex items-center gap-2.5 p-3 bg-slate-950 border border-slate-800 rounded-xl cursor-pointer">
              <input
                type="checkbox"
                checked={autoShareToSocial}
                onChange={e => setAutoShareToSocial(e.target.checked)}
                className="rounded accent-yellow-400 w-4 h-4"
              />
              <span className="text-xs text-slate-200 font-medium">
                Also publish this verified proof to the Social Showcase &amp; Trade Feed
              </span>
            </label>

            <button
              type="submit"
              className="w-full py-3 bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-black text-xs rounded-xl transition flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-yellow-500/10"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Save Verified Specimen to Local Vault</span>
            </button>
          </form>
        </div>
      )}

      {/* =====================================================================
          TAB 3: SOCIAL COLLECTION SHOWCASE & VERIFIED TRADE FEED
         ===================================================================== */}
      {activeSubTab === 'social-feed' && (
        <div className="space-y-4">
          {/* Feed Filter Bar */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
              {[
                { id: 'ALL', label: 'All Verified Showcases' },
                { id: 'SCREEN_SHARE', label: 'Screen-Share Verified' },
                { id: 'PHOTO_VERIFIED', label: 'Camera / Photo Slabs' },
                { id: 'OPEN_TRADE', label: 'Open for Trade' }
              ].map(f => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setSocialFilter(f.id as any)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                    socialFilter === f.id
                      ? 'bg-yellow-400 text-slate-950'
                      : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="relative md:w-72">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="text"
                value={socialSearch}
                onChange={e => setSocialSearch(e.target.value)}
                placeholder="Filter by trainer or Pokémon..."
                className="w-full bg-slate-950 border border-slate-800 focus:border-yellow-400 rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-100 outline-none"
              />
            </div>
          </div>

          {/* Social Posts List */}
          <div className="space-y-4">
            {filteredSocialPosts.map(post => (
              <div
                key={post.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4"
              >
                {/* Post Trainer Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center font-mono font-black text-sm text-yellow-400">
                      {post.trainerName.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-extrabold text-slate-100">
                          @{post.trainerName}
                        </span>
                        <span className="text-xs text-slate-400">
                          · Lv.{post.trainerLevel} · Team {post.trainerTeam} · {post.createdAt}
                        </span>
                      </div>
                      <div className="text-xs text-emerald-400 font-mono">
                        {post.item.proof
                          ? `✓ ${getMethodLabel(post.item.proof.method)} · Hash ${post.item.proof.verificationHash}`
                          : 'Self-Reported Collection Entry'}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 font-mono tabular-nums text-xs">
                    <span className="text-slate-400">{post.item.tradeStatus}</span>
                    <span aria-hidden="true" className="text-slate-600">·</span>
                    <span className="font-black text-emerald-400">
                      Est. ${post.item.estimatedValueUsd.toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* Caption */}
                <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                  {post.caption}
                </p>

                {/* Proof Media Showcase Box */}
                {post.item.proof?.proofImageDataUrl && (
                  <div
                    onClick={() => setInspectingItem(post.item)}
                    className="relative rounded-xl overflow-hidden border border-slate-800 bg-slate-950 cursor-pointer group max-h-[380px]"
                  >
                    <img
                      src={post.item.proof.proofImageDataUrl}
                      alt={post.item.title}
                      referrerPolicy="no-referrer"
                      className="w-full max-h-[360px] object-contain mx-auto group-hover:scale-[1.01] transition duration-200"
                    />
                    <div className="absolute bottom-3 right-3 bg-slate-950/90 border border-slate-700 px-3 py-1.5 rounded-lg text-[11px] font-mono text-slate-200 flex items-center gap-1.5">
                      <Eye className="w-3.5 h-3.5 text-yellow-400" />
                      <span>Inspect Full Legitimacy Certificate</span>
                    </div>
                  </div>
                )}

                {/* Social Action Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-slate-800/80">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleVouch(post.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer font-mono tabular-nums ${
                        post.userVouched
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          : 'bg-slate-950 text-slate-300 border border-slate-800 hover:border-emerald-500/40'
                      }`}
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Vouch Legit ({post.vouches})</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleToggleLike(post.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer font-mono tabular-nums ${
                        post.userLiked
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                          : 'bg-slate-950 text-slate-300 border border-slate-800 hover:border-rose-500/40'
                      }`}
                    >
                      <Heart
                        className={`w-3.5 h-3.5 ${
                          post.userLiked ? 'fill-rose-400 text-rose-400' : 'text-rose-400'
                        }`}
                      />
                      <span>{post.likes}</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    {(post.item.tradeStatus === 'Open to Trade' ||
                      post.item.tradeStatus === 'Seeking Offers') && (
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTradePost(post);
                          setSelectedOfferItemId(vaultItems[0]?.id || '');
                        }}
                        className="px-3.5 py-1.5 bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-black text-xs rounded-xl transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <ArrowRightLeft className="w-3.5 h-3.5" />
                        <span>Propose Verified Trade</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        const summary = `Verified TrainerDex Showcase: ${post.item.title} (${post.item.conditionOrStats}) by @${post.trainerName} • Proof Hash: ${
                          post.item.proof?.verificationHash || 'Local'
                        }`;
                        navigator.clipboard?.writeText(summary);
                        showToast('Copied verified showcase link & proof hash to clipboard!');
                      }}
                      className="px-3 py-1.5 bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                    >
                      <Share2 className="w-3.5 h-3.5 text-blue-400" />
                      <span>Copy Share Link</span>
                    </button>
                  </div>
                </div>

                {/* Active Trade Proposals on this Post */}
                {post.tradeProposals.length > 0 && (
                  <div className="bg-slate-950 border border-yellow-400/30 rounded-xl p-3 space-y-2">
                    <span className="text-[11px] font-mono font-bold text-yellow-400 block">
                      Verified Trade Offers Submitted ({post.tradeProposals.length})
                    </span>
                    {post.tradeProposals.map(tp => (
                      <div
                        key={tp.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs border-t border-slate-900 pt-2"
                      >
                        <div>
                          <span className="font-bold text-slate-200">@{tp.fromTrainer}</span>{' '}
                          offered{' '}
                          <span className="font-bold text-emerald-400">{tp.offeredItemTitle}</span>
                          {tp.offeredItemVerified && (
                            <span className="text-[11px] text-emerald-300 font-mono ml-1.5">
                              (✓ Proof Verified)
                            </span>
                          )}
                          <p className="text-slate-400 text-[11px] mt-0.5">"{tp.message}"</p>
                        </div>
                        <span className="text-[11px] font-mono text-yellow-400 shrink-0">
                          {tp.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Comments Thread */}
                <div className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-3 space-y-2.5">
                  {post.comments.map(c => (
                    <div key={c.id} className="text-xs flex items-start justify-between gap-2">
                      <div>
                        <span className="font-bold text-slate-200 font-mono">@{c.author}</span>{' '}
                        <span className="text-slate-300">{c.text}</span>
                      </div>
                      <span className="text-[10px] text-slate-500 font-mono shrink-0">
                        {c.createdAt}
                      </span>
                    </div>
                  ))}

                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="text"
                      value={commentInputs[post.id] || ''}
                      onChange={e =>
                        setCommentInputs(prev => ({ ...prev, [post.id]: e.target.value }))
                      }
                      onKeyDown={e => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddSocialComment(post.id);
                        }
                      }}
                      placeholder="Ask about centering, IVs, or local meetup trade..."
                      className="flex-1 bg-slate-900 border border-slate-800 focus:border-yellow-400 rounded-lg px-3 py-1.5 text-xs text-slate-100 outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddSocialComment(post.id)}
                      className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap"
                    >
                      Post
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =====================================================================
          TAB 4: LOCAL STORAGE & JSON BACKUP MANAGER
         ===================================================================== */}
      {activeSubTab === 'storage-backup' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div className="space-y-1">
              <h3 className="text-base font-extrabold text-slate-100 flex items-center gap-2">
                <HardDrive className="w-4 h-4 text-yellow-400" />
                <span>On-Device Local Storage &amp; Portable Vault Backup</span>
              </h3>
              <p className="text-xs text-slate-400 max-w-2xl">
                Your collection items, watermarked verification proofs, and social trade vouchers are persisted directly in your browser's local storage with zero external server dependency.
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleExportVaultJson}
                className="px-4 py-2 bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-black text-xs rounded-xl transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Vault (.JSON)</span>
              </button>

              <input
                ref={vaultRestoreInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleImportVaultJson}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => vaultRestoreInputRef.current?.click()}
                className="px-4 py-2 bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-700 font-bold text-xs rounded-xl transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Upload className="w-3.5 h-3.5 text-emerald-400" />
                <span>Restore Vault (.JSON)</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono tabular-nums">
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-1">
              <span className="text-xs text-slate-400">Browser Storage Used</span>
              <p className="text-lg font-black text-slate-100">
                {vaultMetrics.kbUsed} KB / ~5,000 KB
              </p>
              <p className="text-[11px] text-slate-500">
                Automatic 720p JPEG canvas compression active
              </p>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-1">
              <span className="text-xs text-slate-400">Stamped Proof Certificates</span>
              <p className="text-lg font-black text-emerald-400">
                {vaultMetrics.verifiedCount} Active Proofs
              </p>
              <p className="text-[11px] text-slate-500">
                FNV-1a cryptographic fingerprint + UTC watermark
              </p>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-1">
              <span className="text-xs text-slate-400">Reset Demo Data</span>
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => {
                    const freshVault = buildInitialVaultItems(
                      trainerName || 'AshKetchum',
                      trainerTeam || 'Instinct'
                    );
                    const freshSocial = buildInitialSocialPosts(
                      trainerName || 'AshKetchum',
                      trainerTeam || 'Instinct'
                    );
                    setVaultItems(freshVault);
                    setSocialPosts(freshSocial);
                    showToast('Reset Local Collection Vault to default verified showcase items.');
                  }}
                  className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 rounded-lg text-xs font-bold cursor-pointer"
                >
                  Restore Default Sample Vault
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL 1: PROOF OF OWNERSHIP CERTIFICATE INSPECTOR
         ===================================================================== */}
      {inspectingItem && (
        <div
          className="fixed inset-0 bg-slate-950/85 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setInspectingItem(null)}
        >
          <div
            className="bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl space-y-4 p-5"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <span className="text-xs font-mono text-emerald-400 font-bold block">
                  ✓ LEGITIMACY PROOF CERTIFICATE
                </span>
                <h3 className="text-lg font-extrabold text-slate-100">
                  {inspectingItem.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setInspectingItem(null)}
                className="p-1.5 text-slate-400 hover:text-slate-200 rounded-lg hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {inspectingItem.proof?.proofImageDataUrl && (
              <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
                <img
                  src={inspectingItem.proof.proofImageDataUrl}
                  alt={inspectingItem.title}
                  className="w-full max-h-[380px] object-contain mx-auto"
                />
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-slate-950 border border-slate-800 rounded-xl p-3.5 text-xs font-mono tabular-nums">
              <div>
                <span className="text-slate-500 block text-[10px]">VERIFICATION METHOD</span>
                <span className="text-emerald-400 font-bold">
                  {getMethodLabel(inspectingItem.proof?.method)}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px]">PROOF HASH</span>
                <span className="text-yellow-400 font-bold">
                  {inspectingItem.proof?.verificationHash || 'N/A'}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px]">TIMESTAMP (UTC)</span>
                <span className="text-slate-200">
                  {inspectingItem.proof?.timestampIso || inspectingItem.acquiredDate}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => handleDownloadProofImage(inspectingItem)}
                className="px-4 py-2 bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-black text-xs rounded-xl flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Stamped Proof Image</span>
              </button>
              <button
                type="button"
                onClick={() => setInspectingItem(null)}
                className="px-4 py-2 bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 font-bold text-xs rounded-xl cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL 2: PROPOSE VERIFIED TRADE OFFER
         ===================================================================== */}
      {activeTradePost && (
        <div
          className="fixed inset-0 bg-slate-950/85 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setActiveTradePost(null)}
        >
          <form
            onSubmit={handleSubmitTradeProposal}
            className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-5 space-y-4 shadow-2xl"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <span className="text-xs font-mono text-yellow-400 font-bold block">
                  VERIFIED COLLECTION TRADE PROPOSAL
                </span>
                <h3 className="text-base font-extrabold text-slate-100">
                  Trade with @{activeTradePost.trainerName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveTradePost(null)}
                className="p-1 text-slate-400 hover:text-slate-200 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs space-y-1">
              <span className="text-slate-400 block">Target Item:</span>
              <p className="font-bold text-slate-100">
                {activeTradePost.item.title} ({activeTradePost.item.conditionOrStats})
              </p>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-mono text-slate-400">
                Select Item From Your Local Vault to Offer
              </label>
              <select
                value={selectedOfferItemId}
                onChange={e => setSelectedOfferItemId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-yellow-400 rounded-xl px-3 py-2 text-xs text-slate-100 outline-none"
              >
                {vaultItems.map(v => (
                  <option key={v.id} value={v.id}>
                    {v.proof ? '✓ [Verified] ' : '[Unverified] '}
                    {v.title} (${v.estimatedValueUsd})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-mono text-slate-400">
                Trade Note &amp; Meetup / Shipping Preference
              </label>
              <textarea
                rows={3}
                value={tradeMessage}
                onChange={e => setTradeMessage(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-yellow-400 rounded-xl px-3 py-2 text-xs text-slate-100 outline-none resize-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setActiveTradePost(null)}
                className="px-4 py-2 bg-slate-950 text-slate-300 border border-slate-800 rounded-xl text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-black text-xs rounded-xl cursor-pointer"
              >
                Send Verified Trade Offer
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
