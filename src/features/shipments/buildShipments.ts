import type { DummyCart, DummyUser } from './dummyJson';
import type { Recipient, Shipment, ShipmentPriority, ShipmentStatus } from './types';

const FIRST_TRACKING_NUMBER = 1001;

const PRIORITY_CYCLE: ShipmentPriority[] = [
  'Express',
  'Standard',
  'Fragile',
  'Standard',
  'Standard',
];

/**
 * The first parcels start on the driver's route, one of each outcome, so both screens
 * have something to show on first load. Everything else starts in the unassigned pool.
 */
const STARTING_ROUTE: { status: ShipmentStatus; driverNote: string }[] = [
  { status: 'Out for Delivery', driverNote: '' },
  { status: 'Out for Delivery', driverNote: '' },
  { status: 'Out for Delivery', driverNote: '' },
  { status: 'Delivered', driverNote: '' },
  { status: 'Failed', driverNote: 'Gate locked' },
];

function toRecipient(user: DummyUser): Recipient {
  return {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    phone: user.phone,
    company: user.company.name,
    address: {
      street: user.address.address,
      city: user.address.city,
      state: user.address.state,
      postalCode: user.address.postalCode,
    },
  };
}

/**
 * Pairs every cart with exactly one user. The cart's own userId wins; a cart whose owner
 * is missing or already taken gets the next unused user, so nobody is used twice.
 */
export function pairCartsWithUsers(
  carts: DummyCart[],
  users: DummyUser[],
): { cart: DummyCart; user: DummyUser }[] {
  const available = new Map(users.map((user) => [user.id, user]));
  const pairs = new Map<number, DummyUser>();

  for (const cart of carts) {
    const owner = available.get(cart.userId);
    if (owner) {
      pairs.set(cart.id, owner);
      available.delete(owner.id);
    }
  }

  const spare = available.values();
  return carts.flatMap((cart) => {
    const user = pairs.get(cart.id) ?? spare.next().value;
    return user ? [{ cart, user }] : [];
  });
}

export function buildShipments(
  carts: DummyCart[],
  users: DummyUser[],
  driverId: string,
): Shipment[] {
  return pairCartsWithUsers(carts, users).map(({ cart, user }, index) => {
    const start = STARTING_ROUTE[index];
    return {
      trackingId: `TRK-${FIRST_TRACKING_NUMBER + index}`,
      cartId: cart.id,
      recipient: toRecipient(user),
      items: cart.products.map((product) => ({
        id: product.id,
        title: product.title,
        quantity: product.quantity,
        unitPrice: product.price,
        subtotal: product.total,
      })),
      itemsTotal: cart.total,
      codAmount: cart.discountedTotal,
      assignedDriverId: start ? driverId : null,
      routeOrder: start ? index + 1 : 0,
      status: start?.status ?? 'Unassigned',
      priority: PRIORITY_CYCLE[index % PRIORITY_CYCLE.length] ?? 'Standard',
      driverNote: start?.driverNote ?? '',
    };
  });
}
