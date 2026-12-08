export const APP_LOCALE = 'fr-FR';
export const APP_TIME_ZONE = 'Europe/Paris';
export const APP_CURRENCY = 'EUR';

export const formatCurrency = (value: number): string =>
  new Intl.NumberFormat(APP_LOCALE, {
    style: 'currency',
    currency: APP_CURRENCY,
  }).format(value);

export const formatDateTime = (value: Date | string): string =>
  new Intl.DateTimeFormat(APP_LOCALE, {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: APP_TIME_ZONE,
  }).format(new Date(value));
