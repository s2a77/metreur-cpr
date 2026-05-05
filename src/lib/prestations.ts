import type { PrestationDef } from '@/types';

export const PRESTATIONS: PrestationDef[] = [
  { id: 'peinture-murs',     label: 'Peinture murs',           unit: 'm2',      defaultPrice: 28,  basis: 'wall' },
  { id: 'peinture-plafond',  label: 'Peinture plafond',        unit: 'm2',      defaultPrice: 32,  basis: 'ceiling' },
  { id: 'prep-murs',         label: 'Préparation / rebouchage murs', unit: 'm2', defaultPrice: 12, basis: 'wall' },
  { id: 'depose-papier',     label: 'Dépose papier peint',     unit: 'm2',      defaultPrice: 8,   basis: 'wall' },
  { id: 'toile-verre',       label: 'Toile de verre',          unit: 'm2',      defaultPrice: 18,  basis: 'wall' },
  { id: 'ragreage-sol',      label: 'Ragréage sol',            unit: 'm2',      defaultPrice: 22,  basis: 'floor' },
  { id: 'sol-pvc',           label: 'Sol PVC / lino',          unit: 'm2',      defaultPrice: 38,  basis: 'floor' },
  { id: 'parquet',           label: 'Parquet stratifié',       unit: 'm2',      defaultPrice: 45,  basis: 'floor' },
  { id: 'faience',           label: 'Faïence murale',          unit: 'm2',      defaultPrice: 65,  basis: 'wall' },
  { id: 'plinthes',          label: 'Plinthes',                unit: 'ml',      defaultPrice: 12,  basis: 'perimeter' },
  { id: 'isolation-murs',    label: 'Isolation murs',          unit: 'm2',      defaultPrice: 42,  basis: 'wall' },
  { id: 'faux-plafond',      label: 'Faux plafond',            unit: 'm2',      defaultPrice: 55,  basis: 'ceiling' },
  { id: 'protection',        label: 'Forfait protection / nettoyage', unit: 'forfait', defaultPrice: 80, basis: 'flat' },
];

export const PRESTATION_BY_ID = Object.fromEntries(PRESTATIONS.map((p) => [p.id, p]));

export const DEFAULT_DOOR = { count: 1, width: 0.83, height: 2.04 };
export const DEFAULT_WINDOW = { count: 1, width: 1.2, height: 1.4 };

export const BASIS_LABELS: Record<import('@/types').Basis, string> = {
  wall: 'Murs nets',
  ceiling: 'Plafond',
  floor: 'Sol',
  perimeter: 'Périmètre',
  flat: 'Forfait',
};

export const UNIT_LABELS: Record<import('@/types').Unit, string> = {
  m2: 'm²',
  ml: 'ml',
  forfait: 'forf.',
};
