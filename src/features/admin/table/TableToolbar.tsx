import Clear from '@mui/icons-material/Clear';
import Search from '@mui/icons-material/Search';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { selectCities, selectShipmentCount } from '../../shipments/selectors';
import { SHIPMENT_PRIORITIES, SHIPMENT_STATUSES } from '../../shipments/types';
import { MultiSelectFilter } from './MultiSelectFilter';
import {
  selectHasActiveFilters,
  selectTableFilters,
  selectVisibleShipmentIds,
} from './selectors';
import { TableOptionsMenu } from './TableOptionsMenu';
import {
  citiesChanged,
  filtersCleared,
  prioritiesChanged,
  searchChanged,
  statusesChanged,
} from './tableFiltersSlice';

/** Keeps the row count available to screen readers while there is nothing to show. */
const SCREEN_READER_ONLY = {
  position: 'absolute',
  width: '1px',
  height: '1px',
  overflow: 'hidden',
  clipPath: 'inset(50%)',
};

const without = <T,>(values: T[], removed: T) => values.filter((value) => value !== removed);

export function TableToolbar() {
  const dispatch = useAppDispatch();
  const { search, statuses, priorities, cities } = useAppSelector(selectTableFilters);
  const allCities = useAppSelector(selectCities);
  const total = useAppSelector(selectShipmentCount);
  const visible = useAppSelector((state) => selectVisibleShipmentIds(state).length);
  const hasActiveFilters = useAppSelector(selectHasActiveFilters);

  const activeFilters = [
    ...statuses.map((value) => ({
      value,
      remove: () => dispatch(statusesChanged(without(statuses, value))),
    })),
    ...priorities.map((value) => ({
      value,
      remove: () => dispatch(prioritiesChanged(without(priorities, value))),
    })),
    ...cities.map((value) => ({
      value,
      remove: () => dispatch(citiesChanged(without(cities, value))),
    })),
  ];

  return (
    <>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1.5, px: 1.75 }}>
        <TextField
          size="small"
          placeholder="Search"
          value={search}
          onChange={(event) => dispatch(searchChanged(event.target.value))}
          sx={{ flex: { xs: '1 1 100%', md: '0 1 364px' }, mr: { md: 'auto' } }}
          slotProps={{
            htmlInput: {
              type: 'search',
              'aria-label': 'Search tracking ID or recipient',
              sx: { '&::-webkit-search-cancel-button': { display: 'none' } },
            },
            input: {
              sx: { height: 34, pl: 1.25, fontSize: '0.8438rem' },
              startAdornment: (
                <InputAdornment position="start">
                  <Search fontSize="small" />
                </InputAdornment>
              ),
              endAdornment: search && (
                <InputAdornment position="end">
                  <IconButton
                    size="small"
                    edge="end"
                    aria-label="Clear search"
                    onClick={() => dispatch(searchChanged(''))}
                  >
                    <Clear fontSize="small" />
                  </IconButton>
                </InputAdornment>
              ),
            },
          }}
        />
        <MultiSelectFilter
          label="Status"
          options={SHIPMENT_STATUSES}
          selected={statuses}
          onChange={(values) => dispatch(statusesChanged(values))}
        />
        <MultiSelectFilter
          label="Priority"
          options={SHIPMENT_PRIORITIES}
          selected={priorities}
          onChange={(values) => dispatch(prioritiesChanged(values))}
        />
        <MultiSelectFilter
          label="City"
          options={allCities}
          selected={cities}
          onChange={(values) => dispatch(citiesChanged(values))}
        />
        <TableOptionsMenu />
      </Box>
      <Stack
        direction="row"
        sx={
          hasActiveFilters
            ? { flexWrap: 'wrap', alignItems: 'center', gap: 1, px: 1.75, pt: 1.25 }
            : SCREEN_READER_ONLY
        }
      >
        <Typography variant="body2" color="textSecondary" role="status" sx={{ mr: 0.5 }}>
          Showing {visible} of {total} shipments
        </Typography>
        {activeFilters.map(({ value, remove }) => (
          <Chip key={value} size="small" label={value} onDelete={remove} />
        ))}
        {hasActiveFilters && (
          <Button size="small" onClick={() => dispatch(filtersCleared())}>
            Clear filters
          </Button>
        )}
      </Stack>
    </>
  );
}
