import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Plus } from 'lucide-react';
import { ChantierHeader } from '@/components/ChantierHeader';
import { PieceCard } from '@/components/PieceCard';
import { RecapBar } from '@/components/RecapBar';
import { SendMailModal, PARIS_CONTACT } from '@/components/SendMailModal';
import { ResumeBanner } from '@/components/ResumeBanner';
import { Toast } from '@/components/Toast';
import { PrestationsEditor } from '@/components/PrestationsEditor';
import { Button } from '@/components/ui/button';
import type { Chantier, Piece, PrestationDef } from '@/types';
import { chantierTotal, makeEmptyPrestations, pieceTotals } from '@/lib/calculations';
import { DEFAULT_DOOR, DEFAULT_WINDOW, PRESTATIONS } from '@/lib/prestations';
import {
  clearChantier,
  loadCatalog,
  loadChantier,
  loadLastEmail,
  loadLastPrices,
  resetCatalog,
  saveCatalog,
  saveChantier,
  saveLastPrice,
} from '@/lib/storage';
import { uid } from '@/lib/utils';
import { buildPlainText, downloadPdf } from '@/lib/pdf';

const emptyChantier = (): Chantier => ({
  name: '',
  address: '',
  extraInfo: '',
  pieces: [],
  updatedAt: Date.now(),
});

const newPiece = (catalog: PrestationDef[], lastPrices: Record<string, number>): Piece => {
  const prestations = makeEmptyPrestations(catalog).map((p) =>
    lastPrices[p.id] != null ? { ...p, price: lastPrices[p.id]! } : p
  );
  return {
    id: uid('piece'),
    name: '',
    length: 0,
    width: 0,
    height: 2.5,
    doors: { ...DEFAULT_DOOR, count: 1 },
    windows: { ...DEFAULT_WINDOW, count: 1 },
    customOpenings: false,
    prestations,
  };
};

export default function App() {
  const [chantier, setChantier] = useState<Chantier>(emptyChantier);
  const [catalog, setCatalog] = useState<PrestationDef[]>(() => loadCatalog());
  const [resume, setResume] = useState<Chantier | null>(null);
  const [bootstrapped, setBootstrapped] = useState(false);
  const [mailOpen, setMailOpen] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Bootstrap: detect saved session
  useEffect(() => {
    const saved = loadChantier();
    if (saved && (saved.pieces.length > 0 || saved.name)) {
      // legacy data may not have extraInfo
      setResume({ ...saved, extraInfo: saved.extraInfo ?? '' });
    }
    setBootstrapped(true);
  }, []);

  // Auto-save (debounced)
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (!bootstrapped || resume) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      if (chantier.pieces.length > 0 || chantier.name) {
        saveChantier(chantier);
      }
    }, 500);
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, [chantier, bootstrapped, resume]);

  const total = useMemo(() => chantierTotal(chantier.pieces, catalog), [chantier.pieces, catalog]);
  const enabledLines = useMemo(
    () => chantier.pieces.reduce((s, p) => s + pieceTotals(p, catalog).lines.length, 0),
    [chantier.pieces, catalog]
  );

  const handlePriceChanged = useCallback((id: string, price: number) => {
    if (price > 0) saveLastPrice(id, price);
  }, []);

  const addPiece = () => {
    const lastPrices = loadLastPrices();
    setChantier((c) => ({ ...c, pieces: [...c.pieces, newPiece(catalog, lastPrices)] }));
    setTimeout(() => {
      window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
    }, 50);
  };

  const updatePiece = (idx: number, p: Piece) =>
    setChantier((c) => ({ ...c, pieces: c.pieces.map((x, i) => (i === idx ? p : x)) }));

  const deletePiece = (idx: number) =>
    setChantier((c) => ({ ...c, pieces: c.pieces.filter((_, i) => i !== idx) }));

  const duplicatePiece = (idx: number) =>
    setChantier((c) => {
      const orig = c.pieces[idx];
      const copy: Piece = { ...orig, id: uid('piece'), name: orig.name ? `${orig.name} (copie)` : '' };
      const pieces = [...c.pieces];
      pieces.splice(idx + 1, 0, copy);
      return { ...c, pieces };
    });

  const onCopy = async () => {
    const txt = buildPlainText(chantier, catalog);
    try {
      await navigator.clipboard.writeText(txt);
      setToast('Récap copié dans le presse-papier');
    } catch {
      const ta = document.createElement('textarea');
      ta.value = txt;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      setToast('Récap copié');
    }
  };

  const onReset = () => {
    if (!confirm('Êtes-vous sûr de vouloir tout réinitialiser ? Ce métré sera perdu.')) return;
    clearChantier();
    setChantier(emptyChantier());
    setResume(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const onResume = () => {
    if (resume) setChantier(resume);
    setResume(null);
  };
  const onDiscard = () => {
    clearChantier();
    setResume(null);
  };

  const onCatalogChange = (next: PrestationDef[]) => {
    setCatalog(next);
    saveCatalog(next);
  };
  const onCatalogReset = () => {
    resetCatalog();
    setCatalog([...PRESTATIONS]);
    setToast('Catalogue réinitialisé');
  };

  return (
    <div className="min-h-screen bg-bg text-white pb-[200px] lg:pb-[140px]">
      <div className="max-w-3xl lg:max-w-6xl mx-auto px-4 sm:px-6">
        <ChantierHeader
          name={chantier.name}
          address={chantier.address}
          extraInfo={chantier.extraInfo}
          onName={(n) => setChantier((c) => ({ ...c, name: n }))}
          onAddress={(a) => setChantier((c) => ({ ...c, address: a }))}
          onExtraInfo={(s) => setChantier((c) => ({ ...c, extraInfo: s }))}
          onOpenCatalog={() => setEditorOpen(true)}
        />

        <main className="py-4 space-y-3">
          {resume && (
            <ResumeBanner date={resume.updatedAt} onResume={onResume} onDiscard={onDiscard} />
          )}

          {chantier.pieces.length === 0 && !resume && (
            <EmptyState onAdd={addPiece} />
          )}

          {chantier.pieces.map((p, i) => (
            <PieceCard
              key={p.id}
              piece={p}
              index={i}
              catalog={catalog}
              onChange={(np) => updatePiece(i, np)}
              onDelete={() => deletePiece(i)}
              onDuplicate={() => duplicatePiece(i)}
              onPriceChanged={handlePriceChanged}
            />
          ))}

          {chantier.pieces.length > 0 && (
            <Button onClick={addPiece} variant="secondary" className="w-full h-14 border-dashed">
              <Plus className="h-4 w-4" />
              Ajouter une pièce
            </Button>
          )}
        </main>
      </div>

      <RecapBar
        total={total}
        pieceCount={chantier.pieces.length}
        enabledLines={enabledLines}
        onSendMail={() => setMailOpen(true)}
        onCopy={onCopy}
        onDownloadPdf={() => downloadPdf(chantier, catalog)}
        onReset={onReset}
      />

      <SendMailModal
        open={mailOpen}
        onOpenChange={setMailOpen}
        chantier={chantier}
        catalog={catalog}
        defaultEmail={loadLastEmail() || PARIS_CONTACT}
      />

      <PrestationsEditor
        open={editorOpen}
        onOpenChange={setEditorOpen}
        catalog={catalog}
        onChange={onCatalogChange}
        onReset={onCatalogReset}
      />

      <Toast message={toast} onClose={() => setToast(null)} />
    </div>
  );
}

function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-surface/50 p-8 text-center animate-fade-in">
      <div className="grid place-items-center h-14 w-14 rounded-2xl bg-accent/15 mx-auto mb-4">
        <Plus className="h-6 w-6 text-accent" />
      </div>
      <h2 className="text-lg font-bold mb-1">Commencez votre métré</h2>
      <p className="text-sm text-neutral-400 mb-5 max-w-sm mx-auto">
        Ajoutez les pièces une par une, saisissez les cotes, et cochez les prestations.
        L'app calcule tout automatiquement.
      </p>
      <Button onClick={onAdd} size="lg" className="w-full sm:w-auto">
        <Plus className="h-5 w-5" />
        Ajouter ma première pièce
      </Button>
    </div>
  );
}
