import { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Plus, RotateCcw, Trash2, GripVertical, CheckCircle2 } from 'lucide-react';
import type { Basis, PrestationDef, Unit } from '@/types';
import { PRESTATIONS, BASIS_LABELS } from '@/lib/prestations';
import { uid } from '@/lib/utils';

interface Props {
  open: boolean;
  onOpenChange: (b: boolean) => void;
  catalog: PrestationDef[];
  /** auto-save: called on EVERY modification, parent must persist */
  onChange: (next: PrestationDef[]) => void;
  onReset: () => void;
}

const UNIT_OPTIONS: { value: Unit; label: string }[] = [
  { value: 'm2', label: 'm²' },
  { value: 'ml', label: 'ml' },
  { value: 'forfait', label: 'forfait' },
];

const BASIS_OPTIONS: Basis[] = ['wall', 'ceiling', 'floor', 'perimeter', 'flat'];

export function PrestationsEditor({ open, onOpenChange, catalog, onChange, onReset }: Props) {
  const [savedFlash, setSavedFlash] = useState(false);

  // Subtle "saved" pulse on every change
  useEffect(() => {
    if (!open) return;
    setSavedFlash(true);
    const t = setTimeout(() => setSavedFlash(false), 900);
    return () => clearTimeout(t);
  }, [catalog, open]);

  const update = (id: string, patch: Partial<PrestationDef>) => {
    onChange(catalog.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  };

  const remove = (id: string) => onChange(catalog.filter((p) => p.id !== id));

  const move = (idx: number, dir: -1 | 1) => {
    const next = [...catalog];
    const j = idx + dir;
    if (j < 0 || j >= next.length) return;
    [next[idx], next[j]] = [next[j]!, next[idx]!];
    onChange(next);
  };

  const addNew = () => {
    onChange([
      ...catalog,
      {
        id: uid('cust'),
        label: 'Nouvelle prestation',
        unit: 'm2',
        defaultPrice: 0,
        basis: 'wall',
        custom: true,
      },
    ]);
  };

  const resetToDefault = () => {
    if (!confirm('Réinitialiser le catalogue (libellés, prix, prestations ajoutées) ?')) return;
    onReset();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col gap-3">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            Tarifs &amp; libellés des prestations
            <span
              className={`flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider transition-opacity ${
                savedFlash ? 'opacity-100 text-green-400' : 'opacity-50 text-neutral-500'
              }`}
            >
              <CheckCircle2 className="h-3 w-3" />
              Auto-enregistré
            </span>
          </DialogTitle>
          <DialogDescription>
            Personnalisez le nom, le prix par défaut, l'unité et la base de calcul. Toutes les modifications sont enregistrées automatiquement et persistent même après fermeture du navigateur.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto -mx-1 px-1 space-y-2 min-h-0">
          {catalog.length === 0 && (
            <div className="rounded-lg border border-dashed border-border bg-surface-2/30 p-6 text-center text-sm text-neutral-400">
              Aucune prestation. Cliquez sur « Ajouter une prestation » pour démarrer.
            </div>
          )}
          {catalog.map((p, idx) => (
            <div
              key={p.id}
              className={`rounded-lg border p-3 ${p.hidden ? 'border-border bg-surface-2/30 opacity-60' : 'border-border bg-surface-2/60'}`}
            >
              <div className="flex items-center gap-2 mb-2">
                <div className="flex flex-col -my-1">
                  <button
                    type="button"
                    onClick={() => move(idx, -1)}
                    disabled={idx === 0}
                    className="text-neutral-500 hover:text-white disabled:opacity-30 px-0.5 leading-none text-xs"
                    aria-label="Monter"
                  >
                    ▲
                  </button>
                  <button
                    type="button"
                    onClick={() => move(idx, 1)}
                    disabled={idx === catalog.length - 1}
                    className="text-neutral-500 hover:text-white disabled:opacity-30 px-0.5 leading-none text-xs"
                    aria-label="Descendre"
                  >
                    ▼
                  </button>
                </div>
                <GripVertical className="h-4 w-4 text-neutral-600 hidden sm:block" />
                <Input
                  value={p.label}
                  onChange={(e) => update(p.id, { label: e.target.value })}
                  className="flex-1 font-semibold h-9 text-sm"
                  placeholder="Libellé"
                />
                {p.custom && (
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm(`Supprimer "${p.label}" ?`)) remove(p.id);
                    }}
                    className="text-red-400 hover:text-red-300 p-1.5 rounded hover:bg-red-950/30"
                    aria-label="Supprimer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="flex flex-col gap-1">
                  <Label className="text-[10px]">Prix défaut</Label>
                  <Input
                    type="number"
                    inputMode="decimal"
                    step="0.01"
                    min={0}
                    value={p.defaultPrice || ''}
                    placeholder="0"
                    onChange={(e) => update(p.id, { defaultPrice: parseFloat(e.target.value.replace(',', '.')) || 0 })}
                    className="h-9 text-sm tabular-nums"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <Label className="text-[10px]">Unité</Label>
                  <select
                    value={p.unit}
                    onChange={(e) => update(p.id, { unit: e.target.value as Unit })}
                    className="h-9 rounded-lg border border-border bg-surface px-2 text-sm text-white focus:outline-none focus:border-accent"
                  >
                    {UNIT_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-col gap-1">
                  <Label className="text-[10px]">Base</Label>
                  <select
                    value={p.basis}
                    onChange={(e) => update(p.id, { basis: e.target.value as Basis })}
                    className="h-9 rounded-lg border border-border bg-surface px-2 text-sm text-white focus:outline-none focus:border-accent"
                  >
                    {BASIS_OPTIONS.map((b) => (
                      <option key={b} value={b}>{BASIS_LABELS[b]}</option>
                    ))}
                  </select>
                </div>
              </div>

              <label className="flex items-center gap-2 mt-2 text-xs text-neutral-400 cursor-pointer">
                <Checkbox
                  checked={!p.hidden}
                  onCheckedChange={(c) => update(p.id, { hidden: c !== true })}
                />
                <span>Visible dans la liste des prestations</span>
              </label>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-2 pt-1 border-t border-border -mx-5 px-5 pt-3">
          <Button onClick={addNew} variant="secondary" size="sm">
            <Plus className="h-3.5 w-3.5" />
            Ajouter une prestation
          </Button>
          <Button onClick={resetToDefault} variant="ghost" size="sm">
            <RotateCcw className="h-3.5 w-3.5" />
            Réinitialiser
          </Button>
        </div>

        <DialogFooter>
          <Button onClick={() => onOpenChange(false)} className="w-full sm:w-auto">
            Fermer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Re-export the default catalog for convenience
export { PRESTATIONS };
