import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  getOutboxCommands,
  getPendingCommandCount,
  getSyncState,
  offlineStatusEventName,
} from '../../services/offlineStore';
import { syncOutbox } from '../../services/syncService';

const commandLabel = (type) =>
  String(type || '')
    .toLowerCase()
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

export default function OfflineStatusIndicator() {
  const { user } = useAuth();
  const [isOnline, setIsOnline] = useState(() => navigator.onLine);
  const [pendingCount, setPendingCount] = useState(0);
  const [commands, setCommands] = useState([]);
  const [syncState, setSyncState] = useState({});
  const [panelOpen, setPanelOpen] = useState(false);
  const [retryingId, setRetryingId] = useState('');
  const isAdministrator = Boolean(
    user && user.is_active !== false && user.role === 'ADMIN',
  );

  useEffect(() => {
    let active = true;
    const refreshPendingCount = async () => {
      try {
        const count = await getPendingCommandCount();
        const [outboxRows, savedSyncState] = await Promise.all([
          getOutboxCommands(),
          getSyncState(),
        ]);
        if (active) {
          setPendingCount(count);
          setCommands(outboxRows.slice(-8).reverse());
          setSyncState(savedSyncState);
        }
      } catch {
        if (active) {
          setPendingCount(0);
          setCommands([]);
        }
      }
    };
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    refreshPendingCount();
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener(offlineStatusEventName, refreshPendingCount);
    const interval = window.setInterval(refreshPendingCount, 5000);

    return () => {
      active = false;
      window.clearInterval(interval);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener(offlineStatusEventName, refreshPendingCount);
    };
  }, []);

  useEffect(() => {
    if (!isAdministrator) return undefined;
    const syncWhenOnline = () => {
      if (navigator.onLine) syncOutbox().catch(() => {});
    };
    syncWhenOnline();
    window.addEventListener('online', syncWhenOnline);
    return () => window.removeEventListener('online', syncWhenOnline);
  }, [isAdministrator]);

  const runSync = async (retryIds = null) => {
    try {
      await syncOutbox({ retryIds });
    } catch {
      // The saved error is shown in this panel; pending commands stay on-device.
    }
  };

  const retryCommand = async (commandId) => {
    setRetryingId(commandId);
    try {
      await runSync([commandId]);
    } finally {
      setRetryingId('');
    }
  };

  const hasFailures = commands.some((command) =>
    ['failed', 'conflict'].includes(command.status),
  );
  const tone =
    isOnline && pendingCount === 0 && !hasFailures && !syncState.lastError
      ? 'bg-[var(--bg-emerald-soft)] border-emerald-300/60 text-[var(--status-live)]'
      : 'bg-[var(--bg-amber-soft)] border-amber-300/60 text-amber-800 dark:text-amber-300';
  const statusText = syncState.isSyncing
    ? 'Syncing'
    : `${isOnline ? 'Online' : 'Offline'}${pendingCount ? ` · ${pendingCount} pending` : ''}`;

  return (
    <div className="relative">
      <button
        type="button"
        aria-expanded={panelOpen}
        aria-controls="pilago-sync-status-panel"
        onClick={() => setPanelOpen((open) => !open)}
        aria-label={`${isOnline ? 'Online' : 'Offline'}; ${pendingCount} pending local ${pendingCount === 1 ? 'action' : 'actions'}`}
        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border text-xs sm:text-xs font-bold shrink-0 ${tone}`}
      >
        <span
          className={`w-2 h-2 rounded-full shrink-0 ${isOnline ? 'bg-[var(--status-live)]' : 'bg-amber-500'}`}
        />
        <span className="hidden sm:inline">{statusText}</span>
        <span className="sm:hidden">
          {syncState.isSyncing
            ? 'Syncing'
            : `${isOnline ? 'Online' : 'Offline'}${pendingCount ? ` · ${pendingCount}` : ''}`}
        </span>
      </button>
      {panelOpen && (
        <section
          id="pilago-sync-status-panel"
          aria-label="Synchronization status"
          className="absolute right-0 top-full z-50 mt-2 w-[min(92vw,24rem)] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-[var(--text-primary)] shadow-xl"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-sm font-extrabold">Sync status</h2>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                {syncState.lastSyncedAt
                  ? `Last sync ${new Date(syncState.lastSyncedAt).toLocaleString()}`
                  : 'No successful sync on this device yet.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setPanelOpen(false)}
              className="rounded-lg px-2 py-1 text-xs font-bold hover:bg-[var(--bg-subtle)]"
            >
              Close
            </button>
          </div>
          {syncState.lastError && (
            <p
              role="alert"
              className="mt-3 rounded-xl border border-rose-300/60 bg-rose-50 px-3 py-2 text-xs text-rose-800"
            >
              {syncState.lastError}
            </p>
          )}
          {commands.length ? (
            <ul className="mt-3 max-h-64 space-y-2 overflow-y-auto">
              {commands.map((command) => (
                <li
                  key={command.id}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-bold">
                        {commandLabel(command.type)}
                      </p>
                      <p className="mt-0.5 break-all text-xs text-[var(--text-secondary)]">
                        {command.payload?.local_queue_number ||
                          command.payload?.queue_number ||
                          command.id}
                      </p>
                      <p className="mt-1 text-xs font-bold uppercase tracking-wide text-amber-700">
                        {command.status}
                      </p>
                      {command.lastError && (
                        <p className="mt-1 text-xs text-rose-700">
                          {command.lastError}
                        </p>
                      )}
                    </div>
                    {['failed', 'conflict'].includes(command.status) && (
                      <button
                        type="button"
                        disabled={
                          !isOnline ||
                          syncState.isSyncing ||
                          retryingId === command.id
                        }
                        onClick={() => retryCommand(command.id)}
                        className="shrink-0 rounded-lg border border-[var(--border-strong)] px-2.5 py-1.5 text-xs font-bold disabled:opacity-50"
                      >
                        {retryingId === command.id ? 'Retrying…' : 'Retry'}
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-xs text-[var(--text-secondary)]">
              No local actions are waiting for synchronization.
            </p>
          )}
          <button
            type="button"
            disabled={
              !isOnline || Boolean(syncState.isSyncing) || !isAdministrator
            }
            onClick={() => runSync()}
            className="mt-3 min-h-12 w-full rounded-xl bg-[var(--brand-primary)] px-3 py-2 text-xs font-extrabold text-white disabled:opacity-50"
          >
            {syncState.isSyncing
              ? 'Synchronizing…'
              : isOnline
                ? 'Sync now'
                : 'Reconnect to sync'}
          </button>
        </section>
      )}
    </div>
  );
}
