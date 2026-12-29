import { useDroppable } from '@dnd-kit/core';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { useId, type ReactNode } from 'react';
import type { ColumnId } from './boardDrag';

interface BoardColumnProps {
  id: ColumnId;
  title: string;
  count: number;
  emptyText: string;
  /** A parcel is being dragged and would land here. */
  isTarget: boolean;
  children: ReactNode;
}

export function BoardColumn({
  id,
  title,
  count,
  emptyText,
  isTarget,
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
        elevation={1}
        sx={{
          display: 'flex',
          flexDirection: 'column',
          // Taller windows show more parcels at once; the table stays in view below.
          height: 'clamp(290px, 38vh, 440px)',
          p: 1.75,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.75, flexShrink: 0 }}>
          <Typography variant="h3" id={headingId} sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
            {title}
          </Typography>
          <Chip
            label={count}
            size="small"
            aria-label={`${count} parcels`}
            sx={{ height: 21, minWidth: 21, flexShrink: 0, '& .MuiChip-label': { px: 0.75 } }}
          />
        </Box>
        <Box
          sx={{
            flex: 1,
            minHeight: 0,
            overflowY: 'auto',
            scrollbarWidth: 'thin',
            borderRadius: 1,
            border: '2px dashed',
            borderColor: isQueue || isTarget ? 'tint.blue.edge' : 'transparent',
            bgcolor: isTarget ? 'tint.blue.fill' : isQueue ? 'tint.blue.surface' : 'transparent',
            transition: 'background-color 120ms, border-color 120ms',
            // The pool has no visible frame, so its cards line up with the heading instead.
            ...(isQueue ? { px: 1.25, py: 1.75 } : { p: 0.5, mx: '-6px', mb: '-6px' }),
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
              sx={{
                display: 'grid',
                gap: '7px',
                listStyle: 'none',
                p: 0,
                m: 0,
                '& > li': { minWidth: 0 },
              }}
            >
              {children}
            </Box>
          )}
        </Box>
      </Paper>
    </Grid>
  );
}
