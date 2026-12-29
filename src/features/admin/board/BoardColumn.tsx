import { useDroppable } from '@dnd-kit/core';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { useId, type ReactNode } from 'react';
import { signPlate } from '../../../theme/signPlate';
import type { ColumnId } from './boardDrag';

interface BoardColumnProps {
  id: ColumnId;
  title: string;
  subtitle: string;
  count: number;
  emptyText: string;
  /** A parcel is being dragged and would land here. */
  isTarget: boolean;
  isDragActive: boolean;
  children: ReactNode;
}

export function BoardColumn({
  id,
  title,
  subtitle,
  count,
  emptyText,
  isTarget,
  isDragActive,
  children,
}: BoardColumnProps) {
  const { setNodeRef } = useDroppable({ id });
  const headingId = useId();
  const isQueue = id === 'queue';

  return (
    <Grid size={{ xs: 12, md: 6 }}>
      <Paper
        ref={setNodeRef}
        component="section"
        aria-labelledby={headingId}
        variant="outlined"
        sx={{ display: 'flex', flexDirection: 'column', height: 436, p: 1 }}
      >
        <Box
          sx={[
            { display: 'flex', alignItems: 'center', gap: 1.5, px: 2, py: 1.25, flexShrink: 0 },
            isQueue
              ? signPlate()
              : {
                  outline: '1.5px solid',
                  outlineColor: 'text.secondary',
                  outlineOffset: '-1.5px',
                  borderRadius: 1.5,
                },
          ]}
        >
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="h2" component="h3" id={headingId} noWrap>
              {title}
            </Typography>
            <Typography variant="body2" color={isQueue ? 'inherit' : 'textSecondary'}>
              {subtitle}
            </Typography>
          </Box>
          <Chip
            label={count}
            aria-label={`${count} parcels`}
            sx={isQueue ? { bgcolor: 'sign.marker', color: 'sign.onMarker' } : undefined}
          />
        </Box>
        <Box
          sx={{
            flex: 1,
            minHeight: 0,
            mt: 1,
            p: 1,
            overflowY: 'auto',
            borderRadius: 1,
            border: '2px dashed',
            borderColor: isTarget ? 'primary.main' : isDragActive ? 'divider' : 'transparent',
            bgcolor: isTarget ? 'action.hover' : 'transparent',
            transition: 'background-color 120ms, border-color 120ms',
          }}
        >
          {count === 0 ? (
            <Box sx={{ display: 'grid', placeItems: 'center', height: '100%', px: 3 }}>
              <Typography color="textSecondary" sx={{ textAlign: 'center', textWrap: 'balance' }}>
                {emptyText}
              </Typography>
            </Box>
          ) : (
            <Box
              component="ul"
              sx={{ display: 'grid', gap: 1, listStyle: 'none', p: 0, m: 0, '& > li': { minWidth: 0 } }}
            >
              {children}
            </Box>
          )}
        </Box>
      </Paper>
    </Grid>
  );
}
