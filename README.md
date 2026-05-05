# CPR Métré

PWA légère de chiffrage chantier pour les métreurs du Groupe CPR.

## Stack

- Vite 6 + React 18 + TypeScript strict
- Tailwind 3 + composants shadcn-ui (sur mesure, sans le CLI)
- `vite-plugin-pwa` (installable iPhone/Android, offline)
- `jspdf` + `jspdf-autotable` pour la génération PDF côté client
- 1 seule fonction Vercel `/api/send-metre` pour l'envoi mail via Brevo

## Démarrage local

```bash
npm install
npm run icons    # génère les PNG (192/512/180/favicon) à partir de logo.svg
npm run dev      # http://localhost:5173
```

## Build

```bash
npm run build
npm run preview
```

## Déploiement Vercel

1. `vercel link` puis `vercel`
2. Dans le dashboard Vercel → **Settings → Environment Variables**, ajouter :
   - `BREVO_API_KEY` = clé API Brevo (https://app.brevo.com/settings/keys/api)
3. Configurer le domaine : `metre.cprgroupe.fr`
4. **Important** : l'expéditeur `noreply@cprgroupe.fr` (dans `api/send-metre.ts`) doit être validé/authentifié dans Brevo, sinon les mails seront rejetés ou marqués spam.

## Structure

```
cpr-metre/
├── api/
│   └── send-metre.ts        # Vercel Serverless Function (Node)
├── public/
│   ├── favicon.ico, icon-192.png, icon-512.png, apple-touch-icon.png
│   └── logo.svg
├── scripts/
│   └── generate-icons.mjs   # Génère les PNG depuis le SVG (sharp)
├── src/
│   ├── components/          # ChantierHeader, PieceCard, RecapBar, SendMailModal, ui/*
│   ├── lib/                 # calculations, prestations, storage, pdf, email, utils
│   ├── types/
│   ├── App.tsx, main.tsx, index.css
│   └── vite-env.d.ts
├── index.html
├── package.json
├── tailwind.config.ts
├── tsconfig.json
├── vite.config.ts
└── vercel.json
```

## Calculs

Tout dans [src/lib/calculations.ts](src/lib/calculations.ts) (purs, faciles à tester) :

- **Murs nets** = `2×(L+l)×H − Σ(portes) − Σ(fenêtres)`
- **Plafond** = `L × l`
- **Sol** = `L × l`
- **Périmètre** = `2×(L+l) − (nb_portes × largeur_porte)` (utile pour les plinthes, on retire les passages de porte)

## Catalogue de prestations

13 prestations standards dans [src/lib/prestations.ts](src/lib/prestations.ts), chacune avec :
- unité (m², ml, forfait)
- prix par défaut
- base de calcul (murs / plafond / sol / périmètre / forfait)

Les derniers prix saisis sont mémorisés dans `localStorage` et pré-remplis sur les nouvelles pièces.

## Persistance

- `cpr-metre-current` : métré en cours (auto-save toutes les 500 ms)
- `cpr-metre-last-prices` : derniers prix unitaires par prestation
- `cpr-metre-last-email` : dernier destinataire utilisé

Au chargement, si un métré existe en localStorage → bannière **« Reprendre / Repartir de zéro »**.

## API : `/api/send-metre`

`POST` `application/json` :

```json
{
  "to": "destinataire@example.com",
  "chantier": "Nom du chantier",
  "htmlContent": "<html>...</html>",
  "pdfBase64": "JVBERi0xLjQKJ..."
}
```

Réponses :
- `200 { ok: true }`
- `400 { error: "Missing fields" | "Invalid recipient email" }`
- `500 { error: "BREVO_API_KEY not configured" | "Network error" }`
- `502 { error: "Brevo error", detail }`

## TODO V2

- Templates de chantier (T2 standard, SdB seule, etc.)
- Mémorisation multi-chantiers
- Photos jointes par pièce
