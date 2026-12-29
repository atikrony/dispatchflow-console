import Grid, { type GridSize } from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { useAppSelector } from '../../app/hooks';
import { formatMoney } from '../../lib/format';
import { signPlate } from '../../theme/signPlate';
import { selectRouteKpis } from '../shipments/selectors';

interface KpiSignProps {
  label: string;
  value: string;
  detail: string;
  /** Grid columns out of 12 on phones; from md up the signs share one row. */
  phoneSize: GridSize;
}

function KpiSign({ label, value, detail, phoneSize }: KpiSignProps) {
  return (
    <Grid component="li" size={{ xs: phoneSize, md: 4 }}>
      <Paper elevation={0} sx={{ ...signPlate(), height: '100%', px: 2.5, py: 2 }}>
        <Typography variant="subtitle2" component="h2">
          {label}
        </Typography>
        <Typography
          component="p"
          sx={{
            typography: 'h1',
            fontSize: { xs: '1.875rem', md: '2.25rem' },
            lineHeight: 1.15,
            overflowWrap: 'anywhere',
          }}
        >
          {value}
        </Typography>
        <Typography variant="body2">{detail}</Typography>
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
      spacing={{ xs: 1, sm: 1.5 }}
      sx={{ listStyle: 'none', p: 0, m: 0 }}
    >
      <KpiSign
        label="Assigned stops"
        value={String(kpis.assignedStops)}
        detail={`${kpis.remainingStops} still to visit`}
        phoneSize={6}
      />
      <KpiSign
        label="Completed deliveries"
        value={`${kpis.completedDeliveries} / ${kpis.assignedStops}`}
        detail={`${kpis.failedDeliveries} failed`}
        phoneSize={6}
      />
      <KpiSign
        label="Remaining COD cash to collect"
        value={formatMoney(kpis.remainingCod)}
        detail={`${formatMoney(kpis.collectedCod)} collected`}
        phoneSize={12}
      />
    </Grid>
  );
}
