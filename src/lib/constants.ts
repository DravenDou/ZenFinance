import type { Currency, AccountType } from '@/types/database';

export const CURRENCY_CONFIG: Record<Currency, { symbol: string; name: string; locale: string }> = {
  USD: { symbol: '$', name: 'Dólar Estadounidense', locale: 'en-US' },
  EUR: { symbol: '€', name: 'Euro', locale: 'de-DE' },
  BOB: { symbol: 'Bs', name: 'Boliviano', locale: 'es-BO' },
};

export const ACCOUNT_TYPE_LABELS: Record<AccountType, string> = {
  cash: 'Efectivo',
  bank: 'Banco',
  savings: 'Ahorros',
  credit_card: 'Tarjeta de Crédito',
};

export const ACCOUNT_TYPE_ICONS: Record<AccountType, string> = {
  cash: 'banknote',
  bank: 'landmark',
  savings: 'piggy-bank',
  credit_card: 'credit-card',
};
