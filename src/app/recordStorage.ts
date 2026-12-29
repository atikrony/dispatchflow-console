import { isShipmentRecords } from '../features/shipments/isShipmentRecords';
import type { ShipmentRecords } from '../features/shipments/shipmentsSlice';

const STORAGE_KEY = 'dispatchflow/records/v1';

/** Reads the saved records. Missing or damaged data counts as an empty store. */
export function loadRecords(): ShipmentRecords | null {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
    return isShipmentRecords(value) ? value : null;
  } catch {
    return null;
  }
}

/** Saves records. The app keeps working in memory when storage is full or blocked. */
export function saveRecords(records: ShipmentRecords): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Nothing to do: the Redux store still holds the records for this session.
  }
}

/** Removes the saved records, so the next page load fetches a fresh copy. */
export function clearRecords(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage is blocked, so nothing was saved in the first place.
  }
}

/**
 * Calls back when another tab saves records. It reads what is stored now, not what the event
 * carried: when two tabs save at the same moment, both then settle on the last write.
 */
export function onRecordsSavedElsewhere(callback: (records: ShipmentRecords) => void): () => void {
  const listener = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY) return;
    const records = loadRecords();
    if (records) callback(records);
  };
  window.addEventListener('storage', listener);
  return () => window.removeEventListener('storage', listener);
}
