import { Button } from '@/components/ui/button';
import { History, X } from 'lucide-react';

interface Props {
  date: number;
  onResume: () => void;
  onDiscard: () => void;
}

export function ResumeBanner({ date, onResume, onDiscard }: Props) {
  const when = new Date(date).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' });
  return (
    <div className="rounded-2xl border border-accent/30 bg-accent/10 p-4 flex items-start gap-3 animate-fade-in">
      <div className="grid place-items-center h-9 w-9 rounded-xl bg-accent/20 shrink-0">
        <History className="h-4 w-4 text-accent" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-bold text-sm leading-tight">Métré en cours détecté</div>
        <div className="text-xs text-neutral-400 mt-0.5">Dernière modification : {when}</div>
        <div className="flex gap-2 mt-3">
          <Button size="sm" onClick={onResume}>Reprendre</Button>
          <Button size="sm" variant="secondary" onClick={onDiscard}>Repartir de zéro</Button>
        </div>
      </div>
      <button
        onClick={onDiscard}
        aria-label="Fermer"
        className="text-neutral-500 hover:text-white transition-colors p-1"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
