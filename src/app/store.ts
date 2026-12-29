import { configureStore } from '@reduxjs/toolkit';
import tableFiltersReducer from '../features/admin/table/tableFiltersSlice';
import authReducer from '../features/auth/authSlice';
import shipmentsReducer, {
  initialShipmentsState,
  recordsReceived,
} from '../features/shipments/shipmentsSlice';
import { loadRecords, onRecordsSavedElsewhere, saveRecords } from './recordStorage';

const savedRecords = loadRecords();

export const store = configureStore({
  reducer: {
    auth: authReducer,
    shipments: shipmentsReducer,
    tableFilters: tableFiltersReducer,
  },
  preloadedState: savedRecords
    ? { shipments: { ...initialShipmentsState, ...savedRecords, seedStatus: 'ready' as const } }
    : undefined,
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

/**
 * Mirrors shipment records to localStorage on every change and applies changes saved by
 * other tabs. Records received from another tab are not written back.
 */
export function startRecordSync(): () => void {
  let { shipments, driver } = store.getState().shipments;

  const stopSaving = store.subscribe(() => {
    const next = store.getState().shipments;
    if (next.shipments === shipments && next.driver === driver) return;
    ({ shipments, driver } = next);
    if (shipments.ids.length > 0) saveRecords({ shipments, driver });
  });

  const stopListening = onRecordsSavedElsewhere((records) => {
    ({ shipments, driver } = records);
    store.dispatch(recordsReceived(records));
  });

  return () => {
    stopSaving();
    stopListening();
  };
}
