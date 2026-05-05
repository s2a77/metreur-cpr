import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Ruler, Settings2 } from 'lucide-react';

interface Props {
  name: string;
  address: string;
  extraInfo: string;
  onName: (s: string) => void;
  onAddress: (s: string) => void;
  onExtraInfo: (s: string) => void;
  onOpenCatalog: () => void;
}

export function ChantierHeader({ name, address, extraInfo, onName, onAddress, onExtraInfo, onOpenCatalog }: Props) {
  return (
    <header className="sticky top-0 z-30 -mx-4 sm:mx-0 px-4 sm:px-0 pt-[max(env(safe-area-inset-top),0.75rem)] pb-3 bg-bg/85 backdrop-blur-md border-b border-border sm:rounded-2xl sm:border sm:bg-surface sm:mt-4 sm:p-5">
      <div className="flex items-center gap-3 mb-3 sm:mb-4">
        <div className="grid place-items-center h-10 w-10 rounded-xl bg-accent shadow-lg shadow-accent/30 shrink-0">
          <Ruler className="h-5 w-5 text-white" strokeWidth={2.5} />
        </div>
        <div className="leading-tight flex-1 min-w-0">
          <h1 className="text-base sm:text-lg font-extrabold tracking-tight">CPR Métré</h1>
          <p className="text-[11px] sm:text-xs text-neutral-400">Chiffrage chantier</p>
        </div>
        <Button variant="secondary" size="sm" onClick={onOpenCatalog} className="shrink-0">
          <Settings2 className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Tarifs</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="chantier-name">Nom du chantier *</Label>
          <Input
            id="chantier-name"
            placeholder="Ex. Dupont — appartement Lille"
            value={name}
            onChange={(e) => onName(e.target.value)}
            autoComplete="off"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="chantier-address">Adresse</Label>
          <Input
            id="chantier-address"
            placeholder="12 rue de la Paix, 59000 Lille"
            value={address}
            onChange={(e) => onAddress(e.target.value)}
            autoComplete="off"
          />
        </div>
        <div className="flex flex-col gap-1.5 sm:col-span-2 lg:col-span-1">
          <Label htmlFor="chantier-extra">Info supplémentaire (sur le PDF)</Label>
          <Input
            id="chantier-extra"
            placeholder="Étage 3, code 1234, contact Mme Dupont 06..."
            value={extraInfo}
            onChange={(e) => onExtraInfo(e.target.value)}
            autoComplete="off"
          />
        </div>
      </div>
    </header>
  );
}
