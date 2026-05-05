import { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Copy, Trash2, ChevronDown, Settings2, Square } from 'lucide-react';
import type { Piece, PrestationDef, PrestationLine } from '@/types';
import { basisQuantity, formatEUR, formatNum, pieceTotals } from '@/lib/calculations';
import { UNIT_LABELS } from '@/lib/prestations';

interface Props {
  piece: Piece;
  index: number;
  catalog: PrestationDef[];
  onChange: (p: Piece) => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onPriceChanged: (id: string, price: number) => void;
}

const numberish = (v: string) => {
  const n = parseFloat(v.replace(',', '.'));
  return Number.isFinite(n) && n >= 0 ? n : 0;
};

export function PieceCard({ piece, index, catalog, onChange, onDelete, onDuplicate, onPriceChanged }: Props) {
  const [open, setOpen] = useState(true);
  const [showOpenings, setShowOpenings] = useState(piece.customOpenings);

  const totals = useMemo(() => pieceTotals(piece, catalog), [piece, catalog]);
  const visiblePrestations = useMemo(() => catalog.filter((p) => !p.hidden), [catalog]);

  const update = (patch: Partial<Piece>) => onChange({ ...piece, ...patch });

  const getLine = (id: string): PrestationLine => {
    const existing = piece.prestations.find((p) => p.id === id);
    if (existing) return existing;
    const def = catalog.find((c) => c.id === id);
    return { id, enabled: false, price: def?.defaultPrice ?? 0 };
  };

  const togglePrestation = (id: string, enabled: boolean) => {
    const exists = piece.prestations.some((p) => p.id === id);
    update({
      prestations: exists
        ? piece.prestations.map((p) => (p.id === id ? { ...p, enabled } : p))
        : [...piece.prestations, { ...getLine(id), enabled }],
    });
  };

  const setPrestationPrice = (id: string, price: number) => {
    const exists = piece.prestations.some((p) => p.id === id);
    update({
      prestations: exists
        ? piece.prestations.map((p) => (p.id === id ? { ...p, price } : p))
        : [...piece.prestations, { ...getLine(id), price }],
    });
    onPriceChanged(id, price);
  };

  const enabledCount = piece.prestations.filter((p) => p.enabled).length;

  return (
    <Card className="animate-fade-in">
      <CardHeader className="flex-row items-center justify-between gap-3 pb-3">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="flex-1 flex items-center gap-2 text-left min-w-0"
        >
          <div className="grid place-items-center h-9 w-9 rounded-xl bg-surface-2 border border-border shrink-0">
            <Square className="h-4 w-4 text-neutral-400" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">Pièce {index + 1}</span>
              {enabledCount > 0 && (
                <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-accent/15 text-accent font-semibold">
                  {enabledCount} prest.
                </span>
              )}
            </div>
            <h3 className="text-base font-bold leading-tight truncate">{piece.name || 'Nouvelle pièce'}</h3>
          </div>
          <div className="text-right shrink-0">
            <div className="text-xs text-neutral-500 font-medium">Total</div>
            <div className="text-sm font-bold text-accent">{formatEUR(totals.total)}</div>
          </div>
          <ChevronDown className={`h-5 w-5 text-neutral-500 transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
      </CardHeader>

      {open && (
        <CardContent className="space-y-5 lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-6 lg:space-y-0">
          {/* LEFT — cotes / ouvertures / surfaces */}
          <div className="space-y-5">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor={`name-${piece.id}`}>Nom de la pièce</Label>
              <Input
                id={`name-${piece.id}`}
                placeholder="Salon, Chambre 1, SdB..."
                value={piece.name}
                onChange={(e) => update({ name: e.target.value })}
                autoComplete="off"
              />
            </div>

            <div>
              <Label className="block mb-2">Cotes (mètres)</Label>
              <div className="grid grid-cols-3 gap-2">
                <DimInput label="Long." value={piece.length} onChange={(n) => update({ length: n })} />
                <DimInput label="Larg." value={piece.width} onChange={(n) => update({ width: n })} />
                <DimInput label="Haut." value={piece.height} onChange={(n) => update({ height: n })} />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <Label>Ouvertures</Label>
                <button
                  type="button"
                  onClick={() => {
                    const next = !showOpenings;
                    setShowOpenings(next);
                    update({ customOpenings: next });
                  }}
                  className="flex items-center gap-1 text-[11px] text-neutral-400 hover:text-white transition-colors"
                >
                  <Settings2 className="h-3 w-3" />
                  {showOpenings ? 'Standard' : 'Personnaliser'}
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <CountInput label="Portes" count={piece.doors.count} onCount={(n) => update({ doors: { ...piece.doors, count: n } })} />
                <CountInput label="Fenêtres" count={piece.windows.count} onCount={(n) => update({ windows: { ...piece.windows, count: n } })} />
              </div>
              {showOpenings && (
                <div className="grid grid-cols-2 gap-2 mt-2">
                  <SubInput label="Porte L×H (m)">
                    <Input className="h-9 text-sm" type="number" inputMode="decimal" step="0.01" value={piece.doors.width || ''} onChange={(e) => update({ doors: { ...piece.doors, width: numberish(e.target.value) } })} />
                    <Input className="h-9 text-sm" type="number" inputMode="decimal" step="0.01" value={piece.doors.height || ''} onChange={(e) => update({ doors: { ...piece.doors, height: numberish(e.target.value) } })} />
                  </SubInput>
                  <SubInput label="Fenêtre L×H (m)">
                    <Input className="h-9 text-sm" type="number" inputMode="decimal" step="0.01" value={piece.windows.width || ''} onChange={(e) => update({ windows: { ...piece.windows, width: numberish(e.target.value) } })} />
                    <Input className="h-9 text-sm" type="number" inputMode="decimal" step="0.01" value={piece.windows.height || ''} onChange={(e) => update({ windows: { ...piece.windows, height: numberish(e.target.value) } })} />
                  </SubInput>
                </div>
              )}
            </div>

            <div className="rounded-xl border border-accent/30 bg-accent/10 p-3">
              <div className="grid grid-cols-2 gap-2 text-center">
                <Stat label="Murs nets" value={`${formatNum(totals.wallArea)} m²`} />
                <Stat label="Plafond" value={`${formatNum(totals.ceilingArea)} m²`} />
                <Stat label="Sol" value={`${formatNum(totals.floorArea)} m²`} />
                <Stat label="Périmètre" value={`${formatNum(totals.perimeter)} ml`} />
              </div>
            </div>

            <Separator className="lg:hidden" />
          </div>

          {/* RIGHT — prestations + actions */}
          <div className="space-y-4 lg:border-l lg:border-border lg:pl-6">
            <div>
              <Label className="block mb-2">Prestations</Label>
              <div className="space-y-1.5">
                {visiblePrestations.map((def) => {
                  const line = getLine(def.id);
                  const qty = basisQuantity(piece, def);
                  const total = qty * line.price;
                  return (
                    <div
                      key={def.id}
                      className={`rounded-lg border transition-colors ${line.enabled ? 'border-accent/40 bg-accent/5' : 'border-border bg-surface-2/50'}`}
                    >
                      <div className="flex items-center gap-2 p-2.5">
                        <Checkbox
                          id={`p-${piece.id}-${def.id}`}
                          checked={line.enabled}
                          onCheckedChange={(c) => togglePrestation(def.id, c === true)}
                        />
                        <label htmlFor={`p-${piece.id}-${def.id}`} className="flex-1 text-sm font-medium leading-tight cursor-pointer min-w-0">
                          <div className="truncate">{def.label}</div>
                          <div className="text-[10px] text-neutral-500 mt-0.5">
                            {def.unit === 'forfait' ? 'Forfait' : `${formatNum(qty)} ${UNIT_LABELS[def.unit]}`}
                          </div>
                        </label>
                        <div className="flex items-center gap-1 shrink-0">
                          <Input
                            type="number"
                            inputMode="decimal"
                            step="0.01"
                            min={0}
                            value={line.price || ''}
                            onChange={(e) => setPrestationPrice(def.id, numberish(e.target.value))}
                            className="w-16 h-9 text-sm text-right tabular-nums px-2"
                            aria-label={`Prix unitaire ${def.label}`}
                          />
                          <span className="text-[10px] text-neutral-500 w-8">€/{UNIT_LABELS[def.unit]}</span>
                        </div>
                        {line.enabled && (
                          <div className="text-sm font-bold text-accent tabular-nums w-[72px] text-right shrink-0">
                            {formatEUR(total)}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <Separator />

            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-[10px] uppercase tracking-wider text-neutral-500 font-bold">Total pièce</div>
                <div className="text-2xl font-extrabold text-accent tabular-nums">{formatEUR(totals.total)}</div>
              </div>
              <div className="flex gap-2">
                <Button variant="secondary" size="sm" onClick={onDuplicate} aria-label="Dupliquer la pièce">
                  <Copy className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Dupliquer</span>
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => {
                    if (confirm(`Supprimer la pièce "${piece.name || 'sans nom'}" ?`)) onDelete();
                  }}
                  aria-label="Supprimer la pièce"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Supprimer</span>
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      )}
    </Card>
  );
}

function DimInput({ label, value, onChange }: { label: string; value: number; onChange: (n: number) => void }) {
  return (
    <div className="flex flex-col gap-1">
      <Label className="text-[10px]">{label}</Label>
      <Input
        type="number"
        inputMode="decimal"
        step="0.01"
        min={0}
        value={value || ''}
        placeholder="0.00"
        onChange={(e) => onChange(numberish(e.target.value))}
        className="text-base font-semibold tabular-nums"
      />
    </div>
  );
}

function CountInput({ label, count, onCount }: { label: string; count: number; onCount: (n: number) => void }) {
  return (
    <div className="flex flex-col gap-1">
      <Label className="text-[10px]">{label}</Label>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onCount(Math.max(0, count - 1))}
          className="h-11 w-10 rounded-lg border border-border bg-surface-2 text-lg font-bold text-neutral-300 hover:bg-[#2a2a2a] active:scale-95 transition"
          aria-label={`Diminuer ${label}`}
        >
          −
        </button>
        <Input
          type="number"
          inputMode="numeric"
          min={0}
          value={count}
          onChange={(e) => onCount(Math.max(0, parseInt(e.target.value || '0', 10)))}
          className="text-center font-semibold"
        />
        <button
          type="button"
          onClick={() => onCount(count + 1)}
          className="h-11 w-10 rounded-lg border border-border bg-surface-2 text-lg font-bold text-neutral-300 hover:bg-[#2a2a2a] active:scale-95 transition"
          aria-label={`Augmenter ${label}`}
        >
          +
        </button>
      </div>
    </div>
  );
}

function SubInput({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <Label className="text-[10px]">{label}</Label>
      <div className="grid grid-cols-2 gap-1.5">{children}</div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[9px] uppercase tracking-wider text-neutral-400 font-bold">{label}</div>
      <div className="text-sm font-bold text-white tabular-nums">{value}</div>
    </div>
  );
}
