import { useEffect } from 'react';
import { CheckCircle2 } from 'lucide-react';

interface Props {
  message: string | null;
  onClose: () => void;
}

export function Toast({ message, onClose }: Props) {
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(onClose, 2200);
    return () => clearTimeout(t);
  }, [message, onClose]);

  if (!message) return null;
  return (
    <div
      role="status"
      className="fixed left-1/2 -translate-x-1/2 top-[max(env(safe-area-inset-top),1rem)] z-[60] animate-fade-in"
    >
      <div className="flex items-center gap-2 rounded-xl border border-green-900/40 bg-green-950/95 backdrop-blur px-4 py-2.5 text-sm font-semibold text-green-300 shadow-2xl">
        <CheckCircle2 className="h-4 w-4" />
        {message}
      </div>
    </div>
  );
}
