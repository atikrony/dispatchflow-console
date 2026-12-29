import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import { formatMoney } from '../../../lib/format';
import type { Shipment } from '../types';

const UNIT_PRICE_CELL = { display: { xs: 'none', sm: 'table-cell' }, width: 112 };

/** The parcel's contents, ending in how the item prices become the COD amount. */
export function ManifestTable({ shipment }: { shipment: Shipment }) {
  const discount = shipment.itemsTotal - shipment.codAmount;

  const summaryRow = (label: string, amount: number, isTotal = false) => (
    <TableRow
      sx={{ '& td, & th': { border: 0, py: 0.5, fontWeight: isTotal ? 600 : 400 } }}
    >
      <TableCell component="th" scope="row" colSpan={2}>
        {label}
      </TableCell>
      <TableCell sx={UNIT_PRICE_CELL} />
      <TableCell align="right">{formatMoney(amount)}</TableCell>
    </TableRow>
  );

  return (
    <TableContainer>
      <Table
        size="small"
        aria-label={`Parcel contents of ${shipment.trackingId}`}
        sx={{ tableLayout: 'fixed', '& th, & td': { px: { xs: 0.5, sm: 2 } } }}
      >
        <TableHead>
          <TableRow>
            <TableCell>Item</TableCell>
            <TableCell align="right" sx={{ width: { xs: 32, sm: 72 } }}>
              Qty
            </TableCell>
            <TableCell align="right" sx={UNIT_PRICE_CELL}>
              Unit price
            </TableCell>
            <TableCell align="right" sx={{ width: { xs: 84, sm: 128 } }}>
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
          {summaryRow('Items total', shipment.itemsTotal)}
          {summaryRow('Discount', -discount)}
          {summaryRow('Cash on delivery', shipment.codAmount, true)}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
