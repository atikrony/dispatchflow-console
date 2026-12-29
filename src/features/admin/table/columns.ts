import type { SortKey } from './tableFiltersSlice';

export interface Column {
  id: string;
  label: string;
  width: number;
  sortKey?: SortKey;
}

/** Minimum widths. Together they fit a 1366px laptop; wider screens stretch every column. */
export const COLUMNS: Column[] = [
  { id: 'trackingId', label: 'Tracking ID', width: 128, sortKey: 'trackingId' },
  { id: 'recipient', label: 'Recipient & Company', width: 140, sortKey: 'recipient' },
  { id: 'phone', label: 'Phone', width: 116 },
  { id: 'street', label: 'Full Street Address', width: 148 },
  { id: 'city', label: 'City/Zip', width: 120, sortKey: 'city' },
  { id: 'manifest', label: 'Parcel Manifest Summary', width: 212 },
  { id: 'cod', label: 'COD Total', width: 82, sortKey: 'codAmount' },
  { id: 'priority', label: 'Priority', width: 112, sortKey: 'priority' },
  { id: 'status', label: 'Status', width: 150, sortKey: 'status' },
  { id: 'actions', label: 'Actions', width: 94 },
];

export const TABLE_MIN_WIDTH = COLUMNS.reduce((total, column) => total + column.width, 0);
