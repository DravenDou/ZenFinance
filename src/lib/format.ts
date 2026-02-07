import type { Currency } from '@/types/database';
import { CURRENCY_CONFIG } from './constants';
import { format, parseISO, isToday, isYesterday } from 'date-fns';
import { es } from 'date-fns/locale';

export function formatCurrency(amount: number, currency: Currency = 'USD'): string {
  const config = CURRENCY_CONFIG[currency];
  return new Intl.NumberFormat(config.locale, {
    style: 'currency',
    currency: currency === 'BOB' ? 'BOB' : currency,
    minimumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(dateStr: string): string {
  const date = parseISO(dateStr);
  if (isToday(date)) return 'Hoy';
  if (isYesterday(date)) return 'Ayer';
  return format(date, "d 'de' MMMM, yyyy", { locale: es });
}

export function formatShortDate(dateStr: string): string {
  return format(parseISO(dateStr), 'dd MMM', { locale: es });
}

export function formatMonthYear(date: Date): string {
  return format(date, "MMMM yyyy", { locale: es });
}
