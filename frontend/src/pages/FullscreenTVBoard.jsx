import React, { useState, useEffect, useRef } from 'react';
import {
  Users,
  Bike,
  X,
  Volume2,
  VolumeX,
  Play,
  UserPlus,
  RotateCcw,
} from 'lucide-react';

import { PilaGoMonogram, TVHeaderBadge } from '../components/brand/PilaGoLogos';
import { playTerminalChime } from '../services/api';

export default function FullscreenTVBoard({
  terminalName,
  boardState,
  onCallNextTicket,
  onSimulateNewPassenger,
  onResetBoard,
  onExitTV,
  errorMessage,
}) {
  const [clock, setClock] = useState(() => new Date());
  const [chimeOn, setChimeOn] = useState(true);
  const previousCallsRef = useRef(new Set());
  const hasSeenCallsRef = useRef(false);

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

  useEffect(() => {
    const currentCalls = new Set(
      boardState.bays.flatMap((bay) =>
        (bay.calledTickets || []).map(
          (ticket) => `${bay.dispatchId || bay.bayNumber}:${ticket}`,
        ),
      ),
    );
    const hasNewCall = [...currentCalls].some(
      (ticket) => !previousCallsRef.current.has(ticket),
    );
    if (hasNewCall && hasSeenCallsRef.current && chimeOn) playTerminalChime();
    previousCallsRef.current = currentCalls;
    hasSeenCallsRef.current = true;
  }, [boardState.bays, chimeOn]);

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
    onCallNextTicket();
  };

  return (
    <div
      role="region"
      aria-label="Fullscreen Waiting Shed TV Queue Board"
      className="fixed inset-0 z-50 bg-[var(--tv-bg)] text-white flex flex-col justify-between overflow-y-auto select-none"
    >
      {errorMessage && (
        <div
          role="alert"
          className="fixed top-20 right-4 z-[60] max-w-sm rounded-xl border border-rose-500/60 bg-[var(--tv-surface)] px-4 py-3 text-sm font-bold text-rose-200 shadow-xl"
        >
          {errorMessage}
        </div>
      )}
      {/* TOP HEADER BAR */}
      <header className="bg-[var(--tv-surface)] border-b border-[var(--tv-border)] px-5 sm:px-8 py-4 flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
          <TVHeaderBadge />
          <div className="min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-xl sm:text-2xl lg:text-[26px] font-extrabold tracking-tight text-white truncate leading-tight">
                {terminalName}
              </h1>
              <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[var(--tv-bg)] border border-[var(--tv-border)] text-xs font-bold text-slate-300">
                <span className="text-slate-400 font-medium">Powered by</span>
                <span className="font-black italic tracking-tight">
                  <span className="text-white">Pila</span>
                  <span className="text-sky-400">Go</span>
                </span>
              </span>
            </div>
            <div className="flex items-center gap-2 mt-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
              <span className="text-xs sm:text-xs font-semibold tracking-wider uppercase text-slate-300 truncate">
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
            aria-label={
              chimeOn
                ? 'Mute terminal call chime'
                : 'Enable terminal call chime'
            }
            className={`min-w-11 min-h-12 rounded-xl border flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 cursor-pointer ${
              chimeOn
                ? 'bg-emerald-950/60 border-emerald-700/60 text-emerald-400 hover:bg-emerald-900/50'
                : 'bg-[var(--tv-bg)] border-[var(--tv-border)] text-slate-400 hover:text-white'
            }`}
          >
            {chimeOn ? (
              <Volume2 className="w-5 h-5" />
            ) : (
              <VolumeX className="w-5 h-5" />
            )}
          </button>

          <div className="hidden sm:block h-9 w-px bg-[var(--tv-border)]" />

          <div className="text-right">
            <div className="text-lg sm:text-2xl font-extrabold tracking-tight text-white tabular-nums leading-none">
              {timeString}
            </div>
            <div className="text-xs sm:text-xs font-medium text-slate-300 mt-1">
              {dateString}
            </div>
          </div>

          <button
            type="button"
            onClick={onExitTV}
            aria-label="Exit Fullscreen TV Display"
            className="ml-1 min-h-12 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--tv-bg)] hover:bg-rose-950/70 border border-[var(--tv-border)] hover:border-rose-500/50 text-xs font-bold text-slate-200 hover:text-rose-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 cursor-pointer"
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
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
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
                      Driver:{' '}
                      <strong className="text-white font-bold">
                        {bay.driver}
                      </strong>
                    </div>
                    <div className="text-slate-300 shrink-0">
                      Plate:{' '}
                      <strong className="text-white font-bold">
                        {bay.plate}
                      </strong>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* Bottom 3-Column Summary Bar */}
          <div className="mt-8 rounded-xl bg-[var(--tv-bg)] border border-[var(--tv-border)] py-4 px-3 grid grid-cols-3 divide-x divide-[var(--tv-border)] text-center">
            <div className="px-2">
              <div className="text-xs sm:text-xs font-semibold text-slate-300 mb-1">
                Regular Waiting
              </div>
              <div className="text-2xl sm:text-3xl font-black text-white tabular-nums">
                {boardState.regularQueue.length}
              </div>
            </div>
            <div className="px-2">
              <div className="text-xs sm:text-xs font-semibold text-slate-300 mb-1">
                Special Waiting
              </div>
              <div className="text-2xl sm:text-3xl font-black text-[var(--accent-gold)] tabular-nums">
                {boardState.specialQueue.length}
              </div>
            </div>
            <div className="px-2">
              <div className="text-xs sm:text-xs font-semibold text-slate-300 mb-1">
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
              <Users
                className="w-5 h-5 text-sky-400 shrink-0"
                aria-hidden="true"
              />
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
              <p className="text-xs font-medium text-slate-400">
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
            className="min-h-12 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[var(--accent-gold)] hover:bg-[var(--accent-gold-hover)] text-[#0A1E3F] font-extrabold cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Call Next Ticket</span>
          </button>
          <button
            type="button"
            onClick={onSimulateNewPassenger}
            className="min-h-12 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[var(--tv-bg)] hover:bg-slate-800 text-slate-100 border border-[var(--tv-border)] font-semibold cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            <UserPlus className="w-3.5 h-3.5 text-sky-400" />
            <span>Add Passenger</span>
          </button>
          <button
            type="button"
            onClick={onResetBoard}
            className="min-h-12 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[var(--tv-bg)] hover:bg-slate-800 text-slate-200 border border-[var(--tv-border)] font-semibold cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>
    </div>
  );
}
