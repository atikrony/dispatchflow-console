import type { SortKey } from './tableFiltersSlice';

export interface Column {
  id: string;
  label: string;
  width: number;
  sortKey?: SortKey;
  align?: 'right';
}

/** Minimum widths. Together they fit a 1366px laptop; wider screens stretch every column. */
export const COLUMNS: Column[] = [
  { id: 'trackingId', label: 'Tracking ID', width: 104, sortKey: 'trackingId' },
  { id: 'recipient', label: 'Recipient', width: 126, sortKey: 'recipient' },
  { id: 'phone', label: 'Phone', width: 118 },
  { id: 'street', label: 'Full street address', width: 122 },
  { id: 'city', label: 'City / postal code', width: 140, sortKey: 'city' },
  { id: 'manifest', label: 'Manifest items summary', width: 154 },
  { id: 'cod', label: 'COD total', width: 90, sortKey: 'codAmount', align: 'right' },
  { id: 'priority', label: 'Priority', width: 134, sortKey: 'priority' },
  { id: 'status', label: 'Status', width: 172, sortKey: 'status' },
  { id: 'actions', label: 'Actions', width: 124 },
];

export const TABLE_MIN_WIDTH = COLUMNS.reduce((total, column) => total + column.width, 0);
