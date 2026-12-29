import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useStore } from 'react-redux';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import type { RootState } from '../../app/store';
import { useNotify } from '../../components/notifications/notifyContext';
import { selectMyActiveStopIds, selectShipmentById } from '../shipments/selectors';
import { stopDelivered, stopFailed, stopReopened } from '../shipments/shipmentsSlice';

export interface StopActions {
  deliver: (trackingId: string) => void;
  /** Opens the failure dialog; the stop only changes once a reason is saved. */
  fail: (trackingId: string) => void;
  reopen: (trackingId: string) => void;
}

/**
 * What a driver can do with a stop, with an undo that restores its place on the route.
 * `onStopMoved` runs when the driver's own action takes a stop on or off the active route.
 */
export function useStopActions(onStopMoved: () => void) {
  const dispatch = useAppDispatch();
  const store = useStore<RootState>();
  const notify = useNotify();
  const [failingId, setFailingId] = useState<string | null>(null);

  const failingStop = useAppSelector((state) =>
    failingId && selectMyActiveStopIds(state).includes(failingId)
      ? selectShipmentById(state, failingId)
      : null,
  );
  // Dispatch took the stop off the route while the dialog was open. Forgetting it here keeps
  // the dialog from opening by itself if the stop comes back.
  if (failingId && !failingStop) setFailingId(null);

  const reopenAt = useCallback(
    (trackingId: string, index?: number) => {
      onStopMoved();
      dispatch(stopReopened({ trackingId, index }));
    },
    [dispatch, onStopMoved],
  );

  const actions = useMemo<StopActions>(
    () => ({
      deliver: (trackingId) => {
        const index = placeOf(store.getState(), trackingId);
        onStopMoved();
        dispatch(stopDelivered(trackingId));
        notify({
          message: `${trackingId} delivered`,
          undo: () => reopenAt(trackingId, index),
        });
      },
      fail: setFailingId,
      reopen: (trackingId) => {
        reopenAt(trackingId);
        notify({ message: `${trackingId} is back on your route as the last stop` });
      },
    }),
    [dispatch, notify, onStopMoved, reopenAt, store],
  );

  const saveFailure = (reason: string) => {
    if (!failingId) return;
    const trackingId = failingId;
    const index = placeOf(store.getState(), trackingId);
    onStopMoved();
    dispatch(stopFailed({ trackingId, reason }));
    setFailingId(null);
    notify({
      message: `${trackingId} marked as failed`,
      severity: 'info',
      undo: () => reopenAt(trackingId, index),
    });
  };

  return {
    actions,
    failingStop: failingStop ?? null,
    saveFailure,
    cancelFailure: () => setFailingId(null),
  };
}

/**
 * A stop that moves between the active and finished lists leaves the page together with the
 * button that had focus. This hands focus to a heading, so keyboard users keep their place.
 */
export function useFocusAfterMove(activeIds: string[]) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const hasMoved = useRef(false);
  const onStopMoved = useCallback(() => {
    hasMoved.current = true;
  }, []);

  useEffect(() => {
    if (!hasMoved.current) return;
    hasMoved.current = false;
    headingRef.current?.focus({ preventScroll: true });
  }, [activeIds]);

  return [headingRef, onStopMoved] as const;
}

/** Zero-based place among the active stops, which always come first on the route. */
function placeOf(state: RootState, trackingId: string): number {
  return (selectShipmentById(state, trackingId)?.routeOrder ?? 1) - 1;
}
