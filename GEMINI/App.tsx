import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Users,
  Bike,
  ShieldCheck,
  Tv,
  QrCode,
  Calculator,
  ArrowRight,
  CheckCircle2,
  MapPin,
  X,
  Volume2,
  VolumeX,
  RefreshCw,
  Play,
  RotateCcw,
  UserPlus,
  LogIn,
  Award,
  Sparkles,
  Sun,
  Moon,
  ChevronDown,
  AlertCircle,
  LayoutDashboard,
  BadgeCheck,
  FileSpreadsheet,
  History,
  Search,
  Plus,
  Download,
  Check,
  Ban,
  AlertTriangle,
  Activity,
  ExternalLink,
  SlidersHorizontal,
  UserCheck,
  Clock,
  Eye,
  ArrowUp,
  ArrowUpDown,
  ChevronUp,
  CheckSquare,
  Square,
  Ticket,
  ShieldAlert,
} from 'lucide-react';

// ============================================================================
// 1. SEMANTIC DESIGN TOKENS (LIGHT + DARK THEME PARITY & TV HIGH-CONTRAST)
// ============================================================================
const THEME_STYLES = `
  :root {
    --bg-canvas: #F8FAFC;
    --bg-surface: #FFFFFF;
    --bg-subtle: #F1F5F9;
    --bg-accent-soft: #EFF6FF;
    --bg-amber-soft: #FFFBEB;
    --bg-emerald-soft: #ECFDF5;
    --text-primary: #0A1E3F;
    --text-secondary: #475569;
    --text-muted: #64748B;
    --brand-primary: #0077E6;
    --brand-primary-hover: #0062BD;
    --brand-navy: #0A1E3F;
    --brand-navy-hover: #132F5E;
    --accent-gold: #EAB308;
    --accent-gold-hover: #FACC15;
    --status-live: #059669;
    --border-subtle: #E2E8F0;
    --border-strong: #CBD5E1;
    --tv-bg: #121A24;
    --tv-surface: #16202C;
    --tv-border: #243242;
  }

  [data-theme="dark"] {
    --bg-canvas: #0B121C;
    --bg-surface: #131D2B;
    --bg-subtle: #1B2738;
    --bg-accent-soft: #132A4A;
    --bg-amber-soft: #2B2110;
    --bg-emerald-soft: #0F2922;
    --text-primary: #F8FAFC;
    --text-secondary: #CBD5E1;
    --text-muted: #94A3B8;
    --brand-primary: #38BDF8;
    --brand-primary-hover: #0EA5E9;
    --brand-navy: #1E3A6E;
    --brand-navy-hover: #284B8C;
    --accent-gold: #EAB308;
    --accent-gold-hover: #FACC15;
    --status-live: #10B981;
    --border-subtle: #233144;
    --border-strong: #334660;
    --tv-bg: #0E151E;
    --tv-surface: #15202E;
    --tv-border: #263648;
  }

  @keyframes panelEnter {
    from {
      opacity: 0;
      transform: translateY(8px) scale(0.985);
    }
    to {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }

  .animate-panel-enter {
    animation: panelEnter 200ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
  }

  @media (prefers-reduced-motion: reduce) {
    .animate-panel-enter {
      animation: none;
    }
  }
`;

// ============================================================================
// 2. CUSTOM INLINE SVG BRAND COMPONENTS (TOKEN-AWARE)
// ============================================================================

/**
 * Custom Submark Emblem for TV Header Badge:
 * Right-facing Filipino tricycle with speed lines & location pin
 * stacked above bold italic 'PG' monogram on an accent-gold badge
 */
function TVHeaderBadge() {
  return (
    <div
      className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-[var(--accent-gold)] text-[#0A1E3F] flex flex-col items-center justify-center p-1.5 shrink-0 shadow-md border border-amber-300/60 select-none"
      aria-label="PilaGo Terminal Submark"
    >
      <svg
        viewBox="0 0 110 86"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
        aria-hidden="true"
      >
        <path
          d="M82 3C73.7 3 67 9.7 67 18C67 27.9 82 40 82 40C82 40 97 27.9 97 18C97 9.7 90.3 3 82 3ZM82 23.2C79.1 23.2 76.8 20.9 76.8 18C76.8 15.1 79.1 12.8 82 12.8C84.9 12.8 87.2 15.1 87.2 18C87.2 20.9 84.9 23.2 82 23.2Z"
          fill="#0077E6"
        />
        <rect x="8" y="22" width="13" height="3.2" rx="1.6" fill="#0077E6" />
        <rect x="4" y="28.5" width="16" height="3.2" rx="1.6" fill="#0077E6" />
        <rect x="7" y="35" width="12" height="3.2" rx="1.6" fill="#0077E6" />
        <path
          d="M27 20C28 14 40 10.5 53 10.5C61 10.5 67 13.5 68.5 18L27 20Z"
          fill="#0077E6"
          stroke="#0A1E3F"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <path
          d="M28 20L24 37H59L66.5 29L68.5 18L28 20Z"
          fill="#0077E6"
          stroke="#0A1E3F"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <path
          d="M32 22.5H49L52 35H30L32 22.5Z"
          fill="#FFFFFF"
          stroke="#0A1E3F"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <circle cx="27" cy="41" r="6.5" fill="#0A1E3F" />
        <circle cx="27" cy="41" r="2.8" fill="#FFFFFF" />
        <circle cx="74" cy="42" r="7.2" fill="#0A1E3F" />
        <circle cx="74" cy="42" r="3" fill="#FFFFFF" />
        <path
          d="M14 51C39 46 68 46 94 51.5C68 49 39 49 14 51Z"
          fill="#0A1E3F"
        />
        <text
          x="17"
          y="81"
          fill="#0A1E3F"
          fontSize="33"
          fontWeight="900"
          fontStyle="italic"
          fontFamily="'Inter', 'Arial Black', sans-serif"
        >
          P
        </text>
        <text
          x="48"
          y="81"
          fill="#0077E6"
          stroke="#0A1E3F"
          strokeWidth="1.2"
          fontSize="33"
          fontWeight="900"
          fontStyle="italic"
          fontFamily="'Inter', 'Arial Black', sans-serif"
        >
          G
        </text>
      </svg>
    </div>
  );
}

/**
 * Circular Speed-Line Seal with 'PG' and Location Pin
 */
function PilaGoMonogram({ className = 'w-10 h-10', inverted = false }) {
  const primaryStroke = inverted ? '#FFFFFF' : 'var(--text-primary)';
  const accentStroke = inverted ? '#38BDF8' : 'var(--brand-primary)';

  return (
    <svg
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M20 22C25 14 33 10 43 10C59 10 71 23 71 40C71 54 62 66 49 69"
        stroke={accentStroke}
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <path
        d="M36 69C23 67 14 56 14 43"
        stroke={primaryStroke}
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <path d="M5 27H23" stroke={primaryStroke} strokeWidth="3.5" strokeLinecap="round" />
      <path d="M2 34H21" stroke={primaryStroke} strokeWidth="3.5" strokeLinecap="round" />
      <path d="M6 41H20" stroke={primaryStroke} strokeWidth="3.5" strokeLinecap="round" />
      <text
        x="21"
        y="46"
        fill={primaryStroke}
        fontSize="24"
        fontWeight="900"
        fontStyle="italic"
        fontFamily="Arial Black, sans-serif"
      >
        P
      </text>
      <text
        x="41"
        y="46"
        fill={accentStroke}
        fontSize="24"
        fontWeight="900"
        fontStyle="italic"
        fontFamily="Arial Black, sans-serif"
      >
        G
      </text>
      <path
        d="M42 48C36.5 48 32 52.3 32 57.7C32 64.5 42 74 42 74C42 74 52 64.5 52 57.7C52 52.3 47.5 48 42 48ZM42 61.5C39.8 61.5 38 59.7 38 57.5C38 55.3 39.8 53.5 42 53.5C44.2 53.5 46 55.3 46 57.5C46 59.7 44.2 61.5 42 61.5Z"
        fill={accentStroke}
      />
    </svg>
  );
}

/**
 * Full Navbar Brand Lockup: Tricycle Emblem + Bold Italic PilaGo Wordmark
 */
function PilaGoLogoLockup({ darkMode }) {
  const hullStroke = darkMode ? '#E2E8F0' : '#0A1E3F';
  const wheelFill = darkMode ? '#38BDF8' : '#0A1E3F';
  const accentBlue = darkMode ? '#38BDF8' : '#0077E6';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        viewBox="0 0 112 68"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-11 h-7 sm:w-12 sm:h-8 shrink-0"
        aria-hidden="true"
      >
        <path
          d="M84 4C75.7 4 69 10.7 69 19C69 28.9 84 41 84 41C84 41 99 28.9 99 19C99 10.7 92.3 4 84 4ZM84 24.2C81.1 24.2 78.8 21.9 78.8 19C78.8 16.1 81.1 13.8 84 13.8C86.9 13.8 89.2 16.1 89.2 19C89.2 21.9 86.9 24.2 84 24.2Z"
          fill={accentBlue}
        />
        <rect x="8" y="23" width="14" height="3.2" rx="1.6" fill={accentBlue} />
        <rect x="4" y="29.5" width="17" height="3.2" rx="1.6" fill={accentBlue} />
        <rect x="7" y="36" width="13" height="3.2" rx="1.6" fill={accentBlue} />
        <path
          d="M28 21C29 15 41 11.5 54 11.5C62 11.5 68 14.5 69.5 19L28 21Z"
          fill={accentBlue}
          stroke={hullStroke}
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <path
          d="M29 21L25 38H60L67.5 30L69.5 19L29 21Z"
          fill={accentBlue}
          stroke={hullStroke}
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <path
          d="M33 23.5H50L53 36H31L33 23.5Z"
          fill="#FFFFFF"
          stroke={hullStroke}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <circle cx="28" cy="42" r="6.5" fill={wheelFill} />
        <circle cx="28" cy="42" r="2.8" fill="#FFFFFF" />
        <circle cx="75" cy="43" r="7.2" fill={wheelFill} />
        <circle cx="75" cy="43" r="3" fill="#FFFFFF" />
        <path
          d="M14 53C40 48 69 48 96 53.5C69 51 40 51 14 53Z"
          fill={hullStroke}
        />
      </svg>
      <span className="text-xl sm:text-2xl font-black italic tracking-tight leading-none">
        <span className="text-[var(--text-primary)]">Pila</span>
        <span className="text-[var(--brand-primary)]">Go</span>
      </span>
    </div>
  );
}

/**
 * High-Contrast SVG QR Code Graphic for Digital Passenger Ticket
 */
function TicketQRCode({ value = 'PILAGO-S001' }) {
  const seed = value
    .split('')
    .reduce((acc, char) => acc + char.charCodeAt(0), 0);

  const cells = [];
  for (let row = 0; row < 7; row++) {
    for (let col = 0; col < 7; col++) {
      const inTopLeft = row < 3 && col < 3;
      const inTopRight = row < 3 && col > 3;
      const inBottomLeft = row > 3 && col < 3;
      if (inTopLeft || inTopRight || inBottomLeft) continue;

      const active = (row * 7 + col + seed) % 3 === 0 || (row === 3 && col === 3);
      if (active) {
        cells.push(
          <rect
            key={`${row}-${col}`}
            x={10 + col * 10}
            y={10 + row * 10}
            width="8"
            height="8"
            rx="1.5"
            fill="#0A1E3F"
          />
        );
      }
    }
  }

  return (
    <svg
      viewBox="0 0 90 90"
      className="w-28 h-28 bg-white p-2 rounded-2xl border border-slate-200 shadow-xs"
      role="img"
      aria-label={`Scannable QR Code for ticket ${value}`}
    >
      <rect x="8" y="8" width="22" height="22" rx="4" stroke="#0A1E3F" strokeWidth="3.5" fill="none" />
      <rect x="14" y="14" width="10" height="10" rx="2" fill="#0077E6" />
      <rect x="60" y="8" width="22" height="22" rx="4" stroke="#0A1E3F" strokeWidth="3.5" fill="none" />
      <rect x="66" y="14" width="10" height="10" rx="2" fill="#0A1E3F" />
      <rect x="8" y="60" width="22" height="22" rx="4" stroke="#0A1E3F" strokeWidth="3.5" fill="none" />
      <rect x="14" y="66" width="10" height="10" rx="2" fill="#0A1E3F" />
      {cells}
    </svg>
  );
}

// ============================================================================
// 3. LOCALIZATION & TERMINAL DATA (LUCENA CITY, QUEZON)
// ============================================================================
const COPY = {
  en: {
    brandTag: 'Tricycle Queue & Fare',
    checkFaresNav: 'Fare Matrix',
    signIn: 'Sign In',
    heroBadge: 'Digitizing the Filipino Tricycle Pila',
    heroTitle: 'Fair turns, transparent fares, zero disputes.',
    heroSubtitle:
      'Strict first-in, first-out lines (no singit), verified LGU fare rates, and live waiting shed displays.',
    liveTerminalLabel: 'Active Terminal',
    availableTrikes: 'Tricycles Ready',
    avgWait: 'Est. Wait',
    nowServing: 'Now Boarding',
    mins: 'mins',
    // Primary Passenger Portal
    commuterBadge: 'FOR COMMUTERS · PRIMARY PORTAL',
    passengerTitle: 'Passenger Queue & Digital Ticket',
    passengerDesc:
      'Join the terminal line from your phone or scan the shed QR. See official LGU fares upfront and get a digital ticket with your assigned tricycle body number.',
    passengerFeat1: 'Shared (Regular Pila) & Solo (Special) trips',
    passengerFeat2: 'Automatic 20% Student, Senior & PWD discount',
    passengerFeat3: 'Digital QR receipt synced to Waiting Shed TV',
    enterQueueCta: 'Join Passenger Queue',
    checkOfficialFaresCta: 'Check Official Fares',
    // Secondary Portals
    staffSectionLabel: 'Terminal Operators & Staff Portals',
    driverTag: 'TODA Drivers',
    driverTitle: 'Tricycle Driver Portal',
    driverDesc:
      'Check in upon arrival for guaranteed FIFO queue order and view assigned passenger drop-offs.',
    driverCta: 'Driver Check-In',
    dispatcherTag: 'TODA / LGU Staff',
    dispatcherTitle: 'Terminal Dispatcher',
    dispatcherDesc:
      'Monitor Shared & Solo queues, verify Student/Senior discount IDs, and call bays to the TV board.',
    dispatcherCta: 'Open Dispatch Panel',
    // TV Banner
    tvBadge: 'Public Waiting Shed Monitor',
    tvTitle: 'Public Waiting Shed TV Queue Board',
    tvDesc:
      'High-contrast terminal display showing called queue numbers, assigned tricycle body numbers, and audio call chimes.',
    tvCta: 'Launch Fullscreen TV Display',
  },
  fil: {
    brandTag: 'Pila at Pamasahe ng Tricycle',
    checkFaresNav: 'Taripa',
    signIn: 'Mag-Sign In',
    heroBadge: 'Makabagong Sistema sa Pilahan ng Tricycle',
    heroTitle: 'Patas na pila, malinaw na pamasahe, walang singitan.',
    heroSubtitle:
      'Garantisadong first-in, first-out na pila, opisyal na taripa ng LGU, at live TV board sa waiting shed.',
    liveTerminalLabel: 'Aktibong Terminal',
    availableTrikes: 'Tricycle na Handa',
    avgWait: 'Tantyang Hintay',
    nowServing: 'Tinatawag',
    mins: 'minuto',
    // Primary Passenger Portal
    commuterBadge: 'PARA SA PASAHERO · PANGUNAHING PORTAL',
    passengerTitle: 'Pila ng Pasahero at Digital Ticket',
    passengerDesc:
      'Pumila gamit ang cellphone o mag-scan ng QR sa waiting shed. Tingnan agad ang opisyal na pamasahe at kunin ang iyong ticket number.',
    passengerFeat1: 'Shared (Regular na Pila) at Solo (Special Trip)',
    passengerFeat2: '20% diskwento para sa Estudyante, Senior at PWD',
    passengerFeat3: 'Digital QR receipt na konektado sa Waiting Shed TV',
    enterQueueCta: 'Pumasok sa Pila',
    checkOfficialFaresCta: 'Tingnan ang Taripa',
    // Secondary Portals
    staffSectionLabel: 'Portal ng Driver at Kawani ng Terminal',
    driverTag: 'Para sa TODA',
    driverTitle: 'Portal ng Tricycle Driver',
    driverDesc:
      'Mag-check in pagdating sa terminal para sa patas na FIFO na pila at tingnan ang destinasyon ng pasahero.',
    driverCta: 'Driver Check-In',
    dispatcherTag: 'Kawani ng Terminal',
    dispatcherTitle: 'Terminal Dispatcher',
    dispatcherDesc:
      'Bantayan ang Shared at Solo queue, i-verify ang ID ng Estudyante/Senior, at magtawag sa TV board.',
    dispatcherCta: 'Buksan ang Dispatch Panel',
    // TV Banner
    tvBadge: 'Monitor sa Waiting Shed',
    tvTitle: 'Public Waiting Shed TV Queue Board',
    tvDesc:
      'Malinaw na screen para sa mga waiting shed na nagpapakita ng tinatawag na numero, body number, at tunog ng abiso.',
    tvCta: 'Buksan ang Fullscreen TV Display',
  },
};

const TERMINALS = [
  {
    id: 'bayan-central',
    name: 'Bayan Central Terminal',
    availableTricycles: 1,
    avgWaitMins: 2,
    nowServing: 'S-001',
    routes: [
      { id: 'r1', destination: 'Brgy. Ibabang Dupay (1.8 km)', sharedFare: 15, soloFare: 45 },
      { id: 'r2', destination: 'SM City Lucena Entrance (2.4 km)', sharedFare: 18, soloFare: 55 },
      { id: 'r3', destination: 'Quezon Medical Center (3.1 km)', sharedFare: 20, soloFare: 60 },
      { id: 'r4', destination: 'Brgy. Gulang-Gulang Proper (4.2 km)', sharedFare: 25, soloFare: 75 },
    ],
  },
  {
    id: 'sm-lucena',
    name: 'SM City Lucena Terminal',
    availableTricycles: 14,
    avgWaitMins: 1,
    nowServing: 'R-108',
    routes: [
      { id: 'r5', destination: 'Perez Park / Capitol Compound (2.1 km)', sharedFare: 18, soloFare: 50 },
      { id: 'r6', destination: 'Sacred Heart College (2.7 km)', sharedFare: 20, soloFare: 60 },
      { id: 'r7', destination: 'Brgy. Cotta Port Area (4.5 km)', sharedFare: 28, soloFare: 85 },
    ],
  },
  {
    id: 'grand-central',
    name: 'Grand Central Terminal',
    availableTricycles: 8,
    avgWaitMins: 4,
    nowServing: 'R-029',
    routes: [
      { id: 'r8', destination: 'City Hall Annex / Diversion (1.9 km)', sharedFare: 15, soloFare: 45 },
      { id: 'r9', destination: 'Enverga University (3.6 km)', sharedFare: 22, soloFare: 65 },
      { id: 'r10', destination: 'Poblacion Public Market (3.9 km)', sharedFare: 25, soloFare: 75 },
    ],
  },
];

// ============================================================================
// 4. SAFE WEB AUDIO API CHIME HELPER
// ============================================================================
function playTerminalChime() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    const ctx = new AudioContextClass();
    const tones = [
      { freq: 659.25, delay: 0, duration: 0.35 },
      { freq: 523.25, delay: 0.26, duration: 0.5 },
    ];

    tones.forEach(({ freq, delay, duration }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);

      gain.gain.setValueAtTime(0.001, ctx.currentTime + delay);
      gain.gain.exponentialRampToValueAtTime(0.16, ctx.currentTime + delay + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + delay + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + delay);
      osc.stop(ctx.currentTime + delay + duration + 0.05);
    });
  } catch {
    // Ignore audio context autoplay blocks
  }
}

// ============================================================================
// 5. INITIAL TV QUEUE BOARD STATE
// ============================================================================
const DEFAULT_TV_BOARD = {
  bays: [
    {
      bayNumber: 1,
      tricycleNumber: 'TRICYCLE #019',
      calledTickets: ['S-001'],
      driver: 'Juan Tamad',
      plate: 'XYZ-5678',
      isFlashing: false,
    },
  ],
  regularQueue: [],
  specialQueue: [],
  availableTricycles: 1,
};

// ============================================================================
// 6. FULLSCREEN WAITING SHED TV QUEUE BOARD COMPONENT
// ============================================================================
function FullscreenTVBoard({
  terminalName,
  boardState,
  onCallNextTicket,
  onSimulateNewPassenger,
  onResetBoard,
  onExitTV,
}) {
  const [clock, setClock] = useState(() => new Date());
  const [chimeOn, setChimeOn] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onExitTV();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onExitTV]);

  const timeString = clock.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });

  const dateString = clock.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const handleToggleChime = () => {
    const next = !chimeOn;
    setChimeOn(next);
    if (next) playTerminalChime();
  };

  const handleCallNextClick = () => {
    if (chimeOn) playTerminalChime();
    onCallNextTicket();
  };

  return (
    <div
      role="region"
      aria-label="Fullscreen Waiting Shed TV Queue Board"
      className="fixed inset-0 z-50 bg-[var(--tv-bg)] text-white flex flex-col justify-between overflow-y-auto select-none"
    >
      {/* TOP HEADER BAR */}
      <header className="bg-[var(--tv-surface)] border-b border-[var(--tv-border)] px-5 sm:px-8 py-4 flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
          <TVHeaderBadge />
          <div className="min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-xl sm:text-2xl lg:text-[26px] font-extrabold tracking-tight text-white truncate leading-tight">
                {terminalName}
              </h1>
              <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[var(--tv-bg)] border border-[var(--tv-border)] text-[11px] font-bold text-slate-300">
                <span className="text-slate-400 font-medium">Powered by</span>
                <span className="font-black italic tracking-tight">
                  <span className="text-white">Pila</span>
                  <span className="text-sky-400">Go</span>
                </span>
              </span>
            </div>
            <div className="flex items-center gap-2 mt-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
              <span className="text-[11px] sm:text-xs font-semibold tracking-wider uppercase text-slate-300 truncate">
                LIVE QUEUE &amp; DISPATCH BOARD
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 sm:gap-5 shrink-0">
          <button
            type="button"
            onClick={handleToggleChime}
            aria-pressed={chimeOn}
            aria-label={chimeOn ? 'Mute terminal call chime' : 'Enable terminal call chime'}
            className={`min-w-11 min-h-11 rounded-xl border flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 cursor-pointer ${
              chimeOn
                ? 'bg-emerald-950/60 border-emerald-700/60 text-emerald-400 hover:bg-emerald-900/50'
                : 'bg-[var(--tv-bg)] border-[var(--tv-border)] text-slate-400 hover:text-white'
            }`}
          >
            {chimeOn ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
          </button>

          <div className="hidden sm:block h-9 w-px bg-[var(--tv-border)]" />

          <div className="text-right">
            <div className="text-lg sm:text-2xl font-extrabold tracking-tight text-white tabular-nums leading-none">
              {timeString}
            </div>
            <div className="text-[11px] sm:text-xs font-medium text-slate-300 mt-1">
              {dateString}
            </div>
          </div>

          <button
            type="button"
            onClick={onExitTV}
            aria-label="Exit Fullscreen TV Display"
            className="ml-1 min-h-11 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--tv-bg)] hover:bg-rose-950/70 border border-[var(--tv-border)] hover:border-rose-500/50 text-xs font-bold text-slate-200 hover:text-rose-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 cursor-pointer"
          >
            <X className="w-4 h-4" />
            <span className="hidden md:inline">Exit TV</span>
          </button>
        </div>
      </header>

      {/* SPLIT MAIN LAYOUT */}
      <main className="flex-1 p-4 sm:p-6 lg:p-7 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 max-w-[1920px] w-full mx-auto">
        {/* LEFT PANEL: NOW BOARDING */}
        <section
          aria-labelledby="tv-now-boarding-heading"
          className="lg:col-span-8 bg-[var(--tv-surface)] rounded-2xl border border-[var(--tv-border)] p-5 sm:p-6 flex flex-col justify-between min-h-[440px]"
        >
          <div>
            <div className="flex items-center justify-between gap-2 pb-4 mb-5 border-b border-[var(--tv-border)]">
              <div className="flex items-center gap-2.5 text-[var(--accent-gold)]">
                <Bike className="w-5 h-5 shrink-0" aria-hidden="true" />
                <h2
                  id="tv-now-boarding-heading"
                  className="text-xs sm:text-sm font-extrabold uppercase tracking-wider"
                >
                  NOW BOARDING · PROCEED TO BAY
                </h2>
              </div>
              <span className="text-xs font-semibold text-slate-300 tabular-nums">
                {boardState.bays.length} Tricycle(s) at Bays
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
              {boardState.bays.map((bay) => (
                <article
                  key={bay.bayNumber}
                  className={`rounded-2xl bg-[var(--tv-surface)] border-2 p-5 transition-all duration-200 ${
                    bay.isFlashing
                      ? 'border-amber-300 shadow-lg shadow-amber-500/25 ring-2 ring-amber-400/25'
                      : 'border-amber-400/85 shadow-md'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span className="inline-flex items-center px-3 py-1 rounded-full bg-[var(--accent-gold)] text-[#0A1E3F] text-xs font-black tracking-wide uppercase">
                      {bay.tricycleNumber}
                    </span>
                    <span className="text-xs sm:text-sm font-extrabold tracking-wider uppercase text-emerald-400">
                      BAY {bay.bayNumber}
                    </span>
                  </div>

                  <div className="mb-5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-2">
                      CALLED QUEUE NUMBERS
                    </div>
                    <div className="flex flex-wrap gap-2.5">
                      {bay.calledTickets.map((ticket) => (
                        <div
                          key={ticket}
                          className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-[var(--tv-bg)] border border-[var(--tv-border)] text-2xl sm:text-[28px] font-black tracking-tight text-white tabular-nums leading-none"
                        >
                          {ticket}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3.5 border-t border-[var(--tv-border)] flex items-center justify-between gap-2 text-xs">
                    <div className="text-slate-300 truncate">
                      Driver: <strong className="text-white font-bold">{bay.driver}</strong>
                    </div>
                    <div className="text-slate-300 shrink-0">
                      Plate: <strong className="text-white font-bold">{bay.plate}</strong>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* Bottom 3-Column Summary Bar */}
          <div className="mt-8 rounded-xl bg-[var(--tv-bg)] border border-[var(--tv-border)] py-4 px-3 grid grid-cols-3 divide-x divide-[var(--tv-border)] text-center">
            <div className="px-2">
              <div className="text-[11px] sm:text-xs font-semibold text-slate-300 mb-1">
                Regular Waiting
              </div>
              <div className="text-2xl sm:text-3xl font-black text-white tabular-nums">
                {boardState.regularQueue.length}
              </div>
            </div>
            <div className="px-2">
              <div className="text-[11px] sm:text-xs font-semibold text-slate-300 mb-1">
                Special Waiting
              </div>
              <div className="text-2xl sm:text-3xl font-black text-[var(--accent-gold)] tabular-nums">
                {boardState.specialQueue.length}
              </div>
            </div>
            <div className="px-2">
              <div className="text-[11px] sm:text-xs font-semibold text-slate-300 mb-1">
                Available Tricycles
              </div>
              <div className="text-2xl sm:text-3xl font-black text-emerald-400 tabular-nums">
                {boardState.availableTricycles}
              </div>
            </div>
          </div>
        </section>

        {/* RIGHT PANEL: UPCOMING IN LINE */}
        <aside
          aria-labelledby="tv-upcoming-heading"
          className="lg:col-span-4 bg-[var(--tv-surface)] rounded-2xl border border-[var(--tv-border)] p-5 sm:p-6 flex flex-col justify-between"
        >
          <div className="space-y-6">
            <div className="flex items-center gap-2.5 pb-4 border-b border-[var(--tv-border)]">
              <Users className="w-5 h-5 text-sky-400 shrink-0" aria-hidden="true" />
              <h2
                id="tv-upcoming-heading"
                className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-white"
              >
                UPCOMING IN LINE
              </h2>
            </div>

            {/* Progressive Disclosure: Only show queue sections when populated, or a single clean empty notice */}
            {boardState.regularQueue.length === 0 &&
            boardState.specialQueue.length === 0 ? (
              <div className="rounded-xl bg-[var(--tv-bg)]/70 border border-[var(--tv-border)] p-4 text-center space-y-1">
                <p className="text-sm font-bold text-slate-200">
                  All Queues Clear
                </p>
                <p className="text-xs text-slate-400">
                  No passengers waiting in Shared or Solo lines.
                </p>
              </div>
            ) : (
              <>
                {boardState.regularQueue.length > 0 && (
                  <div className="pb-5 border-b border-[var(--tv-border)]">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-300 mb-3">
                      REGULAR SHARED QUEUE ({boardState.regularQueue.length})
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {boardState.regularQueue.map((ticket, index) => (
                        <span
                          key={`${ticket}-${index}`}
                          className="inline-flex items-center px-3.5 py-1.5 rounded-xl bg-[var(--tv-bg)] border border-[var(--tv-border)] text-sm font-extrabold text-white tabular-nums"
                        >
                          {ticket}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {boardState.specialQueue.length > 0 && (
                  <div>
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-[var(--accent-gold)] mb-3">
                      SPECIAL SOLO QUEUE ({boardState.specialQueue.length})
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {boardState.specialQueue.map((ticket, index) => (
                        <span
                          key={`${ticket}-${index}`}
                          className="inline-flex items-center px-3.5 py-1.5 rounded-xl bg-amber-500/15 border border-amber-400/50 text-sm font-extrabold text-[var(--accent-gold)] tabular-nums"
                        >
                          {ticket}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          <div className="pt-6 mt-8 border-t border-[var(--tv-border)] flex items-center justify-center gap-2.5">
            <PilaGoMonogram inverted className="w-7 h-7 shrink-0" />
            <div className="text-left leading-tight">
              <div className="text-xs font-black italic tracking-tight">
                <span className="text-white">Pila</span>
                <span className="text-sky-400">Go</span>
                <span className="not-italic font-semibold text-slate-300 ml-1.5">
                  Municipal Transit System
                </span>
              </div>
              <p className="text-[11px] font-medium text-slate-400">
                Fair &amp; Transparent Turns
              </p>
            </div>
          </div>
        </aside>
      </main>

      {/* ACCESSIBLE HIGH-CONTRAST SIMULATION TOOLBAR */}
      <div className="fixed bottom-4 left-4 z-50">
        <div className="inline-flex flex-wrap items-center gap-2 bg-[var(--tv-surface)]/95 backdrop-blur-md border border-[var(--tv-border)] rounded-full p-1.5 shadow-xl text-xs">
          <button
            type="button"
            onClick={handleCallNextClick}
            className="min-h-11 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[var(--accent-gold)] hover:bg-[var(--accent-gold-hover)] text-[#0A1E3F] font-extrabold cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Call Next Ticket</span>
          </button>
          <button
            type="button"
            onClick={onSimulateNewPassenger}
            className="min-h-11 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[var(--tv-bg)] hover:bg-slate-800 text-slate-100 border border-[var(--tv-border)] font-semibold cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            <UserPlus className="w-3.5 h-3.5 text-sky-400" />
            <span>Add Passenger</span>
          </button>
          <button
            type="button"
            onClick={onResetBoard}
            className="min-h-11 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[var(--tv-bg)] hover:bg-slate-800 text-slate-200 border border-[var(--tv-border)] font-semibold cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 7. MAIN APPLICATION COMPONENT
// ============================================================================
export default function App() {
  const [lang, setLang] = useState('en');
  const [theme, setTheme] = useState('light'); // 'light' | 'dark'
  const t = COPY[lang];

  // Active terminal state
  const [selectedTerminalId, setSelectedTerminalId] = useState(TERMINALS[0].id);
  const currentTerminal =
    TERMINALS.find((item) => item.id === selectedTerminalId) || TERMINALS[0];

  // Active modal / view state ('queue' | 'fares' | 'tv' | 'driver' | 'dispatcher' | 'signin' | 'admin' | null)
  const [activeView, setActiveView] = useState('admin');
  const modalRef = useRef(null);

  // Live TV Board state synchronized with Passenger Queue modal
  const [boardState, setBoardState] = useState(DEFAULT_TV_BOARD);
  const [ticketSequence, setTicketSequence] = useState(14);

  // Passenger Queue & Fare Calculator state
  const [selectedRouteId, setSelectedRouteId] = useState(TERMINALS[0].routes[0].id);
  const [rideType, setRideType] = useState('shared');
  const [hasDiscount, setHasDiscount] = useState(false);
  const [passengerLabel, setPassengerLabel] = useState('');
  const [issuedTicket, setIssuedTicket] = useState(null);

  // Driver, Dispatcher & Sign-In interactive states
  const [driverCheckedIn, setDriverCheckedIn] = useState(false);
  const [dispatcherActionMsg, setDispatcherActionMsg] = useState('');
  const [signInRole, setSignInRole] = useState('driver');

  // Sync default route whenever terminal changes
  useEffect(() => {
    const found = TERMINALS.find((term) => term.id === selectedTerminalId);
    if (found && found.routes.length > 0) {
      setSelectedRouteId(found.routes[0].id);
    }
  }, [selectedTerminalId]);

  // Global Escape key listener for modals
  useEffect(() => {
    if (!activeView || activeView === 'tv') return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setActiveView(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeView]);

  const activeRoute =
    currentTerminal.routes.find((r) => r.id === selectedRouteId) ||
    currentTerminal.routes[0];

  const baseFare =
    rideType === 'shared' ? activeRoute.sharedFare : activeRoute.soloFare;
  const finalFare = hasDiscount ? Math.ceil(baseFare * 0.8) : baseFare;

  // Issue Digital QR Ticket & push directly into TV Board Upcoming Queue
  const handleIssueTicket = (e) => {
    e.preventDefault();
    const nextNum = ticketSequence + 1;
    setTicketSequence(nextNum);

    const prefix = rideType === 'solo' ? 'S' : 'R';
    const formattedCode = `${prefix}-${String(nextNum).padStart(3, '0')}`;
    const bodyNumber = `TRICYCLE #0${19 + (nextNum % 9)}`;

    const newTicket = {
      code: formattedCode,
      bodyNumber,
      terminal: currentTerminal.name,
      destination: activeRoute.destination,
      rideType,
      hasDiscount,
      fare: finalFare,
      passenger: passengerLabel.trim() || 'Walk-In Commuter',
      issuedAt: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    setIssuedTicket(newTicket);

    setBoardState((prev) => ({
      ...prev,
      regularQueue:
        rideType === 'shared'
          ? [...prev.regularQueue, formattedCode]
          : prev.regularQueue,
      specialQueue:
        rideType === 'solo'
          ? [...prev.specialQueue, formattedCode]
          : prev.specialQueue,
    }));
  };

  // TV Simulation: Add New Passenger
  const handleSimulateNewPassenger = useCallback(() => {
    setTicketSequence((prevSeq) => {
      const nextSeq = prevSeq + 1;
      const isSolo = nextSeq % 3 === 0;
      const ticketCode = `${isSolo ? 'S' : 'R'}-${String(nextSeq).padStart(3, '0')}`;

      setBoardState((prevBoard) => ({
        ...prevBoard,
        regularQueue: isSolo
          ? prevBoard.regularQueue
          : [...prevBoard.regularQueue, ticketCode],
        specialQueue: isSolo
          ? [...prevBoard.specialQueue, ticketCode]
          : prevBoard.specialQueue,
        availableTricycles: Math.max(prevBoard.availableTricycles, 2),
      }));

      return nextSeq;
    });
  }, []);

  // TV Simulation: Call Next Ticket to Bay
  const handleCallNextTicket = useCallback(() => {
    setBoardState((prev) => {
      if (prev.specialQueue.length > 0) {
        const [nextSpecial, ...remainingSpecial] = prev.specialQueue;
        return {
          ...prev,
          specialQueue: remainingSpecial,
          bays: prev.bays.map((bay, idx) =>
            idx === 0
              ? { ...bay, calledTickets: [nextSpecial], isFlashing: true }
              : { ...bay, isFlashing: false }
          ),
        };
      }

      if (prev.regularQueue.length > 0) {
        const [nextRegular, ...remainingRegular] = prev.regularQueue;
        const firstBay = prev.bays[0];
        const canShareBay =
          firstBay.calledTickets[0]?.startsWith('R-') &&
          firstBay.calledTickets.length < 3;

        return {
          ...prev,
          regularQueue: remainingRegular,
          bays: prev.bays.map((bay, idx) =>
            idx === 0
              ? {
                  ...bay,
                  calledTickets: canShareBay
                    ? [...bay.calledTickets, nextRegular]
                    : [nextRegular],
                  isFlashing: true,
                }
              : { ...bay, isFlashing: false }
          ),
        };
      }

      const demoTicket = `R-${String(ticketSequence + 1).padStart(3, '0')}`;
      setTicketSequence((s) => s + 1);
      return {
        ...prev,
        bays: prev.bays.map((bay, idx) =>
          idx === 0
            ? { ...bay, calledTickets: [demoTicket], isFlashing: true }
            : bay
        ),
      };
    });
  }, [ticketSequence]);

  const handleResetBoard = useCallback(() => {
    setBoardState(DEFAULT_TV_BOARD);
  }, []);

  const openPassengerQueueModal = () => {
    setIssuedTicket(null);
    setActiveView('queue');
  };

  return (
    <div
      data-theme={theme}
      className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col font-sans antialiased transition-colors duration-200 selection:bg-[var(--brand-primary)] selection:text-white"
    >
      <style>{THEME_STYLES}</style>

      {/* ====================================================================
          FULLSCREEN SYSTEM ADMIN & TERMINAL OPERATIONS DASHBOARD
      ==================================================================== */}
      {activeView === 'admin' && (
        <SystemAdminDashboard
          lang={lang}
          setLang={setLang}
          theme={theme}
          setTheme={setTheme}
          boardState={boardState}
          setBoardState={setBoardState}
          ticketSequence={ticketSequence}
          setTicketSequence={setTicketSequence}
          onCallNextTicket={handleCallNextTicket}
          onOpenPublicPortal={() => setActiveView(null)}
          onOpenTVBoard={() => setActiveView('tv')}
        />
      )}

      {/* ====================================================================
          TOP NAVIGATION BAR (PUBLIC LANDING)
      ==================================================================== */}
      {activeView !== 'admin' && (
      <header className="sticky top-0 z-30 bg-[var(--bg-surface)]/95 backdrop-blur-md border-b border-[var(--border-subtle)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-2 sm:gap-3">
          {/* Brand Lockup */}
          <div className="flex items-center gap-3 min-w-0">
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                setActiveView(null);
              }}
              aria-label="PilaGo Home"
              className="rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
            >
              <PilaGoLogoLockup darkMode={theme === 'dark'} />
            </a>
            <span className="hidden lg:inline-flex items-center px-3 py-1 rounded-full bg-[var(--bg-subtle)] text-[var(--text-secondary)] text-xs font-semibold">
              {t.brandTag}
            </span>
          </div>

          {/* Right Utility Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            {/* Quick Jump to System Admin Dashboard */}
            <button
              type="button"
              onClick={() => setActiveView('admin')}
              className="min-h-11 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[var(--bg-amber-soft)] hover:opacity-90 text-amber-800 dark:text-amber-300 border border-amber-300/60 text-xs sm:text-sm font-extrabold whitespace-nowrap transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] cursor-pointer"
            >
              <LayoutDashboard className="w-4 h-4 shrink-0" />
              <span className="hidden md:inline">System Admin</span>
            </button>

            {/* Theme Parity Toggle (Light / Dark) */}
            <button
              type="button"
              onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
              aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
              className="min-w-11 min-h-11 rounded-full bg-[var(--bg-subtle)] hover:bg-[var(--border-subtle)] border border-[var(--border-subtle)] text-[var(--text-primary)] flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] cursor-pointer"
            >
              {theme === 'light' ? (
                <Moon className="w-4 h-4" />
              ) : (
                <Sun className="w-4 h-4 text-[var(--accent-gold)]" />
              )}
            </button>

            {/* Bilingual Toggle (EN | FIL) */}
            <div
              role="group"
              aria-label="Language switcher"
              className="inline-flex items-center rounded-full bg-[var(--bg-subtle)] p-1 border border-[var(--border-subtle)]"
            >
              <button
                type="button"
                onClick={() => setLang('en')}
                aria-pressed={lang === 'en'}
                className={`min-h-9 px-2.5 rounded-full text-xs font-extrabold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] cursor-pointer ${
                  lang === 'en'
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-2xs'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('fil')}
                aria-pressed={lang === 'fil'}
                className={`min-h-9 px-2.5 rounded-full text-xs font-extrabold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] cursor-pointer ${
                  lang === 'fil'
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-2xs'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                FIL
              </button>
            </div>

            {/* Fare Matrix Quick Modal Button */}
            <button
              type="button"
              onClick={() => setActiveView('fares')}
              className="min-h-11 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[var(--bg-accent-soft)] hover:opacity-90 text-[var(--brand-primary)] border border-[var(--border-subtle)] text-xs sm:text-sm font-bold whitespace-nowrap transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] cursor-pointer"
            >
              <Calculator className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">{t.checkFaresNav}</span>
            </button>

            {/* Sign In Button */}
            <button
              type="button"
              onClick={() => setActiveView('signin')}
              className="min-h-11 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white dark:text-[#0A1E3F] text-xs sm:text-sm font-extrabold whitespace-nowrap shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] cursor-pointer"
            >
              <LogIn className="w-4 h-4 shrink-0" />
              <span>{t.signIn}</span>
            </button>
          </div>
        </div>
      </header>
      )}

      {/* ====================================================================
          MAIN LANDING CONTENT (3-SECOND CLARITY + PROGRESSIVE DISCLOSURE)
      ==================================================================== */}
      {activeView !== 'admin' && (
      <main
        id="top"
        className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-9 space-y-8"
      >
        {/* HERO & LIVE TERMINAL SELECTOR */}
        <section className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--bg-accent-soft)] border border-[var(--border-subtle)] text-[var(--brand-primary)] text-xs font-bold">
            <span aria-hidden="true">🇵🇭</span>
            <span>{t.heroBadge}</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-[var(--text-primary)] leading-[1.12]">
            {t.heroTitle}
          </h1>

          <p className="text-sm sm:text-base text-[var(--text-secondary)] max-w-2xl mx-auto leading-relaxed">
            {t.heroSubtitle}
          </p>

          {/* LIVE TERMINAL SELECTOR & REAL-TIME STATUS BAR */}
          <div className="pt-2">
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-3.5 sm:px-5 shadow-sm text-left w-full">
              {/* Terminal Dropdown */}
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <span
                  aria-hidden="true"
                  className="w-2.5 h-2.5 rounded-full bg-[var(--status-live)] shrink-0"
                />
                <div className="min-w-0 flex-1 relative">
                  <label
                    htmlFor="terminal-select"
                    className="block text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]"
                  >
                    {t.liveTerminalLabel}
                  </label>
                  <div className="relative inline-flex items-center w-full">
                    <select
                      id="terminal-select"
                      value={selectedTerminalId}
                      onChange={(e) => setSelectedTerminalId(e.target.value)}
                      className="appearance-none bg-transparent text-sm sm:text-base font-extrabold text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] rounded-md cursor-pointer pr-6 w-full truncate"
                    >
                      {TERMINALS.map((term) => (
                        <option
                          key={term.id}
                          value={term.id}
                          className="bg-[var(--bg-surface)] text-[var(--text-primary)]"
                        >
                          {term.name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="w-4 h-4 text-[var(--text-muted)] pointer-events-none absolute right-0"
                      aria-hidden="true"
                    />
                  </div>
                </div>
              </div>

              {/* Tabular Live Metrics */}
              <div className="flex items-center justify-between md:justify-end gap-4 sm:gap-6 pt-2.5 md:pt-0 border-t md:border-t-0 border-[var(--border-subtle)] text-xs">
                <div>
                  <span className="block text-[11px] font-semibold text-[var(--text-muted)]">
                    {t.availableTrikes}
                  </span>
                  <span className="font-extrabold text-[var(--status-live)] text-sm tabular-nums">
                    {currentTerminal.availableTricycles} Ready
                  </span>
                </div>
                <div className="h-7 w-px bg-[var(--border-subtle)]" />
                <div>
                  <span className="block text-[11px] font-semibold text-[var(--text-muted)]">
                    {t.avgWait}
                  </span>
                  <span className="font-extrabold text-[var(--text-primary)] text-sm tabular-nums">
                    ~{currentTerminal.avgWaitMins} {t.mins}
                  </span>
                </div>
                <div className="h-7 w-px bg-[var(--border-subtle)]" />
                <div>
                  <span className="block text-[11px] font-semibold text-[var(--text-muted)]">
                    {t.nowServing}
                  </span>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg bg-[var(--bg-amber-soft)] text-amber-700 dark:text-amber-300 border border-amber-300/60 font-black text-xs tabular-nums">
                    {boardState.bays[0]?.calledTickets[0] || currentTerminal.nowServing}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ==================================================================
            DOMINANT PRIMARY ACTION: PASSENGER PORTAL CARD (CONCENTRIC RADII)
        ================================================================== */}
        <section aria-labelledby="primary-passenger-heading">
          <div className="bg-[var(--bg-surface)] rounded-3xl border-2 border-[var(--brand-primary)] p-5 sm:p-8 shadow-lg">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
              {/* Left Info Column */}
              <div className="lg:col-span-7 space-y-4">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--bg-accent-soft)] text-[var(--brand-primary)] text-xs font-extrabold tracking-wide uppercase">
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.commuterBadge}</span>
                </div>

                <h2
                  id="primary-passenger-heading"
                  className="text-2xl sm:text-3xl font-black tracking-tight text-[var(--text-primary)]"
                >
                  {t.passengerTitle}
                </h2>

                <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                  {t.passengerDesc}
                </p>

                <ul className="space-y-2 text-xs sm:text-sm font-medium text-[var(--text-primary)] pt-1">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="w-4 h-4 text-[var(--status-live)] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{t.passengerFeat1}</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="w-4 h-4 text-[var(--status-live)] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{t.passengerFeat2}</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="w-4 h-4 text-[var(--status-live)] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{t.passengerFeat3}</span>
                  </li>
                </ul>
              </div>

              {/* Right Dominant Action Box (Concentric rounded-2xl inside rounded-3xl) */}
              <div className="lg:col-span-5 bg-[var(--bg-subtle)] rounded-2xl border border-[var(--border-subtle)] p-5 sm:p-6 space-y-3">
                <div className="flex items-center justify-between text-xs pb-2 border-b border-[var(--border-subtle)]">
                  <span className="font-semibold text-[var(--text-muted)]">
                    Base Shared Fare ({currentTerminal.name.split(' ')[0]})
                  </span>
                  <span className="font-black text-base text-[var(--text-primary)] tabular-nums">
                    from ₱{currentTerminal.routes[0].sharedFare}.00
                  </span>
                </div>

                <button
                  type="button"
                  onClick={openPassengerQueueModal}
                  className="w-full min-h-12 px-5 py-3.5 rounded-xl bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white dark:text-[#0A1E3F] font-extrabold text-sm sm:text-base shadow-md inline-flex items-center justify-center gap-2.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[var(--brand-primary)] cursor-pointer"
                >
                  <QrCode className="w-5 h-5 shrink-0" />
                  <span>{t.enterQueueCta}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => setActiveView('fares')}
                  className="w-full min-h-11 px-4 py-2.5 rounded-xl bg-[var(--bg-surface)] hover:bg-[var(--bg-accent-soft)] text-[var(--brand-primary)] border border-[var(--border-subtle)] font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] cursor-pointer"
                >
                  <Calculator className="w-4 h-4 shrink-0" />
                  <span>{t.checkOfficialFaresCta}</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ==================================================================
            PROGRESSIVE DISCLOSURE: SECONDARY STAFF & OPERATOR PORTALS
        ================================================================== */}
        <section aria-labelledby="staff-portals-heading" className="space-y-3.5">
          <div className="flex items-center justify-between">
            <h2
              id="staff-portals-heading"
              className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)]"
            >
              {t.staffSectionLabel}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            {/* Tricycle Driver Portal */}
            <article className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-subtle)] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-2">
                  <span className="w-8 h-8 rounded-xl bg-[var(--bg-amber-soft)] text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                    <Bike className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                    {t.driverTag}
                  </span>
                </div>
                <h3 className="text-lg font-extrabold text-[var(--text-primary)]">
                  {t.driverTitle}
                </h3>
                <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                  {t.driverDesc}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setDriverCheckedIn(false);
                  setActiveView('driver');
                }}
                className="shrink-0 min-h-11 px-4 py-2.5 rounded-xl bg-[var(--brand-navy)] hover:bg-[var(--brand-navy-hover)] text-white font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] cursor-pointer"
              >
                <span>{t.driverCta}</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            </article>

            {/* Terminal Dispatcher Portal */}
            <article className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-subtle)] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-2">
                  <span className="w-8 h-8 rounded-xl bg-[var(--bg-accent-soft)] text-[var(--brand-primary)] flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--brand-primary)]">
                    {t.dispatcherTag}
                  </span>
                </div>
                <h3 className="text-lg font-extrabold text-[var(--text-primary)]">
                  {t.dispatcherTitle}
                </h3>
                <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                  {t.dispatcherDesc}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setDispatcherActionMsg('');
                  setActiveView('dispatcher');
                }}
                className="shrink-0 min-h-11 px-4 py-2.5 rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--border-subtle)] text-[var(--text-primary)] border border-[var(--border-subtle)] font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] cursor-pointer"
              >
                <span>{t.dispatcherCta}</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            </article>
          </div>
        </section>

        {/* ==================================================================
            PUBLIC WAITING SHED TV QUEUE BOARD LAUNCHER BANNER
        ================================================================== */}
        <section
          aria-labelledby="tv-banner-heading"
          className="rounded-3xl bg-[#0A1E3F] text-white p-6 sm:p-8 shadow-md border border-slate-800 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6"
        >
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[var(--accent-gold)] text-xs font-bold">
              <Tv className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.tvBadge}</span>
            </div>
            <h2
              id="tv-banner-heading"
              className="text-xl sm:text-2xl font-extrabold tracking-tight text-white"
            >
              {t.tvTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {t.tvDesc}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setActiveView('tv')}
            className="w-full lg:w-auto shrink-0 min-h-12 px-6 py-3.5 rounded-2xl bg-[var(--accent-gold)] hover:bg-[var(--accent-gold-hover)] text-[#0A1E3F] font-extrabold text-sm shadow-lg inline-flex items-center justify-center gap-2.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer"
          >
            <Tv className="w-4 h-4 shrink-0" />
            <span>{t.tvCta}</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>
        </section>
      </main>
      )}

      {/* ====================================================================
          FULLSCREEN WAITING SHED TV QUEUE BOARD OVERLAY
      ==================================================================== */}
      {activeView === 'tv' && (
        <FullscreenTVBoard
          terminalName={currentTerminal.name}
          boardState={boardState}
          onCallNextTicket={handleCallNextTicket}
          onSimulateNewPassenger={handleSimulateNewPassenger}
          onResetBoard={handleResetBoard}
          onExitTV={() => setActiveView(null)}
        />
      )}

      {/* ====================================================================
          ACCESSIBLE INTERACTIVE MODALS
      ==================================================================== */}
      {activeView && activeView !== 'tv' && activeView !== 'admin' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-xs"
          onClick={() => setActiveView(null)}
        >
          <div
            ref={modalRef}
            className="animate-panel-enter relative w-full max-w-lg bg-[var(--bg-surface)] text-[var(--text-primary)] rounded-3xl shadow-2xl border border-[var(--border-subtle)] overflow-hidden max-h-[92vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* --------------------------------------------------------------
                MODAL 1: PASSENGER QUEUE & DIGITAL QR TICKET
            -------------------------------------------------------------- */}
            {activeView === 'queue' && (
              <div>
                <div className="bg-[#0077E6] text-white px-6 py-5 flex items-start justify-between gap-4">
                  <div>
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-100 mb-1">
                      <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{currentTerminal.name}</span>
                    </div>
                    <h3 id="modal-dialog-title" className="text-xl font-extrabold">
                      Get Digital Queue Ticket
                    </h3>
                    <p className="text-xs text-blue-100 mt-0.5">
                      Strict FIFO line — synced directly to the Waiting Shed TV
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveView(null)}
                    aria-label="Close modal"
                    className="min-w-11 min-h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {!issuedTicket ? (
                  <form onSubmit={handleIssueTicket} className="p-6 space-y-4">
                    <div>
                      <label
                        htmlFor="queue-route-select"
                        className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5"
                      >
                        Destination Barangay / Landmark
                      </label>
                      <select
                        id="queue-route-select"
                        value={selectedRouteId}
                        onChange={(e) => setSelectedRouteId(e.target.value)}
                        className="w-full min-h-11 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm font-bold text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
                      >
                        {currentTerminal.routes.map((route) => (
                          <option key={route.id} value={route.id}>
                            {route.destination}
                          </option>
                        ))}
                      </select>
                    </div>

                    <fieldset>
                      <legend className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                        Ride Option
                      </legend>
                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() => setRideType('shared')}
                          aria-pressed={rideType === 'shared'}
                          className={`min-h-11 py-2.5 px-3 rounded-xl text-xs font-bold border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] cursor-pointer ${
                            rideType === 'shared'
                              ? 'bg-[var(--bg-accent-soft)] border-[var(--brand-primary)] text-[var(--brand-primary)]'
                              : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                          }`}
                        >
                          Shared (Regular Pila)
                        </button>
                        <button
                          type="button"
                          onClick={() => setRideType('solo')}
                          aria-pressed={rideType === 'solo'}
                          className={`min-h-11 py-2.5 px-3 rounded-xl text-xs font-bold border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] cursor-pointer ${
                            rideType === 'solo'
                              ? 'bg-[var(--bg-amber-soft)] border-amber-500 text-amber-800 dark:text-amber-300'
                              : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                          }`}
                        >
                          Solo (Special Trip)
                        </button>
                      </div>
                    </fieldset>

                    <label
                      htmlFor="queue-discount-checkbox"
                      className="min-h-11 flex items-center justify-between bg-[var(--bg-subtle)] border border-[var(--border-subtle)] rounded-xl px-3.5 py-3 cursor-pointer"
                    >
                      <span className="text-xs font-bold text-[var(--text-primary)]">
                        Student / Senior Citizen / PWD (-20%)
                      </span>
                      <input
                        id="queue-discount-checkbox"
                        type="checkbox"
                        checked={hasDiscount}
                        onChange={(e) => setHasDiscount(e.target.checked)}
                        className="w-4 h-4 accent-[#0077E6] rounded cursor-pointer"
                      />
                    </label>

                    <div>
                      <label
                        htmlFor="queue-passenger-note"
                        className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5"
                      >
                        Passenger Name or Note (Optional)
                      </label>
                      <input
                        id="queue-passenger-note"
                        type="text"
                        value={passengerLabel}
                        onChange={(e) => setPassengerLabel(e.target.value)}
                        placeholder="e.g., Maria C. or Blue Bag"
                        className="w-full min-h-11 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
                      />
                    </div>

                    <div className="rounded-2xl bg-[var(--bg-accent-soft)] border border-[var(--border-subtle)] px-4 py-3 flex items-center justify-between">
                      <div>
                        <span className="block text-[11px] font-bold uppercase text-[var(--brand-primary)]">
                          Verified LGU Fare
                        </span>
                        <span className="text-xs text-[var(--text-secondary)]">
                          {hasDiscount ? '20% Statutory Discount' : 'Regular Tariff'}
                        </span>
                      </div>
                      <span className="text-2xl font-black text-[var(--text-primary)] tabular-nums">
                        ₱{finalFare}.00
                      </span>
                    </div>

                    <button
                      type="submit"
                      className="w-full min-h-12 inline-flex items-center justify-center gap-2 rounded-xl bg-[#0077E6] hover:bg-[#0062BD] text-white font-extrabold text-sm shadow-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] cursor-pointer"
                    >
                      <QrCode className="w-4 h-4" />
                      <span>Generate Digital QR Ticket</span>
                    </button>
                  </form>
                ) : (
                  <div className="p-6 text-center space-y-4">
                    <div
                      role="status"
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--bg-emerald-soft)] text-[var(--status-live)] border border-emerald-300/60 text-xs font-bold"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Added to Live TV Queue!</span>
                    </div>

                    <div className="rounded-2xl border-2 border-dashed border-[var(--border-strong)] bg-[var(--bg-subtle)] p-5 space-y-4">
                      <div className="flex items-center justify-between bg-[var(--bg-surface)] px-3.5 py-2 rounded-xl border border-[var(--border-subtle)]">
                        <div className="inline-flex items-center gap-2">
                          <PilaGoMonogram className="w-7 h-7" />
                          <span className="font-black italic text-sm text-[var(--text-primary)]">
                            Pila<span className="text-[var(--brand-primary)]">Go</span>
                          </span>
                        </div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                          DIGITAL E-TICKET
                        </span>
                      </div>

                      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
                        <div className="text-left">
                          <span className="text-[11px] font-bold uppercase text-[var(--text-muted)]">
                            Queue Number
                          </span>
                          <div className="text-3xl font-black text-[var(--brand-primary)] tabular-nums">
                            {issuedTicket.code}
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="text-[11px] font-bold uppercase text-[var(--text-muted)]">
                            Assigned Unit
                          </span>
                          <div className="text-sm font-extrabold text-[#0A1E3F] bg-[var(--accent-gold)] px-2.5 py-1 rounded-lg">
                            {issuedTicket.bodyNumber}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col items-center justify-center">
                        <TicketQRCode value={issuedTicket.code} />
                        <span className="text-[11px] font-mono text-[var(--text-muted)] mt-2">
                          {issuedTicket.issuedAt} • {issuedTicket.passenger}
                        </span>
                      </div>

                      <div className="text-left text-xs space-y-1.5 bg-[var(--bg-surface)] p-3.5 rounded-xl border border-[var(--border-subtle)]">
                        <div className="flex justify-between gap-2">
                          <span className="text-[var(--text-muted)]">Terminal:</span>
                          <span className="font-bold text-[var(--text-primary)]">
                            {issuedTicket.terminal}
                          </span>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span className="text-[var(--text-muted)]">Destination:</span>
                          <span className="font-bold text-[var(--text-primary)]">
                            {issuedTicket.destination}
                          </span>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span className="text-[var(--text-muted)]">Official Fare:</span>
                          <span className="font-extrabold text-[var(--status-live)] tabular-nums">
                            ₱{issuedTicket.fare}.00 (
                            {issuedTicket.rideType === 'solo' ? 'Solo' : 'Shared'}
                            {issuedTicket.hasDiscount ? ' • -20%' : ''})
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setActiveView('tv')}
                        className="min-h-11 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0A1E3F] hover:bg-slate-800 text-xs font-bold text-white cursor-pointer"
                      >
                        <Tv className="w-4 h-4 text-[var(--accent-gold)]" />
                        <span>View on TV Board</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setIssuedTicket(null)}
                        className="min-h-11 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border-strong)] hover:bg-[var(--bg-subtle)] text-xs font-bold text-[var(--text-primary)] cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Book Another</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* --------------------------------------------------------------
                MODAL 2: OFFICIAL LGU FARE MATRIX
            -------------------------------------------------------------- */}
            {activeView === 'fares' && (
              <div>
                <div className="bg-[#0A1E3F] text-white px-6 py-5 flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <PilaGoMonogram inverted className="w-10 h-10 shrink-0" />
                    <div>
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--accent-gold)]">
                        <Award className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>MUNICIPAL ORDINANCE VERIFIED</span>
                      </span>
                      <h3 id="modal-dialog-title" className="text-lg sm:text-xl font-extrabold">
                        Official LGU Fare Matrix
                      </h3>
                      <p className="text-xs text-slate-300">
                        {currentTerminal.name} • Transparent Rates
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveView(null)}
                    aria-label="Close modal"
                    className="min-w-11 min-h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-6 space-y-5">
                  <div>
                    <label
                      htmlFor="fare-terminal-select"
                      className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5"
                    >
                      Select Origin Terminal
                    </label>
                    <select
                      id="fare-terminal-select"
                      value={selectedTerminalId}
                      onChange={(e) => setSelectedTerminalId(e.target.value)}
                      className="w-full min-h-11 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-sm font-bold text-[var(--text-primary)]"
                    >
                      {TERMINALS.map((term) => (
                        <option key={term.id} value={term.id}>
                          {term.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="rounded-2xl border border-[var(--border-subtle)] overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[var(--bg-subtle)] text-[var(--text-secondary)] font-extrabold uppercase">
                        <tr>
                          <th scope="col" className="py-2.5 px-3.5">
                            Destination
                          </th>
                          <th scope="col" className="py-2.5 px-2.5 text-right">
                            Shared
                          </th>
                          <th scope="col" className="py-2.5 px-2.5 text-right">
                            20% Off
                          </th>
                          <th scope="col" className="py-2.5 px-3.5 text-right">
                            Solo
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border-subtle)]">
                        {currentTerminal.routes.map((route) => (
                          <tr
                            key={route.id}
                            onClick={() => setSelectedRouteId(route.id)}
                            className={`cursor-pointer transition-colors ${
                              route.id === selectedRouteId
                                ? 'bg-[var(--bg-accent-soft)]'
                                : 'hover:bg-[var(--bg-subtle)]'
                            }`}
                          >
                            <td className="py-3 px-3.5 font-bold text-[var(--text-primary)]">
                              {route.destination}
                            </td>
                            <td className="py-3 px-2.5 text-right font-extrabold text-[var(--brand-primary)] tabular-nums">
                              ₱{route.sharedFare}
                            </td>
                            <td className="py-3 px-2.5 text-right font-bold text-[var(--status-live)] tabular-nums">
                              ₱{Math.ceil(route.sharedFare * 0.8)}
                            </td>
                            <td className="py-3 px-3.5 text-right font-extrabold text-amber-700 dark:text-amber-300 tabular-nums">
                              ₱{route.soloFare}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <button
                    type="button"
                    onClick={openPassengerQueueModal}
                    className="w-full min-h-12 inline-flex items-center justify-center gap-2 rounded-xl bg-[#0077E6] hover:bg-[#0062BD] text-white font-extrabold text-sm shadow-md transition-colors cursor-pointer"
                  >
                    <QrCode className="w-4 h-4" />
                    <span>Join Queue With Selected Route</span>
                  </button>
                </div>
              </div>
            )}

            {/* --------------------------------------------------------------
                MODAL 3: DRIVER CHECK-IN PORTAL
            -------------------------------------------------------------- */}
            {activeView === 'driver' && (
              <div>
                <div className="bg-[#0A1E3F] text-white px-6 py-5 flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[var(--accent-gold)] text-[#0A1E3F] flex items-center justify-center font-black">
                      <Bike className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 id="modal-dialog-title" className="text-lg sm:text-xl font-extrabold">
                        Tricycle Driver Check-In
                      </h3>
                      <p className="text-xs text-slate-300">
                        {currentTerminal.name} • FIFO Dispatch Line
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveView(null)}
                    aria-label="Close modal"
                    className="min-w-11 min-h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-6 space-y-4">
                  {!driverCheckedIn ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        setDriverCheckedIn(true);
                        setBoardState((prev) => ({
                          ...prev,
                          availableTricycles: prev.availableTricycles + 1,
                        }));
                      }}
                      className="space-y-4"
                    >
                      <div>
                        <label
                          htmlFor="driver-body-input"
                          className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5"
                        >
                          TODA Body Number
                        </label>
                        <input
                          id="driver-body-input"
                          type="text"
                          required
                          defaultValue="TRICYCLE #022"
                          className="w-full min-h-11 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm font-bold text-[var(--text-primary)]"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="driver-pin-input"
                          className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5"
                        >
                          4-Digit Driver PIN
                        </label>
                        <input
                          id="driver-pin-input"
                          type="password"
                          required
                          maxLength={4}
                          defaultValue="1234"
                          className="w-full min-h-11 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm font-bold tracking-widest text-[var(--text-primary)]"
                        />
                      </div>
                      <button
                        type="submit"
                        className="w-full min-h-12 rounded-xl bg-[#0A1E3F] hover:bg-[#132F5E] text-white font-extrabold text-sm shadow-md cursor-pointer"
                      >
                        Check In to Terminal Line
                      </button>
                    </form>
                  ) : (
                    <div className="text-center space-y-4 py-2">
                      <div
                        role="status"
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--bg-emerald-soft)] text-[var(--status-live)] border border-emerald-300/60 text-xs font-bold"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Checked In • FIFO Position #2</span>
                      </div>
                      <div className="rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] p-4 text-left text-xs space-y-2">
                        <div className="flex justify-between">
                          <span className="text-[var(--text-muted)]">Unit Status:</span>
                          <span className="font-extrabold text-[var(--status-live)]">
                            Ready in Line
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[var(--text-muted)]">
                            Today&apos;s Completed Trips:
                          </span>
                          <span className="font-bold text-[var(--text-primary)] tabular-nums">
                            7 Trips (₱420.00)
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveView(null)}
                        className="w-full min-h-11 rounded-xl bg-[#0077E6] text-white font-bold text-sm cursor-pointer"
                      >
                        Done
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* --------------------------------------------------------------
                MODAL 4: TERMINAL DISPATCHER DESK
            -------------------------------------------------------------- */}
            {activeView === 'dispatcher' && (
              <div>
                <div className="bg-[#0A1E3F] text-white px-6 py-5 flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <PilaGoMonogram inverted className="w-10 h-10 shrink-0" />
                    <div>
                      <h3 id="modal-dialog-title" className="text-lg sm:text-xl font-extrabold">
                        Terminal Dispatch Desk
                      </h3>
                      <p className="text-xs text-slate-300">{currentTerminal.name}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveView(null)}
                    aria-label="Close modal"
                    className="min-w-11 min-h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-6 space-y-4">
                  <div className="grid grid-cols-3 gap-2.5 text-center">
                    <div className="p-3 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
                      <span className="block text-[11px] font-bold uppercase text-[var(--text-muted)]">
                        Regular Line
                      </span>
                      <span className="text-xl font-black text-[var(--text-primary)] tabular-nums">
                        {boardState.regularQueue.length}
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-[var(--bg-amber-soft)] border border-amber-300/60">
                      <span className="block text-[11px] font-bold uppercase text-amber-800 dark:text-amber-300">
                        Solo Line
                      </span>
                      <span className="text-xl font-black text-amber-900 dark:text-amber-200 tabular-nums">
                        {boardState.specialQueue.length}
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-[var(--bg-emerald-soft)] border border-emerald-300/60">
                      <span className="block text-[11px] font-bold uppercase text-emerald-800 dark:text-emerald-300">
                        At Bays
                      </span>
                      <span className="text-xl font-black text-emerald-900 dark:text-emerald-200 tabular-nums">
                        {boardState.bays.length}
                      </span>
                    </div>
                  </div>

                  {dispatcherActionMsg && (
                    <div
                      role="status"
                      className="p-3 rounded-xl bg-[var(--bg-emerald-soft)] border border-emerald-300/60 text-[var(--status-live)] text-xs font-bold text-center"
                    >
                      {dispatcherActionMsg}
                    </div>
                  )}

                  <div className="space-y-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        playTerminalChime();
                        handleCallNextTicket();
                        setDispatcherActionMsg(
                          'Dispatched next passenger & updated Waiting Shed TV!'
                        );
                      }}
                      className="w-full min-h-12 rounded-xl bg-[#0077E6] hover:bg-[#0062BD] text-white font-extrabold text-sm cursor-pointer"
                    >
                      Dispatch Next Ticket to Bay 1
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveView('tv')}
                      className="w-full min-h-11 rounded-xl bg-[var(--accent-gold)] hover:bg-[var(--accent-gold-hover)] text-[#0A1E3F] font-extrabold text-sm cursor-pointer"
                    >
                      Open Fullscreen TV Display
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* --------------------------------------------------------------
                MODAL 5: DEDICATED ACCOUNT SIGN IN
            -------------------------------------------------------------- */}
            {activeView === 'signin' && (
              <div>
                <div className="bg-[#0A1E3F] text-white px-6 py-5 flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <PilaGoMonogram inverted className="w-10 h-10 shrink-0" />
                    <div>
                      <h3 id="modal-dialog-title" className="text-lg sm:text-xl font-extrabold">
                        Sign In to PilaGo
                      </h3>
                      <p className="text-xs text-slate-300">
                        TODA Operators, Dispatchers &amp; Registered Commuters
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveView(null)}
                    aria-label="Close modal"
                    className="min-w-11 min-h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (signInRole === 'admin') {
                      setActiveView('admin');
                    } else if (signInRole === 'dispatcher') {
                      setActiveView('dispatcher');
                    } else {
                      setActiveView('driver');
                    }
                  }}
                  className="p-6 space-y-4"
                >
                  <fieldset>
                    <legend className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                      Account Role
                    </legend>
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => setSignInRole('driver')}
                        aria-pressed={signInRole === 'driver'}
                        className={`min-h-11 px-2.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                          signInRole === 'driver'
                            ? 'bg-[var(--bg-accent-soft)] border-[var(--brand-primary)] text-[var(--brand-primary)]'
                            : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                        }`}
                      >
                        Driver
                      </button>
                      <button
                        type="button"
                        onClick={() => setSignInRole('dispatcher')}
                        aria-pressed={signInRole === 'dispatcher'}
                        className={`min-h-11 px-2.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                          signInRole === 'dispatcher'
                            ? 'bg-[var(--bg-accent-soft)] border-[var(--brand-primary)] text-[var(--brand-primary)]'
                            : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                        }`}
                      >
                        Dispatcher
                      </button>
                      <button
                        type="button"
                        onClick={() => setSignInRole('admin')}
                        aria-pressed={signInRole === 'admin'}
                        className={`min-h-11 px-2.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                          signInRole === 'admin'
                            ? 'bg-[var(--bg-accent-soft)] border-[var(--brand-primary)] text-[var(--brand-primary)]'
                            : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                        }`}
                      >
                        System Admin
                      </button>
                    </div>
                  </fieldset>

                  <div>
                    <label
                      htmlFor="signin-id-input"
                      className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5"
                    >
                      Mobile Number or TODA ID
                    </label>
                    <input
                      id="signin-id-input"
                      type="text"
                      required
                      placeholder="0917-000-0000 or TODA-019"
                      className="w-full min-h-11 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="signin-pass-input"
                      className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5"
                    >
                      PIN / Password
                    </label>
                    <input
                      id="signin-pass-input"
                      type="password"
                      required
                      placeholder="••••"
                      className="w-full min-h-11 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
                    />
                  </div>

                  <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                    <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Passengers do not need an account to join the terminal queue.</span>
                  </div>

                  <button
                    type="submit"
                    className="w-full min-h-12 rounded-xl bg-[#0077E6] hover:bg-[#0062BD] text-white font-extrabold text-sm shadow-md cursor-pointer"
                  >
                    Continue to Portal
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 8. SYSTEM ADMIN & TERMINAL OPERATIONS DASHBOARD DATA & COMPONENT
// ============================================================================
const ADMIN_TERMINAL_OPTIONS = [
  { id: 'all', name: 'All Terminals (City-wide)' },
  { id: 'bayan', name: 'Bayan Central Terminal' },
  { id: 'sm', name: 'SM City Terminal' },
  { id: 'grand', name: 'Grand Terminal' },
  { id: 'market', name: 'Public Market TODA' },
];

const INITIAL_FLEET_DATA = [
  {
    id: 'trike-019',
    bodyNumber: 'TRICYCLE #019',
    bodyNumSort: 19,
    plateNumber: 'XYZ-5678',
    driverName: 'Juan Tamad',
    toda: 'Bayan Central TODA',
    terminalId: 'bayan',
    franchiseStatus: 'Active',
    fifoPosition: 'BAY 1 (Boarding)',
    inTerminalQueue: true,
    tripsToday: 11,
    grossTally: 645,
    complianceScore: 99,
    recentTrips: [
      { time: '08:14 AM', ticket: 'S-001', route: 'Brgy. Ibabang Dupay', fare: 45, type: 'Solo' },
      { time: '07:42 AM', ticket: 'R-088', route: 'SM City Lucena Entrance', fare: 54, type: 'Shared (3 pax)' },
      { time: '07:05 AM', ticket: 'R-074', route: 'Quezon Medical Center', fare: 60, type: 'Shared (3 pax)' },
    ],
  },
  {
    id: 'trike-042',
    bodyNumber: 'TRICYCLE #042',
    bodyNumSort: 42,
    plateNumber: 'ABC-1234',
    driverName: 'Pedro Reyes',
    toda: 'SM City TODA',
    terminalId: 'sm',
    franchiseStatus: 'Active',
    fifoPosition: 'BAY 2 (Boarding)',
    inTerminalQueue: true,
    tripsToday: 14,
    grossTally: 810,
    complianceScore: 98,
    recentTrips: [
      { time: '08:20 AM', ticket: 'R-014', route: 'Perez Park / Capitol Compound', fare: 54, type: 'Shared (3 pax)' },
      { time: '07:51 AM', ticket: 'S-009', route: 'Sacred Heart College', fare: 60, type: 'Solo' },
    ],
  },
  {
    id: 'trike-007',
    bodyNumber: 'TRICYCLE #007',
    bodyNumSort: 7,
    plateNumber: 'DEF-9012',
    driverName: 'Ricardo Dalisay',
    toda: 'Bayan Central TODA',
    terminalId: 'bayan',
    franchiseStatus: 'Active',
    fifoPosition: '#1 in Line',
    inTerminalQueue: true,
    tripsToday: 9,
    grossTally: 525,
    complianceScore: 100,
    recentTrips: [
      { time: '08:02 AM', ticket: 'R-081', route: 'Brgy. Gulang-Gulang Proper', fare: 75, type: 'Shared (3 pax)' },
    ],
  },
  {
    id: 'trike-088',
    bodyNumber: 'TRICYCLE #088',
    bodyNumSort: 88,
    plateNumber: 'GHI-3456',
    driverName: 'Ernesto Santos',
    toda: 'Grand Terminal TODA',
    terminalId: 'grand',
    franchiseStatus: 'Active',
    fifoPosition: 'Off-Terminal (En Route)',
    inTerminalQueue: false,
    tripsToday: 12,
    grossTally: 720,
    complianceScore: 97,
    recentTrips: [
      { time: '08:11 AM', ticket: 'R-092', route: 'Enverga University', fare: 66, type: 'Shared (3 pax)' },
    ],
  },
  {
    id: 'trike-105',
    bodyNumber: 'TRICYCLE #105',
    bodyNumSort: 105,
    plateNumber: 'JKL-7890',
    driverName: 'Danilo Bautista',
    toda: 'Public Market TODA',
    terminalId: 'market',
    franchiseStatus: 'Suspended',
    fifoPosition: 'Hold (Audit)',
    inTerminalQueue: false,
    tripsToday: 3,
    grossTally: 135,
    complianceScore: 81,
    recentTrips: [
      { time: '06:45 AM', ticket: 'R-041', route: 'Poblacion Public Market', fare: 25, type: 'Shared (1 pax)' },
    ],
  },
  {
    id: 'trike-031',
    bodyNumber: 'TRICYCLE #031',
    bodyNumSort: 31,
    plateNumber: 'MNO-4321',
    driverName: 'Marco Polo Mendoza',
    toda: 'SM City TODA',
    terminalId: 'sm',
    franchiseStatus: 'Active',
    fifoPosition: 'Off-Terminal (Drop-off)',
    inTerminalQueue: false,
    tripsToday: 10,
    grossTally: 590,
    complianceScore: 99,
    recentTrips: [
      { time: '08:08 AM', ticket: 'R-089', route: 'Brgy. Cotta Port Area', fare: 84, type: 'Shared (3 pax)' },
    ],
  },
];

const INITIAL_DISCOUNT_REQUESTS = [
  {
    id: 'disc-1',
    ticketNumber: 'R-018',
    passengerName: 'Clarissa Mae Mendoza',
    category: 'Student ID',
    lawRef: 'RA 11314',
    idReference: 'STU-2026-88412',
    schoolOrIssuer: 'Manuel S. Enverga University Foundation',
    registrySeal: 'CHED / Registrar Verified SY 2026–2027',
    validUntil: 'Valid thru May 2027',
    terminal: 'Bayan Central Terminal',
    route: 'Enverga University (3.6 km)',
    regularFare: 22,
    discountedFare: 18,
    submittedAt: '2 mins ago',
    status: 'Pending',
  },
  {
    id: 'disc-2',
    ticketNumber: 'S-004',
    passengerName: 'Lolo Virgilio Macaraeg',
    category: 'Senior Citizen OSCA ID',
    lawRef: 'RA 9994',
    idReference: 'OSCA-LCN-004192',
    schoolOrIssuer: 'Office for Senior Citizens Affairs — Lucena',
    registrySeal: 'LGU OSCA Masterlist Active',
    validUntil: 'Lifetime Validity',
    terminal: 'SM City Terminal',
    route: 'Perez Park / Capitol Compound (2.1 km)',
    regularFare: 50,
    discountedFare: 40,
    submittedAt: '4 mins ago',
    status: 'Pending',
  },
  {
    id: 'disc-3',
    ticketNumber: 'R-021',
    passengerName: 'Rafael Antonio Cruz',
    category: 'PWD ID',
    lawRef: 'RA 10754',
    idReference: 'PWD-0456-2025-119',
    schoolOrIssuer: 'PDAO Municipal Registry',
    registrySeal: 'DOH-PRPWD Registry Confirmed',
    validUntil: 'Valid thru Dec 2028',
    terminal: 'Grand Terminal',
    route: 'Quezon Medical Center (3.1 km)',
    regularFare: 20,
    discountedFare: 16,
    submittedAt: '7 mins ago',
    status: 'Pending',
  },
  {
    id: 'disc-4',
    ticketNumber: 'R-012',
    passengerName: 'Angela Sofia Ramos',
    category: 'Student ID',
    lawRef: 'RA 11314',
    idReference: 'STU-2026-44109',
    schoolOrIssuer: 'Sacred Heart College',
    registrySeal: 'Registrar Verified SY 2026–2027',
    validUntil: 'Valid thru May 2027',
    terminal: 'Bayan Central Terminal',
    route: 'Sacred Heart College (2.7 km)',
    regularFare: 20,
    discountedFare: 16,
    submittedAt: '19 mins ago',
    status: 'Approved',
  },
];

const INITIAL_FARE_MATRIX = [
  {
    id: 'zone-1',
    zoneName: 'Brgy. Ibabang Dupay',
    terminalId: 'bayan',
    distanceKm: 1.8,
    sharedFare: 15,
    soloFare: 45,
  },
  {
    id: 'zone-2',
    zoneName: 'SM City Lucena Entrance',
    terminalId: 'bayan',
    distanceKm: 2.4,
    sharedFare: 18,
    soloFare: 55,
  },
  {
    id: 'zone-3',
    zoneName: 'Quezon Medical Center (QMC)',
    terminalId: 'bayan',
    distanceKm: 3.1,
    sharedFare: 20,
    soloFare: 60,
  },
  {
    id: 'zone-4',
    zoneName: 'Brgy. Gulang-Gulang Proper',
    terminalId: 'bayan',
    distanceKm: 4.2,
    sharedFare: 25,
    soloFare: 75,
  },
  {
    id: 'zone-5',
    zoneName: 'Perez Park / Capitol Compound',
    terminalId: 'sm',
    distanceKm: 2.1,
    sharedFare: 18,
    soloFare: 50,
  },
  {
    id: 'zone-6',
    zoneName: 'Enverga University Main Gate',
    terminalId: 'grand',
    distanceKm: 3.6,
    sharedFare: 22,
    soloFare: 65,
  },
  {
    id: 'zone-7',
    zoneName: 'Poblacion Public Market',
    terminalId: 'market',
    distanceKm: 3.9,
    sharedFare: 25,
    soloFare: 75,
  },
];

const INITIAL_AUDIT_LOGS = [
  {
    id: 'log-105',
    timestamp: '2026-12-11 08:26:14 AM',
    actor: 'Admin M. Villanueva',
    role: 'System Admin',
    actionType: 'Fare Matrix Edit',
    terminal: 'Bayan Central Terminal',
    details: 'Verified Ordinance No. 2026-14 base rate ₱15.00 for first 2.0 km.',
    deviceSig: '192.168.14.22 • Chrome/Win11',
  },
  {
    id: 'log-104',
    timestamp: '2026-12-11 08:19:40 AM',
    actor: 'Dispatcher R. Gomez',
    role: 'Terminal Dispatcher',
    actionType: 'Discount Approval',
    terminal: 'Bayan Central Terminal',
    details: 'Approved 20% Student ID (RA 11314) for Ticket R-012 (₱20 → ₱16).',
    deviceSig: '10.24.8.105 • Kiosk-Tablet-01',
  },
  {
    id: 'log-103',
    timestamp: '2026-12-11 07:58:03 AM',
    actor: 'System Guard (Auto-FIFO)',
    role: 'Anti-Singit Engine',
    actionType: 'Anti-Singit Block',
    terminal: 'SM City Terminal',
    details: 'Blocked out-of-turn scan attempt by TRICYCLE #064 (Position #6). FIFO order preserved.',
    deviceSig: '10.24.9.14 • Gate-Scanner-SM',
  },
  {
    id: 'log-102',
    timestamp: '2026-12-11 07:31:52 AM',
    actor: 'Admin M. Villanueva',
    role: 'System Admin',
    actionType: 'Driver Suspension',
    terminal: 'Public Market TODA',
    details: 'Suspended TRICYCLE #105 (Danilo Bautista) pending LGU franchise sticker renewal.',
    deviceSig: '192.168.14.22 • Chrome/Win11',
  },
  {
    id: 'log-101',
    timestamp: '2026-12-11 06:55:10 AM',
    actor: 'Dispatcher L. Soriano',
    role: 'Terminal Dispatcher',
    actionType: 'Manual Override',
    terminal: 'Grand Terminal',
    details: 'Priority medical boarding granted for Ticket S-002 (Emergency outpatient transfer).',
    deviceSig: '10.24.11.40 • Desk-PC-Grand',
  },
];

const HOURLY_METRICS = [
  { hour: '05 AM', dispatches: 18, revenue: 1080 },
  { hour: '06 AM', dispatches: 42, revenue: 2640 },
  { hour: '07 AM', dispatches: 76, revenue: 4890 },
  { hour: '08 AM', dispatches: 94, revenue: 6120 },
  { hour: '09 AM', dispatches: 68, revenue: 4310 },
  { hour: '10 AM', dispatches: 52, revenue: 3290 },
  { hour: '11 AM', dispatches: 61, revenue: 3840 },
  { hour: '12 PM', dispatches: 73, revenue: 4650 },
];

function SystemAdminDashboard({
  lang,
  setLang,
  theme,
  setTheme,
  boardState,
  setBoardState,
  ticketSequence,
  setTicketSequence,
  onCallNextTicket,
  onOpenPublicPortal,
  onOpenTVBoard,
}) {
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'fleet' | 'discounts' | 'fares' | 'audit'
  const [selectedTerminal, setSelectedTerminal] = useState('all');
  const [toastMsg, setToastMsg] = useState('');

  // Live Admin Bays state (extends Bay 1 from TV Board + Bay 2)
  const [adminBays, setAdminBays] = useState([
    {
      bayNumber: 1,
      tricycleNumber: boardState.bays[0]?.tricycleNumber || 'TRICYCLE #019',
      driverName: boardState.bays[0]?.driver || 'Juan Tamad',
      plate: boardState.bays[0]?.plate || 'XYZ-5678',
      ticket: boardState.bays[0]?.calledTickets[0] || 'S-001',
      rideType: 'Special Solo',
      terminal: 'Bayan Central Terminal',
      status: 'Boarding',
    },
    {
      bayNumber: 2,
      tricycleNumber: 'TRICYCLE #042',
      driverName: 'Pedro Reyes',
      plate: 'ABC-1234',
      ticket: 'R-014',
      rideType: 'Regular Shared',
      terminal: 'SM City Terminal',
      status: 'Boarding',
    },
  ]);

  // Fleet Registry state
  const [fleet, setFleet] = useState(INITIAL_FLEET_DATA);
  const [fleetSearch, setFleetSearch] = useState('');
  const [fleetStatusFilter, setFleetStatusFilter] = useState('All');
  const [fleetSort, setFleetSort] = useState({ key: 'bodyNumSort', dir: 'asc' });
  const [selectedFleetIds, setSelectedFleetIds] = useState([]);
  const [inspectedDriver, setInspectedDriver] = useState(null);

  // Discount Verification state
  const [discountRequests, setDiscountRequests] = useState(INITIAL_DISCOUNT_REQUESTS);
  const [discountFilter, setDiscountFilter] = useState('All');

  // Fare Matrix Manager state
  const [fareMatrix, setFareMatrix] = useState(INITIAL_FARE_MATRIX);
  const [lastPublishedAt, setLastPublishedAt] = useState('Today, 06:00 AM (Ordinance #2026-14)');

  // Audit Logs state
  const [auditLogs, setAuditLogs] = useState(INITIAL_AUDIT_LOGS);
  const [auditFilter, setAuditFilter] = useState('All');

  // Admin Modals state ('register_trike' | 'add_zone' | 'manual_override' | null)
  const [adminModal, setAdminModal] = useState(null);
  const [overrideTargetBay, setOverrideTargetBay] = useState(1);
  const [overrideReason, setOverrideReason] = useState('');
  const [overrideTicketCode, setOverrideTicketCode] = useState('S-009');

  // New Tricycle form state
  const [newTrikeBody, setNewTrikeBody] = useState('');
  const [newTrikePlate, setNewTrikePlate] = useState('');
  const [newTrikeDriver, setNewTrikeDriver] = useState('');
  const [newTrikeToda, setNewTrikeToda] = useState('Bayan Central TODA');
  const [newTrikeTerminal, setNewTrikeTerminal] = useState('bayan');

  // New Route Zone form state
  const [newZoneName, setNewZoneName] = useState('');
  const [newZoneTerminal, setNewZoneTerminal] = useState('bayan');
  const [newZoneDistance, setNewZoneDistance] = useState('2.5');
  const [newZoneShared, setNewZoneShared] = useState('18');
  const [newZoneSolo, setNewZoneSolo] = useState('55');

  // Hovered bar & metric mode in hourly chart
  const [hoveredHourIndex, setHoveredHourIndex] = useState(3);
  const [chartMetric, setChartMetric] = useState('dispatches'); // 'dispatches' | 'revenue'

  // Manual Walk-Up Ticket Issuer popover state
  const [walkUpOpen, setWalkUpOpen] = useState(false);
  const [walkUpRideType, setWalkUpRideType] = useState('shared');
  const [walkUpDiscount, setWalkUpDiscount] = useState(false);
  const [walkUpNote, setWalkUpNote] = useState('');

  // Sync Bay 1 with global TV Board state
  // Escape key closes admin modals & popovers
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setAdminModal(null);
        setInspectedDriver(null);
        setWalkUpOpen(false);
      }

      // Keyboard Shortcuts: Alt + 1..5 to switch admin tabs when not typing in an input
      const tag = (e.target && e.target.tagName) || '';
      const isEditable =
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        (e.target && e.target.isContentEditable);

      if (e.altKey && !isEditable) {
        const tabMap = {
          '1': 'overview',
          '2': 'fleet',
          '3': 'discounts',
          '4': 'fares',
          '5': 'audit',
        };
        if (tabMap[e.key]) {
          e.preventDefault();
          setActiveTab(tabMap[e.key]);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const showToast = useCallback((message) => {
    setToastMsg(message);
    setTimeout(() => {
      setToastMsg((curr) => (curr === message ? '' : curr));
    }, 3600);
  }, []);

  const appendAuditLog = useCallback((actionType, terminal, details) => {
    const now = new Date();
    const stamp = `2026-12-11 ${now.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    })}`;
    setAuditLogs((prev) => [
      {
        id: `log-${Date.now()}`,
        timestamp: stamp,
        actor: 'Admin M. Villanueva',
        role: 'System Admin',
        actionType,
        terminal,
        details,
        deviceSig: '192.168.14.22 • Admin-Console',
      },
      ...prev,
    ]);
  }, []);

  const currentTerminalObj =
    ADMIN_TERMINAL_OPTIONS.find((item) => item.id === selectedTerminal) ||
    ADMIN_TERMINAL_OPTIONS[0];

  // Computed KPI values
  const activeTricyclesCount = fleet.filter(
    (f) =>
      f.franchiseStatus === 'Active' &&
      (selectedTerminal === 'all' || f.terminalId === selectedTerminal)
  ).length;

  const queuedTricyclesCount = fleet.filter(
    (f) =>
      f.franchiseStatus === 'Active' &&
      f.inTerminalQueue &&
      (selectedTerminal === 'all' || f.terminalId === selectedTerminal)
  ).length;

  const pendingDiscountsCount = discountRequests.filter(
    (d) => d.status === 'Pending'
  ).length;

  const approvedDiscountsCount =
    48 + discountRequests.filter((d) => d.status === 'Approved').length;

  const passengersServedCount =
    selectedTerminal === 'all' ? 642 : 184;

  // Issue Manual Walk-Up Ticket from Overview Command Center
  const handleIssueWalkUpTicket = (e) => {
    e.preventDefault();
    const nextNum = ticketSequence + 1;
    setTicketSequence(nextNum);
    const prefix = walkUpRideType === 'solo' ? 'S' : 'R';
    const ticketCode = `${prefix}-${String(nextNum).padStart(3, '0')}`;

    setBoardState((prev) => ({
      ...prev,
      regularQueue:
        walkUpRideType === 'shared'
          ? [...prev.regularQueue, ticketCode]
          : prev.regularQueue,
      specialQueue:
        walkUpRideType === 'solo'
          ? [...prev.specialQueue, ticketCode]
          : prev.specialQueue,
    }));

    appendAuditLog(
      'Walk-Up Ticket Issued',
      currentTerminalObj.name,
      `Issued manual ${walkUpRideType === 'solo' ? 'Special Solo' : 'Regular Shared'} Ticket ${ticketCode}${
        walkUpDiscount ? ' (20% Discount Verified)' : ''
      }${walkUpNote.trim() ? ` — ${walkUpNote.trim()}` : ''}.`
    );
    setWalkUpNote('');
    setWalkUpDiscount(false);
    setWalkUpOpen(false);
    showToast(`Walk-up Ticket ${ticketCode} added to live queue & TV board.`);
  };

  // Promote ticket priority inside queue
  const handlePromoteTicket = (queueType, index) => {
    if (index <= 0) return;
    const key = queueType === 'solo' ? 'specialQueue' : 'regularQueue';
    const targetCode = boardState[key][index];
    if (!targetCode) return;

    setBoardState((prev) => {
      const copy = [...prev[key]];
      const [moved] = copy.splice(index, 1);
      copy.splice(index - 1, 0, moved);
      return { ...prev, [key]: copy };
    });

    appendAuditLog(
      'Manual Override',
      currentTerminalObj.name,
      `Promoted Ticket ${targetCode} up 1 position in ${
        queueType === 'solo' ? 'Special Solo' : 'Regular Shared'
      } line.`
    );
    showToast(`Ticket ${targetCode} moved up in line.`);
  };

  // Remove / No-Show ticket from queue
  const handleRemoveQueueTicket = (queueType, index) => {
    const key = queueType === 'solo' ? 'specialQueue' : 'regularQueue';
    const removedCode = boardState[key][index];
    if (!removedCode) return;

    setBoardState((prev) => ({
      ...prev,
      [key]: prev[key].filter((_, idx) => idx !== index),
    }));

    appendAuditLog(
      'Queue Removal / No-Show',
      currentTerminalObj.name,
      `Removed Ticket ${removedCode} from ${
        queueType === 'solo' ? 'Special Solo' : 'Regular Shared'
      } queue (Passenger no-show / cancelled).`
    );
    showToast(`Ticket ${removedCode} removed from queue.`);
  };

  // Dispatch actions
  const handleAdminCallNext = (bayNumber) => {
    playTerminalChime();
    if (bayNumber === 1) {
      onCallNextTicket();
    } else {
      const nextCode = `R-0${15 + Math.floor(Math.random() * 40)}`;
      setAdminBays((prev) =>
        prev.map((b) =>
          b.bayNumber === bayNumber ? { ...b, ticket: nextCode, status: 'Boarding' } : b
        )
      );
    }
    appendAuditLog(
      'FIFO Dispatch',
      currentTerminalObj.name,
      `Called next passenger turn to Bay ${bayNumber}.`
    );
    showToast(`Bay ${bayNumber} updated & announced on Waiting Shed TV.`);
  };

  const handleMarkDeparted = (bayNumber) => {
    const departingBay = adminBays.find((b) => b.bayNumber === bayNumber);
    if (!departingBay) return;

    setAdminBays((prev) =>
      prev.map((b) =>
        b.bayNumber === bayNumber
          ? {
              ...b,
              ticket: 'Awaiting Next',
              status: 'Ready',
            }
          : b
      )
    );
    appendAuditLog(
      'Trip Departed',
      departingBay.terminal,
      `${departingBay.tricycleNumber} (${departingBay.driverName}) departed Bay ${bayNumber} with Ticket ${departingBay.ticket}.`
    );
    showToast(`${departingBay.tricycleNumber} marked departed from Bay ${bayNumber}.`);
  };

  const handleSubmitOverride = (e) => {
    e.preventDefault();
    if (!overrideReason.trim()) return;

    const cleanCode = overrideTicketCode.trim().toUpperCase() || 'S-010';
    setAdminBays((prev) =>
      prev.map((b) =>
        b.bayNumber === overrideTargetBay
          ? { ...b, ticket: cleanCode, status: 'Priority Override' }
          : b
      )
    );

    if (overrideTargetBay === 1) {
      setBoardState((prev) => ({
        ...prev,
        bays: prev.bays.map((bay, i) =>
          i === 0 ? { ...bay, calledTickets: [cleanCode], isFlashing: true } : bay
        ),
      }));
    }

    appendAuditLog(
      'Manual Override',
      currentTerminalObj.name,
      `Bay ${overrideTargetBay} assigned to ${cleanCode}. Audit Reason: "${overrideReason.trim()}"`
    );
    setAdminModal(null);
    setOverrideReason('');
    showToast(`Manual override logged & synced to Bay ${overrideTargetBay}.`);
  };

  // Fleet actions
  const handleCheckInTricycleToQueue = (driver) => {
    if (driver.franchiseStatus !== 'Active') {
      showToast(`Cannot check in ${driver.bodyNumber}: franchise is suspended.`);
      return;
    }
    if (driver.inTerminalQueue) {
      showToast(`${driver.bodyNumber} is already checked in (${driver.fifoPosition}).`);
      return;
    }

    const nextQueueSlot = queuedTricyclesCount + 1;
    setFleet((prev) =>
      prev.map((item) =>
        item.id === driver.id
          ? {
              ...item,
              inTerminalQueue: true,
              fifoPosition: `#${nextQueueSlot} in Line`,
            }
          : item
      )
    );
    setBoardState((prev) => ({
      ...prev,
      availableTricycles: prev.availableTricycles + 1,
    }));
    appendAuditLog(
      'FIFO Queue Check-In',
      driver.toda,
      `Checked in ${driver.bodyNumber} (${driver.driverName}) to terminal FIFO position #${nextQueueSlot}.`
    );
    showToast(`${driver.bodyNumber} checked in at FIFO position #${nextQueueSlot}.`);
  };

  const handleToggleDriverSuspension = (driver) => {
    const nextStatus = driver.franchiseStatus === 'Active' ? 'Suspended' : 'Active';
    setFleet((prev) =>
      prev.map((item) =>
        item.id === driver.id
          ? {
              ...item,
              franchiseStatus: nextStatus,
              inTerminalQueue: nextStatus === 'Active' ? item.inTerminalQueue : false,
              fifoPosition:
                nextStatus === 'Active' ? 'Off-Terminal (Ready)' : 'Hold (Audit)',
            }
          : item
      )
    );
    if (nextStatus === 'Suspended' && driver.inTerminalQueue) {
      setBoardState((prev) => ({
        ...prev,
        availableTricycles: Math.max(0, prev.availableTricycles - 1),
      }));
    }
    appendAuditLog(
      nextStatus === 'Suspended' ? 'Driver Suspension' : 'Driver Reinstated',
      driver.toda,
      `${driver.bodyNumber} (${driver.driverName}) status changed to ${nextStatus}.`
    );
    showToast(`${driver.bodyNumber} is now ${nextStatus}.`);
  };

  const handleBulkFleetAction = (actionType) => {
    if (selectedFleetIds.length === 0) return;

    if (actionType === 'checkin') {
      let addedCount = 0;
      setFleet((prev) =>
        prev.map((item) => {
          if (
            selectedFleetIds.includes(item.id) &&
            item.franchiseStatus === 'Active' &&
            !item.inTerminalQueue
          ) {
            addedCount += 1;
            return {
              ...item,
              inTerminalQueue: true,
              fifoPosition: `#${queuedTricyclesCount + addedCount} in Line`,
            };
          }
          return item;
        })
      );
      if (addedCount > 0) {
        setBoardState((prev) => ({
          ...prev,
          availableTricycles: prev.availableTricycles + addedCount,
        }));
        appendAuditLog(
          'Bulk FIFO Check-In',
          currentTerminalObj.name,
          `Bulk checked in ${addedCount} accredited tricycle(s) to terminal FIFO queue.`
        );
        showToast(`Checked in ${addedCount} tricycle(s) to the FIFO queue.`);
      } else {
        showToast('Selected active tricycles are already checked in.');
      }
    } else if (actionType === 'suspend') {
      setFleet((prev) =>
        prev.map((item) =>
          selectedFleetIds.includes(item.id)
            ? {
                ...item,
                franchiseStatus: 'Suspended',
                inTerminalQueue: false,
                fifoPosition: 'Hold (Audit)',
              }
            : item
        )
      );
      appendAuditLog(
        'Driver Suspension',
        currentTerminalObj.name,
        `Bulk suspended ${selectedFleetIds.length} tricycle unit(s) for compliance audit.`
      );
      showToast(`Suspended ${selectedFleetIds.length} selected tricycle(s).`);
    }

    setSelectedFleetIds([]);
  };

  const handleExportFleetCSV = () => {
    appendAuditLog(
      'Fleet Registry Export',
      currentTerminalObj.name,
      `Exported ${filteredFleet.length} TODA fleet & driver compliance records (CSV).`
    );
    showToast(`Exported pilago_toda_fleet_2026-12-11.csv (${filteredFleet.length} units).`);
  };

  const handleRegisterTricycle = (e) => {
    e.preventDefault();
    if (!newTrikeBody.trim() || !newTrikePlate.trim() || !newTrikeDriver.trim()) return;

    const cleanNum = Number(newTrikeBody.trim().replace(/\D/g, '')) || fleet.length + 1;
    const formattedBody = newTrikeBody.trim().toUpperCase().startsWith('TRICYCLE')
      ? newTrikeBody.trim().toUpperCase()
      : `TRICYCLE #${String(cleanNum).padStart(3, '0')}`;

    const newRecord = {
      id: `trike-${Date.now()}`,
      bodyNumber: formattedBody,
      bodyNumSort: cleanNum,
      plateNumber: newTrikePlate.trim().toUpperCase(),
      driverName: newTrikeDriver.trim(),
      toda: newTrikeToda,
      terminalId: newTrikeTerminal,
      franchiseStatus: 'Active',
      fifoPosition: `#${queuedTricyclesCount + 1} in Line`,
      inTerminalQueue: true,
      tripsToday: 0,
      grossTally: 0,
      complianceScore: 100,
      recentTrips: [],
    };

    setFleet((prev) => [newRecord, ...prev]);
    setBoardState((prev) => ({
      ...prev,
      availableTricycles: prev.availableTricycles + 1,
    }));
    appendAuditLog(
      'Fleet Registration',
      newTrikeToda,
      `Registered ${newRecord.bodyNumber} (Plate: ${newRecord.plateNumber}) driven by ${newRecord.driverName}.`
    );
    setNewTrikeBody('');
    setNewTrikePlate('');
    setNewTrikeDriver('');
    setAdminModal(null);
    showToast(`${newRecord.bodyNumber} registered & checked into active FIFO fleet.`);
  };

  // Discount Verification actions
  const handleDiscountDecision = (reqItem, decision) => {
    setDiscountRequests((prev) =>
      prev.map((d) => (d.id === reqItem.id ? { ...d, status: decision } : d))
    );
    appendAuditLog(
      decision === 'Approved' ? 'Discount Approval' : 'Discount Rejected',
      reqItem.terminal,
      `${decision} 20% ${reqItem.category} (${reqItem.idReference}) for Ticket ${reqItem.ticketNumber} (${reqItem.passengerName}).`
    );
    showToast(
      decision === 'Approved'
        ? `Approved 20% discount for ${reqItem.ticketNumber} (₱${reqItem.discountedFare}).`
        : `Rejected discount for ${reqItem.ticketNumber} — Regular fare ₱${reqItem.regularFare} applied.`
    );
  };

  const handleBatchApproveDiscounts = () => {
    const pendingItems = discountRequests.filter((d) => d.status === 'Pending');
    if (pendingItems.length === 0) return;

    setDiscountRequests((prev) =>
      prev.map((d) => (d.status === 'Pending' ? { ...d, status: 'Approved' } : d))
    );
    appendAuditLog(
      'Batch Discount Approval',
      currentTerminalObj.name,
      `Batch approved ${pendingItems.length} verified Student/Senior/PWD discount claims (${pendingItems
        .map((p) => p.ticketNumber)
        .join(', ')}).`
    );
    showToast(`Batch approved ${pendingItems.length} statutory 20% discount ID(s).`);
  };

  // Fare Matrix actions
  const handleFareFieldChange = (id, field, value) => {
    const numeric = Math.max(0, Number(value) || 0);
    setFareMatrix((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: numeric } : row))
    );
  };

  const handlePublishFareMatrix = () => {
    const stamp = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
    setLastPublishedAt(`Today, ${stamp} (Live Synced to Terminals)`);
    appendAuditLog(
      'Fare Matrix Edit',
      currentTerminalObj.name,
      `Published updated LGU Ordinance fare matrix across ${fareMatrix.length} barangay zones.`
    );
    showToast('Official LGU Fare Matrix published to all passenger & TV terminals.');
  };

  const handleAddRouteZone = (e) => {
    e.preventDefault();
    if (!newZoneName.trim()) return;

    const newRow = {
      id: `zone-${Date.now()}`,
      zoneName: newZoneName.trim(),
      terminalId: newZoneTerminal,
      distanceKm: Math.max(0.5, Number(newZoneDistance) || 2.0),
      sharedFare: Math.max(10, Number(newZoneShared) || 15),
      soloFare: Math.max(20, Number(newZoneSolo) || 45),
    };

    setFareMatrix((prev) => [...prev, newRow]);
    appendAuditLog(
      'Fare Matrix Edit',
      currentTerminalObj.name,
      `Added LGU route zone "${newRow.zoneName}" (${newRow.distanceKm} km, Shared ₱${newRow.sharedFare}, Solo ₱${newRow.soloFare}).`
    );
    setNewZoneName('');
    setAdminModal(null);
    showToast(`Added route zone "${newRow.zoneName}" to LGU Fare Matrix.`);
  };

  const handleExportAuditCSV = () => {
    appendAuditLog(
      'Audit Trail Export',
      currentTerminalObj.name,
      `Exported ${filteredAuditLogs.length} immutable security & dispatch audit records (CSV).`
    );
    showToast(`Exported pilago_audit_trail_2026-12-11.csv (${filteredAuditLogs.length} records).`);
  };

  // Filtered & sorted datasets
  const filteredFleet = fleet
    .filter((item) => {
      const matchesTerminal =
        selectedTerminal === 'all' || item.terminalId === selectedTerminal;
      const matchesStatus =
        fleetStatusFilter === 'All' || item.franchiseStatus === fleetStatusFilter;
      const q = fleetSearch.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.bodyNumber.toLowerCase().includes(q) ||
        item.plateNumber.toLowerCase().includes(q) ||
        item.driverName.toLowerCase().includes(q) ||
        item.toda.toLowerCase().includes(q);
      return matchesTerminal && matchesStatus && matchesSearch;
    })
    .sort((a, b) => {
      const valA = a[fleetSort.key];
      const valB = b[fleetSort.key];
      return fleetSort.dir === 'asc' ? valA - valB : valB - valA;
    });

  const handleSortFleet = (key) => {
    setFleetSort((prev) =>
      prev.key === key
        ? { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' }
        : { key, dir: 'desc' }
    );
  };

  const toggleFleetRowSelection = (id) => {
    setSelectedFleetIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleAllVisibleFleet = () => {
    if (
      filteredFleet.length > 0 &&
      filteredFleet.every((item) => selectedFleetIds.includes(item.id))
    ) {
      setSelectedFleetIds([]);
    } else {
      setSelectedFleetIds(filteredFleet.map((item) => item.id));
    }
  };

  const filteredDiscounts = discountRequests.filter((item) => {
    if (discountFilter === 'All') return true;
    return item.status === discountFilter;
  });

  const filteredFares = fareMatrix.filter(
    (row) => selectedTerminal === 'all' || row.terminalId === selectedTerminal
  );

  const filteredAuditLogs = auditLogs.filter((log) => {
    if (auditFilter === 'All') return true;
    return log.actionType === auditFilter;
  });

  const navItems = [
    { id: 'overview', label: 'Overview & Live Dispatch', icon: LayoutDashboard, shortcut: 'Alt+1' },
    { id: 'fleet', label: 'TODA Fleet & Drivers', icon: Bike, count: fleet.length, shortcut: 'Alt+2' },
    {
      id: 'discounts',
      label: 'Discount ID Verification',
      icon: BadgeCheck,
      badge: pendingDiscountsCount > 0 ? pendingDiscountsCount : null,
      shortcut: 'Alt+3',
    },
    { id: 'fares', label: 'LGU Fare Matrix', icon: FileSpreadsheet, shortcut: 'Alt+4' },
    { id: 'audit', label: 'Audit Logs & Security', icon: History, shortcut: 'Alt+5' },
  ];

  const maxHourlyValue = Math.max(
    ...HOURLY_METRICS.map((h) =>
      chartMetric === 'dispatches' ? h.dispatches : h.revenue
    )
  );
  const peakHourEntry = HOURLY_METRICS.reduce((best, curr) =>
    curr[chartMetric] > best[chartMetric] ? curr : best
  );

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* ====================================================================
          1. TOP NAVIGATION & ROLE SWITCHER BAR
      ==================================================================== */}
      <header className="sticky top-0 z-30 bg-[var(--bg-surface)]/95 backdrop-blur-md border-b border-[var(--border-subtle)]">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 h-16 sm:h-[72px] flex items-center justify-between gap-3">
          {/* Left: Brand Logo + System Admin Badge + Terminal Selector */}
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <button
              type="button"
              onClick={onOpenPublicPortal}
              aria-label="Return to PilaGo Public Portal"
              className="rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] cursor-pointer shrink-0"
            >
              <PilaGoLogoLockup darkMode={theme === 'dark'} />
            </button>

            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0A1E3F] text-[var(--accent-gold)] text-xs font-extrabold tracking-wide uppercase shrink-0">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>System Admin</span>
            </span>

            <div className="hidden lg:block h-6 w-px bg-[var(--border-subtle)]" />

            {/* Terminal Selector Dropdown */}
            <div className="hidden sm:flex items-center gap-2 bg-[var(--bg-subtle)] border border-[var(--border-subtle)] rounded-xl px-3 py-1.5 min-w-[210px]">
              <MapPin className="w-4 h-4 text-[var(--brand-primary)] shrink-0" aria-hidden="true" />
              <label htmlFor="admin-terminal-filter" className="sr-only">
                Filter by Terminal
              </label>
              <select
                id="admin-terminal-filter"
                value={selectedTerminal}
                onChange={(e) => setSelectedTerminal(e.target.value)}
                className="bg-transparent text-xs sm:text-sm font-bold text-[var(--text-primary)] focus-visible:outline-none w-full cursor-pointer"
              >
                {ADMIN_TERMINAL_OPTIONS.map((opt) => (
                  <option
                    key={opt.id}
                    value={opt.id}
                    className="bg-[var(--bg-surface)] text-[var(--text-primary)]"
                  >
                    {opt.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Right: Live System Health, Theme/Lang Toggles, Portal & TV Jump */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Live System Health Pill */}
            <div
              role="status"
              className="hidden xl:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--bg-emerald-soft)] border border-emerald-300/60 text-xs font-bold text-[var(--status-live)]"
            >
              <span className="w-2 h-2 rounded-full bg-[var(--status-live)]" />
              <span>Django API + WebSocket Live • 99.98% Uptime</span>
            </div>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
              aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
              className="min-w-11 min-h-11 rounded-full bg-[var(--bg-subtle)] hover:bg-[var(--border-subtle)] border border-[var(--border-subtle)] text-[var(--text-primary)] flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] cursor-pointer"
            >
              {theme === 'light' ? (
                <Moon className="w-4 h-4" />
              ) : (
                <Sun className="w-4 h-4 text-[var(--accent-gold)]" />
              )}
            </button>

            {/* EN / FIL Toggle */}
            <div
              role="group"
              aria-label="Language switcher"
              className="hidden sm:inline-flex items-center rounded-full bg-[var(--bg-subtle)] p-1 border border-[var(--border-subtle)]"
            >
              <button
                type="button"
                onClick={() => setLang('en')}
                aria-pressed={lang === 'en'}
                className={`min-h-9 px-2.5 rounded-full text-xs font-extrabold cursor-pointer ${
                  lang === 'en'
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-2xs'
                    : 'text-[var(--text-muted)]'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('fil')}
                aria-pressed={lang === 'fil'}
                className={`min-h-9 px-2.5 rounded-full text-xs font-extrabold cursor-pointer ${
                  lang === 'fil'
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-2xs'
                    : 'text-[var(--text-muted)]'
                }`}
              >
                FIL
              </button>
            </div>

            {/* Launch Fullscreen TV Board */}
            <button
              type="button"
              onClick={onOpenTVBoard}
              className="min-h-11 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--accent-gold)] hover:bg-[var(--accent-gold-hover)] text-[#0A1E3F] text-xs font-extrabold whitespace-nowrap shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] cursor-pointer"
            >
              <Tv className="w-4 h-4 shrink-0" />
              <span className="hidden md:inline">TV Queue Board</span>
            </button>

            {/* Jump Back to Public Landing Page */}
            <button
              type="button"
              onClick={onOpenPublicPortal}
              className="min-h-11 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--border-subtle)] border border-[var(--border-subtle)] text-[var(--text-primary)] text-xs font-bold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] cursor-pointer"
            >
              <ExternalLink className="w-4 h-4 shrink-0 text-[var(--brand-primary)]" />
              <span className="hidden sm:inline">Public Portal</span>
            </button>
          </div>
        </div>

        {/* Mobile Terminal Selector Strip */}
        <div className="sm:hidden px-4 pb-3">
          <label htmlFor="admin-terminal-filter-mobile" className="sr-only">
            Select Terminal
          </label>
          <select
            id="admin-terminal-filter-mobile"
            value={selectedTerminal}
            onChange={(e) => setSelectedTerminal(e.target.value)}
            className="w-full min-h-11 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] px-3 py-2 text-xs font-bold text-[var(--text-primary)]"
          >
            {ADMIN_TERMINAL_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.name}
              </option>
            ))}
          </select>
        </div>
      </header>

      {/* Live Action Toast Banner */}
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 animate-panel-enter max-w-md rounded-2xl bg-[#0A1E3F] text-white border border-slate-700 px-4 py-3.5 shadow-2xl flex items-center gap-3 text-xs sm:text-sm font-bold"
        >
          <CheckCircle2 className="w-5 h-5 text-[var(--accent-gold)] shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* ====================================================================
          2. MAIN WORKSPACE: SIDEBAR NAVIGATION + ACTIVE MODULE VIEW
      ==================================================================== */}
      <div className="flex-1 max-w-[1600px] w-full mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT SIDEBAR NAVIGATION */}
        <aside
          aria-label="System Admin Modules"
          className="lg:col-span-3 xl:col-span-2 bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-subtle)] p-2.5 lg:sticky lg:top-24 space-y-1"
        >
          <div className="px-3 py-2 hidden lg:flex items-center justify-between">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
              Operations Console
            </span>
          </div>

          <nav className="flex lg:flex-col gap-1.5 overflow-x-auto pb-1 lg:pb-0">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`min-h-11 px-3 py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-between gap-2 whitespace-nowrap lg:whitespace-normal text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] cursor-pointer ${
                    isActive
                      ? 'bg-[var(--brand-primary)] text-white dark:text-[#0A1E3F] shadow-xs'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2 min-w-0">
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 shrink-0">
                    {item.badge && (
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-black tabular-nums ${
                          isActive
                            ? 'bg-white text-[#0A1E3F]'
                            : 'bg-[var(--accent-gold)] text-[#0A1E3F]'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                    <kbd
                      className={`hidden xl:inline-block px-1.5 py-0.5 rounded text-[10px] font-mono font-bold ${
                        isActive
                          ? 'bg-white/20 text-white dark:text-[#0A1E3F]'
                          : 'bg-[var(--bg-subtle)] text-[var(--text-muted)] border border-[var(--border-subtle)]'
                      }`}
                    >
                      {item.shortcut}
                    </kbd>
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Compact System Summary in Desktop Sidebar */}
          <div className="hidden lg:block pt-3 mt-3 border-t border-[var(--border-subtle)] px-3 py-2 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-[var(--text-primary)]">
              <Activity className="w-4 h-4 text-[var(--status-live)] shrink-0" />
              <span>Anti-Singit Guard</span>
            </div>
            <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
              FIFO queue lock active across all 4 municipal terminals. Zero unauthorized overrides.
            </p>
          </div>
        </aside>

        {/* RIGHT MODULE CONTENT AREA */}
        <main className="lg:col-span-9 xl:col-span-10 space-y-6 min-w-0">
          {/* ================================================================
              MODULE 1: OVERVIEW & LIVE DISPATCH
          ================================================================ */}
          {activeTab === 'overview' && (
            <div className="space-y-6 animate-panel-enter">
              {/* Page Title & Quick Action Row */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[var(--text-primary)]">
                    Terminal Operations Overview
                  </h1>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">
                    Viewing real-time FIFO dispatch telemetry for{' '}
                    <strong className="text-[var(--text-primary)]">
                      {currentTerminalObj.name}
                    </strong>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setOverrideTargetBay(1);
                      setAdminModal('manual_override');
                    }}
                    className="min-h-11 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--bg-amber-soft)] hover:opacity-90 text-amber-800 dark:text-amber-300 border border-amber-300/60 text-xs font-extrabold cursor-pointer"
                  >
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>Flag Queue Jump / Override</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdminModal('register_trike')}
                    className="min-h-11 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white dark:text-[#0A1E3F] text-xs font-extrabold shadow-xs cursor-pointer"
                  >
                    <Plus className="w-4 h-4 shrink-0" />
                    <span>Register Tricycle</span>
                  </button>
                </div>
              </div>

              {/* 4 KPI CARDS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-subtle)] p-5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[var(--text-muted)]">
                      Active Tricycles in FIFO
                    </span>
                    <span className="w-8 h-8 rounded-xl bg-[var(--bg-accent-soft)] text-[var(--brand-primary)] flex items-center justify-center">
                      <Bike className="w-4 h-4" />
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2.5">
                    <span className="text-3xl font-black text-[var(--text-primary)] tabular-nums">
                      {queuedTricyclesCount}
                    </span>
                    <span className="text-xs font-bold text-[var(--text-muted)] tabular-nums">
                      / {activeTricyclesCount} accredited
                    </span>
                  </div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--status-live)]">
                    <span>Live in terminal line</span>
                  </div>
                </div>

                <div className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-subtle)] p-5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[var(--text-muted)]">
                      Passengers Served Today
                    </span>
                    <span className="w-8 h-8 rounded-xl bg-[var(--bg-emerald-soft)] text-[var(--status-live)] flex items-center justify-center">
                      <Users className="w-4 h-4" />
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2.5">
                    <span className="text-3xl font-black text-[var(--text-primary)] tabular-nums">
                      {passengersServedCount}
                    </span>
                    <span className="text-xs font-bold text-[var(--status-live)]">
                      +14.2% vs yesterday
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-[var(--text-muted)]">
                    Zero fare overcharge reports
                  </div>
                </div>

                <div className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-subtle)] p-5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[var(--text-muted)]">
                      20% Discount Claims
                    </span>
                    <span className="w-8 h-8 rounded-xl bg-[var(--bg-amber-soft)] text-amber-600 dark:text-amber-400 flex items-center justify-center">
                      <BadgeCheck className="w-4 h-4" />
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2.5">
                    <span className="text-3xl font-black text-[var(--text-primary)] tabular-nums">
                      {approvedDiscountsCount}
                    </span>
                    <span className="text-xs font-bold text-amber-700 dark:text-amber-300 tabular-nums">
                      • {pendingDiscountsCount} pending
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('discounts')}
                    className="text-xs font-extrabold text-[var(--brand-primary)] hover:underline cursor-pointer"
                  >
                    Review pending IDs →
                  </button>
                </div>

                <div className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-subtle)] p-5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[var(--text-muted)]">
                      Avg. Terminal Wait
                    </span>
                    <span className="w-8 h-8 rounded-xl bg-[var(--bg-accent-soft)] text-[var(--brand-primary)] flex items-center justify-center">
                      <Clock className="w-4 h-4" />
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2.5">
                    <span className="text-3xl font-black text-[var(--text-primary)] tabular-nums">
                      2.4
                    </span>
                    <span className="text-xs font-bold text-[var(--text-muted)]">
                      mins
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-[var(--status-live)]">
                    Optimal FIFO flow
                  </div>
                </div>
              </div>

              {/* LIVE DISPATCH BAYS + HOURLY ANALYTICS */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                {/* LIVE BOARDING BAYS & UPCOMING QUEUE CONTROLS (7 cols) */}
                <section
                  aria-labelledby="live-bays-heading"
                  className="xl:col-span-7 bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-subtle)] p-5 sm:p-6 space-y-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
                    <div>
                      <h2
                        id="live-bays-heading"
                        className="text-base sm:text-lg font-extrabold text-[var(--text-primary)]"
                      >
                        Live Terminal Boarding Bays
                      </h2>
                      <p className="text-xs text-[var(--text-secondary)]">
                        Real-time sync with Waiting Shed TV Display
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={onOpenTVBoard}
                      className="min-h-10 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0A1E3F] hover:bg-[#132F5E] text-white text-xs font-extrabold cursor-pointer"
                    >
                      <Tv className="w-3.5 h-3.5 text-[var(--accent-gold)]" />
                      <span>Preview TV Board</span>
                    </button>
                  </div>

                  {/* Active Bay Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {adminBays.map((bay) => {
                      const liveTicket =
                        bay.bayNumber === 1
                          ? boardState.bays[0]?.calledTickets[0] || bay.ticket
                          : bay.ticket;

                      return (
                        <div
                          key={bay.bayNumber}
                          className="rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] p-4 space-y-3.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="px-2.5 py-1 rounded-lg bg-[var(--accent-gold)] text-[#0A1E3F] text-xs font-black">
                              BAY {bay.bayNumber} • {bay.tricycleNumber}
                            </span>
                            <span className="text-[11px] font-extrabold text-[var(--status-live)]">
                              {bay.status}
                            </span>
                          </div>

                          <div className="flex items-center justify-between bg-[var(--bg-surface)] rounded-xl border border-[var(--border-subtle)] px-3.5 py-2.5">
                            <div>
                              <span className="block text-[10px] font-bold uppercase text-[var(--text-muted)]">
                                Called Ticket
                              </span>
                              <span className="text-xl font-black text-[var(--brand-primary)] tabular-nums">
                                {liveTicket}
                              </span>
                            </div>
                            <div className="text-right">
                              <span className="block text-xs font-extrabold text-[var(--text-primary)]">
                                {bay.driverName}
                              </span>
                              <span className="text-[11px] font-mono text-[var(--text-muted)]">
                                {bay.plate}
                              </span>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => handleAdminCallNext(bay.bayNumber)}
                              className="min-h-10 px-3 py-2 rounded-xl bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white dark:text-[#0A1E3F] text-xs font-extrabold cursor-pointer"
                            >
                              Call Next
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMarkDeparted(bay.bayNumber)}
                              className="min-h-10 px-3 py-2 rounded-xl bg-[var(--bg-surface)] hover:bg-[var(--border-subtle)] border border-[var(--border-strong)] text-[var(--text-primary)] text-xs font-bold cursor-pointer"
                            >
                              Mark Departed
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Upcoming Dual-Queue Snapshot + Manual Walk-Up Ticket Issuer */}
                  <div className="pt-2 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
                        Live Waiting Queue Controls
                      </span>
                      <button
                        type="button"
                        onClick={() => setWalkUpOpen((prev) => !prev)}
                        aria-expanded={walkUpOpen}
                        className="min-h-10 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--bg-accent-soft)] hover:opacity-90 text-[var(--brand-primary)] border border-[var(--border-subtle)] text-xs font-extrabold cursor-pointer"
                      >
                        <Ticket className="w-3.5 h-3.5" />
                        <span>+ Walk-Up Ticket</span>
                      </button>
                    </div>

                    {walkUpOpen && (
                      <form
                        onSubmit={handleIssueWalkUpTicket}
                        className="animate-panel-enter rounded-2xl bg-[var(--bg-subtle)] border border-[var(--brand-primary)]/40 p-4 space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-extrabold text-[var(--text-primary)]">
                            Issue Walk-Up Commuter Ticket (No Smartphone)
                          </span>
                          <button
                            type="button"
                            onClick={() => setWalkUpOpen(false)}
                            aria-label="Close walk-up ticket issuer"
                            className="text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          <div className="grid grid-cols-2 gap-1.5">
                            <button
                              type="button"
                              onClick={() => setWalkUpRideType('shared')}
                              aria-pressed={walkUpRideType === 'shared'}
                              className={`min-h-10 px-2.5 py-1.5 rounded-xl text-xs font-extrabold border cursor-pointer ${
                                walkUpRideType === 'shared'
                                  ? 'bg-[var(--brand-primary)] text-white dark:text-[#0A1E3F] border-[var(--brand-primary)]'
                                  : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                              }`}
                            >
                              Shared (R)
                            </button>
                            <button
                              type="button"
                              onClick={() => setWalkUpRideType('solo')}
                              aria-pressed={walkUpRideType === 'solo'}
                              className={`min-h-10 px-2.5 py-1.5 rounded-xl text-xs font-extrabold border cursor-pointer ${
                                walkUpRideType === 'solo'
                                  ? 'bg-[var(--accent-gold)] text-[#0A1E3F] border-amber-400'
                                  : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                              }`}
                            >
                              Solo (S)
                            </button>
                          </div>

                          <label className="min-h-10 inline-flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-bold cursor-pointer">
                            <span>-20% ID Verified</span>
                            <input
                              type="checkbox"
                              checked={walkUpDiscount}
                              onChange={(e) => setWalkUpDiscount(e.target.checked)}
                              className="w-4 h-4 accent-[#0077E6]"
                            />
                          </label>

                          <div className="flex gap-1.5">
                            <input
                              type="text"
                              value={walkUpNote}
                              onChange={(e) => setWalkUpNote(e.target.value)}
                              placeholder="Note (optional)"
                              aria-label="Walk-up passenger note"
                              className="w-full min-h-10 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-3 text-xs text-[var(--text-primary)]"
                            />
                            <button
                              type="submit"
                              className="min-h-10 px-3.5 rounded-xl bg-[#0A1E3F] hover:bg-[#132F5E] text-white text-xs font-extrabold whitespace-nowrap cursor-pointer"
                            >
                              Issue
                            </button>
                          </div>
                        </div>
                      </form>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] p-3.5">
                        <div className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--text-muted)] mb-2">
                          Upcoming Regular Shared ({boardState.regularQueue.length})
                        </div>
                        {boardState.regularQueue.length === 0 ? (
                          <p className="text-xs text-[var(--text-secondary)]">
                            Queue clear — ready for walk-ins
                          </p>
                        ) : (
                          <div className="flex flex-wrap gap-1.5">
                            {boardState.regularQueue.map((code, i) => (
                              <span
                                key={`${code}-${i}`}
                                className="inline-flex items-center gap-1 pl-2.5 pr-1 py-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-extrabold tabular-nums"
                              >
                                <span>{code}</span>
                                {i > 0 && (
                                  <button
                                    type="button"
                                    onClick={() => handlePromoteTicket('shared', i)}
                                    title={`Move ${code} up in queue`}
                                    aria-label={`Move ${code} up in queue`}
                                    className="p-0.5 rounded hover:bg-[var(--bg-accent-soft)] text-[var(--brand-primary)] cursor-pointer"
                                  >
                                    <ArrowUp className="w-3 h-3" />
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => handleRemoveQueueTicket('shared', i)}
                                  title={`Remove ${code} (No-show)`}
                                  aria-label={`Remove ${code} from queue`}
                                  className="p-0.5 rounded hover:bg-rose-500/15 text-[var(--text-muted)] hover:text-rose-600 cursor-pointer"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="rounded-xl bg-[var(--bg-amber-soft)] border border-amber-300/60 p-3.5">
                        <div className="text-[11px] font-extrabold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-2">
                          Upcoming Special Solo ({boardState.specialQueue.length})
                        </div>
                        {boardState.specialQueue.length === 0 ? (
                          <p className="text-xs text-amber-900/80 dark:text-amber-200/80">
                            No pending special solo requests
                          </p>
                        ) : (
                          <div className="flex flex-wrap gap-1.5">
                            {boardState.specialQueue.map((code, i) => (
                              <span
                                key={`${code}-${i}`}
                                className="inline-flex items-center gap-1 pl-2.5 pr-1 py-1 rounded-lg bg-[var(--bg-surface)] border border-amber-300/70 text-xs font-extrabold text-amber-800 dark:text-amber-300 tabular-nums"
                              >
                                <span>{code}</span>
                                {i > 0 && (
                                  <button
                                    type="button"
                                    onClick={() => handlePromoteTicket('solo', i)}
                                    title={`Move ${code} up in queue`}
                                    aria-label={`Move ${code} up in queue`}
                                    className="p-0.5 rounded hover:bg-amber-500/20 text-amber-700 dark:text-amber-300 cursor-pointer"
                                  >
                                    <ArrowUp className="w-3 h-3" />
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => handleRemoveQueueTicket('solo', i)}
                                  title={`Remove ${code} (No-show)`}
                                  aria-label={`Remove ${code} from queue`}
                                  className="p-0.5 rounded hover:bg-rose-500/15 text-[var(--text-muted)] hover:text-rose-600 cursor-pointer"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </section>

                {/* INTERACTIVE HOURLY DISPATCH & REVENUE BAR CHART (5 cols) */}
                <section
                  aria-labelledby="hourly-chart-heading"
                  className="xl:col-span-5 bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-subtle)] p-5 sm:p-6 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2
                        id="hourly-chart-heading"
                        className="text-base sm:text-lg font-extrabold text-[var(--text-primary)]"
                      >
                        Hourly Dispatch &amp; Fare Tally
                      </h2>
                      <div
                        role="group"
                        aria-label="Chart metric switcher"
                        className="inline-flex items-center rounded-xl bg-[var(--bg-subtle)] p-1 border border-[var(--border-subtle)]"
                      >
                        <button
                          type="button"
                          onClick={() => setChartMetric('dispatches')}
                          aria-pressed={chartMetric === 'dispatches'}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold transition-colors cursor-pointer ${
                            chartMetric === 'dispatches'
                              ? 'bg-[var(--bg-surface)] text-[var(--brand-primary)] shadow-2xs'
                              : 'text-[var(--text-muted)]'
                          }`}
                        >
                          Trips
                        </button>
                        <button
                          type="button"
                          onClick={() => setChartMetric('revenue')}
                          aria-pressed={chartMetric === 'revenue'}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold transition-colors cursor-pointer ${
                            chartMetric === 'revenue'
                              ? 'bg-[var(--bg-surface)] text-[var(--status-live)] shadow-2xs'
                              : 'text-[var(--text-muted)]'
                          }`}
                        >
                          Tally (₱)
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
                      <span>Hover or tap bars to inspect window</span>
                      <span className="font-bold text-[var(--text-primary)] tabular-nums">
                        Peak: {peakHourEntry.hour} (
                        {chartMetric === 'dispatches'
                          ? `${peakHourEntry.dispatches} trips`
                          : `₱${peakHourEntry.revenue.toLocaleString()}`}
                        )
                      </span>
                    </div>
                  </div>

                  {/* Active Bar Tooltip Readout */}
                  <div className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] px-4 py-3 flex items-center justify-between">
                    <div>
                      <span className="block text-[11px] font-bold uppercase text-[var(--text-muted)]">
                        {HOURLY_METRICS[hoveredHourIndex].hour} Window
                      </span>
                      <span className="text-sm font-extrabold text-[var(--text-primary)] tabular-nums">
                        {HOURLY_METRICS[hoveredHourIndex].dispatches} Dispatched Trips
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="block text-[11px] font-bold uppercase text-[var(--text-muted)]">
                        Fare Volume
                      </span>
                      <span className="text-base font-black text-[var(--status-live)] tabular-nums">
                        ₱{HOURLY_METRICS[hoveredHourIndex].revenue.toLocaleString()}.00
                      </span>
                    </div>
                  </div>

                  {/* Pure CSS/SVG Responsive Bar Chart */}
                  <div
                    role="img"
                    aria-label="Hourly dispatch volume bar chart from 5 AM to 12 PM"
                    className="h-48 pt-4 flex items-end justify-between gap-2 border-b border-[var(--border-subtle)] pb-2"
                  >
                    {HOURLY_METRICS.map((item, idx) => {
                      const rawVal =
                        chartMetric === 'dispatches' ? item.dispatches : item.revenue;
                      const heightPct = Math.round((rawVal / maxHourlyValue) * 100);
                      const isSelected = hoveredHourIndex === idx;
                      return (
                        <button
                          key={item.hour}
                          type="button"
                          onMouseEnter={() => setHoveredHourIndex(idx)}
                          onFocus={() => setHoveredHourIndex(idx)}
                          onClick={() => setHoveredHourIndex(idx)}
                          aria-label={`${item.hour}: ${item.dispatches} dispatches, ₱${item.revenue}`}
                          className="flex-1 h-full flex flex-col items-center justify-end gap-1.5 group focus-visible:outline-none cursor-pointer"
                        >
                          <span
                            className={`text-[10px] font-extrabold tabular-nums transition-opacity ${
                              isSelected
                                ? chartMetric === 'dispatches'
                                  ? 'text-[var(--brand-primary)] opacity-100'
                                  : 'text-[var(--status-live)] opacity-100'
                                : 'text-[var(--text-muted)] opacity-70 group-hover:opacity-100'
                            }`}
                          >
                            {chartMetric === 'dispatches'
                              ? item.dispatches
                              : `${(item.revenue / 1000).toFixed(1)}k`}
                          </span>
                          <div className="w-full max-w-[34px] h-32 flex items-end justify-center">
                            <div
                              style={{ height: `${heightPct}%` }}
                              className={`w-full rounded-t-lg transition-all duration-200 ${
                                chartMetric === 'dispatches'
                                  ? isSelected
                                    ? 'bg-[var(--brand-primary)] shadow-sm'
                                    : 'bg-[var(--brand-primary)]/35 group-hover:bg-[var(--brand-primary)]/70'
                                  : isSelected
                                  ? 'bg-[var(--status-live)] shadow-sm'
                                  : 'bg-[var(--status-live)]/35 group-hover:bg-[var(--status-live)]/70'
                              }`}
                            />
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-between text-[11px] font-bold text-[var(--text-muted)] tabular-nums">
                    {HOURLY_METRICS.map((item) => (
                      <span key={item.hour} className="flex-1 text-center">
                        {item.hour.replace(' ', '')}
                      </span>
                    ))}
                  </div>
                </section>
              </div>
            </div>
          )}

          {/* ================================================================
              MODULE 2: TODA FLEET & TRICYCLE DRIVERS REGISTRY
          ================================================================ */}
          {activeTab === 'fleet' && (
            <div className="space-y-5 animate-panel-enter">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[var(--text-primary)]">
                    TODA Fleet &amp; Driver Registry
                  </h1>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">
                    Manage accredited municipal franchises, check units into live FIFO queues, and audit driver tallies.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleExportFleetCSV}
                    className="min-h-11 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] border border-[var(--border-strong)] text-[var(--text-primary)] text-xs font-extrabold cursor-pointer"
                  >
                    <Download className="w-4 h-4 text-[var(--brand-primary)]" />
                    <span>Export Fleet CSV</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdminModal('register_trike')}
                    className="min-h-11 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white dark:text-[#0A1E3F] text-xs font-extrabold shadow-xs cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Register New Tricycle</span>
                  </button>
                </div>
              </div>

              {/* Bulk Selection Action Bar */}
              {selectedFleetIds.length > 0 && (
                <div className="animate-panel-enter rounded-2xl bg-[#0A1E3F] text-white px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-md">
                  <span className="text-xs sm:text-sm font-extrabold tabular-nums">
                    {selectedFleetIds.length} tricycle unit(s) selected
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleBulkFleetAction('checkin')}
                      className="min-h-10 px-3.5 py-1.5 rounded-xl bg-[var(--accent-gold)] hover:bg-[var(--accent-gold-hover)] text-[#0A1E3F] text-xs font-extrabold cursor-pointer"
                    >
                      Check In Selected to Queue
                    </button>
                    <button
                      type="button"
                      onClick={() => handleBulkFleetAction('suspend')}
                      className="min-h-10 px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-extrabold cursor-pointer"
                    >
                      Suspend Selected
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedFleetIds([])}
                      className="min-h-10 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"
                    >
                      Clear
                    </button>
                  </div>
                </div>
              )}

              {/* Search & Filter Bar */}
              <div className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-subtle)] p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <div className="relative flex-1">
                  <Search
                    className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <label htmlFor="fleet-search-input" className="sr-only">
                    Search tricycle body number, plate, or driver
                  </label>
                  <input
                    id="fleet-search-input"
                    type="text"
                    value={fleetSearch}
                    onChange={(e) => setFleetSearch(e.target.value)}
                    placeholder="Search Body #, Plate #, Driver Name, or TODA..."
                    className="w-full min-h-11 pl-10 pr-4 py-2 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-xs sm:text-sm text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
                  />
                </div>

                <div className="flex items-center gap-1.5">
                  {['All', 'Active', 'Suspended'].map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setFleetStatusFilter(status)}
                      aria-pressed={fleetStatusFilter === status}
                      className={`min-h-11 px-3.5 py-2 rounded-xl text-xs font-extrabold border transition-colors cursor-pointer ${
                        fleetStatusFilter === status
                          ? 'bg-[var(--bg-accent-soft)] border-[var(--brand-primary)] text-[var(--brand-primary)]'
                          : 'bg-[var(--bg-subtle)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>

              {/* Fleet Data Table */}
              <div className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-subtle)] overflow-hidden">
                {filteredFleet.length === 0 ? (
                  <div className="p-10 text-center space-y-2">
                    <p className="text-base font-extrabold text-[var(--text-primary)]">
                      No matching tricycles found
                    </p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      Try clearing your search filter or switching to &ldquo;All Terminals&rdquo;.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs sm:text-sm">
                      <thead className="bg-[var(--bg-subtle)] text-[var(--text-muted)] text-[11px] font-extrabold uppercase tracking-wider border-b border-[var(--border-subtle)]">
                        <tr>
                          <th scope="col" className="py-3.5 pl-4 pr-2 w-10">
                            <button
                              type="button"
                              onClick={toggleAllVisibleFleet}
                              aria-label="Select all visible tricycles"
                              className="p-1 rounded text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                            >
                              {filteredFleet.length > 0 &&
                              filteredFleet.every((item) =>
                                selectedFleetIds.includes(item.id)
                              ) ? (
                                <CheckSquare className="w-4 h-4 text-[var(--brand-primary)]" />
                              ) : (
                                <Square className="w-4 h-4" />
                              )}
                            </button>
                          </th>
                          <th scope="col" className="py-3.5 px-3">
                            <button
                              type="button"
                              onClick={() => handleSortFleet('bodyNumSort')}
                              className="inline-flex items-center gap-1 uppercase hover:text-[var(--text-primary)] cursor-pointer"
                            >
                              <span>Body &amp; Plate #</span>
                              <ArrowUpDown className="w-3.5 h-3.5" />
                            </button>
                          </th>
                          <th scope="col" className="py-3.5 px-4">
                            Driver &amp; TODA
                          </th>
                          <th scope="col" className="py-3.5 px-4">
                            Franchise Status
                          </th>
                          <th scope="col" className="py-3.5 px-4">
                            FIFO Position
                          </th>
                          <th scope="col" className="py-3.5 px-4 text-right">
                            <button
                              type="button"
                              onClick={() => handleSortFleet('tripsToday')}
                              className="inline-flex items-center justify-end gap-1 uppercase hover:text-[var(--text-primary)] cursor-pointer"
                            >
                              <span>Trips</span>
                              <ArrowUpDown className="w-3.5 h-3.5" />
                            </button>
                          </th>
                          <th scope="col" className="py-3.5 px-4 text-right">
                            <button
                              type="button"
                              onClick={() => handleSortFleet('grossTally')}
                              className="inline-flex items-center justify-end gap-1 uppercase hover:text-[var(--text-primary)] cursor-pointer"
                            >
                              <span>Gross Tally</span>
                              <ArrowUpDown className="w-3.5 h-3.5" />
                            </button>
                          </th>
                          <th scope="col" className="py-3.5 px-4 text-right">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border-subtle)]">
                        {filteredFleet.map((item) => {
                          const isChecked = selectedFleetIds.includes(item.id);
                          return (
                            <tr
                              key={item.id}
                              className={`transition-colors ${
                                isChecked
                                  ? 'bg-[var(--bg-accent-soft)]/60'
                                  : 'hover:bg-[var(--bg-subtle)]/60'
                              }`}
                            >
                              <td className="py-3.5 pl-4 pr-2">
                                <button
                                  type="button"
                                  onClick={() => toggleFleetRowSelection(item.id)}
                                  aria-label={`Select ${item.bodyNumber}`}
                                  className="p-1 rounded text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                                >
                                  {isChecked ? (
                                    <CheckSquare className="w-4 h-4 text-[var(--brand-primary)]" />
                                  ) : (
                                    <Square className="w-4 h-4" />
                                  )}
                                </button>
                              </td>
                              <td className="py-3.5 px-3 whitespace-nowrap">
                                <div className="font-extrabold text-[var(--text-primary)]">
                                  {item.bodyNumber}
                                </div>
                                <div className="text-xs font-mono text-[var(--text-muted)]">
                                  {item.plateNumber}
                                </div>
                              </td>
                              <td className="py-3.5 px-4">
                                <div className="font-bold text-[var(--text-primary)]">
                                  {item.driverName}
                                </div>
                                <div className="text-xs text-[var(--text-secondary)]">
                                  {item.toda}
                                </div>
                              </td>
                              <td className="py-3.5 px-4 whitespace-nowrap">
                                {item.franchiseStatus === 'Active' ? (
                                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--bg-emerald-soft)] text-[var(--status-live)] text-xs font-extrabold">
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    <span>Active</span>
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-400 text-xs font-extrabold">
                                    <Ban className="w-3.5 h-3.5" />
                                    <span>Suspended</span>
                                  </span>
                                )}
                              </td>
                              <td className="py-3.5 px-4 whitespace-nowrap font-bold text-[var(--text-primary)]">
                                {item.fifoPosition}
                              </td>
                              <td className="py-3.5 px-4 text-right font-extrabold tabular-nums">
                                {item.tripsToday}
                              </td>
                              <td className="py-3.5 px-4 text-right font-black text-[var(--status-live)] tabular-nums">
                                ₱{item.grossTally.toLocaleString()}.00
                              </td>
                              <td className="py-3.5 px-4 text-right whitespace-nowrap">
                                <div className="inline-flex items-center justify-end gap-1.5">
                                  {item.franchiseStatus === 'Active' && (
                                    <button
                                      type="button"
                                      onClick={() => handleCheckInTricycleToQueue(item)}
                                      disabled={item.inTerminalQueue}
                                      className={`min-h-10 px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-colors ${
                                        item.inTerminalQueue
                                          ? 'bg-[var(--bg-subtle)] border-[var(--border-subtle)] text-[var(--text-muted)] cursor-default'
                                          : 'bg-[var(--bg-accent-soft)] hover:opacity-90 border-[var(--brand-primary)]/40 text-[var(--brand-primary)] cursor-pointer'
                                      }`}
                                    >
                                      {item.inTerminalQueue ? 'In Line' : 'Check In'}
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => setInspectedDriver(item)}
                                    className="min-h-10 px-3 py-1.5 rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--border-subtle)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)] inline-flex items-center gap-1.5 cursor-pointer"
                                  >
                                    <Eye className="w-3.5 h-3.5 text-[var(--brand-primary)]" />
                                    <span>Log</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleToggleDriverSuspension(item)}
                                    className={`min-h-10 px-3 py-1.5 rounded-xl text-xs font-extrabold border cursor-pointer ${
                                      item.franchiseStatus === 'Active'
                                        ? 'bg-rose-500/10 hover:bg-rose-500/20 border-rose-500/30 text-rose-600 dark:text-rose-400'
                                        : 'bg-[var(--bg-emerald-soft)] border-emerald-500/30 text-[var(--status-live)]'
                                    }`}
                                  >
                                    {item.franchiseStatus === 'Active' ? 'Suspend' : 'Activate'}
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ================================================================
              MODULE 3: DISCOUNT ID VERIFICATION DESK (20% STUDENT / SENIOR / PWD)
          ================================================================ */}
          {activeTab === 'discounts' && (
            <div className="space-y-5 animate-panel-enter">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[var(--text-primary)]">
                    20% Statutory Discount Verification Desk
                  </h1>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">
                    Verify Student (RA 11314), Senior Citizen OSCA (RA 9994), and PWD (RA 10754) IDs before boarding.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {pendingDiscountsCount > 0 && (
                    <button
                      type="button"
                      onClick={handleBatchApproveDiscounts}
                      className="min-h-11 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--status-live)] hover:opacity-95 text-white text-xs font-extrabold shadow-xs cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>Batch Approve Valid IDs ({pendingDiscountsCount})</span>
                    </button>
                  )}

                  <div className="flex items-center gap-1.5">
                    {['All', 'Pending', 'Approved', 'Rejected'].map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setDiscountFilter(st)}
                        aria-pressed={discountFilter === st}
                        className={`min-h-11 px-3.5 py-2 rounded-xl text-xs font-extrabold border cursor-pointer ${
                          discountFilter === st
                            ? 'bg-[var(--bg-accent-soft)] border-[var(--brand-primary)] text-[var(--brand-primary)]'
                            : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {filteredDiscounts.length === 0 ? (
                <div className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-subtle)] p-10 text-center space-y-2">
                  <p className="text-base font-extrabold text-[var(--text-primary)]">
                    No discount verification requests in this filter
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Switch to &ldquo;All&rdquo; to view previously reviewed commuter IDs.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {filteredDiscounts.map((req) => (
                    <article
                      key={req.id}
                      className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-subtle)] p-5 flex flex-col justify-between space-y-4"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="px-2.5 py-1 rounded-lg bg-[#0A1E3F] text-white text-xs font-black tabular-nums">
                              Ticket {req.ticketNumber}
                            </span>
                            <span className="px-2.5 py-1 rounded-lg bg-[var(--bg-accent-soft)] text-[var(--brand-primary)] text-xs font-extrabold">
                              {req.category} ({req.lawRef})
                            </span>
                          </div>
                          <span className="text-[11px] font-semibold text-[var(--text-muted)]">
                            {req.submittedAt}
                          </span>
                        </div>

                        <div>
                          <h2 className="text-lg font-extrabold text-[var(--text-primary)]">
                            {req.passengerName}
                          </h2>
                          <p className="text-xs text-[var(--text-secondary)]">
                            {req.terminal} • {req.route}
                          </p>
                        </div>

                        {/* Simulated Uploaded Government/School ID Card Preview */}
                        <div className="rounded-xl bg-[var(--bg-subtle)] border border-dashed border-[var(--border-strong)] p-3.5 space-y-2.5">
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-11 h-11 rounded-xl bg-[var(--brand-primary)]/15 text-[var(--brand-primary)] flex items-center justify-center shrink-0">
                                <UserCheck className="w-5 h-5" />
                              </div>
                              <div className="min-w-0">
                                <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                                  Uploaded ID Reference
                                </div>
                                <div className="text-xs sm:text-sm font-mono font-extrabold text-[var(--text-primary)] truncate">
                                  {req.idReference}
                                </div>
                                <div className="text-[11px] text-[var(--text-secondary)] truncate">
                                  {req.schoolOrIssuer}
                                </div>
                              </div>
                            </div>

                            <div className="text-right shrink-0">
                              <span className="block text-[11px] line-through text-[var(--text-muted)] tabular-nums">
                                ₱{req.regularFare}.00
                              </span>
                              <span className="text-lg font-black text-[var(--status-live)] tabular-nums">
                                ₱{req.discountedFare}.00
                              </span>
                            </div>
                          </div>

                          <div className="pt-2 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2 text-[11px]">
                            <span className="inline-flex items-center gap-1 font-bold text-[var(--status-live)]">
                              <ShieldAlert className="w-3.5 h-3.5" />
                              <span>{req.registrySeal}</span>
                            </span>
                            <span className="font-semibold text-[var(--text-muted)]">
                              {req.validUntil}
                            </span>
                          </div>
                        </div>
                      </div>

                      {req.status === 'Pending' ? (
                        <div className="grid grid-cols-2 gap-2.5 pt-1">
                          <button
                            type="button"
                            onClick={() => handleDiscountDecision(req, 'Approved')}
                            className="min-h-11 px-3.5 py-2.5 rounded-xl bg-[var(--status-live)] hover:opacity-95 text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Check className="w-4 h-4 shrink-0" />
                            <span>Approve 20% Discount</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDiscountDecision(req, 'Rejected')}
                            className="min-h-11 px-3.5 py-2.5 rounded-xl bg-[var(--bg-subtle)] hover:bg-rose-500/15 border border-[var(--border-strong)] text-[var(--text-primary)] hover:text-rose-600 text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <X className="w-4 h-4 shrink-0" />
                            <span>Reject (Regular Fare)</span>
                          </button>
                        </div>
                      ) : (
                        <div
                          className={`rounded-xl px-3.5 py-2.5 text-xs font-extrabold flex items-center justify-between ${
                            req.status === 'Approved'
                              ? 'bg-[var(--bg-emerald-soft)] text-[var(--status-live)]'
                              : 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          <span>
                            Decision: {req.status}{' '}
                            {req.status === 'Approved'
                              ? `(Charged ₱${req.discountedFare}.00)`
                              : `(Charged Regular ₱${req.regularFare}.00)`}
                          </span>
                          <CheckCircle2 className="w-4 h-4" />
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ================================================================
              MODULE 4: OFFICIAL LGU FARE MATRIX MANAGER
          ================================================================ */}
          {activeTab === 'fares' && (
            <div className="space-y-5 animate-panel-enter">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[var(--text-primary)]">
                    Official LGU Fare Matrix Manager
                  </h1>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">
                    Last Published: <strong className="text-[var(--text-primary)]">{lastPublishedAt}</strong>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setAdminModal('add_zone')}
                    className="min-h-11 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] border border-[var(--border-strong)] text-[var(--text-primary)] text-xs font-extrabold cursor-pointer"
                  >
                    <Plus className="w-4 h-4 text-[var(--brand-primary)]" />
                    <span>Add Route Zone</span>
                  </button>
                  <button
                    type="button"
                    onClick={handlePublishFareMatrix}
                    className="min-h-11 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white dark:text-[#0A1E3F] text-xs font-extrabold shadow-xs cursor-pointer"
                  >
                    <SlidersHorizontal className="w-4 h-4" />
                    <span>Publish Ordinance Update</span>
                  </button>
                </div>
              </div>

              <div className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-subtle)] overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead className="bg-[var(--bg-subtle)] text-[var(--text-muted)] text-[11px] font-extrabold uppercase tracking-wider border-b border-[var(--border-subtle)]">
                      <tr>
                        <th scope="col" className="py-3.5 px-4">
                          Destination / Barangay Zone
                        </th>
                        <th scope="col" className="py-3.5 px-4">
                          Distance (km)
                        </th>
                        <th scope="col" className="py-3.5 px-4">
                          Regular Shared (₱)
                        </th>
                        <th scope="col" className="py-3.5 px-4">
                          Special Solo Trip (₱)
                        </th>
                        <th scope="col" className="py-3.5 px-4 text-right">
                          Auto 20% Discount (₱)
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-subtle)]">
                      {filteredFares.map((row) => {
                        const discounted = Math.ceil(row.sharedFare * 0.8);
                        return (
                          <tr key={row.id} className="hover:bg-[var(--bg-subtle)]/50">
                            <td className="py-3 px-4 font-extrabold text-[var(--text-primary)]">
                              {row.zoneName}
                            </td>
                            <td className="py-3 px-4">
                              <label htmlFor={`dist-${row.id}`} className="sr-only">
                                Distance in kilometers for {row.zoneName}
                              </label>
                              <input
                                id={`dist-${row.id}`}
                                type="number"
                                step="0.1"
                                min="0.5"
                                value={row.distanceKm}
                                onChange={(e) =>
                                  handleFareFieldChange(row.id, 'distanceKm', e.target.value)
                                }
                                className="w-24 min-h-10 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-strong)] px-3 py-1.5 text-xs sm:text-sm font-bold tabular-nums text-[var(--text-primary)]"
                              />
                            </td>
                            <td className="py-3 px-4">
                              <label htmlFor={`shared-${row.id}`} className="sr-only">
                                Regular Shared Fare in pesos for {row.zoneName}
                              </label>
                              <input
                                id={`shared-${row.id}`}
                                type="number"
                                min="10"
                                value={row.sharedFare}
                                onChange={(e) =>
                                  handleFareFieldChange(row.id, 'sharedFare', e.target.value)
                                }
                                className="w-24 min-h-10 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-strong)] px-3 py-1.5 text-xs sm:text-sm font-extrabold tabular-nums text-[var(--brand-primary)]"
                              />
                            </td>
                            <td className="py-3 px-4">
                              <label htmlFor={`solo-${row.id}`} className="sr-only">
                                Special Solo Fare in pesos for {row.zoneName}
                              </label>
                              <input
                                id={`solo-${row.id}`}
                                type="number"
                                min="20"
                                value={row.soloFare}
                                onChange={(e) =>
                                  handleFareFieldChange(row.id, 'soloFare', e.target.value)
                                }
                                className="w-24 min-h-10 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-strong)] px-3 py-1.5 text-xs sm:text-sm font-extrabold tabular-nums text-amber-700 dark:text-amber-300"
                              />
                            </td>
                            <td className="py-3 px-4 text-right font-black text-[var(--status-live)] tabular-nums">
                              ₱{discounted}.00
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================
              MODULE 5: AUDIT LOGS & ANTI-SINGIT SECURITY TRAIL
          ================================================================ */}
          {activeTab === 'audit' && (
            <div className="space-y-5 animate-panel-enter">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[var(--text-primary)]">
                    Immutable Audit Logs &amp; Anti-Singit Trail
                  </h1>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">
                    Tamper-evident operational history of manual overrides, fare edits, and blocked queue jumps.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleExportAuditCSV}
                  className="min-h-11 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0A1E3F] hover:bg-[#132F5E] text-white text-xs font-extrabold shadow-xs cursor-pointer"
                >
                  <Download className="w-4 h-4 text-[var(--accent-gold)]" />
                  <span>Export CSV Trail</span>
                </button>
              </div>

              {/* Action Type Filter Pills */}
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  'All',
                  'Manual Override',
                  'Anti-Singit Block',
                  'Fare Matrix Edit',
                  'Discount Approval',
                  'Driver Suspension',
                ].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setAuditFilter(cat)}
                    aria-pressed={auditFilter === cat}
                    className={`min-h-10 px-3 py-1.5 rounded-xl text-xs font-extrabold border cursor-pointer ${
                      auditFilter === cat
                        ? 'bg-[var(--bg-accent-soft)] border-[var(--brand-primary)] text-[var(--brand-primary)]'
                        : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-subtle)] divide-y divide-[var(--border-subtle)]">
                {filteredAuditLogs.map((entry) => (
                  <div
                    key={entry.id}
                    className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3 hover:bg-[var(--bg-subtle)]/40"
                  >
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${
                            entry.actionType === 'Manual Override' ||
                            entry.actionType === 'Driver Suspension'
                              ? 'bg-[var(--bg-amber-soft)] text-amber-800 dark:text-amber-300 border border-amber-300/60'
                              : entry.actionType === 'Anti-Singit Block'
                              ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                              : 'bg-[var(--bg-accent-soft)] text-[var(--brand-primary)]'
                          }`}
                        >
                          {entry.actionType}
                        </span>
                        <span className="text-xs font-extrabold text-[var(--text-primary)]">
                          {entry.actor}
                        </span>
                        <span className="text-xs text-[var(--text-muted)]">
                          • {entry.terminal}
                        </span>
                      </div>

                      <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                        {entry.details}
                      </p>
                    </div>

                    <div className="lg:text-right shrink-0 space-y-0.5">
                      <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--text-primary)] tabular-nums">
                        <Clock className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                        <span>{entry.timestamp}</span>
                      </div>
                      <div className="text-[11px] font-mono text-[var(--text-muted)]">
                        {entry.deviceSig}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ====================================================================
          3. ACCESSIBLE ADMIN MODALS & DRIVER TRIP LOG DRAWER
      ==================================================================== */}
      {(adminModal || inspectedDriver) && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-xs"
          onClick={() => {
            setAdminModal(null);
            setInspectedDriver(null);
          }}
        >
          <div
            className="animate-panel-enter w-full max-w-lg bg-[var(--bg-surface)] text-[var(--text-primary)] rounded-3xl border border-[var(--border-subtle)] shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* MODAL A: REGISTER NEW TRICYCLE */}
            {adminModal === 'register_trike' && (
              <div>
                <div className="bg-[#0A1E3F] text-white px-6 py-5 flex items-start justify-between gap-4">
                  <div>
                    <h3 id="admin-modal-title" className="text-lg sm:text-xl font-extrabold">
                      Register New Accredited Tricycle
                    </h3>
                    <p className="text-xs text-slate-300 mt-0.5">
                      Add verified LGU franchise unit to active FIFO terminal line
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAdminModal(null)}
                    aria-label="Close modal"
                    className="min-w-11 min-h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <form onSubmit={handleRegisterTricycle} className="p-6 space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="reg-body-num"
                        className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5"
                      >
                        Body Number
                      </label>
                      <input
                        id="reg-body-num"
                        type="text"
                        required
                        value={newTrikeBody}
                        onChange={(e) => setNewTrikeBody(e.target.value)}
                        placeholder="e.g., 054"
                        className="w-full min-h-11 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm font-bold text-[var(--text-primary)]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="reg-plate-num"
                        className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5"
                      >
                        Plate Number
                      </label>
                      <input
                        id="reg-plate-num"
                        type="text"
                        required
                        value={newTrikePlate}
                        onChange={(e) => setNewTrikePlate(e.target.value)}
                        placeholder="e.g., PQR-7721"
                        className="w-full min-h-11 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm font-bold uppercase text-[var(--text-primary)]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="reg-driver-name"
                      className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5"
                    >
                      Registered Driver Full Name
                    </label>
                    <input
                      id="reg-driver-name"
                      type="text"
                      required
                      value={newTrikeDriver}
                      onChange={(e) => setNewTrikeDriver(e.target.value)}
                      placeholder="e.g., Roberto Magbanua"
                      className="w-full min-h-11 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm text-[var(--text-primary)]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="reg-toda-assoc"
                        className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5"
                      >
                        TODA Association
                      </label>
                      <select
                        id="reg-toda-assoc"
                        value={newTrikeToda}
                        onChange={(e) => setNewTrikeToda(e.target.value)}
                        className="w-full min-h-11 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-xs sm:text-sm font-bold text-[var(--text-primary)]"
                      >
                        <option value="Bayan Central TODA">Bayan Central TODA</option>
                        <option value="SM City TODA">SM City TODA</option>
                        <option value="Grand Terminal TODA">Grand Terminal TODA</option>
                        <option value="Public Market TODA">Public Market TODA</option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="reg-terminal-id"
                        className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5"
                      >
                        Assigned Terminal
                      </label>
                      <select
                        id="reg-terminal-id"
                        value={newTrikeTerminal}
                        onChange={(e) => setNewTrikeTerminal(e.target.value)}
                        className="w-full min-h-11 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-xs sm:text-sm font-bold text-[var(--text-primary)]"
                      >
                        <option value="bayan">Bayan Central Terminal</option>
                        <option value="sm">SM City Terminal</option>
                        <option value="grand">Grand Terminal</option>
                        <option value="market">Public Market TODA</option>
                      </select>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full min-h-12 rounded-xl bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white dark:text-[#0A1E3F] font-extrabold text-sm shadow-md cursor-pointer"
                  >
                    Save &amp; Enroll in FIFO Fleet
                  </button>
                </form>
              </div>
            )}

            {/* MODAL B: ADD ROUTE ZONE */}
            {adminModal === 'add_zone' && (
              <div>
                <div className="bg-[#0A1E3F] text-white px-6 py-5 flex items-start justify-between gap-4">
                  <div>
                    <h3 id="admin-modal-title" className="text-lg sm:text-xl font-extrabold">
                      Add LGU Ordinance Route Zone
                    </h3>
                    <p className="text-xs text-slate-300 mt-0.5">
                      20% Student/Senior/PWD fare is calculated automatically
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAdminModal(null)}
                    aria-label="Close modal"
                    className="min-w-11 min-h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <form onSubmit={handleAddRouteZone} className="p-6 space-y-4">
                  <div>
                    <label
                      htmlFor="zone-name-input"
                      className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5"
                    >
                      Barangay / Landmark Destination
                    </label>
                    <input
                      id="zone-name-input"
                      type="text"
                      required
                      value={newZoneName}
                      onChange={(e) => setNewZoneName(e.target.value)}
                      placeholder="e.g., Brgy. Mayao Crossing"
                      className="w-full min-h-11 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm font-bold text-[var(--text-primary)]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="zone-terminal-select"
                      className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5"
                    >
                      Origin Terminal
                    </label>
                    <select
                      id="zone-terminal-select"
                      value={newZoneTerminal}
                      onChange={(e) => setNewZoneTerminal(e.target.value)}
                      className="w-full min-h-11 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm font-bold text-[var(--text-primary)]"
                    >
                      <option value="bayan">Bayan Central Terminal</option>
                      <option value="sm">SM City Terminal</option>
                      <option value="grand">Grand Terminal</option>
                      <option value="market">Public Market TODA</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    <div>
                      <label
                        htmlFor="zone-dist-input"
                        className="block text-[11px] font-bold uppercase text-[var(--text-muted)] mb-1"
                      >
                        Distance (km)
                      </label>
                      <input
                        id="zone-dist-input"
                        type="number"
                        step="0.1"
                        min="0.5"
                        required
                        value={newZoneDistance}
                        onChange={(e) => setNewZoneDistance(e.target.value)}
                        className="w-full min-h-11 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-sm font-bold tabular-nums"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="zone-shared-input"
                        className="block text-[11px] font-bold uppercase text-[var(--text-muted)] mb-1"
                      >
                        Shared (₱)
                      </label>
                      <input
                        id="zone-shared-input"
                        type="number"
                        min="10"
                        required
                        value={newZoneShared}
                        onChange={(e) => setNewZoneShared(e.target.value)}
                        className="w-full min-h-11 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-sm font-bold tabular-nums"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="zone-solo-input"
                        className="block text-[11px] font-bold uppercase text-[var(--text-muted)] mb-1"
                      >
                        Solo Trip (₱)
                      </label>
                      <input
                        id="zone-solo-input"
                        type="number"
                        min="20"
                        required
                        value={newZoneSolo}
                        onChange={(e) => setNewZoneSolo(e.target.value)}
                        className="w-full min-h-11 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-sm font-bold tabular-nums"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full min-h-12 rounded-xl bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white dark:text-[#0A1E3F] font-extrabold text-sm shadow-md cursor-pointer"
                  >
                    Add Route Zone to Fare Table
                  </button>
                </form>
              </div>
            )}

            {/* MODAL C: MANUAL DISPATCH OVERRIDE (WITH MANDATORY AUDIT REASON) */}
            {adminModal === 'manual_override' && (
              <div>
                <div className="bg-[#0A1E3F] text-white px-6 py-5 flex items-start justify-between gap-4">
                  <div className="flex items-center gap-2.5">
                    <AlertTriangle className="w-6 h-6 text-[var(--accent-gold)] shrink-0" />
                    <div>
                      <h3 id="admin-modal-title" className="text-lg sm:text-xl font-extrabold">
                        Manual FIFO Dispatch Override
                      </h3>
                      <p className="text-xs text-slate-300 mt-0.5">
                        Logged permanently in the Anti-Singit Security Audit Trail
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAdminModal(null)}
                    aria-label="Close modal"
                    className="min-w-11 min-h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <form onSubmit={handleSubmitOverride} className="p-6 space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="override-bay-select"
                        className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5"
                      >
                        Target Boarding Bay
                      </label>
                      <select
                        id="override-bay-select"
                        value={overrideTargetBay}
                        onChange={(e) => setOverrideTargetBay(Number(e.target.value))}
                        className="w-full min-h-11 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm font-bold text-[var(--text-primary)]"
                      >
                        <option value={1}>Bay 1 (TRICYCLE #019)</option>
                        <option value={2}>Bay 2 (TRICYCLE #042)</option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="override-ticket-input"
                        className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5"
                      >
                        Priority Ticket Code
                      </label>
                      <input
                        id="override-ticket-input"
                        type="text"
                        required
                        value={overrideTicketCode}
                        onChange={(e) => setOverrideTicketCode(e.target.value)}
                        className="w-full min-h-11 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm font-black uppercase tabular-nums text-[var(--text-primary)]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="override-reason-input"
                      className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5"
                    >
                      Mandatory Justification / Audit Reason
                    </label>
                    <textarea
                      id="override-reason-input"
                      rows={3}
                      required
                      value={overrideReason}
                      onChange={(e) => setOverrideReason(e.target.value)}
                      placeholder="e.g., Medical emergency transfer to Quezon Medical Center or mechanical breakdown replacement..."
                      className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-3.5 text-sm text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full min-h-12 rounded-xl bg-[var(--accent-gold)] hover:bg-[var(--accent-gold-hover)] text-[#0A1E3F] font-extrabold text-sm shadow-md cursor-pointer"
                  >
                    Confirm Override &amp; Record Audit Entry
                  </button>
                </form>
              </div>
            )}

            {/* MODAL D: DRIVER TRIP LOG INSPECTOR */}
            {inspectedDriver && (
              <div>
                <div className="bg-[#0A1E3F] text-white px-6 py-5 flex items-start justify-between gap-4">
                  <div>
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--accent-gold)]">
                      {inspectedDriver.toda}
                    </span>
                    <h3 id="admin-modal-title" className="text-lg sm:text-xl font-extrabold">
                      {inspectedDriver.bodyNumber} • {inspectedDriver.driverName}
                    </h3>
                    <p className="text-xs text-slate-300">
                      Plate: {inspectedDriver.plateNumber} • Compliance Score:{' '}
                      {inspectedDriver.complianceScore}%
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setInspectedDriver(null)}
                    aria-label="Close modal"
                    className="min-w-11 min-h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-6 space-y-4">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
                    Today&apos;s Verified Dispatch Log
                  </div>

                  {inspectedDriver.recentTrips.length === 0 ? (
                    <div className="rounded-xl bg-[var(--bg-subtle)] p-6 text-center text-xs text-[var(--text-secondary)]">
                      No completed trips recorded yet for this shift.
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {inspectedDriver.recentTrips.map((trip, i) => (
                        <div
                          key={i}
                          className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] p-3.5 flex items-center justify-between gap-3 text-xs"
                        >
                          <div>
                            <div className="font-extrabold text-[var(--text-primary)]">
                              {trip.route}
                            </div>
                            <div className="text-[var(--text-secondary)]">
                              {trip.time} • Ticket {trip.ticket} ({trip.type})
                            </div>
                          </div>
                          <div className="text-sm font-black text-[var(--status-live)] tabular-nums">
                            ₱{trip.fare}.00
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => setInspectedDriver(null)}
                    className="w-full min-h-11 rounded-xl bg-[var(--brand-primary)] text-white dark:text-[#0A1E3F] font-extrabold text-xs sm:text-sm cursor-pointer"
                  >
                    Close Trip Log
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}