import api from '../api/client';
import {
  addPendingCommand,
  addPendingTicket,
  getCachedAdminOverview,
  getCachedAuditLogs,
  getCachedDiscounts,
  getCachedFareMatrix,
  getCachedFleet,
  getCachedQueueSnapshot,
  getCachedTerminals,
  getDeviceId,
  getOfflineSession,
  getPendingTickets,
  getTicketsByQueueNumbers,
  hasPendingQueueCommands,
  offlineSessionAllows,
  saveAdminOverview,
  saveAuditLogs,
  saveDiscounts,
  saveFareMatrix,
  saveFleet,
  saveQueueSnapshot,
  saveTerminals,
  storeTicket,
} from './offlineStore';

const unwrapList = (data) => (Array.isArray(data) ? data : data?.results || []);

function isConnectivityFailure(error) {
  return (typeof navigator !== 'undefined' && !navigator.onLine)
    || !error?.response
    || error.response.status >= 500;
}

async function getTerminalFare(destinationId, terminalId) {
  const terminals = await getCachedTerminals();
  const terminal = terminals.find((record) => Number(record.dbId) === Number(terminalId));
  const route = terminal?.routes.find((record) => Number(record.dbId) === Number(destinationId));
  if (!terminal || !route) throw new Error('Offline fare data is unavailable. Reconnect before issuing this ticket.');
  return { terminal, route };
}

async function calculateOfflineFare({ destinationId, rideType, hasDiscount = false }) {
  const terminals = await getCachedTerminals();
  const terminal = terminals.find((record) =>
    record.routes.some((route) => Number(route.dbId) === Number(destinationId)),
  );
  const route = terminal?.routes.find((record) => Number(record.dbId) === Number(destinationId));
  if (!route) throw new Error('Offline fare data is unavailable. Reconnect to load the current fare.');
  const baseFare = Number(rideType === 'solo' ? route.soloFare : route.sharedFare);
  const totalFare = Number((baseFare * (hasDiscount ? 0.8 : 1)).toFixed(2));
  return {
    trip_type: toRideCode(rideType),
    distance_km: route.distanceKm,
    is_discounted: Boolean(hasDiscount),
    base_fare: totalFare,
    extra_km: 0,
    km_rate: 0,
    distance_charge: 0,
    total_fare: totalFare,
    offline_quote: true,
  };
}

async function createOfflineTicket({
  terminalId,
  destinationId,
  rideType,
  passengerName,
  hasDiscount = false,
  partySize = 1,
  reason = '',
}) {
  const session = await getOfflineSession();
  if (!offlineSessionAllows(session, {
    id: session?.userId,
    username: session?.username,
    role: session?.role,
    is_staff: session?.isStaff,
    is_superuser: session?.isSuperuser,
  })) {
    const error = new Error('Your 8-hour offline administrator session has expired. Reconnect and sign in again.');
    error.code = 'OFFLINE_SESSION_EXPIRED';
    throw error;
  }

  const { terminal, route } = await getTerminalFare(destinationId, terminalId);
  const isSolo = rideType === 'solo' || rideType === 'SPECIAL';
  const tripType = toRideCode(rideType);
  const perPassengerFare = Number(isSolo ? route.soloFare : route.sharedFare);
  const discountedFare = Number((perPassengerFare * (hasDiscount ? 0.8 : 1)).toFixed(2));
  const fare = tripType === 'REGULAR' ? discountedFare * Number(partySize || 1) : discountedFare;
  const id = makeLocalId();
  const queueNumber = `${tripType === 'SPECIAL' ? 'S' : 'R'}-L${id.replaceAll('-', '').slice(0, 16).toUpperCase()}`;
  const createdAt = new Date().toISOString();
  const deviceId = await getDeviceId();
  const qrPayload = JSON.stringify({
    version: 1,
    ticketId: id,
    queueNumber,
    terminal: terminal.name,
    destination: route.name,
    tripType,
    partySize: Number(partySize || 1),
    fare,
    status: 'PENDING_SYNC',
  });
  const localTicket = {
    id,
    terminalId: String(terminalId),
    destinationId: Number(destinationId),
    queueNumber,
    tripType,
    partySize: Number(partySize || 1),
    passengerName: passengerName || '',
    isDiscounted: Boolean(hasDiscount),
    computedFare: fare,
    status: 'WAITING',
    ticketQrToken: `LOCAL-${id}`,
    qrPayload,
    syncStatus: 'pending',
    createdAt,
  };
  const command = {
    id,
    type: 'CREATE_TICKET',
    deviceId,
    actorId: session.userId,
    terminalId: String(terminalId),
    createdAt,
    status: 'pending',
    payload: {
      client_ticket_id: id,
      terminal_id: Number(terminalId),
      destination_id: Number(destinationId),
      trip_type: tripType,
      party_size: Number(partySize || 1),
      passenger_name: passengerName || '',
      has_discount: Boolean(hasDiscount),
      reason,
      local_queue_number: queueNumber,
      quoted_fare: fare,
    },
  };
  const auditEvent = {
    id: `local-${id}`,
    timestamp: new Date(createdAt).toLocaleString(),
    actor: session.username || 'Administrator',
    role: session.role,
    actionType: 'Offline Ticket Issued',
    terminal: terminal.name,
    details: `Created ${queueNumber} for ${route.name}; fare ₱${fare.toFixed(2)}.`,
    reason,
    deviceSig: deviceId,
    syncStatus: 'pending',
  };
  await addPendingTicket({ ticket: localTicket, command, auditEvent });

  return {
    id,
    code: queueNumber,
    bodyNumber: 'Awaiting assignment',
    driverName: '',
    terminal: terminal.name,
    destination: route.name,
    rideType: isSolo ? 'solo' : 'shared',
    hasDiscount: Boolean(hasDiscount),
    fare,
    passenger: passengerName || 'Walk-In Commuter',
    qrPayload,
    status: 'PENDING_SYNC',
    syncStatus: 'pending',
    issuedAt: new Date(createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  };
}

async function withPendingTickets(snapshot, terminalId) {
  const base = snapshot || {
    now_boarding: [],
    upcoming_regular: [],
    upcoming_special: [],
    waiting_regular_count: 0,
    waiting_special_count: 0,
    available_drivers_count: 0,
  };
  const pending = (await getPendingTickets(terminalId)).filter((ticket) => ticket.status === 'WAITING');
  const regular = pending.filter((ticket) => ticket.tripType === 'REGULAR').map((ticket) => ticket.queueNumber);
  const special = pending.filter((ticket) => ticket.tripType === 'SPECIAL').map((ticket) => ticket.queueNumber);
  const upcomingRegular = [...new Set([...(base.upcoming_regular || []), ...regular])];
  const upcomingSpecial = [...new Set([...(base.upcoming_special || []), ...special])];
  return {
    ...base,
    upcoming_regular: upcomingRegular,
    upcoming_special: upcomingSpecial,
    waiting_regular_count: Math.max(Number(base.waiting_regular_count || 0), upcomingRegular.length),
    waiting_special_count: Math.max(Number(base.waiting_special_count || 0), upcomingSpecial.length),
  };
}

function isBrowserOffline() {
  return typeof navigator !== 'undefined' && !navigator.onLine;
}

function makeLocalId() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  const bytes = new Uint8Array(16);
  if (globalThis.crypto?.getRandomValues) globalThis.crypto.getRandomValues(bytes);
  else bytes.forEach((_, index) => { bytes[index] = Math.floor(Math.random() * 256); });
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = [...bytes].map((byte) => byte.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

async function requireOfflineAdministrator() {
  const session = await getOfflineSession();
  if (!offlineSessionAllows(session, {
    role: session?.role,
    is_staff: session?.isStaff,
    is_superuser: session?.isSuperuser,
  })) {
    const error = new Error('Your 8-hour offline administrator session has expired. Reconnect and sign in again.');
    error.code = 'OFFLINE_SESSION_EXPIRED';
    throw error;
  }
  return session;
}

async function getOfflineQueue(terminalId) {
  const snapshot = await getQueueSnapshot(terminalId);
  if (!snapshot?.terminal) {
    throw new Error('No saved queue is available for this terminal. Reconnect and load it before continuing offline.');
  }
  snapshot.now_boarding ||= [];
  snapshot.upcoming_regular ||= [];
  snapshot.upcoming_special ||= [];
  snapshot.drivers_in_queue ||= [];
  return snapshot;
}

function makeDriverQueueEntry(driver) {
  return {
    body_number: String(driver.bodyNumber || '').replace(/^TRICYCLE\s*#?/i, '').trim(),
    plate_number: driver.plateNumber,
    driver_name: driver.driverName,
    rating: 5,
  };
}

async function getFleetRecordByBodyNumber(terminalId, bodyNumber) {
  const bodyDigits = String(bodyNumber || '').replace(/\D/g, '');
  const records = await getCachedFleet();
  return records.find((record) => (
    String(record.terminalDbId) === String(terminalId)
      && String(record.bodyNumber || '').replace(/\D/g, '') === bodyDigits
  ));
}

async function stageOfflineQueueAction({
  terminalId,
  snapshot,
  commandType,
  payload,
  actionType,
  details,
  reason = '',
  ticketUpdates = [],
  fleetUpdates = [],
}) {
  const session = await requireOfflineAdministrator();
  const id = makeLocalId();
  const deviceId = await getDeviceId();
  const terminalName = snapshot?.terminal?.name || (await getCachedTerminals())
    .find((terminal) => String(terminal.dbId) === String(terminalId))?.name || 'Saved Terminal';
  const createdAt = new Date().toISOString();
  const command = {
    id,
    type: commandType,
    deviceId,
    actorId: session.userId,
    terminalId: String(terminalId),
    createdAt,
    status: 'pending',
    payload: { terminal_id: Number(terminalId), ...payload, reason },
  };
  const auditEvent = {
    id: `local-${id}`,
    timestamp: new Date(createdAt).toLocaleString(),
    actor: session.username || 'Administrator',
    role: session.role,
    actionType,
    terminal: terminalName,
    details,
    reason,
    deviceSig: deviceId,
    syncStatus: 'pending',
  };
  await addPendingCommand({
    command,
    auditEvent,
    queueSnapshots: snapshot ? [{ terminalId, snapshot }] : [],
    ticketUpdates,
    fleetUpdates,
  });
  return { id, syncStatus: 'pending' };
}

function subtractWaiting(snapshot, tripType, count) {
  const countKey = tripType === 'SPECIAL' ? 'waiting_special_count' : 'waiting_regular_count';
  snapshot[countKey] = Math.max(0, Number(snapshot[countKey] || 0) - count);
}

async function makeTicketStatusUpdates(terminalId, queueNumbers, status) {
  const tickets = await getTicketsByQueueNumbers(terminalId, queueNumbers);
  return tickets.map((ticket) => ({ ...ticket, status, syncStatus: 'pending' }));
}

async function makeLocalDispatch(terminalId, snapshot, queueNumbers, reason, manualOverride = false) {
  const driver = snapshot.drivers_in_queue[0];
  if (!driver) throw new Error('No saved queued tricycle is available for dispatch.');
  if (!queueNumbers.length) throw new Error('No saved waiting tickets are available for dispatch.');

  const tripType = queueNumbers[0].startsWith('S-') ? 'SPECIAL' : 'REGULAR';
  const dispatchId = `local-${makeLocalId()}`;
  const now = new Date().toISOString();
  const dispatch = {
    id: dispatchId,
    bay_number: 1,
    dispatch_number: `LOCAL-${dispatchId.slice(-8).toUpperCase()}`,
    trip_type: tripType,
    body_number: driver.body_number,
    plate_number: driver.plate_number,
    driver_name: driver.driver_name,
    queue_numbers: queueNumbers,
    dispatched_at: now,
  };
  snapshot.now_boarding = [dispatch, ...snapshot.now_boarding];
  snapshot.drivers_in_queue = snapshot.drivers_in_queue.slice(1);
  snapshot.available_drivers_count = Math.max(0, Number(snapshot.available_drivers_count || 0) - 1);
  const waitingKey = tripType === 'SPECIAL' ? 'upcoming_special' : 'upcoming_regular';
  snapshot[waitingKey] = snapshot[waitingKey].filter((number) => !queueNumbers.includes(number));
  subtractWaiting(snapshot, tripType, queueNumbers.length);

  const fleetRecord = await getFleetRecordByBodyNumber(terminalId, driver.body_number);
  const fleetUpdates = fleetRecord ? [{
    ...fleetRecord,
    backendStatus: 'ASSIGNED',
    fifoPosition: 'Boarding',
    inTerminalQueue: false,
  }] : [];
  const ticketUpdates = await makeTicketStatusUpdates(terminalId, queueNumbers, 'CALLED');
  const result = await stageOfflineQueueAction({
    terminalId,
    snapshot,
    commandType: manualOverride ? 'MANUAL_OVERRIDE_DISPATCH' : 'CALL_NEXT_DISPATCH',
    payload: {
      local_dispatch_id: dispatchId,
      queue_numbers: queueNumbers,
      driver_body_number: driver.body_number,
    },
    actionType: manualOverride ? 'Offline Manual Override' : 'Offline FIFO Dispatch',
    details: `Called ${queueNumbers.join(', ')} to a local bay with tricycle ${driver.body_number}.`,
    reason,
    ticketUpdates,
    fleetUpdates,
  });
  return {
    ...result,
    id: dispatchId,
    dispatch_number: dispatch.dispatch_number,
    trip_type: tripType,
    body_number: driver.body_number,
    queue_numbers: queueNumbers,
  };
}

async function cacheQueueTickets(terminalId, snapshot) {
  const tickets = [
    ...(snapshot.upcoming_regular || []).map((queueNumber) => ({ queueNumber, tripType: 'REGULAR', status: 'WAITING' })),
    ...(snapshot.upcoming_special || []).map((queueNumber) => ({ queueNumber, tripType: 'SPECIAL', status: 'WAITING' })),
    ...(snapshot.now_boarding || []).flatMap((bay) => (bay.queue_numbers || []).map((queueNumber) => ({
      queueNumber,
      tripType: String(queueNumber).startsWith('S-') ? 'SPECIAL' : 'REGULAR',
      status: 'CALLED',
    }))),
  ];
  const savedAt = new Date().toISOString();
  await Promise.all(tickets.map((ticket) => storeTicket({
    id: `server-${terminalId}-${ticket.queueNumber}`,
    terminalId: String(terminalId),
    queueNumber: ticket.queueNumber,
    tripType: ticket.tripType,
    status: ticket.status,
    syncStatus: 'synced',
    createdAt: savedAt,
  })));
}

export function toRideCode(rideType) {
  return rideType === 'solo' || rideType === 'SPECIAL' ? 'SPECIAL' : 'REGULAR';
}

export function normalizeTerminal(record) {
  const routes = (record.destinations || []).map((destination) => ({
    id: String(destination.id),
    dbId: destination.id,
    destination: `${destination.name} (${Number(destination.distance_km).toFixed(1)} km)`,
    name: destination.name,
    distanceKm: Number(destination.distance_km),
    sharedFare: Number(destination.shared_fare),
    soloFare: Number(destination.solo_fare),
  }));
  return {
    id: record.code,
    dbId: record.id,
    code: record.code,
    name: record.name,
    availableTricycles: record.available_drivers_count || 0,
    avgWaitMins: Number(record.average_wait_mins || 0),
    nowServing: record.now_serving || '—',
    routes,
  };
}

export async function getTerminals() {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    const cached = await getCachedTerminals();
    if (cached.length) return cached;
  }
  try {
    const response = await api.get('/terminals/');
    const terminals = unwrapList(response.data).map(normalizeTerminal);
    try { await saveTerminals(terminals); } catch { /* Keep online use working if local storage is unavailable. */ }
    return terminals;
  } catch (error) {
    if (!isConnectivityFailure(error)) throw error;
    const cached = await getCachedTerminals();
    if (cached.length) return cached;
    throw error;
  }
}

export async function getFareMatrix(params = {}) {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    const cached = await getCachedFareMatrix(params.terminal || '');
    if (cached.rows.length) return cached;
  }
  try {
    const response = await api.get('/fares/', { params });
    const data = response.data;
    const result = {
      rows: unwrapList(data).map((row) => ({
        id: row.id,
        zoneName: row.name,
        terminalId: row.terminal_code,
        terminalDbId: row.terminal,
        distanceKm: Number(row.distance_km),
        sharedFare: Number(row.shared_fare),
        soloFare: Number(row.solo_fare),
      })),
      lastPublishedAt: data.last_published_at,
    };
    try { await saveFareMatrix(result.rows, result.lastPublishedAt, params.terminal || ''); } catch { /* Cache is best effort. */ }
    return result;
  } catch (error) {
    if (!isConnectivityFailure(error)) throw error;
    const cached = await getCachedFareMatrix(params.terminal || '');
    if (cached.rows.length) return cached;
    throw error;
  }
}

export async function calculateFare({ destinationId, rideType, hasDiscount = false }) {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return calculateOfflineFare({ destinationId, rideType, hasDiscount });
  }
  try {
    const response = await api.post('/fare/calculate/', {
      destination_id: Number(destinationId),
      trip_type: toRideCode(rideType),
      has_discount: Boolean(hasDiscount),
    });
    return response.data;
  } catch (error) {
    if (!isConnectivityFailure(error)) throw error;
    return calculateOfflineFare({ destinationId, rideType, hasDiscount });
  }
}

export async function createTicket({
  terminalId,
  destinationId,
  rideType,
  passengerName,
  hasDiscount = false,
  partySize = 1,
  reason = '',
  allowOffline = false,
}) {
  if (allowOffline && typeof navigator !== 'undefined' && !navigator.onLine) {
    return createOfflineTicket({ terminalId, destinationId, rideType, passengerName, hasDiscount, partySize, reason });
  }
  let response;
  try {
    response = await api.post('/tickets/', {
      terminal_id: Number(terminalId),
      destination_id: Number(destinationId),
      trip_type: toRideCode(rideType),
      passenger_name: passengerName || '',
      has_discount: Boolean(hasDiscount),
      party_size: partySize,
      reason,
    }, { timeout: allowOffline ? 7000 : 0 });
  } catch (error) {
    if (allowOffline && isConnectivityFailure(error)) {
      return createOfflineTicket({
        terminalId,
        destinationId,
        rideType,
        passengerName,
        hasDiscount,
        partySize,
        reason,
      });
    }
    throw error;
  }
  const ticket = response.data;
  const assigned = ticket.assigned_tricycle;
  const normalizedTicket = {
    id: ticket.id,
    code: ticket.queue_number,
    bodyNumber: assigned?.body_number ? `TRICYCLE #${assigned.body_number}` : 'Awaiting assignment',
    driverName: assigned?.driver_name || '',
    terminal: ticket.terminal_name,
    destination: ticket.destination_name,
    rideType: ticket.trip_type === 'SPECIAL' ? 'solo' : 'shared',
    hasDiscount: ticket.is_discounted,
    partySize: Number(ticket.party_size || 1),
    perPassengerFare: Number(ticket.per_passenger_fare || ticket.computed_fare),
    fare: Number(ticket.computed_fare),
    passenger: ticket.passenger_name || passengerName || 'Walk-In Commuter',
    qrPayload: ticket.ticket_qr_payload || ticket.ticket_qr_token,
    status: ticket.status,
    syncStatus: 'synced',
    issuedAt: new Date(ticket.joined_at).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    }),
  };
  try {
    await storeTicket({
      id: String(ticket.id),
      terminalId: String(terminalId),
      destinationId: Number(destinationId),
      queueNumber: ticket.queue_number,
      tripType: ticket.trip_type,
      partySize: Number(ticket.party_size || 1),
      passengerName: ticket.passenger_name || '',
      computedFare: Number(ticket.computed_fare),
      status: ticket.status,
      syncStatus: 'synced',
      createdAt: ticket.joined_at,
      qrPayload: ticket.ticket_qr_payload || ticket.ticket_qr_token,
    });
  } catch { /* The server ticket remains valid if this device cannot cache it. */ }
  return normalizedTicket;
}

export async function getQueueSnapshot(terminalId) {
  let snapshot;
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    snapshot = await getCachedQueueSnapshot(terminalId);
    return withPendingTickets(snapshot, terminalId);
  }
  const hasLocalQueueChanges = await hasPendingQueueCommands(terminalId).catch(() => false);
  if (hasLocalQueueChanges) {
    snapshot = await getCachedQueueSnapshot(terminalId);
    if (snapshot) return withPendingTickets(snapshot, terminalId);
  }
  try {
    const response = await api.get(`/terminals/${terminalId}/queue/`);
    snapshot = response.data;
    try {
      await saveQueueSnapshot(terminalId, snapshot);
      await cacheQueueTickets(terminalId, snapshot);
    } catch { /* Cache is best effort. */ }
  } catch (error) {
    if (!isConnectivityFailure(error)) throw error;
    snapshot = await getCachedQueueSnapshot(terminalId);
    if (!snapshot && typeof navigator !== 'undefined' && navigator.onLine) throw error;
  }
  return withPendingTickets(snapshot, terminalId);
}

export function normalizeQueueSnapshot(snapshot) {
  return {
    bays: (snapshot.now_boarding || []).map((bay) => ({
      bayNumber: bay.bay_number,
      dispatchId: bay.id,
      dispatchNumber: bay.dispatch_number,
      tricycleNumber: `TRICYCLE #${bay.body_number}`,
      bodyNumber: bay.body_number,
      calledTickets: bay.queue_numbers || [],
      driver: bay.driver_name,
      plate: bay.plate_number,
      isFlashing: false,
    })),
    regularQueue: snapshot.upcoming_regular || [],
    specialQueue: snapshot.upcoming_special || [],
    availableTricycles: snapshot.available_drivers_count || 0,
    waitingRegularCount: snapshot.waiting_regular_count || 0,
    waitingSpecialCount: snapshot.waiting_special_count || 0,
  };
}

function calledTicketSet(board) {
  return new Set(
    (board?.bays || []).flatMap((bay) =>
      (bay.calledTickets || []).map((ticket) => `${bay.dispatchId || bay.bayNumber}:${ticket}`),
    ),
  );
}

export function subscribeToTerminalQueue(terminalId, onUpdate, onError = () => {}) {
  let stopped = false;
  let socket = null;
  let pollInterval = null;
  let connectTimeout = null;
  let previousTickets = new Set();
  let initialized = false;

  const publish = (rawSnapshot) => {
    if (stopped || !rawSnapshot) return;
    const board = normalizeQueueSnapshot(rawSnapshot);
    const nextTickets = calledTicketSet(board);
    const hasNewCall = initialized && [...nextTickets].some((ticket) => !previousTickets.has(ticket));
    previousTickets = nextTickets;
    initialized = true;
    onUpdate(board, { hasNewCall, raw: rawSnapshot });
  };

  const poll = async () => {
    try {
      publish(await getQueueSnapshot(terminalId));
    } catch (error) {
      onError(error);
    }
  };

  const startPolling = () => {
    if (stopped || pollInterval) return;
    poll();
    pollInterval = window.setInterval(poll, 3000);
  };

  const stopPolling = () => {
    if (pollInterval) window.clearInterval(pollInterval);
    pollInterval = null;
  };

  poll();
  try {
    const scheme = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    socket = new WebSocket(`${scheme}//${window.location.host}/ws/terminals/${terminalId}/queue/`);
    connectTimeout = window.setTimeout(() => {
      if (socket?.readyState !== WebSocket.OPEN) startPolling();
    }, 3000);
    socket.onopen = () => {
      window.clearTimeout(connectTimeout);
      stopPolling();
    };
    socket.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        hasPendingQueueCommands(terminalId)
          .then((hasLocalChanges) => {
            if (hasLocalChanges) return getQueueSnapshot(terminalId);
            return message.data || message;
          })
          .then(publish)
          .catch(onError);
      } catch {
        // Ignore malformed events; the next queue update or polling cycle repairs state.
      }
    };
    socket.onerror = () => {
      stopPolling();
      startPolling();
    };
    socket.onclose = () => {
      if (!stopped) startPolling();
    };
  } catch {
    startPolling();
  }

  return () => {
    stopped = true;
    window.clearTimeout(connectTimeout);
    stopPolling();
    if (socket && socket.readyState < WebSocket.CLOSING) socket.close();
  };
}

export const normalizeFleetRecord = (record) => {
  const bodyNumber = String(record.body_number || '');
  const terminalName = record.terminal_name || 'Unassigned Terminal';
  const status = record.is_suspended ? 'Suspended' : 'Active';
  let fifoPosition = 'Off-Terminal (Ready)';
  if (record.is_suspended || record.status === 'PAUSED') fifoPosition = 'Hold (Audit)';
  else if (record.status === 'QUEUED') fifoPosition = `#${record.queue_position || '—'} in Line`;
  else if (record.status === 'ASSIGNED') fifoPosition = 'Boarding';
  else if (record.status === 'ON_TRIP') fifoPosition = 'Off-Terminal (En Route)';
  return {
    id: record.id,
    bodyNumber: `TRICYCLE #${bodyNumber}`,
    bodyNumSort: Number(bodyNumber.match(/\d+/)?.[0] || 0),
    plateNumber: record.plate_number,
    licenseNumber: record.license_number || '',
    driverName: record.driver_name,
    toda: `${terminalName.replace(/\s*Terminal\s*$/i, '')} TODA`,
    terminalId: record.terminal_code,
    terminalDbId: record.terminal,
    franchiseStatus: status,
    fifoPosition,
    inTerminalQueue: record.status === 'QUEUED' && !record.is_suspended,
    tripsToday: record.trips_today || 0,
    grossTally: Number(record.gross_tally || 0),
    complianceScore: record.is_suspended ? 0 : 100,
    recentTrips: record.recent_trips || [],
    backendStatus: record.status,
    activeDispatchId: record.active_dispatch_id || null,
    isSuspended: record.is_suspended,
  };
};

export async function getFleet(params = {}) {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    const cached = await getCachedFleet(params.terminal || '');
    if (cached.length) return cached;
  }
  try {
    const response = await api.get('/fleet/', { params });
    const rows = unwrapList(response.data).map(normalizeFleetRecord);
    try { await saveFleet(rows); } catch { /* Cache is best effort. */ }
    return rows;
  } catch (error) {
    if (!isConnectivityFailure(error)) throw error;
    const cached = await getCachedFleet(params.terminal || '');
    if (cached.length) return cached;
    throw error;
  }
}

export async function registerFleet(payload) {
  const response = await api.post('/fleet/', {
    body_number: payload.bodyNumber.replace(/\D/g, ''),
    plate_number: payload.plateNumber,
    driver_name: payload.driverName,
    terminal_id: Number(payload.terminalId),
    license_number: payload.licenseNumber || '',
  });
  return normalizeFleetRecord(response.data);
}

export async function updateDriverProfile(profileId, payload) {
  if (isBrowserOffline()) throw new Error('Reconnect to edit driver profiles.');
  const response = await api.patch(`/fleet/${profileId}/`, {
    body_number: payload.bodyNumber.replace(/\D/g, ''),
    plate_number: payload.plateNumber,
    driver_name: payload.driverName,
    terminal: Number(payload.terminalId),
    license_number: payload.licenseNumber || '',
  });
  return normalizeFleetRecord(response.data);
}

export async function deleteDriverProfile(profileId) {
  if (isBrowserOffline()) throw new Error('Reconnect to delete driver profiles.');
  await api.delete(`/fleet/${profileId}/`);
}

export async function updateFleet(profileId, action, reason = '') {
  if (isBrowserOffline()) {
    const record = (await getCachedFleet()).find((row) => String(row.id) === String(profileId));
    if (!record) throw new Error('This tricycle is not available in the saved fleet data.');
    const terminalId = record.terminalDbId;
    let snapshot = null;
    if (terminalId) {
      try {
        snapshot = await getOfflineQueue(terminalId);
      } catch (error) {
        if (action === 'checkin') throw error;
      }
    }

    const fleetUpdate = { ...record };
    const bodyNumber = String(record.bodyNumber || '').replace(/^TRICYCLE\s*#?/i, '').trim();
    if (action === 'checkin') {
      if (record.isSuspended) throw new Error('A suspended tricycle cannot check in.');
      if (!snapshot) throw new Error('No saved terminal queue is available for check-in.');
      if (!snapshot.drivers_in_queue.some((driver) => String(driver.body_number) === bodyNumber)) {
        snapshot.drivers_in_queue.push(makeDriverQueueEntry(record));
        snapshot.available_drivers_count = Number(snapshot.available_drivers_count || 0) + 1;
      }
      fleetUpdate.backendStatus = 'QUEUED';
      fleetUpdate.fifoPosition = `#${snapshot.drivers_in_queue.length} in Line`;
      fleetUpdate.inTerminalQueue = true;
    } else if (action === 'suspend') {
      if (snapshot) {
        const oldCount = snapshot.drivers_in_queue.length;
        snapshot.drivers_in_queue = snapshot.drivers_in_queue.filter(
          (driver) => String(driver.body_number) !== bodyNumber,
        );
        snapshot.available_drivers_count = Math.max(
          0,
          Number(snapshot.available_drivers_count || 0) - (oldCount - snapshot.drivers_in_queue.length),
        );
      }
      fleetUpdate.isSuspended = true;
      fleetUpdate.franchiseStatus = 'Suspended';
      fleetUpdate.backendStatus = 'PAUSED';
      fleetUpdate.fifoPosition = 'Hold (Audit)';
      fleetUpdate.inTerminalQueue = false;
    } else if (action === 'reinstate') {
      fleetUpdate.isSuspended = false;
      fleetUpdate.franchiseStatus = 'Active';
      if (fleetUpdate.backendStatus === 'PAUSED') {
        fleetUpdate.backendStatus = 'OFFLINE';
        fleetUpdate.fifoPosition = 'Off-Terminal (Ready)';
      }
    } else {
      throw new Error('This fleet action is not available offline.');
    }

    const result = await stageOfflineQueueAction({
      terminalId: terminalId || '',
      snapshot,
      commandType: 'UPDATE_FLEET',
      payload: { profile_id: profileId, action },
      actionType: action === 'checkin' ? 'Offline Driver Check-In' : action === 'suspend' ? 'Offline Driver Suspension' : 'Offline Driver Reinstatement',
      details: `${record.bodyNumber} marked ${action === 'checkin' ? 'checked in' : action === 'suspend' ? 'suspended' : 'active'} locally.`,
      reason,
      fleetUpdates: [fleetUpdate],
    });
    return { ...fleetUpdate, syncStatus: result.syncStatus };
  }
  if (action === 'suspend') {
    const response = await api.patch(`/fleet/${profileId}/`, { is_suspended: true, reason });
    return normalizeFleetRecord(response.data);
  }
  if (action === 'reinstate') {
    const response = await api.patch(`/fleet/${profileId}/`, { is_suspended: false, reason });
    return normalizeFleetRecord(response.data);
  }
  const response = await api.patch('/fleet/', { ids: [profileId], action: 'checkin', reason });
  if (!response.data[0]) throw new Error('The driver could not be checked in.');
  return normalizeFleetRecord(response.data[0]);
}

export function batchFleetAction(ids, action, reason = '') {
  if (isBrowserOffline()) {
    return ids.reduce(
      (promise, id) => promise.then(async (records) => [...records, await updateFleet(id, action, reason)]),
      Promise.resolve([]),
    );
  }
  return api.patch('/fleet/', { ids, action, reason }).then((response) => response.data.map(normalizeFleetRecord));
}

const discountLabel = (value) => ({
  STUDENT: 'Student ID',
  SENIOR: 'Senior Citizen OSCA ID',
  PWD: 'PWD ID',
}[value] || value);

const normalizeDiscount = (record) => ({
  id: record.id,
  ticketNumber: 'ACCOUNT',
  passengerName: record.passenger_name,
  category: discountLabel(record.category),
  lawRef: record.category === 'STUDENT' ? 'RA 11314' : record.category === 'SENIOR' ? 'RA 9994' : 'RA 10754',
  idReference: record.id_reference,
  schoolOrIssuer: record.id_image_url ? 'Uploaded government or school ID' : 'No ID image attached',
  registrySeal: record.id_image_url ? 'Image available for manual review' : 'Manual verification required',
  idImageUrl: record.id_image_url,
  validUntil: 'Review submitted',
  terminal: 'Account verification',
  route: '—',
  regularFare: 0,
  discountedFare: 0,
  submittedAt: record.submitted_at ? new Date(record.submitted_at).toLocaleString() : '—',
  status: record.review_status === 'APPROVED' ? 'Approved' : record.review_status === 'REJECTED' ? 'Rejected' : 'Pending',
});

export async function getDiscounts(status) {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    const cached = await getCachedDiscounts(status || '');
    if (cached.length) return cached;
  }
  try {
    const response = await api.get('/discounts/', { params: status && status !== 'All' ? { status: status.toUpperCase() } : {} });
    const rows = unwrapList(response.data).map(normalizeDiscount);
    try { await saveDiscounts(rows); } catch { /* Cache is best effort. */ }
    return rows;
  } catch (error) {
    if (!isConnectivityFailure(error)) throw error;
    const cached = await getCachedDiscounts(status || '');
    if (cached.length) return cached;
    throw error;
  }
}

export function decideDiscount(id, decision, reason = '') {
  const endpoint = decision === 'Approved' ? 'approve' : 'reject';
  return api.post(`/discounts/${id}/${endpoint}/`, { reason }).then((response) => normalizeDiscount(response.data));
}

export function batchApproveDiscounts(ids = [], reason = '') {
  return api.post('/discounts/batch-approve/', { ids, reason }).then((response) => response.data);
}

export function updateFareMatrix(rows) {
  const changes = rows.map((row) => ({
    id: row.id,
    distance_km: Number(row.distanceKm),
    shared_fare: Number(row.sharedFare),
    solo_fare: Number(row.soloFare),
  }));
  return api.patch('/fares/', changes).then((response) => response.data);
}

export async function createFareZone(row) {
  const response = await api.post('/fares/', {
    terminal_id: Number(row.terminalDbId),
    name: row.zoneName,
    distance_km: Number(row.distanceKm),
    shared_fare: Number(row.sharedFare),
    solo_fare: Number(row.soloFare),
  });
  return response.data;
}

export function publishFareMatrix(reason = '') {
  return api.post('/fares/publish/', { reason }).then((response) => response.data);
}

export async function getAuditLogs(params = {}) {
  const cacheScope = params.terminal || '';
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    const cached = await getCachedAuditLogs(cacheScope);
    if (cached.length) return cached;
  }
  try {
    const response = await api.get('/audit-logs/', { params });
    const rows = unwrapList(response.data).map((entry) => ({
      id: entry.id,
      timestamp: new Date(entry.created_at).toLocaleString(),
      actor: entry.actor_name,
      role: entry.actor_role,
      actionType: entry.action_type,
      terminal: entry.terminal_name || 'All Terminals',
      details: entry.details,
      reason: entry.reason,
      deviceSig: entry.device_signature,
    }));
    try { await saveAuditLogs(rows, cacheScope); } catch { /* Cache is best effort. */ }
    return rows;
  } catch (error) {
    if (!isConnectivityFailure(error)) throw error;
    const cached = await getCachedAuditLogs(cacheScope);
    if (cached.length) return cached;
    throw error;
  }
}

export async function exportAuditLogs(params = {}) {
  const response = await api.get('/audit-logs/export/', { params, responseType: 'blob' });
  const url = URL.createObjectURL(response.data);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'pilago-audit-logs.csv';
  link.click();
  URL.revokeObjectURL(url);
}

export function callNextDispatch(terminalId, reason = '') {
  if (isBrowserOffline()) {
    return (async () => {
      const snapshot = await getOfflineQueue(terminalId);
      let queueNumbers;
      if (snapshot.upcoming_special.length) {
        queueNumbers = [snapshot.upcoming_special[0]];
      } else {
        const capacity = Number(snapshot.terminal.regular_capacity || 4);
        queueNumbers = snapshot.upcoming_regular.slice(0, Math.max(1, capacity));
      }
      return makeLocalDispatch(terminalId, snapshot, queueNumbers, reason || 'Offline Call Next action.');
    })();
  }
  return api.post('/dispatch/call-next/', { terminal_id: Number(terminalId), reason }).then((response) => response.data);
}

export async function departDispatch(dispatchId, terminalId = '') {
  if (isBrowserOffline()) {
    if (!terminalId) throw new Error('Select the terminal for this saved dispatch before marking it departed.');
    const snapshot = await getOfflineQueue(terminalId);
    const dispatch = snapshot.now_boarding.find((bay) => String(bay.id) === String(dispatchId));
    if (!dispatch) throw new Error('This dispatch is not present in the saved terminal queue.');
    snapshot.now_boarding = snapshot.now_boarding.filter((bay) => String(bay.id) !== String(dispatchId));
    const ticketUpdates = await makeTicketStatusUpdates(terminalId, dispatch.queue_numbers || [], 'IN_TRANSIT');
    const fleetRecord = await getFleetRecordByBodyNumber(terminalId, dispatch.body_number);
    const fleetUpdates = fleetRecord ? [{
      ...fleetRecord,
      backendStatus: 'ON_TRIP',
      fifoPosition: 'Off-Terminal (En Route)',
      inTerminalQueue: false,
    }] : [];
    const result = await stageOfflineQueueAction({
      terminalId,
      snapshot,
      commandType: 'MARK_DEPARTED',
      payload: { dispatch_id: dispatchId, local_dispatch_id: String(dispatchId).startsWith('local-') ? dispatchId : null },
      actionType: 'Offline Trip Departed',
      details: `${dispatch.body_number} departed with ${(dispatch.queue_numbers || []).join(', ')}.`,
      ticketUpdates,
      fleetUpdates,
    });
    return { status: 'departed', dispatch_id: dispatchId, syncStatus: result.syncStatus };
  }
  return api.post(`/dispatch/${dispatchId}/depart/`).then((response) => response.data);
}

export async function completeDispatch(dispatchId) {
  if (isBrowserOffline()) throw new Error('Reconnect to complete this trip.');
  const response = await api.post(`/dispatch/${dispatchId}/complete/`);
  return response.data;
}

export function manualOverrideDispatch({ terminalId, ticketCode, reason }) {
  if (isBrowserOffline()) {
    return (async () => {
      const snapshot = await getOfflineQueue(terminalId);
      const normalizedCode = ticketCode.trim().toUpperCase();
      const isSpecial = normalizedCode.startsWith('S-');
      const queue = isSpecial ? snapshot.upcoming_special : snapshot.upcoming_regular;
      if (!queue.includes(normalizedCode)) throw new Error('That ticket is not in the saved waiting queue.');
      return makeLocalDispatch(terminalId, snapshot, [normalizedCode], reason, true);
    })();
  }
  return api.post('/dispatch/manual-override/', {
    terminal_id: Number(terminalId),
    ticket_code: ticketCode,
    reason,
  }).then((response) => response.data);
}

export function promoteTicket(terminalId, queueNumber, reason = '') {
  if (isBrowserOffline()) {
    return (async () => {
      const snapshot = await getOfflineQueue(terminalId);
      const number = queueNumber.toUpperCase();
      const queue = number.startsWith('S-') ? snapshot.upcoming_special : snapshot.upcoming_regular;
      const index = queue.indexOf(number);
      if (index === -1) throw new Error('That ticket is not in the saved waiting queue.');
      if (index === 0) return { status: 'already_first', syncStatus: 'synced' };
      [queue[index - 1], queue[index]] = [queue[index], queue[index - 1]];
      const result = await stageOfflineQueueAction({
        terminalId,
        snapshot,
        commandType: 'PROMOTE_TICKET',
        payload: { queue_number: number },
        actionType: 'Offline Queue Promotion',
        details: `Promoted ${number} one position in the local queue.`,
        reason,
      });
      return { status: 'promoted', queue_number: number, syncStatus: result.syncStatus };
    })();
  }
  return api.post('/tickets/promote/', { terminal_id: Number(terminalId), queue_number: queueNumber, reason });
}

export function removeTicket(terminalId, queueNumber, reason = '') {
  if (isBrowserOffline()) {
    return (async () => {
      const snapshot = await getOfflineQueue(terminalId);
      const number = queueNumber.toUpperCase();
      const isSpecial = number.startsWith('S-');
      const queue = isSpecial ? snapshot.upcoming_special : snapshot.upcoming_regular;
      if (!queue.includes(number)) throw new Error('That ticket is not in the saved waiting queue.');
      snapshot[isSpecial ? 'upcoming_special' : 'upcoming_regular'] = queue.filter((item) => item !== number);
      subtractWaiting(snapshot, isSpecial ? 'SPECIAL' : 'REGULAR', 1);
      const ticketUpdates = await makeTicketStatusUpdates(terminalId, [number], 'CANCELLED');
      const result = await stageOfflineQueueAction({
        terminalId,
        snapshot,
        commandType: 'REMOVE_TICKET',
        payload: { queue_number: number },
        actionType: 'Offline Queue Removal',
        details: `Removed ${number} from the local waiting queue.`,
        reason,
        ticketUpdates,
      });
      return { status: 'removed', queue_number: number, syncStatus: result.syncStatus };
    })();
  }
  return api.post('/tickets/remove/', { terminal_id: Number(terminalId), queue_number: queueNumber, reason });
}

export async function getAdminOverview(terminalCode = '') {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    const cached = await getCachedAdminOverview(terminalCode);
    if (cached) return cached;
  }
  try {
    const response = await api.get('/admin/overview/', { params: terminalCode ? { terminal: terminalCode } : {} });
    try { await saveAdminOverview(terminalCode, response.data); } catch { /* Cache is best effort. */ }
    return response.data;
  } catch (error) {
    if (!isConnectivityFailure(error)) throw error;
    const cached = await getCachedAdminOverview(terminalCode);
    if (cached) return cached;
    throw error;
  }
}

export function playTerminalChime() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    [
      { freq: 659.25, delay: 0, duration: 0.35 },
      { freq: 523.25, delay: 0.26, duration: 0.5 },
    ].forEach(({ freq, delay, duration }) => {
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(freq, ctx.currentTime + delay);
      gain.gain.setValueAtTime(0.001, ctx.currentTime + delay);
      gain.gain.exponentialRampToValueAtTime(0.16, ctx.currentTime + delay + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + delay + duration);
      oscillator.connect(gain);
      gain.connect(ctx.destination);
      oscillator.start(ctx.currentTime + delay);
      oscillator.stop(ctx.currentTime + delay + duration + 0.05);
    });
  } catch {
    // Browser autoplay restrictions can block sound; queue updates still arrive.
  }
}
