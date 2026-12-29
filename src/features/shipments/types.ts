export const SHIPMENT_STATUSES = [
  'Unassigned',
  'Out for Delivery',
  'Delivered',
  'Failed',
] as const;
export type ShipmentStatus = (typeof SHIPMENT_STATUSES)[number];

export const SHIPMENT_PRIORITIES = ['Express', 'Standard', 'Fragile'] as const;
export type ShipmentPriority = (typeof SHIPMENT_PRIORITIES)[number];

export interface Address {
  street: string;
  city: string;
  state: string;
  postalCode: string;
}

export interface Recipient {
  id: number;
  firstName: string;
  lastName: string;
  phone: string;
  company: string;
  address: Address;
}

export interface ManifestItem {
  id: number;
  title: string;
  quantity: number;
  unitPrice: number;
  /** quantity x unitPrice, before the cart discount. */
  subtotal: number;
}

export interface Shipment {
  trackingId: string;
  cartId: number;
  recipient: Recipient;
  items: ManifestItem[];
  /** Cart value before discounts. */
  itemsTotal: number;
  /** cart.discountedTotal: the cash the driver collects at the door. */
  codAmount: number;
  /** null while the parcel waits in the unassigned pool. */
  assignedDriverId: string | null;
  /** 1-based position on the driver's route; 0 while unassigned. */
  routeOrder: number;
  status: ShipmentStatus;
  priority: ShipmentPriority;
  /** Reason recorded when a delivery fails; empty otherwise. */
  driverNote: string;
}

export interface Driver {
  /** Firebase UID. */
  id: string;
  email: string;
}
