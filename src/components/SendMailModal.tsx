import { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Mail, CheckCircle2, AlertCircle, RotateCcw } from 'lucide-react';
import type { Chantier, PrestationDef } from '@/types';
import { sendMetre } from '@/lib/email';
import { formatEUR, chantierTotal } from '@/lib/calculations';
import { saveLastEmail } from '@/lib/storage';

interface Props {
  open: boolean;
  onOpenChange: (b: boolean) => void;
  chantier: Chantier;
  catalog: PrestationDef[];
  defaultEmail: string;
}

type Status = 'idle' | 'sending' | 'success' | 'error';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PARIS_CONTACT = 'contactparis@groupecpr.fr';

export function SendMailModal({ open, onOpenChange, chantier, catalog, defaultEmail }: Props) {
  const [email, setEmail] = useState(defaultEmail || PARIS_CONTACT);
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<string>('');

  // Re-init email when modal opens (so the proposed default applies on each open)
  useEffect(() => {
    if (open) {
      setEmail(defaultEmail || PARIS_CONTACT);
      setStatus('idle');
      setError('');
    }
  }, [open, defaultEmail]);

  const valid = EMAIL_RE.test(email);
  const isDefault = email === PARIS_CONTACT;

  const send = async () => {
    if (!valid) return;
    setStatus('sending');
    setError('');
    saveLastEmail(email);
    const r = await sendMetre(chantier, catalog, email);
    if (r.ok) {
      setStatus('success');
      setTimeout(() => {
        onOpenChange(false);
      }, 1400);
    } else {
      setStatus('error');
      setError(r.error || 'Erreur inconnue');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5 text-accent" />
            Envoyer le métré par mail
          </DialogTitle>
          <DialogDescription>
            Le récap (mise en forme HTML) + le PDF en pièce jointe seront envoyés à l'adresse indiquée via Brevo.
          </DialogDescription>
        </DialogHeader>

        <div className="rounded-xl border border-border bg-surface-2/50 p-3 text-sm">
          <div className="flex justify-between items-center">
            <div className="min-w-0">
              <div className="text-[10px] uppercase tracking-wider text-neutral-500 font-bold">Chantier</div>
              <div className="font-semibold truncate max-w-[200px]">{chantier.name || 'Sans nom'}</div>
            </div>
            <div className="text-right shrink-0">
              <div className="text-[10px] uppercase tracking-wider text-neutral-500 font-bold">Total</div>
              <div className="font-extrabold text-accent">{formatEUR(chantierTotal(chantier.pieces, catalog))}</div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="recipient-email">Destinataire</Label>
            {!isDefault && (
              <button
                type="button"
                onClick={() => setEmail(PARIS_CONTACT)}
                className="flex items-center gap-1 text-[11px] text-accent hover:text-accent-hover transition-colors"
              >
                <RotateCcw className="h-3 w-3" />
                Adresse Paris par défaut
              </button>
            )}
          </div>
          <Input
            id="recipient-email"
            type="email"
            inputMode="email"
            placeholder={PARIS_CONTACT}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            disabled={status === 'sending' || status === 'success'}
          />
          <p className="text-[11px] text-neutral-500">
            Modifiez l'adresse si besoin (autre agence, métreur, secrétaire…).
          </p>
        </div>

        {status === 'error' && (
          <div className="flex items-start gap-2 rounded-lg border border-red-900/40 bg-red-950/30 p-3 text-sm text-red-300">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold">Échec de l'envoi</div>
              <div className="text-xs opacity-80 mt-0.5 break-words">{error}</div>
            </div>
          </div>
        )}

        {status === 'success' && (
          <div className="flex items-center gap-2 rounded-lg border border-green-900/40 bg-green-950/30 p-3 text-sm text-green-300">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <div className="font-semibold">Envoyé !</div>
          </div>
        )}

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={status === 'sending'}>
            Annuler
          </Button>
          <Button onClick={send} disabled={!valid || status === 'sending' || status === 'success'}>
            {status === 'sending' && <Loader2 className="h-4 w-4 animate-spin" />}
            {status === 'sending' ? 'Envoi...' : 'Envoyer'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
