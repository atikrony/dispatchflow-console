import ArrowDownward from '@mui/icons-material/ArrowDownward';
import ArrowUpward from '@mui/icons-material/ArrowUpward';
import FilterList from '@mui/icons-material/FilterList';
import FilterListOff from '@mui/icons-material/FilterListOff';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import ListSubheader from '@mui/material/ListSubheader';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Tooltip from '@mui/material/Tooltip';
import { useState } from 'react';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { COLUMNS } from './columns';
import { selectHasActiveFilters, selectTableFilters } from './selectors';
import { filtersCleared, sortToggled } from './tableFiltersSlice';

const LABEL = 'Table options';

/** Sorting in one place, for when the column headers are scrolled out of reach. */
export function TableOptionsMenu() {
  const dispatch = useAppDispatch();
  const { sortKey, sortDirection } = useAppSelector(selectTableFilters);
  const hasActiveFilters = useAppSelector(selectHasActiveFilters);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const DirectionIcon = sortDirection === 'asc' ? ArrowUpward : ArrowDownward;

  return (
    <>
      <Tooltip title={LABEL}>
        <IconButton
          size="small"
          aria-label={LABEL}
          aria-haspopup="menu"
          aria-expanded={anchor !== null}
          onClick={(event) => setAnchor(event.currentTarget)}
        >
          <FilterList fontSize="small" />
        </IconButton>
      </Tooltip>
      <Menu anchorEl={anchor} open={anchor !== null} onClose={() => setAnchor(null)}>
        <ListSubheader sx={{ lineHeight: '32px' }}>Sort by</ListSubheader>
        {COLUMNS.map(
          ({ label, sortKey: key }) =>
            key && (
              <MenuItem
                key={key}
                dense
                selected={key === sortKey}
                onClick={() => dispatch(sortToggled(key))}
              >
                <ListItemText>{label}</ListItemText>
                {key === sortKey && <DirectionIcon sx={{ ml: 2, fontSize: 16 }} />}
              </MenuItem>
            ),
        )}
        <Divider />
        <MenuItem
          dense
          disabled={!hasActiveFilters}
          onClick={() => {
            dispatch(filtersCleared());
            setAnchor(null);
          }}
        >
          <ListItemIcon>
            <FilterListOff fontSize="small" />
          </ListItemIcon>
          Clear filters
        </MenuItem>
      </Menu>
    </>
  );
}
