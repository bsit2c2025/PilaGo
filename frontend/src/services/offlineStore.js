import Dexie from 'dexie';

export const OFFLINE_SESSION_DURATION_MS = 8 * 60 * 60 * 1000;
const OUTBOX_UPDATED_EVENT = 'pilago-outbox-updated';

function withoutFields(record, fields) {
  const result = { ...record };
  fields.forEach((field) => {
    delete result[field];
  });
  return result;
}

export const localDb = new Dexie('pilago-local-data');
// Keep this version above prior local builds so an existing browser database
// upgrades in place instead of failing with a downgrade error.
localDb.version(12).stores({
  metadata: '&key',
  terminals: '&id, dbId, sortOrder',
  fares: '&id, source, terminalId, terminalDbId, cacheScope',
  fleet: '&id, terminalId, terminalDbId, backendStatus',
  discounts: '&id, status',
  queues: '&terminalId, updatedAt',
  tickets: '&id, terminalId, queueNumber, syncStatus, createdAt',
  auditEvents: '&id, terminalId, timestamp, syncStatus, cacheScope',
  outbox: '&id, type, status, createdAt, terminalId',
});

const emitOutboxUpdated = () => {
  if (typeof window !== 'undefined')
    window.dispatchEvent(new Event(OUTBOX_UPDATED_EVENT));
};

export async function getDeviceId() {
  const existing = await localDb.metadata.get('deviceId');
  if (existing?.value) return existing.value;

  const deviceId =
    globalThis.crypto?.randomUUID?.() ||
    `device-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  await localDb.metadata.put({ key: 'deviceId', value: deviceId });
  return deviceId;
}

export async function saveOfflineSession(user) {
  const issuedAt = Date.now();
  const session = {
    userId: user?.id ?? null,
    username: user?.username ?? '',
    role: user?.role ?? '',
    isStaff: Boolean(user?.is_staff),
    isSuperuser: Boolean(user?.is_superuser),
    issuedAt,
    expiresAt: issuedAt + OFFLINE_SESSION_DURATION_MS,
  };
  await localDb.metadata.put({ key: 'offlineSession', value: session });
  return session;
}

export async function getOfflineSession() {
  const record = await localDb.metadata.get('offlineSession');
  return record?.value || null;
}

export async function clearOfflineSession() {
  await localDb.metadata.delete('offlineSession');
}

export function offlineSessionAllows(session, user) {
  const isAdministrator = Boolean(
    user && user.is_active !== false && user.role === 'ADMIN',
  );
  const sameUser = Boolean(
    session?.userId != null && user?.id != null
      ? String(session.userId) === String(user.id)
      : session?.username &&
          user?.username &&
          session.username === user.username,
  );
  return Boolean(
    session && session.expiresAt > Date.now() && isAdministrator && sameUser,
  );
}

export async function saveTerminals(terminals) {
  const savedAt = new Date().toISOString();
  await localDb.transaction(
    'rw',
    localDb.terminals,
    localDb.fares,
    async () => {
      await localDb.terminals.clear();
      await localDb.fares.where('source').equals('terminal').delete();
      await localDb.terminals.bulkPut(
        terminals.map((terminal, sortOrder) => ({
          ...terminal,
          id: String(terminal.id),
          sortOrder,
          cachedAt: savedAt,
        })),
      );

      const routeFares = terminals.flatMap((terminal) =>
        (terminal.routes || []).map((route) => ({
          ...route,
          id: String(route.dbId),
          source: 'terminal',
          terminalId: String(terminal.id),
          terminalDbId: terminal.dbId,
          cachedAt: savedAt,
        })),
      );
      if (routeFares.length) await localDb.fares.bulkPut(routeFares);
    },
  );
}

export async function getCachedTerminals() {
  const records = await localDb.terminals.orderBy('sortOrder').toArray();
  return records.map((record) =>
    withoutFields(record, ['sortOrder', 'cachedAt']),
  );
}

export async function saveFareMatrix(
  rows,
  lastPublishedAt,
  terminalFilter = '',
) {
  const cacheScope = terminalFilter || 'all';
  const records = rows.map((row) => ({
    ...row,
    id: String(row.id),
    source: 'matrix',
    terminalId: String(row.terminalId || ''),
    terminalDbId: row.terminalDbId,
    cacheScope,
    cachedAt: new Date().toISOString(),
  }));
  await localDb.transaction('rw', localDb.fares, localDb.metadata, async () => {
    if (cacheScope === 'all')
      await localDb.fares.where('source').equals('matrix').delete();
    else await localDb.fares.where('cacheScope').equals(cacheScope).delete();
    if (records.length) await localDb.fares.bulkPut(records);
    await localDb.metadata.put({
      key: `fareMatrix:${cacheScope}`,
      value: lastPublishedAt || '',
    });
  });
}

export async function getCachedFareMatrix(terminalFilter = '') {
  const records = await localDb.fares
    .where('source')
    .equals('matrix')
    .toArray();
  const rows = records
    .filter(
      (row) => !terminalFilter || row.terminalId === String(terminalFilter),
    )
    .map((row) => withoutFields(row, ['source', 'cacheScope', 'cachedAt']));
  const publishedAt = await localDb.metadata.get(
    `fareMatrix:${terminalFilter || 'all'}`,
  );
  return { rows, lastPublishedAt: publishedAt?.value || '' };
}

export async function saveFleet(rows) {
  await localDb.fleet.bulkPut(
    rows.map((row) => ({
      ...row,
      id: String(row.id),
      terminalId: String(row.terminalId || ''),
      terminalDbId: String(row.terminalDbId || ''),
      cachedAt: new Date().toISOString(),
    })),
  );
}

export async function getCachedFleet(terminalFilter = '') {
  const records = await localDb.fleet.toArray();
  return records
    .filter(
      (row) => !terminalFilter || row.terminalId === String(terminalFilter),
    )
    .map((row) => withoutFields(row, ['cachedAt']));
}

export async function saveDiscounts(rows) {
  await localDb.discounts.bulkPut(
    rows.map((row) => ({ ...row, id: String(row.id) })),
  );
}

export async function getCachedDiscounts(status = '') {
  const records = await localDb.discounts.toArray();
  return records
    .filter(
      (row) =>
        !status ||
        status === 'All' ||
        row.status.toLowerCase() === status.toLowerCase(),
    )
    .map((row) => withoutFields(row, ['cachedAt']));
}

export async function saveAuditLogs(rows, cacheScope = '') {
  await localDb.auditEvents.bulkPut(
    rows.map((row) => ({
      ...row,
      id: String(row.id),
      cacheScope: cacheScope || 'all',
      cachedAt: new Date().toISOString(),
    })),
  );
}

export async function getCachedAuditLogs(cacheScope = '') {
  const requestedScope = cacheScope || 'all';
  const records = await localDb.auditEvents.toArray();
  return records
    .filter(
      (row) =>
        row.cacheScope === requestedScope ||
        ['pending', 'failed', 'conflict'].includes(row.syncStatus),
    )
    .map((row) => withoutFields(row, ['cacheScope', 'cachedAt']));
}

export async function saveAdminOverview(terminalFilter, overview) {
  await localDb.metadata.put({
    key: `adminOverview:${terminalFilter || 'all'}`,
    value: overview,
  });
}

export async function getCachedAdminOverview(terminalFilter = '') {
  const record = await localDb.metadata.get(
    `adminOverview:${terminalFilter || 'all'}`,
  );
  return record?.value || null;
}

export async function saveQueueSnapshot(terminalId, snapshot) {
  await localDb.queues.put({
    terminalId: String(terminalId),
    snapshot,
    updatedAt: new Date().toISOString(),
  });
}

export async function getCachedQueueSnapshot(terminalId) {
  const record = await localDb.queues.get(String(terminalId));
  return record?.snapshot || null;
}

export async function storeTicket(ticket) {
  await localDb.tickets.put(ticket);
}

export async function addPendingTicket({ ticket, command, auditEvent }) {
  await localDb.transaction(
    'rw',
    localDb.metadata,
    localDb.tickets,
    localDb.outbox,
    localDb.auditEvents,
    async () => {
      const sequenceRecord = await localDb.metadata.get('outboxSequence');
      const localSequence = Number(sequenceRecord?.value || 0) + 1;
      await localDb.metadata.put({
        key: 'outboxSequence',
        value: localSequence,
      });
      await localDb.tickets.put(ticket);
      await localDb.outbox.put({ ...command, localSequence });
      await localDb.auditEvents.put(auditEvent);
    },
  );
  emitOutboxUpdated();
}

export async function addPendingCommand({
  command,
  auditEvent,
  queueSnapshots = [],
  ticketUpdates = [],
  fleetUpdates = [],
}) {
  await localDb.transaction(
    'rw',
    localDb.queues,
    localDb.outbox,
    localDb.auditEvents,
    localDb.tickets,
    localDb.fleet,
    localDb.metadata,
    async () => {
      const sequenceRecord = await localDb.metadata.get('outboxSequence');
      const localSequence = Number(sequenceRecord?.value || 0) + 1;
      await localDb.metadata.put({
        key: 'outboxSequence',
        value: localSequence,
      });
      await localDb.outbox.put({ ...command, localSequence });
      await localDb.auditEvents.put(auditEvent);
      await Promise.all(
        queueSnapshots.map(({ terminalId, snapshot }) =>
          localDb.queues.put({
            terminalId: String(terminalId),
            snapshot,
            updatedAt: new Date().toISOString(),
          }),
        ),
      );
      if (ticketUpdates.length) await localDb.tickets.bulkPut(ticketUpdates);
      if (fleetUpdates.length) await localDb.fleet.bulkPut(fleetUpdates);
    },
  );
  emitOutboxUpdated();
}

export async function getPendingTickets(terminalId) {
  return localDb.tickets
    .where('terminalId')
    .equals(String(terminalId))
    .filter((ticket) =>
      ['pending', 'failed', 'conflict'].includes(ticket.syncStatus),
    )
    .toArray();
}

export async function getTicketsByQueueNumbers(terminalId, queueNumbers) {
  const wanted = new Set(queueNumbers);
  return localDb.tickets
    .where('terminalId')
    .equals(String(terminalId))
    .filter((ticket) => wanted.has(ticket.queueNumber))
    .toArray();
}

export async function getPendingCommandCount() {
  return localDb.outbox
    .where('status')
    .anyOf(['pending', 'failed', 'conflict'])
    .count();
}

export async function getOutboxCommands(
  statuses = ['pending', 'failed', 'conflict'],
) {
  const rows = await localDb.outbox.orderBy('createdAt').toArray();
  return rows
    .filter((row) => statuses.includes(row.status))
    .sort(
      (left, right) =>
        String(left.createdAt).localeCompare(String(right.createdAt)) ||
        (left.localSequence || 0) - (right.localSequence || 0) ||
        String(left.id).localeCompare(String(right.id)),
    );
}

export async function getCachedTicketById(id) {
  return localDb.tickets.get(id);
}

export async function updateOutboxCommand(commandId, changes) {
  const existing = await localDb.outbox.get(commandId);
  if (!existing) return null;
  const updated = { ...existing, ...changes };
  await localDb.outbox.put(updated);
  emitOutboxUpdated();
  return updated;
}

export async function getSyncState() {
  const record = await localDb.metadata.get('syncState');
  return record?.value || { cursor: 0, lastSyncedAt: null, lastError: '' };
}

export async function saveSyncState(changes) {
  const current = await getSyncState();
  const value = { ...current, ...changes };
  await localDb.metadata.put({ key: 'syncState', value });
  emitOutboxUpdated();
  return value;
}

export async function applySyncAcknowledgement({
  commandId,
  status,
  result = {},
  reason = '',
  sequence = null,
  ticket = null,
  fleet = null,
  terminalId = null,
}) {
  await localDb.transaction(
    'rw',
    localDb.outbox,
    localDb.auditEvents,
    localDb.tickets,
    localDb.queues,
    localDb.fleet,
    async () => {
      const command = await localDb.outbox.get(commandId);
      if (command) {
        await localDb.outbox.put({
          ...command,
          status,
          response: result,
          lastError: reason,
          lastAttemptAt: new Date().toISOString(),
          processedAt:
            status === 'accepted'
              ? new Date().toISOString()
              : command.processedAt,
          resultSequence: sequence,
        });
      }
      if (ticket) await localDb.tickets.put(ticket);
      else if (command?.type === 'CREATE_TICKET') {
        const cachedTicket = await localDb.tickets.get(commandId);
        if (cachedTicket)
          await localDb.tickets.put({ ...cachedTicket, syncStatus: status });
      }
      const snapshot = result.queue_snapshot;
      const resolvedTerminalId =
        terminalId || result.ticket?.terminal || result.fleet_profile?.terminal;
      if (snapshot && resolvedTerminalId != null) {
        await localDb.queues.put({
          terminalId: String(resolvedTerminalId),
          snapshot,
          updatedAt: new Date().toISOString(),
        });
      }
      if (fleet) await localDb.fleet.put(fleet);
      const auditEvent = await localDb.auditEvents.get(`local-${commandId}`);
      if (auditEvent) {
        await localDb.auditEvents.put({
          ...auditEvent,
          syncStatus: status,
          syncError: reason,
        });
      }
    },
  );
  emitOutboxUpdated();
}

export async function hasPendingQueueCommands(terminalId) {
  const queueCommandTypes = new Set([
    'CALL_NEXT_DISPATCH',
    'MANUAL_OVERRIDE_DISPATCH',
    'MARK_DEPARTED',
    'PROMOTE_TICKET',
    'REMOVE_TICKET',
    'UPDATE_FLEET',
  ]);
  return localDb.outbox
    .where('terminalId')
    .equals(String(terminalId))
    .filter(
      (command) =>
        ['pending', 'failed', 'conflict'].includes(command.status) &&
        queueCommandTypes.has(command.type),
    )
    .count()
    .then((count) => count > 0);
}

export async function getOfflineAuditEvents(cacheScope = '') {
  return getCachedAuditLogs(cacheScope);
}

export const offlineStatusEventName = OUTBOX_UPDATED_EVENT;
