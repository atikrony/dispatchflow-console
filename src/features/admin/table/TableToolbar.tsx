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
import { selectTableFilters, selectVisibleShipmentIds } from './selectors';
import {
  citiesChanged,
  filtersCleared,
  prioritiesChanged,
  searchChanged,
  statusesChanged,
} from './tableFiltersSlice';

const without = <T,>(values: T[], removed: T) => values.filter((value) => value !== removed);

export function TableToolbar() {
  const dispatch = useAppDispatch();
  const { search, statuses, priorities, cities } = useAppSelector(selectTableFilters);
  const allCities = useAppSelector(selectCities);
  const total = useAppSelector(selectShipmentCount);
  const visible = useAppSelector((state) => selectVisibleShipmentIds(state).length);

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
    <Stack spacing={1.5} sx={{ p: 2 }}>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
        <TextField
          size="small"
          label="Search tracking ID or recipient"
          value={search}
          onChange={(event) => dispatch(searchChanged(event.target.value))}
          sx={{ flex: '1 1 280px', maxWidth: { md: 380 } }}
          slotProps={{
            htmlInput: { type: 'search', sx: { '&::-webkit-search-cancel-button': { display: 'none' } } },
            input: {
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
      </Box>
      <Stack
        direction="row"
        sx={{ flexWrap: 'wrap', alignItems: 'center', gap: 1, minHeight: 32 }}
      >
        <Typography variant="body2" color="textSecondary" role="status" sx={{ mr: 0.5 }}>
          Showing {visible} of {total} shipments
        </Typography>
        {activeFilters.map(({ value, remove }) => (
          <Chip key={value} size="small" label={value} onDelete={remove} />
        ))}
        {(activeFilters.length > 0 || search) && (
          <Button size="small" onClick={() => dispatch(filtersCleared())}>
            Clear filters
          </Button>
        )}
      </Stack>
    </Stack>
  );
}
