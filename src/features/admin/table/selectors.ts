import { createSelector } from '@reduxjs/toolkit';
import { shallowEqual } from 'react-redux';
import type { RootState } from '../../../app/store';
import { selectAllShipments } from '../../shipments/selectors';
import { SHIPMENT_PRIORITIES, SHIPMENT_STATUSES, type Shipment } from '../../shipments/types';
import type { SortKey } from './tableFiltersSlice';

export const selectTableFilters = (state: RootState) => state.tableFilters;

export const selectHasActiveFilters = (state: RootState) => {
  const { search, statuses, priorities, cities } = selectTableFilters(state);
  return search !== '' || statuses.length + priorities.length + cities.length > 0;
};

const fullName = ({ recipient }: Shipment) => `${recipient.firstName} ${recipient.lastName}`;

const COMPARATORS: Record<SortKey, (a: Shipment, b: Shipment) => number> = {
  trackingId: (a, b) => a.trackingId.localeCompare(b.trackingId, 'en', { numeric: true }),
  recipient: (a, b) => fullName(a).localeCompare(fullName(b)),
  city: (a, b) => a.recipient.address.city.localeCompare(b.recipient.address.city),
  codAmount: (a, b) => a.codAmount - b.codAmount,
  priority: (a, b) =>
    SHIPMENT_PRIORITIES.indexOf(a.priority) - SHIPMENT_PRIORITIES.indexOf(b.priority),
  status: (a, b) => SHIPMENT_STATUSES.indexOf(a.status) - SHIPMENT_STATUSES.indexOf(b.status),
};

/** Tracking ids of the rows left after search and filters, in the chosen order. */
export const selectVisibleShipmentIds = createSelector(
  [selectAllShipments, selectTableFilters],
  (shipments, { search, statuses, priorities, cities, sortKey, sortDirection }) => {
    const query = search.trim().replace(/\s+/g, ' ').toLowerCase();
    const direction = sortDirection === 'asc' ? 1 : -1;
    const compare = COMPARATORS[sortKey ?? 'trackingId'];
    return shipments
      .filter(
        (s) =>
          (query === '' ||
            s.trackingId.toLowerCase().includes(query) ||
            fullName(s).toLowerCase().includes(query)) &&
          (statuses.length === 0 || statuses.includes(s.status)) &&
          (priorities.length === 0 || priorities.includes(s.priority)) &&
          (cities.length === 0 || cities.includes(s.recipient.address.city)),
      )
      .sort((a, b) => direction * compare(a, b) || COMPARATORS.trackingId(a, b))
      .map((s) => s.trackingId);
  },
  { memoizeOptions: { resultEqualityCheck: shallowEqual } },
);
