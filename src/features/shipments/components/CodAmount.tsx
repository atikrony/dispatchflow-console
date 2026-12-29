import Tooltip from '@mui/material/Tooltip';
import { formatMoney } from '../../../lib/format';
import type { Shipment } from '../types';

/** The cash to collect. The tooltip explains why it is less than the item subtotals add up to. */
export function CodAmount({ shipment }: { shipment: Shipment }) {
  const { itemsTotal, codAmount } = shipment;
  const discount = formatMoney(itemsTotal - codAmount);
  return (
    <Tooltip describeChild title={`Items ${formatMoney(itemsTotal)}, less ${discount} discount`}>
      <span>{formatMoney(codAmount)}</span>
    </Tooltip>
  );
}
