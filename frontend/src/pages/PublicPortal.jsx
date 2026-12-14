import React, {
  lazy,
  Suspense,
  useState,
  useEffect,
  useCallback,
  useRef,
} from 'react';
import {
  ShieldCheck,
  Tv,
  QrCode,
  Calculator,
  ArrowRight,
  LayoutDashboard,
  CheckCircle2,
  MapPin,
  X,
  RefreshCw,
  LogIn,
  Moon,
  Sun,
  ChevronDown,
  Sparkles,
  AlertCircle,
  Award,
} from 'lucide-react';

import { QRCodeSVG } from 'qrcode.react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  getTerminals,
  calculateFare,
  createTicket,
  getQueueSnapshot,
  normalizeQueueSnapshot,
  subscribeToTerminalQueue,
  callNextDispatch,
} from '../services/api';
import {
  PilaGoLogoLockup,
  PilaGoMonogram,
} from '../components/brand/PilaGoLogos';
const FullscreenTVBoard = lazy(() => import('./FullscreenTVBoard'));
const SystemAdminDashboard = lazy(() => import('./SystemAdminDashboard'));
const TicketVerification = lazy(() => import('./TicketVerification'));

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

function TicketQRCode({ value = 'PILAGO-S001' }) {
  return (
    <QRCodeSVG
      value={value}
      size={112}
      level="M"
      bgColor="#FFFFFF"
      fgColor="#0A1E3F"
      includeMargin
      className="w-28 h-28 bg-white p-2 rounded-2xl border border-slate-200 shadow-xs"
      role="img"
      aria-label={`Scannable QR Code for ticket ${value}`}
    />
  );
}

const COPY = {
  en: {
    brandTag: 'Tricycle Queue & Fare',
    checkFaresNav: 'Fare Matrix',
    signIn: 'Sign In',
    openAdminDashboard: 'Open Admin Dashboard',
    openPassengerDashboard: 'Open Passenger Dashboard',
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
    openAdminDashboard: 'Buksan ang Admin Dashboard',
    openPassengerDashboard: 'Buksan ang Passenger Dashboard',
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
    staffSectionLabel: 'Portal ng Admin ng Terminal',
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

const DEFAULT_TV_BOARD = {
  bays: [],
  regularQueue: [],
  specialQueue: [],
  availableTricycles: 0,
};

const STATIC_ROUTES = new Set(['/', '/admin', '/dispatcher', '/driver']);

function normalizePathname(pathname) {
  return pathname.replace(/\/+$/, '') || '/';
}

function decodePathSegment(segment) {
  try {
    return decodeURIComponent(segment);
  } catch {
    return '';
  }
}

export default function PublicPortal() {
  const [lang, setLang] = useState('en');
  const [theme, setTheme] = useState('light');
  const t = COPY[lang];
  const location = useLocation();
  const navigate = useNavigate();
  const normalizedPathname = normalizePathname(location.pathname);
  const routeParts = normalizedPathname.split('/').filter(Boolean);
  const encodedTerminalCode =
    routeParts[0] === 'tv' && routeParts.length === 2 ? routeParts[1] : '';
  const routeTerminalCode = decodePathSegment(encodedTerminalCode);
  const isValidTVPath = Boolean(
    encodedTerminalCode &&
    routeTerminalCode &&
    !routeTerminalCode.includes('/'),
  );
  const {
    user,
    loading: authLoading,
    login,
    refreshProfile,
    offlineSessionExpired,
  } = useAuth();
  const [terminals, setTerminals] = useState([]);
  const [terminalsLoaded, setTerminalsLoaded] = useState(false);
  const [apiError, setApiError] = useState('');
  const [selectedTerminalId, setSelectedTerminalId] = useState('');
  const currentTerminal = terminals.find(
    (item) => item.id === selectedTerminalId,
  ) ||
    terminals[0] || {
      id: '',
      dbId: '',
      name: 'Loading terminals…',
      availableTricycles: 0,
      avgWaitMins: 0,
      nowServing: '—',
      routes: [],
    };
  const [activeView, setActiveView] = useState(() => {
    if (location.pathname === '/admin' || location.pathname === '/dispatcher')
      return 'admin';
    if (location.pathname.startsWith('/tv/')) return 'tv';
    return null;
  });
  const modalRef = useRef(null);
  const adminProfileCheckPending = useRef(false);
  const [boardState, setBoardState] = useState(DEFAULT_TV_BOARD);
  const [ticketSequence, setTicketSequence] = useState(0);
  const [selectedRouteId, setSelectedRouteId] = useState('');
  const [rideType, setRideType] = useState('shared');
  const [partySize, setPartySize] = useState(1);
  const [hasDiscount, setHasDiscount] = useState(false);
  const [passengerLabel, setPassengerLabel] = useState('');
  const [issuedTicket, setIssuedTicket] = useState(null);
  const [fareQuote, setFareQuote] = useState(null);
  const [dispatcherActionMsg, setDispatcherActionMsg] = useState('');
  const [signInError, setSignInError] = useState('');
  const [signInBusy, setSignInBusy] = useState(false);
  const [signInIdentifier, setSignInIdentifier] = useState('');
  const [signInPassword, setSignInPassword] = useState('');
  const [ticketSubmitting, setTicketSubmitting] = useState(false);

  const hasAdminAccess = Boolean(
    user && user.is_active !== false && user.role === 'ADMIN',
  );
  const adminSignInMessage = offlineSessionExpired
    ? 'Your 8-hour offline administrator session expired. Reconnect to the internet and sign in again.'
    : 'Sign in with a dispatcher or system administrator account to open this dashboard.';
  const hasVerifiedDiscount = Boolean(
    user?.is_discount_verified && user.discount_type !== 'NONE',
  );

  useEffect(() => {
    if (location.pathname !== normalizedPathname) {
      navigate(normalizedPathname, { replace: true });
      return;
    }
    if (STATIC_ROUTES.has(normalizedPathname)) return;
    if (routeParts[0] === 'verify' && routeParts.length === 2) return;
    if (isValidTVPath) {
      if (!terminalsLoaded) return;
      if (terminals.some((terminal) => terminal.id === routeTerminalCode))
        return;
    }
    navigate('/', { replace: true });
  }, [
    isValidTVPath,
    location.pathname,
    navigate,
    normalizedPathname,
    routeTerminalCode,
    terminals,
    terminalsLoaded,
  ]);

  useEffect(() => {
    setHasDiscount(hasVerifiedDiscount);
  }, [hasVerifiedDiscount]);

  useEffect(() => {
    let live = true;
    setTerminalsLoaded(false);
    getTerminals()
      .then((items) => {
        if (!live) return;
        setTerminals(items);
        setTerminalsLoaded(true);
        setSelectedTerminalId((previous) =>
          items.some((item) => item.id === previous)
            ? previous
            : items.find((item) => item.id === routeTerminalCode)?.id ||
              items[0]?.id ||
              '',
        );
        setApiError('');
      })
      .catch((error) => {
        if (live) {
          setTerminalsLoaded(false);
          setApiError(
            error.response?.data?.detail ||
              'Could not load terminals from the Django API.',
          );
        }
      });
    return () => {
      live = false;
    };
  }, [routeTerminalCode]);

  useEffect(() => {
    if (location.pathname === '/admin' || location.pathname === '/dispatcher') {
      setActiveView('admin');
      return;
    }
    if (location.pathname === '/driver') {
      navigate('/', { replace: true });
      return;
    }
    if (location.pathname.startsWith('/tv/')) {
      setActiveView('tv');
      if (
        routeTerminalCode &&
        terminals.some((item) => item.id === routeTerminalCode)
      ) {
        setSelectedTerminalId(routeTerminalCode);
      }
      return;
    }
    if (
      activeView === 'admin' || activeView === 'tv'
    )
      setActiveView(null);
  }, [activeView, location.pathname, navigate, routeTerminalCode, terminals]);

  useEffect(() => {
    const found = terminals.find((term) => term.id === selectedTerminalId);
    if (found && found.routes.length > 0)
      setSelectedRouteId(found.routes[0].id);
    else setSelectedRouteId('');
  }, [selectedTerminalId, terminals]);

  useEffect(() => {
    if (!currentTerminal.dbId) return undefined;
    return subscribeToTerminalQueue(
      currentTerminal.dbId,
      (board, event) => {
        setBoardState({
          ...board,
          bays: board.bays.map((bay) => ({
            ...bay,
            isFlashing: event.hasNewCall,
          })),
        });
      },
      (error) =>
        setApiError(
          error.response?.data?.detail || 'Live queue sync is reconnecting.',
        ),
    );
  }, [currentTerminal.dbId]);

  useEffect(() => {
    if (!currentTerminal.dbId || !selectedRouteId) {
      setFareQuote(null);
      return undefined;
    }
    let live = true;
    calculateFare({ destinationId: selectedRouteId, rideType, hasDiscount })
      .then((quote) => live && setFareQuote(quote))
      .catch(
        (error) =>
          live &&
          setApiError(
            error.response?.data?.detail ||
              'Could not calculate the current LGU fare.',
          ),
      );
    return () => {
      live = false;
    };
  }, [
    currentTerminal.dbId,
    selectedRouteId,
    rideType,
    hasDiscount,
    hasVerifiedDiscount,
  ]);

  useEffect(() => {
    if (authLoading) return;
    if (
      ['/admin', '/dispatcher'].includes(location.pathname) &&
      !hasAdminAccess
    ) {
      if (adminProfileCheckPending.current) return;
      if (localStorage.getItem('pilago_access_token')) {
        adminProfileCheckPending.current = true;
        refreshProfile().then((refreshedUser) => {
          adminProfileCheckPending.current = false;
          if (!['/admin', '/dispatcher'].includes(window.location.pathname))
            return;
          const refreshedHasAdminAccess = Boolean(
            refreshedUser &&
            refreshedUser.role === 'ADMIN' &&
            refreshedUser.is_active !== false,
          );
          if (refreshedHasAdminAccess) return;

          navigate('/', { replace: true });
          setSignInError(adminSignInMessage);
          setActiveView('signin');
        });
        return;
      }
      navigate('/', { replace: true });
      setSignInError(adminSignInMessage);
      setActiveView('signin');
    }
  }, [
    adminSignInMessage,
    authLoading,
    hasAdminAccess,
    location.pathname,
    navigate,
    refreshProfile,
    user,
  ]);

  useEffect(() => {
    if (!activeView || activeView === 'tv') return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setActiveView(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeView]);

  const activeRoute = currentTerminal.routes.find(
    (route) => route.id === selectedRouteId,
  ) ||
    currentTerminal.routes[0] || {
      id: '',
      dbId: '',
      destination: 'Select a destination',
      name: '',
      sharedFare: 0,
      soloFare: 0,
    };
  const baseFare = Number(
    fareQuote?.total_fare ??
      (rideType === 'shared' ? activeRoute.sharedFare : activeRoute.soloFare),
  );
  const finalFare = baseFare * partySize;

  function openTVBoard() {
    if (!currentTerminal.id) return;
    setActiveView('tv');
    navigate('/tv/' + currentTerminal.id);
  }

  function openAdminDashboard(path = '/admin') {
    if (hasAdminAccess) {
      setActiveView('admin');
      navigate(path);
    } else {
      setSignInError(offlineSessionExpired ? adminSignInMessage : '');
      setActiveView('signin');
    }
  }

  function closeTVBoard() {
    setActiveView(null);
    navigate('/');
  }

  const handleIssueTicket = async (e) => {
    e.preventDefault();
    if (!hasAdminAccess) {
      setSignInError(adminSignInMessage);
      setActiveView('signin');
      return;
    }
    if (!activeRoute.dbId || !currentTerminal.dbId) return;
    setTicketSubmitting(true);
    try {
      const ticket = await createTicket({
        terminalId: currentTerminal.dbId,
        destinationId: activeRoute.dbId,
        rideType,
        passengerName: passengerLabel.trim(),
        hasDiscount,
        partySize,
      });
      setIssuedTicket(ticket);
      setHasDiscount(ticket.hasDiscount);
      setApiError('');
      setTicketSequence((value) => value + 1);
    } catch (error) {
      setApiError(
        error.response?.data?.error ||
          error.response?.data?.detail ||
          'Could not issue a queue ticket.',
      );
    } finally {
      setTicketSubmitting(false);
    }
  };

  const handleSimulateNewPassenger = useCallback(() => {
    setIssuedTicket(null);
    setActiveView('queue');
  }, []);

  const handleCallNextTicket = useCallback(async () => {
    if (!hasAdminAccess) {
      setActiveView('signin');
      return;
    }
    try {
      await callNextDispatch(currentTerminal.dbId);
      setApiError('');
    } catch (error) {
      setApiError(
        error.response?.data?.error ||
          error.response?.data?.detail ||
          'Could not call the next ticket.',
      );
    }
  }, [currentTerminal.dbId, hasAdminAccess]);

  const handleResetBoard = useCallback(async () => {
    if (!currentTerminal.dbId) return;
    try {
      setBoardState(
        normalizeQueueSnapshot(await getQueueSnapshot(currentTerminal.dbId)),
      );
    } catch (error) {
      setApiError(
        error.response?.data?.detail ||
          'Could not refresh the live queue board.',
      );
    }
  }, [currentTerminal.dbId]);

  const openPassengerQueueModal = () => {
    setIssuedTicket(null);
    if (!hasAdminAccess) {
      setSignInError(adminSignInMessage);
      setActiveView('signin');
      return;
    }
    setActiveView('queue');
  };

  const openAuthenticatedDashboard = () => {
    if (user?.role === 'ADMIN' && user?.is_active !== false) {
      setActiveView('admin');
      navigate('/admin');
      return;
    }
    setActiveView(null);
    navigate('/');
  };

  const handleSignIn = async (event) => {
    event.preventDefault();
    setSignInBusy(true);
    setSignInError('');
    try {
      const signedInUser = await login(signInIdentifier.trim(), signInPassword);
      const isAdmin =
        signedInUser.role === 'ADMIN' && signedInUser.is_active !== false;
      const destination = isAdmin ? '/admin' : '/';
      setActiveView(isAdmin ? 'admin' : null);
      setSignInIdentifier('');
      setSignInPassword('');
      navigate(destination);
    } catch (error) {
      setSignInError(
        error.response?.data?.detail ||
          'Sign-in failed. Check your username and password.',
      );
    } finally {
      setSignInBusy(false);
    }
  };

  const verifyToken =
    routeParts[0] === 'verify' && routeParts.length === 2
      ? decodePathSegment(routeParts[1])
      : '';
  if (verifyToken) {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen flex items-center justify-center text-sm">
            Loading ticket…
          </div>
        }
      >
        <TicketVerification token={verifyToken} />
      </Suspense>
    );
  }

  return (
    <div
      data-theme={theme}
      className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col font-sans antialiased transition-colors duration-200 selection:bg-[var(--brand-primary)] selection:text-white"
    >
      <style>{THEME_STYLES}</style>

      {/* ====================================================================
          FULLSCREEN SYSTEM ADMIN & TERMINAL OPERATIONS DASHBOARD
      ==================================================================== */}
      {activeView === 'admin' && hasAdminAccess && (
        <Suspense
          fallback={
            <div className="min-h-[60vh] flex items-center justify-center text-sm">
              Loading dashboard…
            </div>
          }
        >
          <SystemAdminDashboard
            theme={theme}
            setTheme={setTheme}
            boardState={boardState}
            setBoardState={setBoardState}
            ticketSequence={ticketSequence}
            setTicketSequence={setTicketSequence}
            onCallNextTicket={handleCallNextTicket}
            terminals={terminals}
            selectedTerminalId={selectedTerminalId}
            onOpenPublicPortal={() => {
              setActiveView(null);
              navigate('/');
            }}
            onOpenTVBoard={openTVBoard}
          />
        </Suspense>
      )}

      {activeView === 'admin' && !hasAdminAccess && (
        <main className="min-h-screen flex items-center justify-center px-6 text-center">
          <div role="status" aria-live="polite" className="max-w-sm">
            <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-[var(--border-subtle)] border-t-[var(--brand-primary)]" />
            <h1 className="text-lg font-extrabold">
              Checking dispatcher access
            </h1>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              {authLoading
                ? 'Restoring your sign-in session…'
                : 'Opening the sign-in page…'}
            </p>
          </div>
        </main>
      )}

      {apiError && activeView !== 'admin' && activeView !== 'tv' && (
        <div
          role="alert"
          className="fixed bottom-4 right-4 z-[70] max-w-sm rounded-xl border border-rose-300 bg-[var(--bg-surface)] px-4 py-3 text-sm font-semibold text-rose-700 shadow-lg"
        >
          {apiError}
        </div>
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
              {/* Theme Parity Toggle (Light / Dark) */}
              <button
                type="button"
                onClick={() =>
                  setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))
                }
                aria-label={
                  theme === 'light'
                    ? 'Switch to dark theme'
                    : 'Switch to light theme'
                }
                className="min-w-11 min-h-12 rounded-full bg-[var(--bg-subtle)] hover:bg-[var(--border-subtle)] border border-[var(--border-subtle)] text-[var(--text-primary)] flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] cursor-pointer"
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
                  className={`min-h-12 px-2.5 rounded-full text-xs font-extrabold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] cursor-pointer ${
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
                  className={`min-h-12 px-2.5 rounded-full text-xs font-extrabold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] cursor-pointer ${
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
                className="min-h-12 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[var(--bg-accent-soft)] hover:opacity-90 text-[var(--brand-primary)] border border-[var(--border-subtle)] text-xs sm:text-sm font-bold whitespace-nowrap transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] cursor-pointer"
              >
                <Calculator className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">{t.checkFaresNav}</span>
              </button>

              {/* Sign In Button */}
              <button
                type="button"
                onClick={
                  user
                    ? openAuthenticatedDashboard
                    : () => setActiveView('signin')
                }
                className="min-h-12 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white dark:text-[#0A1E3F] text-xs sm:text-sm font-extrabold whitespace-nowrap shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] cursor-pointer"
              >
                {user ? (
                  <LayoutDashboard className="w-4 h-4 shrink-0" />
                ) : (
                  <LogIn className="w-4 h-4 shrink-0" />
                )}
                <span>
                  {!user
                    ? t.signIn
                    : user.role === 'ADMIN' && user.is_active !== false
                      ? t.openAdminDashboard
                      : t.openPassengerDashboard}
                </span>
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
                      className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]"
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
                        {terminals.map((term) => (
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
                    <span className="block text-xs font-semibold text-[var(--text-muted)]">
                      {t.availableTrikes}
                    </span>
                    <span className="font-extrabold text-[var(--status-live)] text-sm tabular-nums">
                      {boardState.availableTricycles ||
                        currentTerminal.availableTricycles}{' '}
                      Ready
                    </span>
                  </div>
                  <div className="h-7 w-px bg-[var(--border-subtle)]" />
                  <div>
                    <span className="block text-xs font-semibold text-[var(--text-muted)]">
                      {t.avgWait}
                    </span>
                    <span className="font-extrabold text-[var(--text-primary)] text-sm tabular-nums">
                      ~{currentTerminal.avgWaitMins || 0} {t.mins}
                    </span>
                  </div>
                  <div className="h-7 w-px bg-[var(--border-subtle)]" />
                  <div>
                    <span className="block text-xs font-semibold text-[var(--text-muted)]">
                      {t.nowServing}
                    </span>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg bg-[var(--bg-amber-soft)] text-amber-700 dark:text-amber-300 border border-amber-300/60 font-black text-xs tabular-nums">
                      {boardState.bays[0]?.calledTickets[0] ||
                        currentTerminal.nowServing ||
                        '—'}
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
                      from ₱{activeRoute.sharedFare}.00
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
                    className="w-full min-h-12 px-4 py-2.5 rounded-xl bg-[var(--bg-surface)] hover:bg-[var(--bg-accent-soft)] text-[var(--brand-primary)] border border-[var(--border-subtle)] font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] cursor-pointer"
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
          <section
            aria-labelledby="staff-portals-heading"
            className="space-y-3.5"
          >
            <div className="flex items-center justify-between">
              <h2
                id="staff-portals-heading"
                className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)]"
              >
                {t.staffSectionLabel}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:gap-6">
              {/* Terminal Dispatcher Portal */}
              <article className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-subtle)] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="inline-flex items-center gap-2">
                    <span className="w-8 h-8 rounded-xl bg-[var(--bg-accent-soft)] text-[var(--brand-primary)] flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <span className="text-xs font-bold uppercase tracking-wider text-[var(--brand-primary)]">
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
                    openAdminDashboard('/dispatcher');
                  }}
                  className="shrink-0 min-h-12 px-4 py-2.5 rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--border-subtle)] text-[var(--text-primary)] border border-[var(--border-subtle)] font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] cursor-pointer"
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
              onClick={openTVBoard}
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
        <Suspense
          fallback={
            <div className="min-h-screen bg-[#101923] text-white flex items-center justify-center text-sm">
              Loading live board…
            </div>
          }
        >
          <FullscreenTVBoard
            terminalName={currentTerminal.name}
            boardState={boardState}
            onCallNextTicket={handleCallNextTicket}
            onSimulateNewPassenger={handleSimulateNewPassenger}
            onResetBoard={handleResetBoard}
            onExitTV={closeTVBoard}
            errorMessage={apiError}
          />
        </Suspense>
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
                    <h3
                      id="modal-dialog-title"
                      className="text-xl font-extrabold"
                    >
                      Get Digital Queue Ticket
                    </h3>
                    <p className="text-xs text-blue-100 mt-0.5">
                      Strict FIFO line — synced directly to the Waiting Shed TV
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSignInIdentifier('');
                      setSignInPassword('');
                      setSignInError('');
                      setActiveView(null);
                    }}
                    aria-label="Close modal"
                    className="min-w-11 min-h-12 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer"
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
                        className="w-full min-h-12 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm font-bold text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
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
                          className={`min-h-12 py-2.5 px-3 rounded-xl text-xs font-bold border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] cursor-pointer ${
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
                          className={`min-h-12 py-2.5 px-3 rounded-xl text-xs font-bold border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] cursor-pointer ${
                            rideType === 'solo'
                              ? 'bg-[var(--bg-amber-soft)] border-amber-500 text-amber-800 dark:text-amber-300'
                              : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                          }`}
                        >
                          Solo (Special Trip)
                        </button>
                      </div>
                    </fieldset>

                    <fieldset>
                      <legend className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                        Party Size
                      </legend>
                      <div className="grid grid-cols-4 gap-2">
                        {[1, 2, 3, 4].map((size) => (
                          <button
                            type="button"
                            key={size}
                            onClick={() => setPartySize(size)}
                            aria-pressed={partySize === size}
                            className={`min-h-12 rounded-xl border text-sm font-extrabold tabular-nums cursor-pointer ${
                              partySize === size
                                ? 'bg-[var(--brand-primary)] text-white border-[var(--brand-primary)]'
                                : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                            }`}
                          >
                            {size}
                          </button>
                        ))}
                      </div>
                    </fieldset>

                    <label
                      htmlFor="queue-discount-checkbox"
                      className="min-h-12 flex items-center justify-between bg-[var(--bg-subtle)] border border-[var(--border-subtle)] rounded-xl px-3.5 py-3 cursor-pointer"
                    >
                      <span className="text-xs font-bold text-[var(--text-primary)]">
                        Student / Senior Citizen / PWD (-20%)
                      </span>
                      <input
                        id="queue-discount-checkbox"
                        type="checkbox"
                        checked={hasDiscount}
                        onChange={(e) => {
                          if (!hasVerifiedDiscount && e.target.checked) {
                            setApiError(
                              'The 20% fare discount is available after an administrator verifies your ID.',
                            );
                            return;
                          }
                          setHasDiscount(e.target.checked);
                        }}
                        disabled={!hasVerifiedDiscount}
                        className="w-4 h-4 accent-[#0077E6] rounded cursor-pointer disabled:cursor-not-allowed"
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
                        className="w-full min-h-12 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
                      />
                    </div>

                    <div className="rounded-2xl bg-[var(--bg-accent-soft)] border border-[var(--border-subtle)] px-4 py-3 flex items-center justify-between">
                      <div>
                        <span className="block text-xs font-bold uppercase text-[var(--brand-primary)]">
                          Verified LGU Fare
                        </span>
                        <span className="text-xs text-[var(--text-secondary)]">
                          {hasVerifiedDiscount && hasDiscount
                            ? '20% Statutory Discount'
                            : 'Regular Tariff'}
                        </span>
                      </div>
                      <span className="text-2xl font-black text-[var(--text-primary)] tabular-nums">
                        ₱{finalFare}.00
                      </span>
                    </div>

                    <button
                      type="submit"
                      disabled={ticketSubmitting || !activeRoute.dbId}
                      className="w-full min-h-12 inline-flex items-center justify-center gap-2 rounded-xl bg-[#0077E6] hover:bg-[#0062BD] disabled:opacity-60 text-white font-extrabold text-sm shadow-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] cursor-pointer"
                    >
                      <QrCode className="w-4 h-4" />
                      <span>
                        {ticketSubmitting
                          ? 'Issuing Ticket…'
                          : 'Generate Digital QR Ticket'}
                      </span>
                    </button>
                  </form>
                ) : (
                  <div className="p-6 text-center space-y-4">
                    <div
                      role="status"
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-bold ${
                        issuedTicket.syncStatus === 'pending'
                          ? 'bg-[var(--bg-amber-soft)] text-amber-800 dark:text-amber-300 border-amber-300/60'
                          : 'bg-[var(--bg-emerald-soft)] text-[var(--status-live)] border-emerald-300/60'
                      }`}
                    >
                      {issuedTicket.syncStatus === 'pending' ? (
                        <AlertCircle className="w-4 h-4" />
                      ) : (
                        <CheckCircle2 className="w-4 h-4" />
                      )}
                      <span>
                        {issuedTicket.syncStatus === 'pending'
                          ? 'Saved on this device • Pending sync'
                          : 'Added to Live TV Queue!'}
                      </span>
                    </div>

                    <div className="rounded-2xl border-2 border-dashed border-[var(--border-strong)] bg-[var(--bg-subtle)] p-5 space-y-4">
                      <div className="flex items-center justify-between bg-[var(--bg-surface)] px-3.5 py-2 rounded-xl border border-[var(--border-subtle)]">
                        <div className="inline-flex items-center gap-2">
                          <PilaGoMonogram className="w-7 h-7" />
                          <span className="font-black italic text-sm text-[var(--text-primary)]">
                            Pila
                            <span className="text-[var(--brand-primary)]">
                              Go
                            </span>
                          </span>
                        </div>
                        <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                          DIGITAL E-TICKET
                        </span>
                      </div>

                      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
                        <div className="text-left">
                          <span className="text-xs font-bold uppercase text-[var(--text-muted)]">
                            Queue Number
                          </span>
                          <div className="text-3xl font-black text-[var(--brand-primary)] tabular-nums">
                            {issuedTicket.code}
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="text-xs font-bold uppercase text-[var(--text-muted)]">
                            Assigned Unit
                          </span>
                          <div className="text-sm font-extrabold text-[#0A1E3F] bg-[var(--accent-gold)] px-2.5 py-1 rounded-lg">
                            {issuedTicket.bodyNumber}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col items-center justify-center">
                        <TicketQRCode
                          value={
                            issuedTicket.syncStatus === 'pending'
                              ? issuedTicket.qrPayload || issuedTicket.code
                              : `${window.location.origin}/verify/${issuedTicket.qrPayload || issuedTicket.code}`
                          }
                        />
                        <span className="text-xs font-mono text-[var(--text-muted)] mt-2">
                          {issuedTicket.issuedAt} • {issuedTicket.passenger}
                        </span>
                      </div>

                      <div className="text-left text-xs space-y-1.5 bg-[var(--bg-surface)] p-3.5 rounded-xl border border-[var(--border-subtle)]">
                        <div className="flex justify-between gap-2">
                          <span className="text-[var(--text-muted)]">
                            Terminal:
                          </span>
                          <span className="font-bold text-[var(--text-primary)]">
                            {issuedTicket.terminal}
                          </span>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span className="text-[var(--text-muted)]">
                            Destination:
                          </span>
                          <span className="font-bold text-[var(--text-primary)]">
                            {issuedTicket.destination}
                          </span>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span className="text-[var(--text-muted)]">
                            Official Fare:
                          </span>
                          <span className="font-extrabold text-[var(--status-live)] tabular-nums">
                            ₱{issuedTicket.fare}.00 (
                            {issuedTicket.rideType === 'solo'
                              ? 'Solo'
                              : 'Shared'}
                            {issuedTicket.partySize
                              ? ` • ${issuedTicket.partySize} passenger${issuedTicket.partySize === 1 ? '' : 's'}`
                              : ''}
                            {issuedTicket.hasDiscount ? ' • -20%' : ''})
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={openTVBoard}
                        className="min-h-12 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0A1E3F] hover:bg-slate-800 text-xs font-bold text-white cursor-pointer"
                      >
                        <Tv className="w-4 h-4 text-[var(--accent-gold)]" />
                        <span>View on TV Board</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setIssuedTicket(null)}
                        className="min-h-12 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border-strong)] hover:bg-[var(--bg-subtle)] text-xs font-bold text-[var(--text-primary)] cursor-pointer"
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
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[var(--accent-gold)]">
                        <Award className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>MUNICIPAL ORDINANCE VERIFIED</span>
                      </span>
                      <h3
                        id="modal-dialog-title"
                        className="text-lg sm:text-xl font-extrabold"
                      >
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
                    className="min-w-11 min-h-12 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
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
                      className="w-full min-h-12 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-sm font-bold text-[var(--text-primary)]"
                    >
                      {terminals.map((term) => (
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
                MODAL: TERMINAL DISPATCHER DESK
            -------------------------------------------------------------- */}
            {activeView === 'dispatcher' && (
              <div>
                <div className="bg-[#0A1E3F] text-white px-6 py-5 flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <PilaGoMonogram inverted className="w-10 h-10 shrink-0" />
                    <div>
                      <h3
                        id="modal-dialog-title"
                        className="text-lg sm:text-xl font-extrabold"
                      >
                        Terminal Dispatch Desk
                      </h3>
                      <p className="text-xs text-slate-300">
                        {currentTerminal.name}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveView(null)}
                    aria-label="Close modal"
                    className="min-w-11 min-h-12 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-6 space-y-4">
                  <div className="grid grid-cols-3 gap-2.5 text-center">
                    <div className="p-3 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
                      <span className="block text-xs font-bold uppercase text-[var(--text-muted)]">
                        Regular Line
                      </span>
                      <span className="text-xl font-black text-[var(--text-primary)] tabular-nums">
                        {boardState.regularQueue.length}
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-[var(--bg-amber-soft)] border border-amber-300/60">
                      <span className="block text-xs font-bold uppercase text-amber-800 dark:text-amber-300">
                        Solo Line
                      </span>
                      <span className="text-xl font-black text-amber-900 dark:text-amber-200 tabular-nums">
                        {boardState.specialQueue.length}
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-[var(--bg-emerald-soft)] border border-emerald-300/60">
                      <span className="block text-xs font-bold uppercase text-emerald-800 dark:text-emerald-300">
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
                        handleCallNextTicket();
                        setDispatcherActionMsg(
                          'Dispatched next passenger & updated Waiting Shed TV!',
                        );
                      }}
                      className="w-full min-h-12 rounded-xl bg-[#0077E6] hover:bg-[#0062BD] text-white font-extrabold text-sm cursor-pointer"
                    >
                      Dispatch Next Ticket to Bay 1
                    </button>
                    <button
                      type="button"
                      onClick={openTVBoard}
                      className="w-full min-h-12 rounded-xl bg-[var(--accent-gold)] hover:bg-[var(--accent-gold-hover)] text-[#0A1E3F] font-extrabold text-sm cursor-pointer"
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
                      <h3
                        id="modal-dialog-title"
                        className="text-lg sm:text-xl font-extrabold"
                      >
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
                    className="min-w-11 min-h-12 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <form onSubmit={handleSignIn} className="p-6 space-y-4">
                  <div>
                    <label
                      htmlFor="signin-id-input"
                      className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5"
                    >
                      Username
                    </label>
                    <input
                      id="signin-id-input"
                      type="text"
                      required
                      value={signInIdentifier}
                      onChange={(e) => setSignInIdentifier(e.target.value)}
                      placeholder="Enter your username"
                      className="w-full min-h-12 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="signin-pass-input"
                      className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5"
                    >
                      Password
                    </label>
                    <input
                      id="signin-pass-input"
                      type="password"
                      required
                      value={signInPassword}
                      onChange={(e) => setSignInPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full min-h-12 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
                    />
                  </div>

                  {signInError && (
                    <div
                      role="alert"
                      className="rounded-xl border border-rose-300 bg-rose-500/10 px-3.5 py-2.5 text-xs font-bold text-rose-700"
                    >
                      {signInError}
                    </div>
                  )}

                  <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                    <AlertCircle
                      className="w-4 h-4 shrink-0"
                      aria-hidden="true"
                    />
                    <span>
                      Passengers do not need an account to join the terminal
                      queue.
                    </span>
                  </div>

                  <button
                    type="submit"
                    disabled={signInBusy}
                    className="w-full min-h-12 rounded-xl bg-[#0077E6] hover:bg-[#0062BD] disabled:opacity-60 text-white font-extrabold text-sm shadow-md cursor-pointer"
                  >
                    {signInBusy ? 'Signing In…' : 'Continue to Portal'}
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
