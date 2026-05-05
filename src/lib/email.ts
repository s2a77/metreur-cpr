import type { Chantier, PrestationDef } from '@/types';
import { buildHtmlSummary, pdfAsBase64 } from './pdf';

export async function sendMetre(
  c: Chantier,
  catalog: PrestationDef[],
  to: string
): Promise<{ ok: boolean; error?: string }> {
  try {
    const htmlContent = buildHtmlSummary(c, catalog);
    const pdfBase64 = pdfAsBase64(c, catalog);

    const res = await fetch('/api/send-metre', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ to, chantier: c.name || 'Chantier', htmlContent, pdfBase64 }),
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => '');
      return { ok: false, error: `HTTP ${res.status} ${detail}` };
    }
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}
