import api from '../api/client';
import { normalizeFleetRecord } from './api';
import {
  applySyncAcknowledgement,
  getCachedTicketById,
  getOutboxCommands,
  getSyncState,
  saveSyncState,
  updateOutboxCommand,
} from './offlineStore';

export const syncResultEventName = 'pilago-sync-result';
let activeSync = null;

function normalizedTicket(ticket, syncStatus = 'synced') {
  if (!ticket) return null;
  return {
    id: String(ticket.client_ticket_id || ticket.id),
    serverId: ticket.id,
    terminalId: String(ticket.terminal),
    destinationId: Number(ticket.destination),
    queueNumber: ticket.queue_number,
    tripType: ticket.trip_type,
    partySize: Number(ticket.party_size || 1),
    passengerName: ticket.passenger_name || '',
    isDiscounted: Boolean(ticket.is_discounted),
    computedFare: Number(ticket.computed_fare),
    status: ticket.status,
    ticketQrToken: ticket.ticket_qr_token,
    qrPayload: ticket.ticket_qr_payload || ticket.ticket_qr_token,
    syncStatus,
    createdAt: ticket.joined_at,
  };
}

function ticketReceipt(ticket, syncStatus) {
  if (!ticket) return null;
  const assigned = ticket.assigned_tricycle;
  return {
    id: String(ticket.client_ticket_id || ticket.id),
    code: ticket.queue_number,
    bodyNumber: assigned?.body_number ? `TRICYCLE #${assigned.body_number}` : 'Awaiting assignment',
    driverName: assigned?.driver_name || '',
    terminal: ticket.terminal_name,
    destination: ticket.destination_name,
    rideType: ticket.trip_type === 'SPECIAL' ? 'solo' : 'shared',
    hasDiscount: Boolean(ticket.is_discounted),
    fare: Number(ticket.computed_fare),
    passenger: ticket.passenger_name || 'Walk-In Commuter',
    qrPayload: ticket.ticket_qr_payload || ticket.ticket_qr_token,
    status: ticket.status,
    syncStatus,
    issuedAt: new Date(ticket.joined_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  };
}

async function applyAcknowledgement(acknowledgement) {
  const commandId = String(acknowledgement.command_id);
  const status = acknowledgement.status;
  const result = acknowledgement.result || {};
  const ticket = normalizedTicket(result.ticket, status === 'accepted' ? 'synced' : status);
  const fleet = result.fleet_profile ? normalizeFleetRecord(result.fleet_profile) : null;
  const command = await getCachedTicketById(commandId).catch(() => null);

  await applySyncAcknowledgement({
    commandId,
    status,
    result,
    reason: acknowledgement.reason || '',
    sequence: acknowledgement.sequence,
    ticket,
    fleet,
    terminalId: command?.terminalId || acknowledgement.terminal_id || result.terminal_id,
  });

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(syncResultEventName, {
      detail: {
        commandId,
        status,
        reason: acknowledgement.reason || '',
        ticket: ticketReceipt(result.ticket, status === 'accepted' ? 'synced' : status),
      },
    }));
  }
}

function commandEnvelope(command, quotedFare) {
  const payload = { ...command.payload };
  if (command.type === 'CREATE_TICKET') {
    payload.client_ticket_id ||= command.id;
    if (payload.quoted_fare == null && quotedFare != null) payload.quoted_fare = quotedFare;
  }
  return {
    command_id: command.id,
    device_id: command.deviceId,
    actor_id: command.actorId,
    terminal_id: command.terminalId ? Number(command.terminalId) : null,
    command_type: command.type,
    client_created_at: command.createdAt,
    payload,
  };
}

async function applyPulledChange(change) {
  const event = change.data || {};
  const result = event.result || {};
  await applyAcknowledgement({
    command_id: change.command_id,
    status: 'accepted',
    result,
    sequence: change.sequence,
    terminal_id: change.terminal_id,
  });
}

async function pullChanges() {
  let syncState = await getSyncState();
  let cursor = Number(syncState.cursor || 0);
  let hasMore = true;
  while (hasMore) {
    const response = await api.get('/sync/pull/', { params: { cursor }, timeout: 15000 });
    const changes = response.data.results || [];
    for (const change of changes) await applyPulledChange(change);
    const nextCursor = Number(response.data.next_cursor || cursor);
    await saveSyncState({ cursor: nextCursor });
    cursor = nextCursor;
    hasMore = Boolean(response.data.has_more);
    if (hasMore && !changes.length) break;
  }
  return cursor;
}

async function executeSync(retryIds = null) {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    throw new Error('Reconnect to the internet before synchronizing saved actions.');
  }

  await saveSyncState({ isSyncing: true, lastError: '' });
  try {
    const statuses = retryIds ? ['pending', 'failed', 'conflict'] : ['pending'];
    const commands = await getOutboxCommands(statuses);
    const selected = retryIds ? commands.filter((command) => retryIds.includes(command.id)) : commands;
    for (let start = 0; start < selected.length; start += 100) {
      const batch = selected.slice(start, start + 100);
      const envelopes = [];
      for (const command of batch) {
        const localTicket = command.type === 'CREATE_TICKET'
          ? await getCachedTicketById(command.id).catch(() => null)
          : null;
        const attempts = Number(command.attemptCount || 0) + 1;
        await updateOutboxCommand(command.id, {
          attemptCount: attempts,
          lastAttemptAt: new Date().toISOString(),
          lastError: '',
        });
        envelopes.push(commandEnvelope(command, localTicket?.computedFare));
      }
      const response = await api.post('/sync/push/', { commands: envelopes }, { timeout: 20000 });
      for (const acknowledgement of response.data.acknowledgements || []) {
        await applyAcknowledgement(acknowledgement);
      }
    }
    const cursor = await pullChanges();
    await saveSyncState({
      cursor,
      isSyncing: false,
      lastSyncedAt: new Date().toISOString(),
      lastError: '',
    });
    return { submitted: selected.length, cursor };
  } catch (error) {
    const message = error.response?.data?.detail || error.response?.data?.error || error.message || 'Synchronization failed.';
    await saveSyncState({ isSyncing: false, lastError: message });
    throw error;
  }
}

export function syncOutbox({ retryIds = null } = {}) {
  if (activeSync) return activeSync;
  activeSync = executeSync(retryIds)
    .finally(() => { activeSync = null; });
  return activeSync;
}
