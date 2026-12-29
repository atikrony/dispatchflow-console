import { createSelector } from '@reduxjs/toolkit';
import { shallowEqual } from 'react-redux';
import type { RootState } from '../../app/store';
import { selectUser } from '../auth/authSlice';
import { shipmentsAdapter } from './shipmentsSlice';
import type { Shipment, ShipmentStatus } from './types';

const adapterSelectors = shipmentsAdapter.getSelectors(
  (state: RootState) => state.shipments.shipments,
);

export const selectAllShipments = adapterSelectors.selectAll;
export const selectShipmentById = adapterSelectors.selectById;
export const selectShipmentCount = adapterSelectors.selectTotal;
export const selectDriver = (state: RootState) => state.shipments.driver;

/** Keeps the previous array when the ids are unchanged, so lists skip needless renders. */
const stableIds = { memoizeOptions: { resultEqualityCheck: shallowEqual } };

const byRouteOrder = (a: Shipment, b: Shipment) => a.routeOrder - b.routeOrder;
const isActive = (shipment: Shipment) => shipment.status === 'Out for Delivery';
const toId = (shipment: Shipment) => shipment.trackingId;

// Dispatch board

export const selectPoolIds = createSelector(
  [selectAllShipments],
  (shipments) => shipments.filter((s) => s.assignedDriverId === null).map(toId),
  stableIds,
);

export const selectQueueIds = createSelector(
  [selectAllShipments, (state: RootState) => selectDriver(state).id],
  (shipments, driverId) =>
    shipments
      .filter((s) => s.assignedDriverId === driverId && isActive(s))
      .sort(byRouteOrder)
      .map(toId),
  stableIds,
);

export const selectStatusCounts = createSelector([selectAllShipments], (shipments) => {
  const counts: Record<ShipmentStatus, number> = {
    Unassigned: 0,
    'Out for Delivery': 0,
    Delivered: 0,
    Failed: 0,
  };
  for (const shipment of shipments) counts[shipment.status] += 1;
  return counts;
});

export const selectCities = createSelector([selectAllShipments], (shipments) =>
  [...new Set(shipments.map((s) => s.recipient.address.city))].sort((a, b) => a.localeCompare(b)),
);

// Driver workspace: everything is scoped to the signed-in driver

const selectMyRoute = createSelector(
  [selectAllShipments, (state: RootState) => selectUser(state)?.uid],
  (shipments, uid) =>
    uid ? shipments.filter((s) => s.assignedDriverId === uid).sort(byRouteOrder) : [],
);

export const selectMyActiveStopIds = createSelector(
  [selectMyRoute],
  (route) => route.filter(isActive).map(toId),
  stableIds,
);

export const selectMyFinishedStopIds = createSelector(
  [selectMyRoute],
  (route) => route.filter((s) => !isActive(s)).map(toId),
  stableIds,
);

export const selectRouteKpis = createSelector([selectMyRoute], (route) => {
  const sumCod = (stops: Shipment[]) =>
    Math.round(stops.reduce((total, stop) => total + stop.codAmount, 0) * 100) / 100;
  const delivered = route.filter((s) => s.status === 'Delivered');
  const remaining = route.filter(isActive);
  return {
    assignedStops: route.length,
    remainingStops: remaining.length,
    completedDeliveries: delivered.length,
    failedDeliveries: route.length - delivered.length - remaining.length,
    remainingCod: sumCod(remaining),
    collectedCod: sumCod(delivered),
  };
});
