/**
 * Pure formatting helpers for Indian currency (₹), dates, and config gradients.
 */

export function formatInr(amount: number): string {
  const rounded = Math.round(amount);
  const isNegative = rounded < 0;
  const abs = Math.abs(rounded).toString();

  if (abs.length <= 3) {
    return `${isNegative ? '-' : ''}₹${abs}`;
  }

  // Indian numbering system grouping: last 3 digits, then pairs of 2 (e.g. ₹1,25,000)
  const lastThree = abs.slice(-3);
  const remaining = abs.slice(0, -3);
  const grouped = remaining.replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  return `${isNegative ? '-' : ''}₹${grouped},${lastThree}`;
}

export function formatDateIso(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export interface UpcomingDateOption {
  isoDate: string;
  dayShort: string;
  dayNumber: string;
  monthShort: string;
  isToday: boolean;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

export function getUpcomingDates(count = 7, baseDate = new Date()): UpcomingDateOption[] {
  const results: UpcomingDateOption[] = [];
  for (let i = 0; i < count; i += 1) {
    const d = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() + i);
    results.push({
      isoDate: formatDateIso(d),
      dayShort: WEEKDAYS[d.getDay()] ?? 'Day',
      dayNumber: String(d.getDate()),
      monthShort: MONTHS[d.getMonth()] ?? 'Mon',
      isToday: i === 0,
    });
  }
  return results;
}

export function formatHumanDate(isoOrTimestamp: string): string {
  const datePart = isoOrTimestamp.includes('T') ? isoOrTimestamp.split('T')[0] : isoOrTimestamp;
  const parts = (datePart ?? '').split('-').map((n) => Number(n));
  const year = parts[0];
  const month = parts[1];
  const day = parts[2];
  if (!year || !month || !day) return isoOrTimestamp;
  const monthName = MONTHS[month - 1] ?? '';
  return `${day} ${monthName} ${year}`;
}

export function formatTimeFromIso(isoString: string): string {
  const timePart = isoString.split('T')[1];
  if (!timePart) return isoString;
  const [hourStr, minuteStr] = timePart.split(':');
  const hour24 = Number(hourStr);
  const minute = Number(minuteStr ?? '0');
  if (Number.isNaN(hour24) || Number.isNaN(minute)) return isoString;
  const period = hour24 >= 12 ? 'PM' : 'AM';
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${hour12}:${String(minute).padStart(2, '0')} ${period}`;
}

export function formatSlotRange(startsAt: string, endsAt: string): string {
  return `${formatTimeFromIso(startsAt)} – ${formatTimeFromIso(endsAt)}`;
}

export function parseGradientStops(
  value: string,
  fallback: readonly [string, string]
): readonly [string, string, ...string[]] {
  const parts = value
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  if (parts.length >= 2) {
    const [first, second, ...rest] = parts;
    if (first && second) {
      return [first, second, ...rest];
    }
  }
  return [fallback[0], fallback[1]];
}
