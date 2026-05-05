export type Unit = 'm2' | 'ml' | 'forfait';

export type Basis = 'wall' | 'ceiling' | 'floor' | 'perimeter' | 'flat';

export interface PrestationDef {
  id: string;
  label: string;
  unit: Unit;
  defaultPrice: number;
  /** which surface to multiply by */
  basis: Basis;
  /** hidden in piece cards (kept for data integrity but not rendered) */
  hidden?: boolean;
  /** user-added prestation (vs default catalog) */
  custom?: boolean;
}

export interface PrestationLine {
  id: string;
  enabled: boolean;
  /** custom unit price (overrides default if set) */
  price: number;
}

export interface Opening {
  count: number;
  width: number;
  height: number;
}

export interface Piece {
  id: string;
  name: string;
  length: number; // longueur (m)
  width: number;  // largeur (m)
  height: number; // hauteur (m)
  doors: Opening;
  windows: Opening;
  customOpenings: boolean; // toggle pour personnaliser dimensions portes/fenêtres
  prestations: PrestationLine[];
}

export interface Chantier {
  name: string;
  address: string;
  /** notes / informations supplémentaires affichées sur le PDF */
  extraInfo: string;
  pieces: Piece[];
  updatedAt: number;
}

export interface PieceTotals {
  wallArea: number;
  ceilingArea: number;
  floorArea: number;
  perimeter: number;
  total: number;
  lines: { id: string; label: string; quantity: number; unit: Unit; price: number; total: number }[];
}
