const BASE_URL = 'https://dummyjson.com';
const TIMEOUT_MS = 15_000;

export interface DummyUser {
  id: number;
  firstName: string;
  lastName: string;
  phone: string;
  company: { name: string };
  address: { address: string; city: string; state: string; postalCode: string };
}

export interface DummyCart {
  id: number;
  userId: number;
  total: number;
  discountedTotal: number;
  products: { id: number; title: string; price: number; quantity: number; total: number }[];
}

async function getList<T>(path: string, key: string, signal: AbortSignal): Promise<T[]> {
  const response = await fetch(`${BASE_URL}${path}`, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(TIMEOUT_MS)]),
  }).catch((cause: unknown) => {
    throw new Error('DummyJSON could not be reached. Check your connection, then try again.', {
      cause,
    });
  });
  if (!response.ok) {
    throw new Error(`DummyJSON answered with error ${response.status}. Try again in a moment.`);
  }
  const body = (await response.json().catch(() => null)) as Record<string, unknown> | null;
  const list = body?.[key];
  if (!Array.isArray(list)) {
    throw new Error('DummyJSON sent an answer that could not be read. Try again in a moment.');
  }
  return list as T[];
}

export const fetchUsers = (signal: AbortSignal) =>
  getList<DummyUser>('/users?limit=25', 'users', signal);

export const fetchCarts = (signal: AbortSignal) =>
  getList<DummyCart>('/carts?limit=20', 'carts', signal);
