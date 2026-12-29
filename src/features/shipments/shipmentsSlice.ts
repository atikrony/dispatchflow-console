import {
  createAsyncThunk,
  createEntityAdapter,
  createSlice,
  type EntityState,
  type PayloadAction,
} from '@reduxjs/toolkit';
import { DRIVER_ACCOUNT } from '../../config/accounts';
import { configuredDriverUid } from '../../config/env';
import { sessionStarted } from '../auth/authSlice';
import { buildShipments } from './buildShipments';
import { fetchCarts, fetchUsers } from './dummyJson';
import type { Driver, Shipment, ShipmentPriority } from './types';

export const shipmentsAdapter = createEntityAdapter({
  selectId: (shipment: Shipment) => shipment.trackingId,
  sortComparer: (a, b) => a.trackingId.localeCompare(b.trackingId, 'en', { numeric: true }),
});

/** The part of the slice that is saved to localStorage and shared between tabs. */
export interface ShipmentRecords {
  shipments: EntityState<Shipment, string>;
  driver: Driver;
}

export interface ShipmentsState extends ShipmentRecords {
  seedStatus: 'idle' | 'loading' | 'ready' | 'error';
  seedError: string | null;
}

export const initialShipmentsState: ShipmentsState = {
  shipments: shipmentsAdapter.getInitialState(),
  driver: {
    id: configuredDriverUid ?? 'driver-not-signed-in-yet',
    email: DRIVER_ACCOUNT.email,
  },
  seedStatus: 'idle',
  seedError: null,
};

interface SliceRootState {
  shipments: ShipmentsState;
}

/** Fetches users and carts and merges them. Skipped when records already exist, unless forced. */
export const seedShipments = createAsyncThunk<
  Shipment[],
  { force?: boolean } | undefined,
  { state: SliceRootState }
>(
  'shipments/seed',
  async (_, { signal, getState }) => {
    const [users, carts] = await Promise.all([fetchUsers(signal), fetchCarts(signal)]);
    const shipments = buildShipments(carts, users, getState().shipments.driver.id);
    if (shipments.length === 0) {
      throw new Error('DummyJSON returned no carts or users to build shipments from.');
    }
    return shipments;
  },
  {
    condition: (options, { getState }) => {
      const { seedStatus, shipments } = getState().shipments;
      if (seedStatus === 'loading') return false;
      return options?.force === true || shipments.ids.length === 0;
    },
  },
);

const isActive = (shipment: Shipment) => shipment.status === 'Out for Delivery';

/** Everything on a driver's route in order: stops still to do first, finished stops after. */
function routeOf(state: ShipmentsState, driverId: string): Shipment[] {
  return Object.values(state.shipments.entities)
    .filter((shipment) => shipment.assignedDriverId === driverId)
    .sort((a, b) => a.routeOrder - b.routeOrder);
}

/** Writes routeOrder as a gapless 1..n sequence, keeping finished stops behind active ones. */
function writeRoute(orderedStops: Shipment[]): void {
  const sequence = [
    ...orderedStops.filter(isActive),
    ...orderedStops.filter((stop) => !isActive(stop)),
  ];
  sequence.forEach((stop, index) => {
    stop.routeOrder = index + 1;
  });
}

/** Puts a shipment on the active part of a route at `index` (the end when omitted). */
function placeOnRoute(
  state: ShipmentsState,
  shipment: Shipment,
  driverId: string,
  index?: number,
): void {
  const others = routeOf(state, driverId).filter((stop) => stop !== shipment);
  const active = others.filter(isActive);
  const finished = others.filter((stop) => !isActive(stop));

  shipment.assignedDriverId = driverId;
  shipment.status = 'Out for Delivery';
  shipment.driverNote = '';

  const position = Math.max(0, Math.min(index ?? active.length, active.length));
  active.splice(position, 0, shipment);
  writeRoute([...active, ...finished]);
}

/** Closes a stop with an outcome and moves it to the end of the route. */
function finishStop(
  state: ShipmentsState,
  trackingId: string,
  status: 'Delivered' | 'Failed',
  driverNote: string,
): void {
  const shipment = state.shipments.entities[trackingId];
  if (!shipment?.assignedDriverId) return;
  const wasActive = isActive(shipment);
  shipment.status = status;
  shipment.driverNote = driverNote;
  if (wasActive) {
    const others = routeOf(state, shipment.assignedDriverId).filter((stop) => stop !== shipment);
    writeRoute([...others, shipment]);
  }
}

const shipmentsSlice = createSlice({
  name: 'shipments',
  initialState: initialShipmentsState,
  reducers: {
    /** Puts a shipment on the driver's route, from the pool or after it was finished. */
    shipmentAssigned(state, action: PayloadAction<{ trackingId: string; index?: number }>) {
      const { trackingId, index } = action.payload;
      const shipment = state.shipments.entities[trackingId];
      if (!shipment) return;
      placeOnRoute(state, shipment, shipment.assignedDriverId ?? state.driver.id, index);
    },

    /** Returns a finished stop to the active route. Ignored if dispatch unassigned it since. */
    stopReopened(state, action: PayloadAction<{ trackingId: string; index?: number }>) {
      const { trackingId, index } = action.payload;
      const shipment = state.shipments.entities[trackingId];
      if (!shipment?.assignedDriverId || isActive(shipment)) return;
      placeOnRoute(state, shipment, shipment.assignedDriverId, index);
    },

    /** Driver queue back to the pool. */
    shipmentUnassigned(state, action: PayloadAction<string>) {
      const shipment = state.shipments.entities[action.payload];
      if (!shipment) return;
      const driverId = shipment.assignedDriverId;
      shipment.assignedDriverId = null;
      shipment.routeOrder = 0;
      shipment.status = 'Unassigned';
      shipment.driverNote = '';
      if (driverId) writeRoute(routeOf(state, driverId));
    },

    /**
     * New order for a driver's active stops. Ids that left the route in the meantime are
     * ignored and stops missing from the list keep their place at the end, so a drag that
     * raced with another tab can never drop or duplicate a stop.
     */
    routeReordered(state, action: PayloadAction<{ driverId: string; orderedIds: string[] }>) {
      const { driverId, orderedIds } = action.payload;
      const rank = new Map(orderedIds.map((id, index) => [id, index]));
      const stops = routeOf(state, driverId).sort(
        (a, b) => (rank.get(a.trackingId) ?? Infinity) - (rank.get(b.trackingId) ?? Infinity) || 0,
      );
      writeRoute(stops);
    },

    stopDelivered(state, action: PayloadAction<string>) {
      finishStop(state, action.payload, 'Delivered', '');
    },

    stopFailed(state, action: PayloadAction<{ trackingId: string; reason: string }>) {
      finishStop(state, action.payload.trackingId, 'Failed', action.payload.reason.trim());
    },

    priorityChanged(
      state,
      action: PayloadAction<{ trackingId: string; priority: ShipmentPriority }>,
    ) {
      const shipment = state.shipments.entities[action.payload.trackingId];
      if (shipment) shipment.priority = action.payload.priority;
    },

    /** Another tab saved newer records. */
    recordsReceived(state, action: PayloadAction<ShipmentRecords>) {
      state.shipments = action.payload.shipments;
      state.driver = action.payload.driver;
      if (action.payload.shipments.ids.length > 0) {
        state.seedStatus = 'ready';
        state.seedError = null;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      /**
       * Links the route to the UID Firebase issued for the driver account. This only changes
       * anything when VITE_DRIVER_UID is missing or belongs to another Firebase project.
       */
      .addCase(sessionStarted, (state, action) => {
        const { role, uid } = action.payload;
        const previousId = state.driver.id;
        if (role !== 'user' || uid === previousId) return;
        state.driver.id = uid;
        for (const shipment of Object.values(state.shipments.entities)) {
          if (shipment.assignedDriverId === previousId) shipment.assignedDriverId = uid;
        }
      })
      .addCase(seedShipments.pending, (state) => {
        state.seedStatus = 'loading';
        state.seedError = null;
      })
      .addCase(seedShipments.fulfilled, (state, action) => {
        const hasRecords = state.shipments.ids.length > 0;
        // Records that arrived from another tab while a first-load fetch was running win.
        if (!hasRecords || action.meta.arg?.force) {
          const driverId = state.driver.id;
          shipmentsAdapter.setAll(
            state.shipments,
            action.payload.map((shipment) =>
              shipment.assignedDriverId ? { ...shipment, assignedDriverId: driverId } : shipment,
            ),
          );
        }
        state.seedStatus = 'ready';
      })
      .addCase(seedShipments.rejected, (state, action) => {
        const hasRecords = state.shipments.ids.length > 0;
        state.seedStatus = hasRecords ? 'ready' : 'error';
        state.seedError = hasRecords
          ? null
          : (action.error.message ?? 'The shipment data could not be loaded.');
      });
  },
});

export const {
  shipmentAssigned,
  shipmentUnassigned,
  routeReordered,
  stopDelivered,
  stopFailed,
  stopReopened,
  priorityChanged,
  recordsReceived,
} = shipmentsSlice.actions;

export default shipmentsSlice.reducer;
