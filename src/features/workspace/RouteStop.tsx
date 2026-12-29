import CheckRounded from '@mui/icons-material/CheckRounded';
import CloseRounded from '@mui/icons-material/CloseRounded';
import Box from '@mui/material/Box';
import type { ReactNode } from 'react';
import type { ShipmentStatus } from '../shipments/types';

interface RouteMarkerProps {
  status: ShipmentStatus;
  position: number;
  isNext: boolean;
}

/** The numbered point on the route line. Yellow marks where the driver goes next. */
function RouteMarker({ status, position, isNext }: RouteMarkerProps) {
  const isActive = status === 'Out for Delivery';
  const colors = !isActive
    ? { bgcolor: 'background.paper', color: 'text.secondary', borderColor: 'text.secondary' }
    : isNext
      ? { bgcolor: 'sign.marker', color: 'sign.onMarker', borderColor: 'sign.panel' }
      : { bgcolor: 'sign.panel', color: '#fff', borderColor: 'sign.panel' };

  return (
    <Box
      aria-hidden
      sx={{
        position: 'absolute',
        left: 0,
        top: { xs: 14, sm: 18 },
        width: { xs: 28, sm: 36 },
        height: { xs: 28, sm: 36 },
        borderRadius: '50%',
        border: '2px solid',
        ...colors,
        display: 'grid',
        placeItems: 'center',
        typography: 'h3',
        fontSize: { xs: '0.9375rem', sm: '1.0625rem' },
      }}
    >
      {isActive && position}
      {status === 'Delivered' && <CheckRounded fontSize="small" />}
      {status === 'Failed' && <CloseRounded fontSize="small" />}
    </Box>
  );
}

const ROUTE_GUTTER = { xs: '38px', sm: '52px' };

/** Positions a stop card beside its marker on the route line. */
export function RouteStop({ children, ...marker }: RouteMarkerProps & { children: ReactNode }) {
  return (
    <Box sx={{ position: 'relative', pl: ROUTE_GUTTER, pb: 1.5 }}>
      <RouteMarker {...marker} />
      {children}
    </Box>
  );
}

/** The line that connects the markers of the stops inside it. */
export function RouteLine({ children, label }: { children: ReactNode; label: string }) {
  return (
    <Box
      component="ol"
      aria-label={label}
      sx={{
        position: 'relative',
        listStyle: 'none',
        m: 0,
        p: 0,
        '&::before': {
          content: '""',
          position: 'absolute',
          left: { xs: 12, sm: 16 },
          top: 24,
          bottom: 24,
          width: 4,
          bgcolor: 'sign.panel',
        },
        // Hides the line below the last marker, so the route ends at its last stop.
        '& > li:last-of-type > ::after': {
          content: '""',
          position: 'absolute',
          left: { xs: 12, sm: 16 },
          top: { xs: 42, sm: 54 },
          bottom: 0,
          width: 4,
          bgcolor: 'background.default',
        },
      }}
    >
      {children}
    </Box>
  );
}
