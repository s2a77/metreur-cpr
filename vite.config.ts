import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import path from 'path';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Dev-only middleware that mirrors the Vercel function at /api/send-metre.
 * Reads BREVO_API_KEY from .env.local — so `npm run dev` can actually send
 * emails without needing `vercel dev`.
 */
function brevoDevApi(env: Record<string, string>): Plugin {
  return {
    name: 'brevo-dev-api',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/api/send-metre', async (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.setHeader('Allow', 'POST');
          res.end(JSON.stringify({ error: 'Method not allowed' }));
          return;
        }

        const apiKey = env.BREVO_API_KEY || process.env.BREVO_API_KEY;
        if (!apiKey) {
          res.statusCode = 500;
          res.setHeader('content-type', 'application/json');
          res.end(JSON.stringify({ error: 'BREVO_API_KEY missing in .env.local' }));
          return;
        }

        // Read JSON body
        const chunks: Buffer[] = [];
        for await (const chunk of req) chunks.push(chunk as Buffer);
        let body: { to?: string; chantier?: string; htmlContent?: string; pdfBase64?: string };
        try {
          body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
        } catch {
          res.statusCode = 400;
          res.setHeader('content-type', 'application/json');
          res.end(JSON.stringify({ error: 'Invalid JSON body' }));
          return;
        }

        const { to, chantier, htmlContent, pdfBase64 } = body;
        if (!to || !chantier || !htmlContent) {
          res.statusCode = 400;
          res.setHeader('content-type', 'application/json');
          res.end(JSON.stringify({ error: 'Missing fields: to, chantier, htmlContent' }));
          return;
        }
        if (!EMAIL_RE.test(to)) {
          res.statusCode = 400;
          res.setHeader('content-type', 'application/json');
          res.end(JSON.stringify({ error: 'Invalid recipient email' }));
          return;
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
            res.statusCode = 502;
            res.setHeader('content-type', 'application/json');
            res.end(JSON.stringify({ error: 'Brevo error', detail }));
            return;
          }
          res.statusCode = 200;
          res.setHeader('content-type', 'application/json');
          res.end(JSON.stringify({ ok: true }));
        } catch (e) {
          res.statusCode = 500;
          res.setHeader('content-type', 'application/json');
          res.end(JSON.stringify({ error: 'Network error', detail: e instanceof Error ? e.message : 'unknown' }));
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [
      react(),
      brevoDevApi(env),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'logo.svg'],
        manifest: {
          name: 'CPR Métré',
          short_name: 'Métré',
          description: 'Outil de chiffrage chantier — Groupe CPR',
          theme_color: '#2563EB',
          background_color: '#0a0a0a',
          display: 'standalone',
          orientation: 'portrait',
          start_url: '/',
          scope: '/',
          icons: [
            { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
            { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
            { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
          navigateFallbackDenylist: [/^\/api\//],
        },
      }),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    server: {
      port: 5173,
      host: true,
    },
  };
});
