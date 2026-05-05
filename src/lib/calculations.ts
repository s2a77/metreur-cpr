import type { Piece, PieceTotals, PrestationDef } from '@/types';
import { PRESTATIONS } from './prestations';

const round2 = (n: number) => Math.round(n * 100) / 100;

export function wallArea(p: Piece): number {
  const gross = 2 * (p.length + p.width) * p.height;
  const doors = p.doors.count * p.doors.width * p.doors.height;
  const windows = p.windows.count * p.windows.width * p.windows.height;
  return Math.max(0, round2(gross - doors - windows));
}

export function ceilingArea(p: Piece): number {
  return round2(p.length * p.width);
}

export function floorArea(p: Piece): number {
  return round2(p.length * p.width);
}

export function perimeter(p: Piece): number {
  // Périmètre net plinthes : on retire la largeur des portes (pas de plinthe sous une porte)
  return round2(Math.max(0, 2 * (p.length + p.width) - p.doors.count * p.doors.width));
}

export function basisQuantity(p: Piece, def: PrestationDef): number {
  switch (def.basis) {
    case 'wall':      return wallArea(p);
    case 'ceiling':   return ceilingArea(p);
    case 'floor':     return floorArea(p);
    case 'perimeter': return perimeter(p);
    case 'flat':      return 1;
  }
}

export function pieceTotals(p: Piece, catalog: PrestationDef[] = PRESTATIONS): PieceTotals {
  const byId = Object.fromEntries(catalog.map((c) => [c.id, c]));
  const lines: PieceTotals['lines'] = [];
  let total = 0;

  for (const line of p.prestations) {
    if (!line.enabled) continue;
    const def = byId[line.id];
    if (!def) continue;
    const qty = basisQuantity(p, def);
    const lineTotal = round2(qty * line.price);
    total += lineTotal;
    lines.push({ id: line.id, label: def.label, quantity: qty, unit: def.unit, price: line.price, total: lineTotal });
  }

  return {
    wallArea: wallArea(p),
    ceilingArea: ceilingArea(p),
    floorArea: floorArea(p),
    perimeter: perimeter(p),
    total: round2(total),
    lines,
  };
}

export function chantierTotal(pieces: Piece[], catalog: PrestationDef[] = PRESTATIONS): number {
  return round2(pieces.reduce((sum, p) => sum + pieceTotals(p, catalog).total, 0));
}

export function makeEmptyPrestations(catalog: PrestationDef[] = PRESTATIONS) {
  return catalog.map((p) => ({ id: p.id, enabled: false, price: p.defaultPrice }));
}

export function formatEUR(n: number): string {
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 2 }).format(n);
}

export function formatNum(n: number, digits = 2): string {
  return new Intl.NumberFormat('fr-FR', { maximumFractionDigits: digits, minimumFractionDigits: 0 }).format(n);
}

/**
 * PDF-safe formatters: jsPDF (WinAnsi-encoded standard fonts) does not
 * support U+202F (NARROW NO-BREAK SPACE) or U+00A0 (NO-BREAK SPACE) cleanly —
 * U+202F gets substituted to "/" because of low-byte encoding fallback.
 * We build numbers manually using regular ASCII spaces.
 */
export function formatEURpdf(n: number): string {
  const sign = n < 0 ? '-' : '';
  const fixed = Math.abs(n).toFixed(2);
  const [intPart, decPart] = fixed.split('.');
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${sign}${grouped},${decPart} €`;
}

export function formatNumPdf(n: number, digits = 2): string {
  const sign = n < 0 ? '-' : '';
  const abs = Math.abs(n);
  const rounded = Math.round(abs * 10 ** digits) / 10 ** digits;
  const fixed = rounded.toFixed(digits).replace(/\.?0+$/, '');
  const [intPart, decPart] = fixed.split('.');
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return decPart ? `${sign}${grouped},${decPart}` : `${sign}${grouped}`;
}
