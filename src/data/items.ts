export type ItemCategory = 'zaruka' | 'revize' | 'znamka' | 'pojisteni' | 'leky' | 'domena' | 'jine';

export const CATEGORY_LABELS: Record<ItemCategory, string> = {
  zaruka: 'Záruka',
  revize: 'Revize',
  znamka: 'Dálniční známka',
  pojisteni: 'Pojištění',
  leky: 'Léky',
  domena: 'Doména',
  jine: 'Jiné',
};

export const CATEGORIES = Object.keys(CATEGORY_LABELS) as ItemCategory[];

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export interface ExpiringItem {
  id: string;
  title: string;
  category: ItemCategory;
  /** Datum expirace ve formátu YYYY-MM-DD. */
  expiresAt: string;
  photoUri?: string;
  note?: string;
  /** ID naplánovaných notifikací (pro pozdější zrušení). */
  reminderIds: string[];
}

/** Kolik dní zbývá do expirace. Záporné číslo = už vypršelo. */
export function daysUntil(expiresAt: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(expiresAt);
  target.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export type Urgency = 'expired' | 'urgent' | 'soon' | 'ok';

export function urgencyFor(expiresAt: string): Urgency {
  const days = daysUntil(expiresAt);
  if (days < 0) return 'expired';
  if (days <= 7) return 'urgent';
  if (days <= 30) return 'soon';
  return 'ok';
}

export const URGENCY_COLOR: Record<Urgency, string> = {
  expired: '#ef4444',
  urgent: '#f97316',
  soon: '#eab308',
  ok: '#22c55e',
};

export function urgencyLabel(expiresAt: string): string {
  const days = daysUntil(expiresAt);
  if (days < 0) return `Vypršelo před ${Math.abs(days)} ${daysWord(Math.abs(days))}`;
  if (days === 0) return 'Vyprší dnes';
  if (days === 1) return 'Vyprší zítra';
  return `Vyprší za ${days} ${daysWord(days)}`;
}

function daysWord(days: number): string {
  if (days === 1) return 'den';
  if (days >= 2 && days <= 4) return 'dny';
  return 'dní';
}

/** Formátuje YYYY-MM-DD na české datum, např. "12. 3. 2027". */
export function formatDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-');
  return `${Number(day)}. ${Number(month)}. ${year}`;
}
