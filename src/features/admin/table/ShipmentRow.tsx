import ExpandMore from '@mui/icons-material/ExpandMore';
import PersonAddAlt from '@mui/icons-material/PersonAddAlt';
import PersonRemove from '@mui/icons-material/PersonRemove';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Collapse from '@mui/material/Collapse';
import IconButton from '@mui/material/IconButton';
import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { memo } from 'react';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { TruncatedText } from '../../../components/TruncatedText';
import { formatAddress, formatMoney, formatName, pluralize } from '../../../lib/format';
import { ManifestTable } from '../../shipments/components/ManifestTable';
import { PriorityChip } from '../../shipments/components/PriorityChip';
import { StatusChip } from '../../shipments/components/StatusChip';
import { selectShipmentById } from '../../shipments/selectors';
import { priorityChanged } from '../../shipments/shipmentsSlice';
import {
  SHIPMENT_PRIORITIES,
  SHIPMENT_STATUSES,
  type Shipment,
  type ShipmentStatus,
} from '../../shipments/types';
import { COLUMNS } from './columns';
import { InlineSelect } from './InlineSelect';

interface ShipmentRowProps {
  trackingId: string;
  isExpanded: boolean;
  onToggle: (trackingId: string) => void;
  onStatusChange: (trackingId: string, status: ShipmentStatus) => void;
}

const PRIORITY_OPTIONS = SHIPMENT_PRIORITIES.map((priority) => ({
  value: priority,
  content: <PriorityChip priority={priority} />,
}));

/** A parcel nobody carries cannot have a delivery outcome. */
const statusOptions = (shipment: Shipment) =>
  SHIPMENT_STATUSES.map((status) => {
    const needsDriver =
      shipment.assignedDriverId === null && (status === 'Delivered' || status === 'Failed');
    return {
      value: status,
      disabled: needsDriver,
      content: (
        <>
          <StatusChip status={status} />
          {needsDriver && (
            <Typography variant="caption" sx={{ ml: 1 }}>
              Assign it first
            </Typography>
          )}
        </>
      ),
    };
  });

export const ShipmentRow = memo(function ShipmentRow({
  trackingId,
  isExpanded,
  onToggle,
  onStatusChange,
}: ShipmentRowProps) {
  const dispatch = useAppDispatch();
  const shipment = useAppSelector((state) => selectShipmentById(state, trackingId));
  if (!shipment) return null;

  const { recipient, items, status, driverNote } = shipment;
  const detailsId = `details-${trackingId}`;
  const isUnassigned = shipment.assignedDriverId === null;
  const assignLabel = isUnassigned
    ? `Assign ${trackingId} to the driver`
    : `Return ${trackingId} to the pool`;

  return (
    <>
      <TableRow hover className="shipment-row">
        <TableCell component="th" scope="row" className="pin-left" sx={{ fontWeight: 600 }}>
          {trackingId}
        </TableCell>
        <TableCell>
          <TruncatedText sx={{ fontWeight: 600 }}>{formatName(recipient)}</TruncatedText>
          <TruncatedText variant="caption" color="textSecondary" sx={{ display: 'block' }}>
            {recipient.company}
          </TruncatedText>
        </TableCell>
        <TableCell>
          <TruncatedText>{recipient.phone}</TruncatedText>
        </TableCell>
        <TableCell>
          <TruncatedText>{recipient.address.street}</TruncatedText>
        </TableCell>
        <TableCell>
          <TruncatedText>
            {`${recipient.address.city} ${recipient.address.postalCode}`}
          </TruncatedText>
        </TableCell>
        <TableCell>
          <Tooltip
            describeChild
            placement="bottom-start"
            title={
              <Box component="ul" sx={{ m: 0, pl: 2 }}>
                {items.map((item) => (
                  <li key={item.id}>
                    {item.quantity} × {item.title}
                  </li>
                ))}
              </Box>
            }
          >
            <Typography variant="inherit" noWrap>
              {pluralize(items.length, 'item')}: {items.map((item) => item.title).join(', ')}
            </Typography>
          </Tooltip>
        </TableCell>
        <TableCell align="right" sx={{ whiteSpace: 'nowrap', fontWeight: 600 }}>
          {formatMoney(shipment.codAmount)}
        </TableCell>
        <TableCell>
          <InlineSelect
            label={`Priority of ${trackingId}`}
            value={shipment.priority}
            options={PRIORITY_OPTIONS}
            display={<PriorityChip priority={shipment.priority} />}
            onChange={(priority) => dispatch(priorityChanged({ trackingId, priority }))}
          />
        </TableCell>
        <TableCell>
          <InlineSelect
            label={`Status of ${trackingId}`}
            value={status}
            options={statusOptions(shipment)}
            display={<StatusChip status={status} note={driverNote} />}
            onChange={(next) => onStatusChange(trackingId, next)}
          />
        </TableCell>
        <TableCell className="pin-right">
          <Box sx={{ display: 'flex', alignItems: 'center', ml: -0.5 }}>
            <Button
              size="small"
              onClick={() => onToggle(trackingId)}
              aria-expanded={isExpanded}
              aria-controls={detailsId}
              aria-label={`Manifest of ${trackingId}`}
              endIcon={
                <ExpandMore
                  sx={{
                    transform: isExpanded ? 'rotate(180deg)' : 'none',
                    transition: 'transform 150ms',
                  }}
                />
              }
            >
              Manifest
            </Button>
            <Tooltip title={assignLabel}>
              <IconButton
                size="small"
                color="primary"
                aria-label={assignLabel}
                onClick={() =>
                  onStatusChange(trackingId, isUnassigned ? 'Out for Delivery' : 'Unassigned')
                }
              >
                {isUnassigned ? (
                  <PersonAddAlt fontSize="small" />
                ) : (
                  <PersonRemove fontSize="small" />
                )}
              </IconButton>
            </Tooltip>
          </Box>
        </TableCell>
      </TableRow>
      <TableRow id={detailsId}>
        <TableCell
          colSpan={COLUMNS.length}
          sx={{ p: 0, border: isExpanded ? undefined : 0, bgcolor: 'background.default' }}
        >
          <Collapse in={isExpanded} unmountOnExit>
            {/* As wide as the visible part of the table, and stays put while it scrolls sideways. */}
            <Box sx={{ position: 'sticky', left: 0, width: '100cqw', p: { xs: 1.5, sm: 2 } }}>
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { md: 'minmax(220px, 1fr) minmax(0, 2.5fr)' },
                  gap: { xs: 1.5, md: 4 },
                }}
              >
                <Box sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
                  <Typography variant="h3" component="p">
                    {formatName(recipient)}
                  </Typography>
                  <Typography variant="body2">{recipient.company}</Typography>
                  <Typography variant="body2">{formatAddress(recipient.address)}</Typography>
                  <Typography variant="body2">{recipient.phone}</Typography>
                  {driverNote && (
                    <Typography variant="body2" color="error" sx={{ mt: 1 }}>
                      Driver note: {driverNote}
                    </Typography>
                  )}
                </Box>
                <ManifestTable shipment={shipment} />
              </Box>
            </Box>
          </Collapse>
        </TableCell>
      </TableRow>
    </>
  );
});
