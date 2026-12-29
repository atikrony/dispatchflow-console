import type { AlertColor } from '@mui/material/Alert';
import { createContext, useContext } from 'react';

export interface Notification {
  message: string;
  severity?: AlertColor;
  undo?: () => void;
}

export type Notify = (notification: Notification) => void;

export const NotifyContext = createContext<Notify | null>(null);

export function useNotify(): Notify {
  const notify = useContext(NotifyContext);
  if (!notify) throw new Error('useNotify must be used inside NotifyProvider.');
  return notify;
}
