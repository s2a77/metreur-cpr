import { readFileSync } from 'fs';
import { resolve } from 'path';

const root = process.cwd();
const envPath = resolve(root, '.env.local');
const env = Object.fromEntries(
  readFileSync(envPath, 'utf8')
    .split(/\r?\n/)
    .filter(Boolean)
    .filter((l) => !l.startsWith('#'))
    .map((l) => {
      const i = l.indexOf('=');
      return [l.slice(0, i).trim(), l.slice(i + 1).trim()];
    })
);

const apiKey = env.BREVO_API_KEY;
if (!apiKey) {
  console.error('✗ BREVO_API_KEY manquante dans .env.local');
  process.exit(1);
}

const TO = process.argv[2] || 'contctparis@groupecpr.fr';
const SUBJECT = 'CPR Métré — l\'outil de chiffrage chantier est en ligne';

const html = `<!doctype html>
<html lang="fr">
  <body style="margin:0;padding:0;background:#f5f5f7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#171717;">
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background:#f5f5f7;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="600" style="max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.06);">
            <!-- Header bandeau bleu -->
            <tr>
              <td style="background:linear-gradient(135deg,#3b82f6 0%,#1d4ed8 100%);padding:36px 40px;color:#ffffff;">
                <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
                  <tr>
                    <td style="vertical-align:middle;">
                      <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                        <tr>
                          <td style="background:rgba(255,255,255,0.18);border-radius:10px;padding:8px 12px;font-weight:800;font-size:20px;letter-spacing:0.5px;color:#ffffff;">M+</td>
                          <td style="padding-left:14px;font-size:13px;letter-spacing:2px;text-transform:uppercase;opacity:0.85;font-weight:600;">CPR Métré</td>
                        </tr>
                      </table>
                      <h1 style="margin:18px 0 0;font-size:28px;line-height:1.2;font-weight:800;letter-spacing:-0.5px;">L'outil de chiffrage chantier est en ligne.</h1>
                      <p style="margin:10px 0 0;font-size:15px;line-height:1.55;opacity:0.95;max-width:460px;">Une web app légère pensée pour le terrain. Tape les cotes, coche les prestations, envoie le récap.</p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Corps -->
            <tr>
              <td style="padding:36px 40px 8px;">
                <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#404040;">
                  Bonjour,<br><br>
                  L'application <strong style="color:#171717;">CPR Métré</strong> est désormais opérationnelle. Elle permet aux métreurs de chiffrer un chantier directement sur smartphone (Android / iPhone) ou sur PC, et d'envoyer le récap par mail au format PDF en quelques secondes.
                </p>

                <!-- Features grid -->
                <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin-bottom:24px;">
                  <tr>
                    <td width="50%" style="padding:14px 14px 14px 0;vertical-align:top;">
                      <div style="border-left:3px solid #2563EB;padding-left:14px;">
                        <div style="font-size:13px;font-weight:700;color:#171717;margin-bottom:4px;">Calculs automatiques</div>
                        <div style="font-size:13px;line-height:1.5;color:#737373;">Surfaces murs nets, sol, plafond et périmètre, déduction des ouvertures.</div>
                      </div>
                    </td>
                    <td width="50%" style="padding:14px 0 14px 14px;vertical-align:top;">
                      <div style="border-left:3px solid #2563EB;padding-left:14px;">
                        <div style="font-size:13px;font-weight:700;color:#171717;margin-bottom:4px;">Tarifs personnalisables</div>
                        <div style="font-size:13px;line-height:1.5;color:#737373;">13 prestations standard pré-réglées, modifiables. Ajout libre.</div>
                      </div>
                    </td>
                  </tr>
                  <tr>
                    <td width="50%" style="padding:14px 14px 14px 0;vertical-align:top;">
                      <div style="border-left:3px solid #2563EB;padding-left:14px;">
                        <div style="font-size:13px;font-weight:700;color:#171717;margin-bottom:4px;">Envoi par mail + PDF</div>
                        <div style="font-size:13px;line-height:1.5;color:#737373;">Récap HTML mis en forme avec PDF en pièce jointe, prêt pour le devis.</div>
                      </div>
                    </td>
                    <td width="50%" style="padding:14px 0 14px 14px;vertical-align:top;">
                      <div style="border-left:3px solid #2563EB;padding-left:14px;">
                        <div style="font-size:13px;font-weight:700;color:#171717;margin-bottom:4px;">Mode hors ligne</div>
                        <div style="font-size:13px;line-height:1.5;color:#737373;">Application installable (PWA), fonctionne sur chantier sans réseau.</div>
                      </div>
                    </td>
                  </tr>
                </table>

                <!-- CTA -->
                <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin:8px 0 24px;">
                  <tr>
                    <td align="center" style="background:#0a0a0a;border-radius:12px;padding:24px;">
                      <p style="margin:0 0 14px;color:#a3a3a3;font-size:12px;letter-spacing:1.5px;text-transform:uppercase;font-weight:600;">Accès à l'outil</p>
                      <a href="https://metre.cprgroupe.fr" style="display:inline-block;background:#2563EB;color:#ffffff;text-decoration:none;padding:14px 28px;border-radius:10px;font-weight:700;font-size:15px;letter-spacing:0.2px;">metre.cprgroupe.fr →</a>
                      <p style="margin:14px 0 0;color:#737373;font-size:12px;">À ouvrir sur le téléphone du métreur, puis « Ajouter à l'écran d'accueil » pour l'installer.</p>
                    </td>
                  </tr>
                </table>

                <p style="margin:24px 0 0;font-size:13px;line-height:1.6;color:#737373;">
                  Questions, retours, ajustements de prix ou de prestations : répondez à ce mail.
                </p>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td style="padding:24px 40px 32px;border-top:1px solid #ededed;">
                <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
                  <tr>
                    <td>
                      <p style="margin:0;font-size:12px;color:#a3a3a3;line-height:1.5;">
                        Groupe CPR — BTP, sinistre, rénovation énergétique<br>
                        Cet email est généré depuis l'application <strong style="color:#525252;">CPR Métré</strong>.
                      </p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

const textVersion = `CPR Métré — l'outil de chiffrage chantier est en ligne

L'application CPR Métré est opérationnelle. Elle permet aux métreurs de chiffrer un chantier sur smartphone ou PC, et d'envoyer le récap par mail au format PDF en quelques secondes.

Fonctionnalités :
- Calculs automatiques (surfaces murs nets, sol, plafond, périmètre)
- 13 prestations pré-réglées avec tarifs personnalisables
- Envoi par mail avec PDF en pièce jointe
- Mode hors ligne (installable comme une app)

Accès : https://metre.cprgroupe.fr

Groupe CPR`;

const payload = {
  sender: { name: 'CPR Métré', email: 'noreply@cprgroupe.fr' },
  to: [{ email: TO }],
  subject: SUBJECT,
  htmlContent: html,
  textContent: textVersion,
};

console.log(`→ Envoi à ${TO} via Brevo...`);

const res = await fetch('https://api.brevo.com/v3/smtp/email', {
  method: 'POST',
  headers: {
    'api-key': apiKey,
    'content-type': 'application/json',
    accept: 'application/json',
  },
  body: JSON.stringify(payload),
});

const text = await res.text();
console.log(`Status: ${res.status} ${res.statusText}`);
console.log(`Body  : ${text}`);

if (!res.ok) {
  process.exit(1);
}
