import demoAccounts from './demoAccounts.json';

export type Role = 'admin' | 'user';

export const ADMIN_ACCOUNT = demoAccounts.admin;
export const DRIVER_ACCOUNT = demoAccounts.driver;

/**
 * Firebase Auth has no built-in roles, and custom claims need a privileged backend.
 * This allow-list is the single source of truth for who may do what: any Firebase
 * account that is not listed here is signed straight back out.
 */
const ROLE_BY_EMAIL: ReadonlyMap<string, Role> = new Map([
  [ADMIN_ACCOUNT.email, 'admin'],
  [DRIVER_ACCOUNT.email, 'user'],
]);

export function resolveRole(email: string | null): Role | null {
  return email ? (ROLE_BY_EMAIL.get(email.toLowerCase()) ?? null) : null;
}

export const HOME_BY_ROLE: Record<Role, '/admin' | '/workspace'> = {
  admin: '/admin',
  user: '/workspace',
};
