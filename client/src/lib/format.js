const whole = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long' });
const dayAndYear = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

export const formatNumber = (value) => whole.format(value);

export const formatDollars = (price, rate) => `$${whole.format(Number(price) * rate)}`;

const isToday = (date) => date.toDateString() === new Date().toDateString();

export function formatDate(value) {
  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime())) return '';
  if (isToday(date)) return 'Today';
  return date.getFullYear() === new Date().getFullYear() ? day.format(date) : dayAndYear.format(date);
}

export const plural = (count, one, many) => `${whole.format(count)} ${count === 1 ? one : many}`;

export const initials = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? '')
    .join('');
