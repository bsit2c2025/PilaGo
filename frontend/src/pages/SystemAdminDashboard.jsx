import React, { useState, useEffect, useCallback } from 'react';
import {
  Users,
  Bike,
  ShieldCheck,
  Tv,
  CheckCircle2,
  MapPin,
  X,
  Sun,
  Moon,
  LayoutDashboard,
  BadgeCheck,
  FileSpreadsheet,
  History,
  Search,
  Plus,
  Download,
  Check,
  Ban,
  Activity,
  AlertTriangle,
  ExternalLink,
  SlidersHorizontal,
  UserCheck,
  Clock,
  Eye,
  ArrowUp,
  ArrowUpDown,
  CheckSquare,
  Square,
  Ticket,
  ShieldAlert,
  LogOut,
  Pencil,
  Trash2,
} from 'lucide-react';

import { PilaGoLogoLockup } from '../components/brand/PilaGoLogos';
import OfflineStatusIndicator from '../components/common/OfflineStatusIndicator';
import { useAuth } from '../context/AuthContext';
import {
  getFleet,
  registerFleet,
  updateFleet,
  batchFleetAction,
  getDiscounts,
  decideDiscount,
  batchApproveDiscounts,
  getFareMatrix,
  updateFareMatrix,
  createFareZone,
  publishFareMatrix,
  getAuditLogs,
  exportAuditLogs,
  callNextDispatch,
  departDispatch,
  manualOverrideDispatch,
  promoteTicket,
  removeTicket,
  getQueueSnapshot,
  subscribeToTerminalQueue,
  getAdminOverview,
  completeDispatch,
  createTicket,
  normalizeQueueSnapshot,
  playTerminalChime,
  updateDriverProfile,
  deleteDriverProfile,
} from '../services/api';

const EMPTY_HOURLY_METRIC = { hour: '—', dispatches: 0, revenue: 0 };

export default function SystemAdminDashboard({
  theme,
  setTheme,
  boardState,
  setBoardState,
  terminals = [],
  selectedTerminalId = '',
  onOpenPublicPortal,
  onOpenTVBoard,
}) {
  const { logout } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedTerminal, setSelectedTerminal] = useState('all');
  const [toastMsg, setToastMsg] = useState('');
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(true);
  const [adminBays, setAdminBays] = useState([]);
  const [fleet, setFleet] = useState([]);
  const [fleetSearch, setFleetSearch] = useState('');
  const [fleetStatusFilter, setFleetStatusFilter] = useState('All');
  const [fleetSort, setFleetSort] = useState({
    key: 'bodyNumSort',
    dir: 'asc',
  });
  const [selectedFleetIds, setSelectedFleetIds] = useState([]);
  const [inspectedDriver, setInspectedDriver] = useState(null);
  const [discountRequests, setDiscountRequests] = useState([]);
  const [discountFilter, setDiscountFilter] = useState('All');
  const [fareMatrix, setFareMatrix] = useState([]);
  const [lastPublishedAt, setLastPublishedAt] = useState('');
  const [auditLogs, setAuditLogs] = useState([]);
  const [auditFilter, setAuditFilter] = useState('All');
  const [overview, setOverview] = useState({});
  const [adminHours, setAdminHours] = useState([]);
  const [adminModal, setAdminModal] = useState(null);
  const [overrideTargetBay, setOverrideTargetBay] = useState(1);
  const [overrideReason, setOverrideReason] = useState('');
  const [overrideTicketCode, setOverrideTicketCode] = useState('');
  const [newTrikeBody, setNewTrikeBody] = useState('');
  const [newTrikePlate, setNewTrikePlate] = useState('');
  const [newTrikeDriver, setNewTrikeDriver] = useState('');
  const [newTrikeLicense, setNewTrikeLicense] = useState('');
  const [newTrikeTerminal, setNewTrikeTerminal] = useState('');
  const [editingDriverId, setEditingDriverId] = useState(null);
  const [newZoneName, setNewZoneName] = useState('');
  const [newZoneTerminal, setNewZoneTerminal] = useState('');
  const [newZoneDistance, setNewZoneDistance] = useState('2.5');
  const [newZoneShared, setNewZoneShared] = useState('18');
  const [newZoneSolo, setNewZoneSolo] = useState('55');
  const [hoveredHourIndex, setHoveredHourIndex] = useState(3);
  const [chartMetric, setChartMetric] = useState('dispatches');
  const [walkUpOpen, setWalkUpOpen] = useState(false);
  const [walkUpRideType, setWalkUpRideType] = useState('shared');
  const [walkUpDiscount, setWalkUpDiscount] = useState(false);
  const [walkUpNote, setWalkUpNote] = useState('');
  const [walkUpPartySize, setWalkUpPartySize] = useState(1);
  const [walkUpDestinationId, setWalkUpDestinationId] = useState('');

  const adminTerminalOptions = [
    { id: 'all', name: 'All Terminals (City-wide)', dbId: null, routes: [] },
    ...terminals.map((terminal) => ({
      id: terminal.id,
      name: terminal.name,
      dbId: terminal.dbId,
      routes: terminal.routes,
    })),
  ];
  const terminalTarget = terminals.find(
    (item) =>
      item.id ===
      (selectedTerminal === 'all' ? selectedTerminalId : selectedTerminal),
  );
  const currentTerminalObj =
    adminTerminalOptions.find((item) => item.id === selectedTerminal) ||
    adminTerminalOptions[0];
  const walkUpTerminal =
    terminals.find(
      (item) =>
        item.id ===
        (selectedTerminal === 'all' ? selectedTerminalId : selectedTerminal),
    ) || terminals[0];
  const walkUpDestination =
    walkUpTerminal?.routes.find((route) => route.id === walkUpDestinationId) ||
    walkUpTerminal?.routes[0];

  const showToast = useCallback((message) => {
    setToastMsg(message);
    window.setTimeout(() => {
      setToastMsg((current) => (current === message ? '' : current));
    }, 3600);
  }, []);

  const refreshData = useCallback(async () => {
    setLoading(true);
    try {
      const terminalFilter = selectedTerminal === 'all' ? '' : selectedTerminal;
      const params = terminalFilter ? { terminal: terminalFilter } : {};
      const [fleetRows, discountRows, fareData, auditRows, overviewData] =
        await Promise.all([
          getFleet(params),
          getDiscounts(),
          getFareMatrix(params),
          getAuditLogs(params),
          getAdminOverview(terminalFilter),
        ]);
      setFleet(fleetRows);
      setDiscountRequests(discountRows);
      setFareMatrix(fareData.rows);
      setLastPublishedAt(
        fareData.lastPublishedAt
          ? new Date(fareData.lastPublishedAt).toLocaleString()
          : '',
      );
      setAuditLogs(auditRows);
      setOverview(overviewData);
      const hours = overviewData.hourly_metrics || [];
      setAdminHours(
        hours.length
          ? hours
          : Array.from({ length: 8 }, (_, index) => ({
              hour: String(index + 5).padStart(2, '0') + ' AM',
              dispatches: 0,
              revenue: 0,
            })),
      );
      setApiError('');
    } catch (error) {
      const message =
        error.response?.data?.detail ||
        error.response?.data?.error ||
        'Could not load operations data from Django.';
      setApiError(message);
      showToast(message);
    } finally {
      setLoading(false);
    }
  }, [selectedTerminal, showToast]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  useEffect(() => {
    if (terminals.length) {
      if (
        !newTrikeTerminal ||
        !terminals.some((terminal) => terminal.id === newTrikeTerminal)
      ) {
        setNewTrikeTerminal(terminals[0].id);
      }
      if (
        !newZoneTerminal ||
        !terminals.some((terminal) => terminal.id === newZoneTerminal)
      ) {
        setNewZoneTerminal(terminals[0].id);
      }
      const target =
        terminals.find(
          (terminal) =>
            terminal.id ===
            (selectedTerminal === 'all'
              ? selectedTerminalId
              : selectedTerminal),
        ) || terminals[0];
      if (!target?.routes.some((route) => route.id === walkUpDestinationId)) {
        setWalkUpDestinationId(target?.routes[0]?.id || '');
      }
    }
  }, [
    terminals,
    newTrikeTerminal,
    newZoneTerminal,
    walkUpDestinationId,
    selectedTerminal,
    selectedTerminalId,
  ]);

  useEffect(() => {
    const targetTerminals =
      selectedTerminal === 'all'
        ? terminals
        : terminals.filter((terminal) => terminal.id === selectedTerminal);
    const unsubscribers = targetTerminals.map((terminal) =>
      subscribeToTerminalQueue(
        terminal.dbId,
        (snapshot, event) => {
          if (event.hasNewCall) playTerminalChime();
          const rows = snapshot.bays.map((bay, index) => ({
            bayNumber: index + 1,
            dispatchId: bay.dispatchId,
            terminalId: terminal.id,
            terminalDbId: terminal.dbId,
            tricycleNumber: bay.tricycleNumber,
            driverName: bay.driver,
            plate: bay.plate,
            ticket: bay.calledTickets.join(', '),
            rideType: bay.calledTickets[0]?.startsWith('S-')
              ? 'Special Solo'
              : 'Regular Shared',
            terminal: terminal.name,
            status: 'Boarding',
          }));
          setAdminBays((previous) =>
            [
              ...previous.filter((bay) => bay.terminalId !== terminal.id),
              ...rows,
            ]
              .sort(
                (left, right) =>
                  left.terminal.localeCompare(right.terminal) ||
                  left.bayNumber - right.bayNumber,
              )
              .map((bay, index) => ({ ...bay, bayNumber: index + 1 })),
          );
          if (terminal.id === selectedTerminalId) setBoardState(snapshot);
        },
        (error) =>
          setApiError(
            error.response?.data?.detail ||
              'Live dispatch sync is reconnecting.',
          ),
      ),
    );
    return () => unsubscribers.forEach((unsubscribe) => unsubscribe());
  }, [selectedTerminal, selectedTerminalId, terminals, setBoardState]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setAdminModal(null);
        setEditingDriverId(null);
        setInspectedDriver(null);
        setWalkUpOpen(false);
      }
      const tagName = event.target?.tagName || '';
      const isEditable =
        ['INPUT', 'TEXTAREA', 'SELECT'].includes(tagName) ||
        event.target?.isContentEditable;
      if (event.altKey && !isEditable) {
        const tabMap = {
          1: 'overview',
          2: 'fleet',
          3: 'discounts',
          4: 'fares',
          5: 'audit',
        };
        if (tabMap[event.key]) {
          event.preventDefault();
          setActiveTab(tabMap[event.key]);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const activeTricyclesCount = overview.active_tricycles || 0;
  const queuedTricyclesCount = overview.queued_tricycles || 0;
  const pendingDiscountsCount =
    overview.pending_discounts ||
    discountRequests.filter((item) => item.status === 'Pending').length;
  const approvedDiscountsCount =
    overview.approved_discounts ||
    discountRequests.filter((item) => item.status === 'Approved').length;
  const passengersServedCount = overview.passengers_served || 0;
  const HOURLY_METRICS = adminHours;
  const activeTerminalDbId = terminalTarget?.dbId || walkUpTerminal?.dbId;

  const handleIssueWalkUpTicket = async (event) => {
    event.preventDefault();
    if (!walkUpTerminal?.dbId || !walkUpDestination?.dbId) {
      showToast(
        'Select an active terminal with a destination before issuing a ticket.',
      );
      return;
    }
    try {
      const ticket = await createTicket({
        terminalId: walkUpTerminal.dbId,
        destinationId: walkUpDestination.dbId,
        rideType: walkUpRideType,
        passengerName: walkUpNote.trim(),
        hasDiscount: walkUpDiscount,
        partySize: walkUpPartySize,
        reason: walkUpNote.trim(),
        allowOffline: true,
      });
      setWalkUpNote('');
      setWalkUpDiscount(false);
      setWalkUpPartySize(1);
      setWalkUpOpen(false);
      showToast(
        ticket.syncStatus === 'pending'
          ? `Walk-up Ticket ${ticket.code} was saved on this device and is pending sync.`
          : 'Walk-up Ticket ' + ticket.code + ' was added to the live queue.',
      );
      await refreshData();
    } catch (error) {
      const message =
        error.response?.data?.error ||
        error.response?.data?.detail ||
        error.message ||
        'Walk-up ticket could not be issued.';
      setApiError(message);
      showToast(message);
    }
  };

  const refreshSelectedBoard = async () => {
    if (!activeTerminalDbId) return;
    try {
      const snapshot = await getQueueSnapshot(activeTerminalDbId);
      setBoardState(normalizeQueueSnapshot(snapshot));
    } catch (error) {
      setApiError(
        error.response?.data?.detail ||
          'Could not refresh the selected terminal queue.',
      );
    }
  };

  const handlePromoteTicket = async (queueType, index) => {
    const key = queueType === 'solo' ? 'specialQueue' : 'regularQueue';
    const ticketCode = boardState[key][index];
    if (!ticketCode || !activeTerminalDbId) return;
    try {
      const result = await promoteTicket(
        activeTerminalDbId,
        ticketCode,
        'Dispatcher promoted the ticket one position.',
      );
      await refreshSelectedBoard();
      await refreshData();
      showToast(
        result.data?.syncStatus === 'pending' || result.syncStatus === 'pending'
          ? 'Ticket ' + ticketCode + ' moved locally; pending sync.'
          : 'Ticket ' + ticketCode + ' moved up one position.',
      );
    } catch (error) {
      showToast(error.response?.data?.error || 'Ticket could not be promoted.');
    }
  };

  const handleRemoveQueueTicket = async (queueType, index) => {
    const key = queueType === 'solo' ? 'specialQueue' : 'regularQueue';
    const ticketCode = boardState[key][index];
    if (!ticketCode || !activeTerminalDbId) return;
    try {
      const result = await removeTicket(
        activeTerminalDbId,
        ticketCode,
        'Dispatcher removed a no-show ticket.',
      );
      await refreshSelectedBoard();
      await refreshData();
      showToast(
        result.data?.syncStatus === 'pending' || result.syncStatus === 'pending'
          ? 'Ticket ' + ticketCode + ' removed locally; pending sync.'
          : 'Ticket ' + ticketCode + ' was removed from the queue.',
      );
    } catch (error) {
      showToast(error.response?.data?.error || 'Ticket could not be removed.');
    }
  };

  const handleAdminCallNext = async (bayNumber) => {
    const bay = adminBays.find((item) => item.bayNumber === bayNumber);
    const terminalId = bay?.terminalDbId || activeTerminalDbId;
    if (!terminalId) return;
    try {
      const dispatch = await callNextDispatch(terminalId);
      await refreshSelectedBoard();
      await refreshData();
      showToast(
        dispatch.syncStatus === 'pending'
          ? 'Ticket ' +
              (dispatch.queue_numbers || []).join(', ') +
              ' called locally; pending sync.'
          : 'Ticket ' +
              (dispatch.queue_numbers || []).join(', ') +
              ' called to a live bay.',
      );
    } catch (error) {
      showToast(
        error.response?.data?.error ||
          error.response?.data?.detail ||
          'No waiting tickets or queued tricycles are available.',
      );
    }
  };

  const handleMarkDeparted = async (bayNumber) => {
    const bay = adminBays.find((item) => item.bayNumber === bayNumber);
    if (!bay?.dispatchId) return;
    try {
      const result = await departDispatch(bay.dispatchId, bay.terminalDbId);
      await refreshSelectedBoard();
      await refreshData();
      showToast(
        result.syncStatus === 'pending'
          ? bay.tricycleNumber + ' marked departed locally; pending sync.'
          : bay.tricycleNumber + ' marked departed from Bay ' + bayNumber + '.',
      );
    } catch (error) {
      showToast(
        error.response?.data?.error || 'Dispatch could not be marked departed.',
      );
    }
  };

  const handleSubmitOverride = async (event) => {
    event.preventDefault();
    if (!overrideReason.trim() || !activeTerminalDbId) return;
    try {
      const result = await manualOverrideDispatch({
        terminalId: activeTerminalDbId,
        ticketCode: overrideTicketCode.trim().toUpperCase(),
        reason: overrideReason.trim(),
      });
      setAdminModal(null);
      setOverrideReason('');
      await refreshSelectedBoard();
      await refreshData();
      const ticketCode =
        result.ticket_code || (result.queue_numbers || []).join(', ');
      showToast(
        result.syncStatus === 'pending'
          ? 'Manual override for Ticket ' +
              ticketCode +
              ' saved locally; pending sync.'
          : 'Manual override assigned Ticket ' +
              ticketCode +
              ' to Tricycle #' +
              result.body_number +
              '.',
      );
    } catch (error) {
      showToast(
        error.response?.data?.error ||
          error.response?.data?.detail ||
          'Override could not be dispatched.',
      );
    }
  };

  const handleCheckInTricycleToQueue = async (driver) => {
    if (driver.franchiseStatus !== 'Active') {
      showToast(
        'Cannot check in ' + driver.bodyNumber + ': franchise is suspended.',
      );
      return;
    }
    if (driver.inTerminalQueue) {
      showToast(
        driver.bodyNumber +
          ' is already checked in (' +
          driver.fifoPosition +
          ').',
      );
      return;
    }
    try {
      const result = await updateFleet(driver.id, 'checkin');
      await refreshData();
      showToast(
        result.syncStatus === 'pending'
          ? driver.bodyNumber + ' checked in locally; pending sync.'
          : driver.bodyNumber + ' checked in to the FIFO line.',
      );
    } catch (error) {
      showToast(
        error.response?.data?.error || 'Driver could not be checked in.',
      );
    }
  };

  const handleToggleDriverSuspension = async (driver) => {
    const action =
      driver.franchiseStatus === 'Active' ? 'suspend' : 'reinstate';
    try {
      const result = await updateFleet(driver.id, action);
      await refreshData();
      showToast(
        result.syncStatus === 'pending'
          ? driver.bodyNumber + ' status saved locally; pending sync.'
          : driver.bodyNumber +
              ' is now ' +
              (action === 'suspend' ? 'Suspended' : 'Active') +
              '.',
      );
    } catch (error) {
      showToast(
        error.response?.data?.error || 'Fleet status could not be changed.',
      );
    }
  };

  const handleBulkFleetAction = async (actionType) => {
    if (!selectedFleetIds.length) return;
    try {
      const results = await batchFleetAction(selectedFleetIds, actionType);
      setSelectedFleetIds([]);
      await refreshData();
      showToast(
        results.some((record) => record.syncStatus === 'pending')
          ? 'Selected fleet changes saved locally; pending sync.'
          : actionType === 'checkin'
            ? 'Selected drivers checked in.'
            : 'Selected tricycles suspended.',
      );
    } catch (error) {
      showToast(error.response?.data?.error || 'Fleet batch action failed.');
    }
  };

  const handleExportFleetCSV = () => {
    const header = [
      'Body Number',
      'Plate Number',
      'Driver',
      'Terminal',
      'Status',
      'Trips Today',
      'Gross Fare',
    ];
    const rows = filteredFleet.map((driver) => [
      driver.bodyNumber,
      driver.plateNumber,
      driver.driverName,
      driver.toda,
      driver.franchiseStatus,
      driver.tripsToday,
      driver.grossTally,
    ]);
    const csv = [header, ...rows]
      .map((row) =>
        row
          .map((value) => '"' + String(value ?? '').replaceAll('"', '""') + '"')
          .join(','),
      )
      .join('\n');
    const url = URL.createObjectURL(
      new Blob([csv], { type: 'text/csv;charset=utf-8' }),
    );
    const link = document.createElement('a');
    link.href = url;
    link.download = 'pilago-toda-fleet.csv';
    link.click();
    URL.revokeObjectURL(url);
    showToast('Exported ' + rows.length + ' fleet records.');
  };

  const handleSaveTricycle = async (event) => {
    event.preventDefault();
    if (
      !newTrikeBody.trim() ||
      !newTrikePlate.trim() ||
      !newTrikeDriver.trim()
    )
      return;
    const terminal = terminals.find((item) => item.id === newTrikeTerminal);
    if (!terminal) {
      showToast('Choose an active terminal for this driver profile.');
      return;
    }
    try {
      const payload = {
        bodyNumber: newTrikeBody.trim(),
        plateNumber: newTrikePlate.trim(),
        driverName: newTrikeDriver.trim(),
        terminalId: terminal.dbId,
        licenseNumber: newTrikeLicense.trim(),
      };
      const isEditing = adminModal === 'edit_trike';
      const saved = isEditing
        ? await updateDriverProfile(editingDriverId, payload)
        : await registerFleet(payload);
      setAdminModal(null);
      setEditingDriverId(null);
      setNewTrikeBody('');
      setNewTrikePlate('');
      setNewTrikeDriver('');
      setNewTrikeLicense('');
      await refreshData();
      showToast(`${saved.bodyNumber} profile ${isEditing ? 'updated' : 'created'}.`);
    } catch (error) {
      const responseData = error.response?.data;
      const validationMessage =
        responseData && typeof responseData === 'object'
          ? Object.entries(responseData)
              .map(
                ([field, messages]) =>
                  `${field}: ${[].concat(messages).join(' ')}`,
              )
              .join(' · ')
          : '';
      showToast(
        validationMessage || error.message || 'Driver profile could not be saved.',
      );
    }
  };

  const handleEditTricycle = (driver) => {
    setEditingDriverId(driver.id);
    setNewTrikeBody(driver.bodyNumber.replace(/^TRICYCLE\s*#?/i, '').trim());
    setNewTrikePlate(driver.plateNumber);
    setNewTrikeDriver(driver.driverName);
    setNewTrikeLicense(driver.licenseNumber || '');
    const assignedTerminal = terminals.find(
      (terminal) => Number(terminal.dbId) === Number(driver.terminalDbId),
    );
    setNewTrikeTerminal(driver.terminalId || assignedTerminal?.id || '');
    setAdminModal('edit_trike');
  };

  const handleDeleteTricycle = async (driver) => {
    if (!window.confirm(`Delete ${driver.bodyNumber} (${driver.driverName})?`))
      return;
    try {
      await deleteDriverProfile(driver.id);
      await refreshData();
      showToast(`${driver.bodyNumber} profile deleted.`);
    } catch (error) {
      showToast(
        error.response?.data?.error ||
          error.message ||
          'Driver profile could not be deleted.',
      );
    }
  };

  const handleCompleteTrip = async (driver) => {
    if (!driver.activeDispatchId) return;
    try {
      await completeDispatch(driver.activeDispatchId);
      await refreshData();
      await refreshSelectedBoard();
      showToast(`${driver.bodyNumber} trip completed and returned to queue.`);
    } catch (error) {
      showToast(
        error.response?.data?.error ||
          error.message ||
          'Trip could not be completed.',
      );
    }
  };

  const handleDiscountDecision = async (request, decision) => {
    try {
      await decideDiscount(request.id, decision);
      await refreshData();
      showToast(
        decision === 'Approved'
          ? '20% discount verification approved.'
          : 'Discount verification rejected.',
      );
    } catch (error) {
      showToast(
        error.response?.data?.error || 'Discount decision could not be saved.',
      );
    }
  };

  const handleBatchApproveDiscounts = async () => {
    const ids = discountRequests
      .filter((request) => request.status === 'Pending')
      .map((request) => request.id);
    if (!ids.length) return;
    try {
      const result = await batchApproveDiscounts(ids);
      await refreshData();
      showToast('Approved ' + result.approved_count + ' discount ID(s).');
    } catch (error) {
      showToast(error.response?.data?.error || 'Batch approval failed.');
    }
  };

  const handleFareFieldChange = (id, field, value) => {
    const numeric = Math.max(0, Number(value) || 0);
    setFareMatrix((previous) =>
      previous.map((row) =>
        row.id === id ? { ...row, [field]: numeric } : row,
      ),
    );
  };

  const handlePublishFareMatrix = async () => {
    try {
      await updateFareMatrix(fareMatrix);
      const result = await publishFareMatrix();
      setLastPublishedAt(new Date(result.published_at).toLocaleString());
      await refreshData();
      showToast('Official LGU fare matrix published to terminals.');
    } catch (error) {
      showToast(
        error.response?.data?.detail ||
          error.response?.data?.error ||
          'Fare changes could not be published.',
      );
    }
  };

  const handleAddRouteZone = async (event) => {
    event.preventDefault();
    const terminal = terminals.find((item) => item.id === newZoneTerminal);
    if (!newZoneName.trim() || !terminal) return;
    try {
      await createFareZone({
        terminalDbId: terminal.dbId,
        zoneName: newZoneName.trim(),
        distanceKm: Math.max(0.5, Number(newZoneDistance) || 2),
        sharedFare: Math.max(10, Number(newZoneShared) || 15),
        soloFare: Math.max(20, Number(newZoneSolo) || 45),
      });
      setNewZoneName('');
      setAdminModal(null);
      await refreshData();
      showToast(
        'Added route zone ' + newZoneName.trim() + ' to the LGU fare matrix.',
      );
    } catch (error) {
      showToast(
        error.response?.data?.detail ||
          error.response?.data?.error ||
          'Route zone could not be saved.',
      );
    }
  };

  const handleExportAuditCSV = async () => {
    try {
      await exportAuditLogs(
        selectedTerminal === 'all' ? {} : { terminal: selectedTerminal },
      );
      showToast(
        'Exported ' + filteredAuditLogs.length + ' immutable audit records.',
      );
    } catch (error) {
      showToast(error.response?.data?.detail || 'Audit CSV export failed.');
    }
  };

  const filteredFleet = fleet
    .filter((item) => {
      const matchesTerminal =
        selectedTerminal === 'all' || item.terminalId === selectedTerminal;
      const matchesStatus =
        fleetStatusFilter === 'All' ||
        item.franchiseStatus === fleetStatusFilter;
      const query = fleetSearch.trim().toLowerCase();
      const matchesSearch =
        !query ||
        item.bodyNumber.toLowerCase().includes(query) ||
        item.plateNumber.toLowerCase().includes(query) ||
        item.driverName.toLowerCase().includes(query) ||
        item.toda.toLowerCase().includes(query);
      return matchesTerminal && matchesStatus && matchesSearch;
    })
    .sort((left, right) =>
      fleetSort.dir === 'asc'
        ? Number(left[fleetSort.key] || 0) - Number(right[fleetSort.key] || 0)
        : Number(right[fleetSort.key] || 0) - Number(left[fleetSort.key] || 0),
    );

  const handleSortFleet = (key) =>
    setFleetSort((previous) =>
      previous.key === key
        ? { key, dir: previous.dir === 'asc' ? 'desc' : 'asc' }
        : { key, dir: 'desc' },
    );
  const toggleFleetRowSelection = (id) =>
    setSelectedFleetIds((previous) =>
      previous.includes(id)
        ? previous.filter((value) => value !== id)
        : [...previous, id],
    );
  const toggleAllVisibleFleet = () => {
    if (
      filteredFleet.length &&
      filteredFleet.every((item) => selectedFleetIds.includes(item.id))
    ) {
      setSelectedFleetIds([]);
    } else {
      setSelectedFleetIds(filteredFleet.map((item) => item.id));
    }
  };
  const filteredDiscounts = discountRequests.filter(
    (item) => discountFilter === 'All' || item.status === discountFilter,
  );
  const filteredFares = fareMatrix.filter(
    (row) => selectedTerminal === 'all' || row.terminalId === selectedTerminal,
  );
  const filteredAuditLogs = auditLogs.filter(
    (log) => auditFilter === 'All' || log.actionType === auditFilter,
  );
  const navItems = [
    {
      id: 'overview',
      label: 'Overview & Live Dispatch',
      icon: LayoutDashboard,
      shortcut: 'Alt+1',
    },
    {
      id: 'fleet',
      label: 'TODA Fleet & Drivers',
      icon: Bike,
      count: fleet.length,
      shortcut: 'Alt+2',
    },
    {
      id: 'discounts',
      label: 'Discount ID Verification',
      icon: BadgeCheck,
      badge: pendingDiscountsCount > 0 ? pendingDiscountsCount : null,
      shortcut: 'Alt+3',
    },
    {
      id: 'fares',
      label: 'LGU Fare Matrix',
      icon: FileSpreadsheet,
      shortcut: 'Alt+4',
    },
    {
      id: 'audit',
      label: 'Audit Logs & Security',
      icon: History,
      shortcut: 'Alt+5',
    },
  ];
  const maxHourlyValue = Math.max(
    1,
    ...HOURLY_METRICS.map((hour) =>
      chartMetric === 'dispatches' ? hour.dispatches : hour.revenue,
    ),
  );
  const peakHourEntry = HOURLY_METRICS.reduce(
    (best, current) =>
      current[chartMetric] > best[chartMetric] ? current : best,
    HOURLY_METRICS[0] || EMPTY_HOURLY_METRIC,
  );
  const hoveredHour = HOURLY_METRICS[hoveredHourIndex] || EMPTY_HOURLY_METRIC;

  const handleLogout = async () => {
    await logout();
    onOpenPublicPortal();
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {(apiError || loading) && (
        <div
          role={apiError ? 'alert' : 'status'}
          className={`fixed bottom-5 left-5 z-[60] max-w-md rounded-xl border px-4 py-3 text-xs font-bold shadow-lg ${
            apiError
              ? 'border-rose-300 bg-[var(--bg-surface)] text-rose-700'
              : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
          }`}
        >
          {apiError || 'Loading live Django operations data…'}
        </div>
      )}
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
              <MapPin
                className="w-4 h-4 text-[var(--brand-primary)] shrink-0"
                aria-hidden="true"
              />
              <label htmlFor="admin-terminal-filter" className="sr-only">
                Filter by Terminal
              </label>
              <select
                id="admin-terminal-filter"
                value={selectedTerminal}
                onChange={(e) => setSelectedTerminal(e.target.value)}
                className="bg-transparent text-xs sm:text-sm font-bold text-[var(--text-primary)] focus-visible:outline-none w-full cursor-pointer"
              >
                {adminTerminalOptions.map((opt) => (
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
            <OfflineStatusIndicator />

            {/* Theme Toggle */}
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

            {/* Launch Fullscreen TV Board */}
            <button
              type="button"
              onClick={onOpenTVBoard}
              className="min-h-12 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--accent-gold)] hover:bg-[var(--accent-gold-hover)] text-[#0A1E3F] text-xs font-extrabold whitespace-nowrap shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] cursor-pointer"
            >
              <Tv className="w-4 h-4 shrink-0" />
              <span className="hidden md:inline">TV Queue Board</span>
            </button>

            {/* Jump Back to Public Landing Page */}
            <button
              type="button"
              onClick={onOpenPublicPortal}
              className="min-h-12 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--border-subtle)] border border-[var(--border-subtle)] text-[var(--text-primary)] text-xs font-bold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] cursor-pointer"
            >
              <ExternalLink className="w-4 h-4 shrink-0 text-[var(--brand-primary)]" />
              <span className="hidden sm:inline">Public Portal</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              aria-label="Log out"
              title="Log out"
              className="min-h-12 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--bg-subtle)] hover:bg-rose-50 border border-[var(--border-subtle)] text-rose-700 text-xs font-bold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] cursor-pointer"
            >
              <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Log out</span>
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
            className="w-full min-h-12 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] px-3 py-2 text-xs font-bold text-[var(--text-primary)]"
          >
            {adminTerminalOptions.map((opt) => (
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
            <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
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
                  className={`min-h-12 px-3 py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-between gap-2 whitespace-nowrap lg:whitespace-normal text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] cursor-pointer ${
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
                        className={`px-2 py-0.5 rounded-full text-xs font-black tabular-nums ${
                          isActive
                            ? 'bg-white text-[#0A1E3F]'
                            : 'bg-[var(--accent-gold)] text-[#0A1E3F]'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                    <kbd
                      className={`hidden xl:inline-block px-1.5 py-0.5 rounded text-xs font-mono font-bold ${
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
            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              FIFO queue lock active across all 4 municipal terminals. Zero
              unauthorized overrides.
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
                    className="min-h-12 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--bg-amber-soft)] hover:opacity-90 text-amber-800 dark:text-amber-300 border border-amber-300/60 text-xs font-extrabold cursor-pointer"
                  >
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>Flag Queue Jump / Override</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingDriverId(null);
                      setAdminModal('register_trike');
                    }}
                    className="min-h-12 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white dark:text-[#0A1E3F] text-xs font-extrabold shadow-xs cursor-pointer"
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
                      {Number(overview.average_wait_mins || 0).toFixed(1)}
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
                      className="min-h-12 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0A1E3F] hover:bg-[#132F5E] text-white text-xs font-extrabold cursor-pointer"
                    >
                      <Tv className="w-3.5 h-3.5 text-[var(--accent-gold)]" />
                      <span>Preview TV Board</span>
                    </button>
                  </div>

                  {/* Active Bay Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {adminBays.length === 0 ? (
                      <div className="rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] p-5 text-center space-y-3 md:col-span-2">
                        <p className="text-xs text-[var(--text-secondary)]">
                          No tricycles are boarding at a bay right now.
                        </p>
                        <button
                          type="button"
                          onClick={() => handleAdminCallNext(0)}
                          className="min-h-12 px-4 py-2 rounded-xl bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-xs font-extrabold cursor-pointer"
                        >
                          Call Next Waiting Ticket
                        </button>
                      </div>
                    ) : (
                      adminBays.map((bay) => {
                        const liveTicket = bay.ticket;

                        return (
                          <div
                            key={bay.bayNumber}
                            className="rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] p-4 space-y-3.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="px-2.5 py-1 rounded-lg bg-[var(--accent-gold)] text-[#0A1E3F] text-xs font-black">
                                BAY {bay.bayNumber} • {bay.tricycleNumber}
                              </span>
                              <span className="text-xs font-extrabold text-[var(--status-live)]">
                                {bay.status}
                              </span>
                            </div>

                            <div className="flex items-center justify-between bg-[var(--bg-surface)] rounded-xl border border-[var(--border-subtle)] px-3.5 py-2.5">
                              <div>
                                <span className="block text-xs font-bold uppercase text-[var(--text-muted)]">
                                  Called Ticket
                                </span>
                                <span className="text-xl font-black text-[var(--brand-primary)] tabular-nums">
                                  {liveTicket || '—'}
                                </span>
                              </div>
                              <div className="text-right">
                                <span className="block text-xs font-extrabold text-[var(--text-primary)]">
                                  {bay.driverName}
                                </span>
                                <span className="text-xs font-mono text-[var(--text-muted)]">
                                  {bay.plate}
                                </span>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  handleAdminCallNext(bay.bayNumber)
                                }
                                className="min-h-12 px-3 py-2 rounded-xl bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white dark:text-[#0A1E3F] text-xs font-extrabold cursor-pointer"
                              >
                                Call Next
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleMarkDeparted(bay.bayNumber)
                                }
                                className="min-h-12 px-3 py-2 rounded-xl bg-[var(--bg-surface)] hover:bg-[var(--border-subtle)] border border-[var(--border-strong)] text-[var(--text-primary)] text-xs font-bold cursor-pointer"
                              >
                                Mark Departed
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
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
                        className="min-h-12 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--bg-accent-soft)] hover:opacity-90 text-[var(--brand-primary)] border border-[var(--border-subtle)] text-xs font-extrabold cursor-pointer"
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
                              className={`min-h-12 px-2.5 py-1.5 rounded-xl text-xs font-extrabold border cursor-pointer ${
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
                              className={`min-h-12 px-2.5 py-1.5 rounded-xl text-xs font-extrabold border cursor-pointer ${
                                walkUpRideType === 'solo'
                                  ? 'bg-[var(--accent-gold)] text-[#0A1E3F] border-amber-400'
                                  : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                              }`}
                            >
                              Solo (S)
                            </button>
                          </div>

                          <label className="min-h-12 inline-flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-bold cursor-pointer">
                            <span>-20% ID Verified</span>
                            <input
                              type="checkbox"
                              checked={walkUpDiscount}
                              onChange={(e) =>
                                setWalkUpDiscount(e.target.checked)
                              }
                              className="w-4 h-4 accent-[#0077E6]"
                            />
                          </label>

                          <label className="min-h-12 inline-flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-bold">
                            <span>Party</span>
                            <select
                              value={walkUpPartySize}
                              onChange={(e) =>
                                setWalkUpPartySize(Number(e.target.value))
                              }
                              aria-label="Party size"
                              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1 tabular-nums"
                            >
                              {[1, 2, 3, 4].map((size) => (
                                <option key={size} value={size}>
                                  {size}
                                </option>
                              ))}
                            </select>
                          </label>

                          <div className="flex gap-1.5">
                            <input
                              type="text"
                              value={walkUpNote}
                              onChange={(e) => setWalkUpNote(e.target.value)}
                              placeholder="Note (optional)"
                              aria-label="Walk-up passenger note"
                              className="w-full min-h-12 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-3 text-xs text-[var(--text-primary)]"
                            />
                            <button
                              type="submit"
                              className="min-h-12 px-3.5 rounded-xl bg-[#0A1E3F] hover:bg-[#132F5E] text-white text-xs font-extrabold whitespace-nowrap cursor-pointer"
                            >
                              Issue
                            </button>
                          </div>
                        </div>
                      </form>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] p-3.5">
                        <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)] mb-2">
                          Upcoming Regular Shared (
                          {boardState.regularQueue.length})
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
                                    onClick={() =>
                                      handlePromoteTicket('shared', i)
                                    }
                                    title={`Move ${code} up in queue`}
                                    aria-label={`Move ${code} up in queue`}
                                    className="p-0.5 rounded hover:bg-[var(--bg-accent-soft)] text-[var(--brand-primary)] cursor-pointer"
                                  >
                                    <ArrowUp className="w-3 h-3" />
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleRemoveQueueTicket('shared', i)
                                  }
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
                        <div className="text-xs font-extrabold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-2">
                          Upcoming Special Solo (
                          {boardState.specialQueue.length})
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
                                    onClick={() =>
                                      handlePromoteTicket('solo', i)
                                    }
                                    title={`Move ${code} up in queue`}
                                    aria-label={`Move ${code} up in queue`}
                                    className="p-0.5 rounded hover:bg-amber-500/20 text-amber-700 dark:text-amber-300 cursor-pointer"
                                  >
                                    <ArrowUp className="w-3 h-3" />
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleRemoveQueueTicket('solo', i)
                                  }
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
                          className={`px-2.5 py-1 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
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
                          className={`px-2.5 py-1 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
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
                      <span className="block text-xs font-bold uppercase text-[var(--text-muted)]">
                        {hoveredHour.hour} Window
                      </span>
                      <span className="text-sm font-extrabold text-[var(--text-primary)] tabular-nums">
                        {hoveredHour.dispatches} Dispatched Trips
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="block text-xs font-bold uppercase text-[var(--text-muted)]">
                        Fare Volume
                      </span>
                      <span className="text-base font-black text-[var(--status-live)] tabular-nums">
                        ₱{hoveredHour.revenue.toLocaleString()}.00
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
                        chartMetric === 'dispatches'
                          ? item.dispatches
                          : item.revenue;
                      const heightPct = Math.round(
                        (rawVal / maxHourlyValue) * 100,
                      );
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
                            className={`text-xs font-extrabold tabular-nums transition-opacity ${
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

                  <div className="flex items-center justify-between text-xs font-bold text-[var(--text-muted)] tabular-nums">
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
                    Manage accredited municipal franchises, check units into
                    live FIFO queues, and audit driver tallies.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleExportFleetCSV}
                    className="min-h-12 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] border border-[var(--border-strong)] text-[var(--text-primary)] text-xs font-extrabold cursor-pointer"
                  >
                    <Download className="w-4 h-4 text-[var(--brand-primary)]" />
                    <span>Export Fleet CSV</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingDriverId(null);
                      setAdminModal('register_trike');
                    }}
                    className="min-h-12 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white dark:text-[#0A1E3F] text-xs font-extrabold shadow-xs cursor-pointer"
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
                      className="min-h-12 px-3.5 py-1.5 rounded-xl bg-[var(--accent-gold)] hover:bg-[var(--accent-gold-hover)] text-[#0A1E3F] text-xs font-extrabold cursor-pointer"
                    >
                      Check In Selected to Queue
                    </button>
                    <button
                      type="button"
                      onClick={() => handleBulkFleetAction('suspend')}
                      className="min-h-12 px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-extrabold cursor-pointer"
                    >
                      Suspend Selected
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedFleetIds([])}
                      className="min-h-12 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"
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
                    className="w-full min-h-12 pl-10 pr-4 py-2 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-xs sm:text-sm text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
                  />
                </div>

                <div className="flex items-center gap-1.5">
                  {['All', 'Active', 'Suspended'].map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setFleetStatusFilter(status)}
                      aria-pressed={fleetStatusFilter === status}
                      className={`min-h-12 px-3.5 py-2 rounded-xl text-xs font-extrabold border transition-colors cursor-pointer ${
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
                      Try clearing your search filter or switching to &ldquo;All
                      Terminals&rdquo;.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs sm:text-sm">
                      <thead className="bg-[var(--bg-subtle)] text-[var(--text-muted)] text-xs font-extrabold uppercase tracking-wider border-b border-[var(--border-subtle)]">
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
                                selectedFleetIds.includes(item.id),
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
                                  onClick={() =>
                                    toggleFleetRowSelection(item.id)
                                  }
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
                                  {item.franchiseStatus === 'Active' &&
                                    item.backendStatus !== 'ON_TRIP' && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleCheckInTricycleToQueue(item)
                                      }
                                      disabled={item.inTerminalQueue}
                                      className={`min-h-12 px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-colors ${
                                        item.inTerminalQueue
                                          ? 'bg-[var(--bg-subtle)] border-[var(--border-subtle)] text-[var(--text-muted)] cursor-default'
                                          : 'bg-[var(--bg-accent-soft)] hover:opacity-90 border-[var(--brand-primary)]/40 text-[var(--brand-primary)] cursor-pointer'
                                      }`}
                                    >
                                      {item.inTerminalQueue
                                        ? 'In Line'
                                        : 'Check In'}
                                    </button>
                                  )}
                                  {item.backendStatus === 'ON_TRIP' &&
                                    item.activeDispatchId && (
                                      <button
                                        type="button"
                                        onClick={() => handleCompleteTrip(item)}
                                        className="min-h-12 px-3 py-1.5 rounded-xl bg-[var(--bg-emerald-soft)] border border-emerald-500/30 text-[var(--status-live)] text-xs font-extrabold cursor-pointer"
                                      >
                                        Complete Trip
                                      </button>
                                    )}
                                  <button
                                    type="button"
                                    onClick={() => handleEditTricycle(item)}
                                    aria-label={`Edit ${item.bodyNumber} profile`}
                                    className="min-h-12 px-3 py-1.5 rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--border-subtle)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)] inline-flex items-center gap-1.5 cursor-pointer"
                                  >
                                    <Pencil className="w-3.5 h-3.5" />
                                    <span>Edit</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteTricycle(item)}
                                    aria-label={`Delete ${item.bodyNumber} profile`}
                                    className="min-h-12 px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-xs font-bold text-rose-600 dark:text-rose-400 inline-flex items-center gap-1.5 cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                    <span>Delete</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setInspectedDriver(item)}
                                    className="min-h-12 px-3 py-1.5 rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--border-subtle)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)] inline-flex items-center gap-1.5 cursor-pointer"
                                  >
                                    <Eye className="w-3.5 h-3.5 text-[var(--brand-primary)]" />
                                    <span>Log</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleToggleDriverSuspension(item)
                                    }
                                    className={`min-h-12 px-3 py-1.5 rounded-xl text-xs font-extrabold border cursor-pointer ${
                                      item.franchiseStatus === 'Active'
                                        ? 'bg-rose-500/10 hover:bg-rose-500/20 border-rose-500/30 text-rose-600 dark:text-rose-400'
                                        : 'bg-[var(--bg-emerald-soft)] border-emerald-500/30 text-[var(--status-live)]'
                                    }`}
                                  >
                                    {item.franchiseStatus === 'Active'
                                      ? 'Suspend'
                                      : 'Activate'}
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
                    Verify Student (RA 11314), Senior Citizen OSCA (RA 9994),
                    and PWD (RA 10754) IDs before boarding.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {pendingDiscountsCount > 0 && (
                    <button
                      type="button"
                      onClick={handleBatchApproveDiscounts}
                      className="min-h-12 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--status-live)] hover:opacity-95 text-white text-xs font-extrabold shadow-xs cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>
                        Batch Approve Valid IDs ({pendingDiscountsCount})
                      </span>
                    </button>
                  )}

                  <div className="flex items-center gap-1.5">
                    {['All', 'Pending', 'Approved', 'Rejected'].map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setDiscountFilter(st)}
                        aria-pressed={discountFilter === st}
                        className={`min-h-12 px-3.5 py-2 rounded-xl text-xs font-extrabold border cursor-pointer ${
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
                    Switch to &ldquo;All&rdquo; to view previously reviewed
                    commuter IDs.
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
                          <span className="text-xs font-semibold text-[var(--text-muted)]">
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

                        {/* Uploaded Government/School ID Preview */}
                        <div className="rounded-xl bg-[var(--bg-subtle)] border border-dashed border-[var(--border-strong)] p-3.5 space-y-2.5">
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                              {req.idImageUrl ? (
                                <a
                                  href={req.idImageUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  aria-label={`Open uploaded ID image for ${req.passengerName}`}
                                  className="shrink-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
                                >
                                  <img
                                    src={req.idImageUrl}
                                    alt={`${req.category} ID for ${req.passengerName}`}
                                    className="w-11 h-11 rounded-xl object-cover border border-[var(--border-subtle)]"
                                  />
                                </a>
                              ) : (
                                <div className="w-11 h-11 rounded-xl bg-[var(--brand-primary)]/15 text-[var(--brand-primary)] flex items-center justify-center shrink-0">
                                  <UserCheck className="w-5 h-5" />
                                </div>
                              )}
                              <div className="min-w-0">
                                <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                                  Uploaded ID Reference
                                </div>
                                <div className="text-xs sm:text-sm font-mono font-extrabold text-[var(--text-primary)] truncate">
                                  {req.idReference}
                                </div>
                                <div className="text-xs text-[var(--text-secondary)] truncate">
                                  {req.schoolOrIssuer}
                                </div>
                              </div>
                            </div>

                            <div className="text-right shrink-0">
                              <span className="block text-xs line-through text-[var(--text-muted)] tabular-nums">
                                ₱{req.regularFare}.00
                              </span>
                              <span className="text-lg font-black text-[var(--status-live)] tabular-nums">
                                ₱{req.discountedFare}.00
                              </span>
                            </div>
                          </div>

                          <div className="pt-2 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2 text-xs">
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
                            onClick={() =>
                              handleDiscountDecision(req, 'Approved')
                            }
                            className="min-h-12 px-3.5 py-2.5 rounded-xl bg-[var(--status-live)] hover:opacity-95 text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Check className="w-4 h-4 shrink-0" />
                            <span>Approve 20% Discount</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleDiscountDecision(req, 'Rejected')
                            }
                            className="min-h-12 px-3.5 py-2.5 rounded-xl bg-[var(--bg-subtle)] hover:bg-rose-500/15 border border-[var(--border-strong)] text-[var(--text-primary)] hover:text-rose-600 text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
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
                    Last Published:{' '}
                    <strong className="text-[var(--text-primary)]">
                      {lastPublishedAt}
                    </strong>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setAdminModal('add_zone')}
                    className="min-h-12 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] border border-[var(--border-strong)] text-[var(--text-primary)] text-xs font-extrabold cursor-pointer"
                  >
                    <Plus className="w-4 h-4 text-[var(--brand-primary)]" />
                    <span>Add Route Zone</span>
                  </button>
                  <button
                    type="button"
                    onClick={handlePublishFareMatrix}
                    className="min-h-12 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white dark:text-[#0A1E3F] text-xs font-extrabold shadow-xs cursor-pointer"
                  >
                    <SlidersHorizontal className="w-4 h-4" />
                    <span>Publish Ordinance Update</span>
                  </button>
                </div>
              </div>

              <div className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-subtle)] overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead className="bg-[var(--bg-subtle)] text-[var(--text-muted)] text-xs font-extrabold uppercase tracking-wider border-b border-[var(--border-subtle)]">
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
                          <tr
                            key={row.id}
                            className="hover:bg-[var(--bg-subtle)]/50"
                          >
                            <td className="py-3 px-4 font-extrabold text-[var(--text-primary)]">
                              {row.zoneName}
                            </td>
                            <td className="py-3 px-4">
                              <label
                                htmlFor={`dist-${row.id}`}
                                className="sr-only"
                              >
                                Distance in kilometers for {row.zoneName}
                              </label>
                              <input
                                id={`dist-${row.id}`}
                                type="number"
                                step="0.1"
                                min="0.5"
                                value={row.distanceKm}
                                onChange={(e) =>
                                  handleFareFieldChange(
                                    row.id,
                                    'distanceKm',
                                    e.target.value,
                                  )
                                }
                                className="w-24 min-h-12 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-strong)] px-3 py-1.5 text-xs sm:text-sm font-bold tabular-nums text-[var(--text-primary)]"
                              />
                            </td>
                            <td className="py-3 px-4">
                              <label
                                htmlFor={`shared-${row.id}`}
                                className="sr-only"
                              >
                                Regular Shared Fare in pesos for {row.zoneName}
                              </label>
                              <input
                                id={`shared-${row.id}`}
                                type="number"
                                min="10"
                                value={row.sharedFare}
                                onChange={(e) =>
                                  handleFareFieldChange(
                                    row.id,
                                    'sharedFare',
                                    e.target.value,
                                  )
                                }
                                className="w-24 min-h-12 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-strong)] px-3 py-1.5 text-xs sm:text-sm font-extrabold tabular-nums text-[var(--brand-primary)]"
                              />
                            </td>
                            <td className="py-3 px-4">
                              <label
                                htmlFor={`solo-${row.id}`}
                                className="sr-only"
                              >
                                Special Solo Fare in pesos for {row.zoneName}
                              </label>
                              <input
                                id={`solo-${row.id}`}
                                type="number"
                                min="20"
                                value={row.soloFare}
                                onChange={(e) =>
                                  handleFareFieldChange(
                                    row.id,
                                    'soloFare',
                                    e.target.value,
                                  )
                                }
                                className="w-24 min-h-12 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-strong)] px-3 py-1.5 text-xs sm:text-sm font-extrabold tabular-nums text-amber-700 dark:text-amber-300"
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
                    Tamper-evident operational history of manual overrides, fare
                    edits, and blocked queue jumps.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleExportAuditCSV}
                  className="min-h-12 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0A1E3F] hover:bg-[#132F5E] text-white text-xs font-extrabold shadow-xs cursor-pointer"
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
                    className={`min-h-12 px-3 py-1.5 rounded-xl text-xs font-extrabold border cursor-pointer ${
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
                          className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold ${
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
                      <div className="text-xs font-mono text-[var(--text-muted)]">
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
            setEditingDriverId(null);
            setInspectedDriver(null);
          }}
        >
          <div
            className="animate-panel-enter w-full max-w-lg bg-[var(--bg-surface)] text-[var(--text-primary)] rounded-3xl border border-[var(--border-subtle)] shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* MODAL A: REGISTER NEW TRICYCLE */}
            {['register_trike', 'edit_trike'].includes(adminModal) && (
              <div>
                <div className="bg-[#0A1E3F] text-white px-6 py-5 flex items-start justify-between gap-4">
                  <div>
                    <h3
                      id="admin-modal-title"
                      className="text-lg sm:text-xl font-extrabold"
                    >
                      {adminModal === 'edit_trike'
                        ? 'Edit Driver Profile'
                        : 'Add Driver Profile'}
                    </h3>
                    <p className="text-xs text-slate-300 mt-0.5">
                      Record and qualify a driver for an active terminal.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAdminModal(null);
                      setEditingDriverId(null);
                    }}
                    aria-label="Close modal"
                    className="min-w-11 min-h-12 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <form
                  onSubmit={handleSaveTricycle}
                  className="p-6 space-y-4"
                >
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
                        className="w-full min-h-12 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm font-bold text-[var(--text-primary)]"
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
                        className="w-full min-h-12 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm font-bold uppercase text-[var(--text-primary)]"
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
                      className="w-full min-h-12 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm text-[var(--text-primary)]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="reg-driver-license"
                        className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5"
                      >
                        Driver license number
                      </label>
                      <input
                        id="reg-driver-license"
                        type="text"
                        value={newTrikeLicense}
                        onChange={(e) => setNewTrikeLicense(e.target.value)}
                        maxLength={50}
                        className="w-full min-h-12 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm text-[var(--text-primary)]"
                      />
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
                        className="w-full min-h-12 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-xs sm:text-sm font-bold text-[var(--text-primary)]"
                      >
                        {terminals.map((terminal) => (
                          <option key={terminal.id} value={terminal.id}>
                            {terminal.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full min-h-12 rounded-xl bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white dark:text-[#0A1E3F] font-extrabold text-sm shadow-md cursor-pointer"
                  >
                    {adminModal === 'edit_trike'
                      ? 'Save Driver Profile'
                      : 'Create Driver Profile'}
                  </button>
                </form>
              </div>
            )}

            {/* MODAL B: ADD ROUTE ZONE */}
            {adminModal === 'add_zone' && (
              <div>
                <div className="bg-[#0A1E3F] text-white px-6 py-5 flex items-start justify-between gap-4">
                  <div>
                    <h3
                      id="admin-modal-title"
                      className="text-lg sm:text-xl font-extrabold"
                    >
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
                    className="min-w-11 min-h-12 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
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
                      className="w-full min-h-12 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm font-bold text-[var(--text-primary)]"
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
                      className="w-full min-h-12 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm font-bold text-[var(--text-primary)]"
                    >
                      {terminals.map((terminal) => (
                        <option key={terminal.id} value={terminal.id}>
                          {terminal.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    <div>
                      <label
                        htmlFor="zone-dist-input"
                        className="block text-xs font-bold uppercase text-[var(--text-muted)] mb-1"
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
                        className="w-full min-h-12 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-sm font-bold tabular-nums"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="zone-shared-input"
                        className="block text-xs font-bold uppercase text-[var(--text-muted)] mb-1"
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
                        className="w-full min-h-12 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-sm font-bold tabular-nums"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="zone-solo-input"
                        className="block text-xs font-bold uppercase text-[var(--text-muted)] mb-1"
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
                        className="w-full min-h-12 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-sm font-bold tabular-nums"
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
                      <h3
                        id="admin-modal-title"
                        className="text-lg sm:text-xl font-extrabold"
                      >
                        Manual FIFO Dispatch Override
                      </h3>
                      <p className="text-xs text-slate-300 mt-0.5">
                        Logged permanently in the Anti-Singit Security Audit
                        Trail
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAdminModal(null)}
                    aria-label="Close modal"
                    className="min-w-11 min-h-12 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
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
                        onChange={(e) =>
                          setOverrideTargetBay(Number(e.target.value))
                        }
                        className="w-full min-h-12 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm font-bold text-[var(--text-primary)]"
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
                        className="w-full min-h-12 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm font-black uppercase tabular-nums text-[var(--text-primary)]"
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
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--accent-gold)]">
                      {inspectedDriver.toda}
                    </span>
                    <h3
                      id="admin-modal-title"
                      className="text-lg sm:text-xl font-extrabold"
                    >
                      {inspectedDriver.bodyNumber} •{' '}
                      {inspectedDriver.driverName}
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
                    className="min-w-11 min-h-12 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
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
                    className="w-full min-h-12 rounded-xl bg-[var(--brand-primary)] text-white dark:text-[#0A1E3F] font-extrabold text-xs sm:text-sm cursor-pointer"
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
