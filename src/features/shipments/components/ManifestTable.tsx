import Paper from '@mui/material/Paper';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import { formatMoney } from '../../../lib/format';
import type { Shipment } from '../types';

const UNIT_PRICE_CELL = { display: { xs: 'none', sm: 'table-cell' }, width: '21%' };

/** The products inside a parcel. */
export function ManifestTable({ shipment }: { shipment: Shipment }) {
  return (
    <TableContainer component={Paper} variant="outlined">
      <Table
        size="small"
        aria-label={`Parcel contents of ${shipment.trackingId}`}
        sx={{
          tableLayout: 'fixed',
          '& th, & td': { px: { xs: 0.75, sm: 1.25 }, py: 0.75 },
          '& thead th': { bgcolor: 'background.default' },
          '& tbody tr:last-of-type td': { borderBottom: 0 },
        }}
      >
        <TableHead>
          <TableRow>
            <TableCell>Product Title</TableCell>
            <TableCell align="right" sx={{ width: { xs: 36, sm: '15%' } }}>
              Qty
            </TableCell>
            <TableCell align="right" sx={UNIT_PRICE_CELL}>
              Unit Price
            </TableCell>
            <TableCell align="right" sx={{ width: { xs: 88, sm: '21%' } }}>
              Subtotal
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {shipment.items.map((item) => (
            <TableRow key={item.id}>
              <TableCell sx={{ overflowWrap: 'anywhere' }}>{item.title}</TableCell>
              <TableCell align="right">{item.quantity}</TableCell>
              <TableCell align="right" sx={UNIT_PRICE_CELL}>
                {formatMoney(item.unitPrice)}
              </TableCell>
              <TableCell align="right">{formatMoney(item.subtotal)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
