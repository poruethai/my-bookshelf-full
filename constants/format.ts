import { getLanguage, localeFor } from '@/i18n';

const pad = (n: number) => String(n).padStart(2, '0');

/** `YYYY-MM-DD` in local time, for date inputs. */
export function toDateInput(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Parses `YYYY-MM-DD` (local) into an ISO timestamp, or null if invalid. */
export function fromDateInput(value: string): string | null {
  const match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(value.trim());
  if (!match) return null;
  const [, y, m, d] = match;
  const date = new Date(Number(y), Number(m) - 1, Number(d), 12, 0, 0);
  if (date.getFullYear() !== Number(y) || date.getMonth() !== Number(m) - 1 || date.getDate() !== Number(d)) return null;
  return date.toISOString();
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  try {
    return d.toLocaleDateString(localeFor(), { year: 'numeric', month: 'short', day: 'numeric' });
  } catch {
    return toDateInput(iso);
  }
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  try {
    return d.toLocaleString(localeFor(), { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch {
    return `${toDateInput(iso)} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }
}

const MONTHS = {
  th: ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
} as const;

/** `YYYY-MM` → short month label in the current language */
export function formatMonth(month: string): string {
  const index = Number(month.slice(5, 7)) - 1;
  return MONTHS[getLanguage()][index] ?? month;
}

export function formatNumber(n: number): string {
  return n.toLocaleString(localeFor());
}

/** Parses an optional positive integer field. Returns undefined when the text is invalid. */
export function parseOptionalInt(text: string): number | null | undefined {
  const trimmed = text.trim();
  if (!trimmed) return null;
  if (!/^\d+$/.test(trimmed)) return undefined;
  return Number(trimmed);
}
