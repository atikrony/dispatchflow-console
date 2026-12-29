import type { Address, Recipient } from '../features/shipments/types';

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

/** Rounds to cents first, so an amount just below zero never shows as "-$0.00". */
export const formatMoney = (amount: number) =>
  currency.format(Math.round(amount * 100) / 100 || 0);

export const formatName = ({ firstName, lastName }: Pick<Recipient, 'firstName' | 'lastName'>) =>
  `${firstName} ${lastName}`;

export const formatAddress = ({ street, city, state, postalCode }: Address) =>
  `${street}, ${city}, ${state} ${postalCode}`;

export const pluralize = (count: number, singular: string, plural = `${singular}s`) =>
  `${count} ${count === 1 ? singular : plural}`;
