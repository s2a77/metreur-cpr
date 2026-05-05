import type { VercelRequest, VercelResponse } from '@vercel/node';

interface Body {
  to?: string;
  chantier?: string;
  htmlContent?: string;
  pdfBase64?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'BREVO_API_KEY not configured on the server' });
  }

  const body = (req.body ?? {}) as Body;
  const { to, chantier, htmlContent, pdfBase64 } = body;

  if (!to || !chantier || !htmlContent) {
    return res.status(400).json({ error: 'Missing fields: to, chantier, htmlContent' });
  }
  if (!EMAIL_RE.test(to)) {
    return res.status(400).json({ error: 'Invalid recipient email' });
  }

  const safeName = chantier.replace(/[^a-z0-9]/gi, '-').toLowerCase().slice(0, 60) || 'chantier';

  const payload: Record<string, unknown> = {
    sender: { name: 'CPR Métré', email: 'noreply@cprgroupe.fr' },
    to: [{ email: to }],
    subject: `Métré chantier — ${chantier}`,
    htmlContent,
  };
  if (pdfBase64) {
    payload.attachment = [{ content: pdfBase64, name: `metre-${safeName}.pdf` }];
  }

  try {
    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': apiKey,
        'content-type': 'application/json',
        accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => '');
      return res.status(502).json({ error: 'Brevo error', detail });
    }

    return res.status(200).json({ ok: true });
  } catch (e) {
    const message = e instanceof Error ? e.message : 'unknown error';
    return res.status(500).json({ error: 'Network error', detail: message });
  }
}
