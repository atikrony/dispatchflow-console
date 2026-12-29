import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { sessionEnded } from '../../auth/authSlice';
import type { ShipmentPriority, ShipmentStatus } from '../../shipments/types';

export type SortKey =
  | 'trackingId'
  | 'recipient'
  | 'city'
  | 'codAmount'
  | 'priority'
  | 'status';

export interface TableFilters {
  search: string;
  statuses: ShipmentStatus[];
  priorities: ShipmentPriority[];
  cities: string[];
  /** null keeps the natural order, by tracking ID, without marking a column as sorted. */
  sortKey: SortKey | null;
  sortDirection: 'asc' | 'desc';
}

const initialState: TableFilters = {
  search: '',
  statuses: [],
  priorities: [],
  cities: [],
  sortKey: null,
  sortDirection: 'asc',
};

const tableFiltersSlice = createSlice({
  name: 'tableFilters',
  initialState,
  reducers: {
    searchChanged(state, action: PayloadAction<string>) {
      state.search = action.payload;
    },
    statusesChanged(state, action: PayloadAction<ShipmentStatus[]>) {
      state.statuses = action.payload;
    },
    prioritiesChanged(state, action: PayloadAction<ShipmentPriority[]>) {
      state.priorities = action.payload;
    },
    citiesChanged(state, action: PayloadAction<string[]>) {
      state.cities = action.payload;
    },
    filtersCleared(state) {
      state.search = '';
      state.statuses = [];
      state.priorities = [];
      state.cities = [];
    },
    sortToggled(state, action: PayloadAction<SortKey>) {
      const isSameColumn = state.sortKey === action.payload;
      state.sortDirection = isSameColumn && state.sortDirection === 'asc' ? 'desc' : 'asc';
      state.sortKey = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(sessionEnded, () => initialState);
  },
});

export const {
  searchChanged,
  statusesChanged,
  prioritiesChanged,
  citiesChanged,
  filtersCleared,
  sortToggled,
} = tableFiltersSlice.actions;

export default tableFiltersSlice.reducer;
