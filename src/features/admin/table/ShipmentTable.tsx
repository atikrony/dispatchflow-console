import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import type { SystemStyleObject } from '@mui/system';
import type { Theme } from '@mui/material/styles';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TableSortLabel from '@mui/material/TableSortLabel';
import Typography from '@mui/material/Typography';
import { useCallback, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { useNotify } from '../../../components/notifications/notifyContext';
import { FailureDialog } from '../../shipments/components/FailureDialog';
import { selectShipmentById } from '../../shipments/selectors';
import {
  shipmentAssigned,
  shipmentUnassigned,
  stopDelivered,
  stopFailed,
} from '../../shipments/shipmentsSlice';
import type { ShipmentStatus } from '../../shipments/types';
import { HEADING_SCROLL_MARGIN, TABLE_HEADING_ID } from '../sections';
import { COLUMNS, TABLE_MIN_WIDTH } from './columns';
import { selectTableFilters, selectVisibleShipmentIds } from './selectors';
import { ShipmentRow } from './ShipmentRow';
import { filtersCleared, sortToggled } from './tableFiltersSlice';
import { TableToolbar } from './TableToolbar';
import { useScrollEdges } from './useScrollEdges';

const EDGE_SHADOW = {
  content: '""',
  position: 'absolute',
  top: 0,
  bottom: -1,
  width: 8,
  pointerEvents: 'none',
} as const;

/** Tracking ID stays on the left at every size; Actions is pinned right once there is room. */
const PINNED_COLUMNS: SystemStyleObject<Theme> = {
  '& .pin-left, & .pin-right': { bgcolor: 'background.paper', zIndex: 2 },
  '& .pin-left': { position: 'sticky', left: 0 },
  '& .pin-right': { position: { sm: 'sticky' }, right: { xs: 'auto', sm: 0 } },
  '& thead .pin-left, & thead .pin-right': { zIndex: 4 },
  '& .shipment-row:hover > .pin-left, & .shipment-row:hover > .pin-right': {
    backgroundImage: (theme) =>
      `linear-gradient(${(theme.vars ?? theme).palette.action.hover} 0 0)`,
  },
  '&[data-hidden-left="true"] .pin-left::after': {
    ...EDGE_SHADOW,
    left: '100%',
    background: 'linear-gradient(to right, rgb(0 0 0 / 0.18), transparent)',
  },
  '&[data-hidden-right="true"] .pin-right::after': {
    ...EDGE_SHADOW,
    display: { xs: 'none', sm: 'block' },
    right: '100%',
    background: 'linear-gradient(to left, rgb(0 0 0 / 0.18), transparent)',
  },
};

/** The arrow hangs in the cell padding, so it never pushes a heading out of its column. */
const SORT_LABEL: SystemStyleObject<Theme> = {
  verticalAlign: 'top',
  '& .MuiTableSortLabel-icon': { position: 'absolute', left: '100%', mx: 0.25, fontSize: 14 },
};

const pinClass = (columnId: string) =>
  columnId === 'trackingId' ? 'pin-left' : columnId === 'actions' ? 'pin-right' : undefined;

export function ShipmentTable() {
  const dispatch = useAppDispatch();
  const notify = useNotify();
  const visibleIds = useAppSelector(selectVisibleShipmentIds);
  const { sortKey, sortDirection } = useAppSelector(selectTableFilters);
  const [expandedIds, setExpandedIds] = useState<ReadonlySet<string>>(new Set());
  const [failingId, setFailingId] = useState<string | null>(null);
  const { ref: scrollRef, edges } = useScrollEdges();

  const failingShipment = useAppSelector((state) => {
    const shipment = failingId ? selectShipmentById(state, failingId) : undefined;
    return shipment?.assignedDriverId ? shipment : null;
  });
  // The parcel went back to the pool while the dialog was open, so there is nothing to report.
  if (failingId && !failingShipment) setFailingId(null);

  const toggleRow = useCallback((trackingId: string) => {
    setExpandedIds((current) => {
      const next = new Set(current);
      if (!next.delete(trackingId)) next.add(trackingId);
      return next;
    });
  }, []);

  const changeStatus = useCallback(
    (trackingId: string, status: ShipmentStatus) => {
      switch (status) {
        case 'Failed':
          setFailingId(trackingId);
          return;
        case 'Unassigned':
          dispatch(shipmentUnassigned(trackingId));
          notify({ message: `${trackingId} returned to the pool` });
          return;
        case 'Out for Delivery':
          dispatch(shipmentAssigned({ trackingId }));
          notify({ message: `${trackingId} is out for delivery` });
          return;
        case 'Delivered':
          dispatch(stopDelivered(trackingId));
          notify({ message: `${trackingId} delivered` });
      }
    },
    [dispatch, notify],
  );

  const saveFailure = (reason: string) => {
    if (!failingId) return;
    dispatch(stopFailed({ trackingId: failingId, reason }));
    notify({ message: `${failingId} marked as failed`, severity: 'info' });
    setFailingId(null);
  };

  return (
    <Paper component="section" aria-labelledby={TABLE_HEADING_ID} elevation={1}>
      <Typography
        variant="h2"
        id={TABLE_HEADING_ID}
        sx={{ px: 1.75, pt: 1.75, pb: 1.75, scrollMarginTop: HEADING_SCROLL_MARGIN }}
      >
        Master Shipment Table
      </Typography>
      <TableToolbar />
      <TableContainer
        ref={scrollRef}
        data-hidden-left={edges.left}
        data-hidden-right={edges.right}
        sx={[
          {
            containerType: 'inline-size',
            maxHeight: 'min(80dvh, 900px)',
            mt: 1.25,
          },
          PINNED_COLUMNS,
        ]}
      >
        <Table
          stickyHeader
          size="small"
          aria-label="Master shipment table"
          sx={{
            tableLayout: 'fixed',
            minWidth: TABLE_MIN_WIDTH,
            '& > thead th, & > tbody > .shipment-row > *': {
              px: 1,
              py: 0.5,
            },
            '& tbody .pin-left.pin-left': { pl: 1.5 },
            // Lines the heading up with the tracking IDs, past the pin.
            '& thead .pin-left.pin-left': { pl: 5.5 },
          }}
        >
          <colgroup>
            {COLUMNS.map((column) => (
              <col key={column.id} style={{ width: column.width }} />
            ))}
          </colgroup>
          <TableHead>
            <TableRow>
              {COLUMNS.map((column) => {
                const isSorted = column.sortKey === sortKey;
                return (
                  <TableCell
                    key={column.id}
                    className={pinClass(column.id)}
                    sortDirection={isSorted ? sortDirection : false}
                    sx={{ bgcolor: 'background.paper', whiteSpace: 'nowrap', height: 38 }}
                  >
                    {column.sortKey ? (
                      <TableSortLabel
                        active={isSorted}
                        direction={isSorted ? sortDirection : 'asc'}
                        onClick={() => column.sortKey && dispatch(sortToggled(column.sortKey))}
                        sx={SORT_LABEL}
                      >
                        {column.label}
                      </TableSortLabel>
                    ) : (
                      column.label
                    )}
                  </TableCell>
                );
              })}
            </TableRow>
          </TableHead>
          <TableBody sx={{ '& > .shipment-row': { height: 43 } }}>
            {visibleIds.map((id) => (
              <ShipmentRow
                key={id}
                trackingId={id}
                isExpanded={expandedIds.has(id)}
                onToggle={toggleRow}
                onStatusChange={changeStatus}
              />
            ))}
            {visibleIds.length === 0 && (
              <TableRow>
                <TableCell colSpan={COLUMNS.length} sx={{ p: 0, border: 0 }}>
                  <Box
                    sx={{
                      position: 'sticky',
                      left: 0,
                      width: '100cqw',
                      py: 6,
                      px: 2,
                      textAlign: 'center',
                    }}
                  >
                    <Typography sx={{ mb: 1 }}>No shipments match these filters.</Typography>
                    <Button variant="outlined" onClick={() => dispatch(filtersCleared())}>
                      Clear filters
                    </Button>
                  </Box>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
      <FailureDialog
        shipment={failingShipment}
        onCancel={() => setFailingId(null)}
        onSave={saveFailure}
      />
    </Paper>
  );
}
