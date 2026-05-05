import { Mail, Copy, FileDown, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatEUR } from '@/lib/calculations';

interface Props {
  total: number;
  pieceCount: number;
  enabledLines: number;
  onSendMail: () => void;
  onCopy: () => void;
  onDownloadPdf: () => void;
  onReset: () => void;
}

export function RecapBar({ total, pieceCount, enabledLines, onSendMail, onCopy, onDownloadPdf, onReset }: Props) {
  const empty = pieceCount === 0;

  return (
    <div
      className="fixed bottom-0 inset-x-0 z-40 border-t border-border bg-bg/95 backdrop-blur-md shadow-[0_-8px_24px_rgba(0,0,0,0.4)]"
      style={{ paddingBottom: 'max(env(safe-area-inset-bottom), 0.5rem)' }}
    >
      <div className="max-w-3xl lg:max-w-6xl mx-auto px-4 pt-3 pb-2">
        {/* Mobile: stacked layout. Desktop (lg+): horizontal with main CTA on the right */}
        <div className="flex items-end justify-between gap-3 mb-2 lg:hidden">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-neutral-500 font-bold">Total HT</div>
            <div className="text-3xl font-extrabold text-accent tabular-nums leading-none">
              {formatEUR(total)}
            </div>
          </div>
          <div className="text-right">
            <div className="text-[10px] uppercase tracking-wider text-neutral-500 font-bold">Récap</div>
            <div className="text-xs text-neutral-300 font-semibold">
              {pieceCount} pièce{pieceCount > 1 ? 's' : ''} · {enabledLines} prest.
            </div>
          </div>
        </div>

        {/* Mobile: 2 rows of buttons, primary mail on its own row for emphasis */}
        <div className="grid grid-cols-3 lg:grid-cols-[1fr_auto_auto_auto_auto] gap-1.5 lg:items-center">
          {/* Desktop total */}
          <div className="hidden lg:flex flex-col">
            <div className="text-[10px] uppercase tracking-wider text-neutral-500 font-bold">
              Total HT — {pieceCount} pièce{pieceCount > 1 ? 's' : ''} · {enabledLines} prest.
            </div>
            <div className="text-3xl font-extrabold text-accent tabular-nums leading-none">
              {formatEUR(total)}
            </div>
          </div>

          {/* Primary CTA — Envoyer par mail (avec PDF) */}
          <Button
            onClick={onSendMail}
            disabled={empty}
            size="lg"
            className="col-span-3 lg:col-span-1 h-14 text-sm shadow-lg shadow-accent/20"
          >
            <Mail className="h-5 w-5" />
            <span className="font-bold">Envoyer par mail (avec PDF)</span>
          </Button>

          {/* Secondary actions */}
          <ActionBtn icon={<FileDown className="h-4 w-4" />} label="Enregistrer PDF" onClick={onDownloadPdf} disabled={empty} />
          <ActionBtn icon={<Copy className="h-4 w-4" />} label="Copier" onClick={onCopy} disabled={empty} />
          <ActionBtn icon={<Trash2 className="h-4 w-4" />} label="Reset" onClick={onReset} danger />
        </div>
      </div>
    </div>
  );
}

function ActionBtn({
  icon,
  label,
  onClick,
  disabled,
  danger,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
}) {
  return (
    <Button
      onClick={onClick}
      disabled={disabled}
      variant={danger ? 'outline' : 'secondary'}
      size="sm"
      className={`flex-col lg:flex-row h-14 lg:h-12 gap-0.5 lg:gap-2 text-[10px] lg:text-xs uppercase tracking-wide lg:px-4 ${danger ? 'border-red-900/40 text-red-400 hover:bg-red-950/30 hover:text-red-300' : ''}`}
    >
      {icon}
      <span>{label}</span>
    </Button>
  );
}
