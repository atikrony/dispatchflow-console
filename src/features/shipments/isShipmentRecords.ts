import type { ShipmentRecords } from './shipmentsSlice';
import { SHIPMENT_PRIORITIES, SHIPMENT_STATUSES } from './types';

type Fields = Record<string, unknown>;

const isObject = (value: unknown): value is Fields => typeof value === 'object' && value !== null;
const isText = (value: unknown) => typeof value === 'string';
const isNumber = (value: unknown) => typeof value === 'number' && Number.isFinite(value);
const isOneOf = (options: readonly unknown[], value: unknown) => options.includes(value);

const isItem = (value: unknown) =>
  isObject(value) &&
  isText(value.title) &&
  [value.id, value.quantity, value.unitPrice, value.subtotal].every(isNumber);

const isAddress = (value: unknown) =>
  isObject(value) && [value.street, value.city, value.state, value.postalCode].every(isText);

const isRecipient = (value: unknown) =>
  isObject(value) &&
  isNumber(value.id) &&
  [value.firstName, value.lastName, value.phone, value.company].every(isText) &&
  isAddress(value.address);

const isShipment = (value: unknown, trackingId: unknown) =>
  isObject(value) &&
  value.trackingId === trackingId &&
  [value.cartId, value.itemsTotal, value.codAmount, value.routeOrder].every(isNumber) &&
  isRecipient(value.recipient) &&
  Array.isArray(value.items) &&
  value.items.every(isItem) &&
  isOneOf(SHIPMENT_STATUSES, value.status) &&
  isOneOf(SHIPMENT_PRIORITIES, value.priority) &&
  isText(value.driverNote) &&
  // A parcel is unassigned exactly when it has no driver.
  (value.status === 'Unassigned' ? value.assignedDriverId === null : isText(value.assignedDriverId));

/** Checks data read from localStorage, which anyone can edit, before it reaches the store. */
export function isShipmentRecords(value: unknown): value is ShipmentRecords {
  if (!isObject(value) || !isObject(value.shipments) || !isObject(value.driver)) return false;
  const { ids, entities } = value.shipments;
  return (
    Array.isArray(ids) &&
    ids.length > 0 &&
    isObject(entities) &&
    new Set(ids).size === ids.length &&
    Object.keys(entities).length === ids.length &&
    ids.every((id) => isShipment(entities[id], id)) &&
    isText(value.driver.id) &&
    isText(value.driver.email)
  );
}
