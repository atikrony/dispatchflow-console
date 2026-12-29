import Box from '@mui/material/Box';
import Grid, { type GridSize } from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';
import { useAppSelector } from '../../app/hooks';
import { BanknotesIcon, CircleCheckIcon, FastTruckIcon } from '../../components/icons';
import { formatMoney } from '../../lib/format';
import { selectRouteKpis } from '../shipments/selectors';

interface KpiCardProps {
  label: string;
  value: string;
  icon: ReactNode;
  tint: 'blue' | 'green' | 'amber';
  /** Grid columns out of 12 on phones; from md up the cards share one row. */
  phoneSize: GridSize;
}

function KpiCard({ label, value, icon, tint, phoneSize }: KpiCardProps) {
  return (
    <Grid component="li" size={{ xs: phoneSize, md: 4 }}>
      <Paper
        variant="outlined"
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: { xs: 1, sm: 1.75 },
          height: '100%',
          minHeight: 86,
          px: { xs: 1.25, sm: 2.5 },
          py: 1.5,
          boxShadow: '0 1px 2px rgb(0 0 0 / 0.05)',
        }}
      >
        <Box
          aria-hidden
          sx={{
            display: 'grid',
            placeItems: 'center',
            width: 42,
            height: 42,
            flexShrink: 0,
            borderRadius: 1,
            bgcolor: `tint.${tint}.fill`,
            color: `tint.${tint}.text`,
          }}
        >
          {icon}
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography
            component="h2"
            color="textSecondary"
            sx={{
              fontSize: '0.6563rem',
              fontWeight: 500,
              lineHeight: 1.4,
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
            }}
          >
            {label}
          </Typography>
          <Typography
            component="p"
            sx={{ fontSize: '1.2813rem', fontWeight: 600, lineHeight: 1.3, overflowWrap: 'anywhere' }}
          >
            {value}
          </Typography>
        </Box>
      </Paper>
    </Grid>
  );
}

export function RouteKpis() {
  const kpis = useAppSelector(selectRouteKpis);
  return (
    <Grid
      container
      component="ul"
      aria-label="Route summary"
      spacing={{ xs: 1.25, sm: 2.5 }}
      sx={{ listStyle: 'none', p: 0, m: 0 }}
    >
      <KpiCard
        label="Assigned Stops"
        value={String(kpis.assignedStops)}
        icon={<FastTruckIcon />}
        tint="blue"
        phoneSize={6}
      />
      <KpiCard
        label="Completed Deliveries"
        value={`${kpis.completedDeliveries} / ${kpis.assignedStops}`}
        icon={<CircleCheckIcon />}
        tint="green"
        phoneSize={6}
      />
      <KpiCard
        label="Remaining COD Cash"
        value={formatMoney(kpis.remainingCod)}
        icon={<BanknotesIcon />}
        tint="amber"
        phoneSize={12}
      />
    </Grid>
  );
}
