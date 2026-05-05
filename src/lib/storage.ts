import type { Chantier, PrestationDef } from '@/types';
import { PRESTATIONS } from './prestations';

const KEY_CURRENT = 'cpr-metre-current';
const KEY_PRICES = 'cpr-metre-last-prices';
const KEY_LAST_EMAIL = 'cpr-metre-last-email';
const KEY_CATALOG = 'cpr-metre-catalog-v1';

export function loadChantier(): Chantier | null {
  try {
    const raw = localStorage.getItem(KEY_CURRENT);
    if (!raw) return null;
    return JSON.parse(raw) as Chantier;
  } catch {
    return null;
  }
}

export function saveChantier(c: Chantier) {
  try {
    localStorage.setItem(KEY_CURRENT, JSON.stringify({ ...c, updatedAt: Date.now() }));
  } catch {
    /* quota */
  }
}

export function clearChantier() {
  localStorage.removeItem(KEY_CURRENT);
}

export function loadLastPrices(): Record<string, number> {
  try {
    const raw = localStorage.getItem(KEY_PRICES);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, number>;
  } catch {
    return {};
  }
}

export function saveLastPrice(id: string, price: number) {
  try {
    const map = loadLastPrices();
    map[id] = price;
    localStorage.setItem(KEY_PRICES, JSON.stringify(map));
  } catch {
    /* quota */
  }
}

export function loadLastEmail(): string {
  return localStorage.getItem(KEY_LAST_EMAIL) ?? '';
}

export function saveLastEmail(email: string) {
  localStorage.setItem(KEY_LAST_EMAIL, email);
}

export function loadCatalog(): PrestationDef[] {
  try {
    const raw = localStorage.getItem(KEY_CATALOG);
    if (!raw) return [...PRESTATIONS];
    const parsed = JSON.parse(raw) as PrestationDef[];
    if (!Array.isArray(parsed)) return [...PRESTATIONS];
    return parsed;
  } catch {
    return [...PRESTATIONS];
  }
}

export function saveCatalog(catalog: PrestationDef[]) {
  try {
    localStorage.setItem(KEY_CATALOG, JSON.stringify(catalog));
  } catch {
    /* quota */
  }
}

export function resetCatalog() {
  localStorage.removeItem(KEY_CATALOG);
}

export function debounce<F extends (...args: never[]) => void>(fn: F, ms: number): F {
  let t: ReturnType<typeof setTimeout> | null = null;
  return ((...args: never[]) => {
    if (t) clearTimeout(t);
    t = setTimeout(() => fn(...args), ms);
  }) as F;
}
