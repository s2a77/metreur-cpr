import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { Chantier, PrestationDef } from '@/types';
import { chantierTotal, formatEUR, formatEURpdf, formatNum, formatNumPdf, pieceTotals } from './calculations';

const ACCENT: [number, number, number] = [37, 99, 235];
const DARK: [number, number, number] = [23, 23, 23];
const MUTED: [number, number, number] = [110, 110, 110];

/* eslint-disable @typescript-eslint/no-explicit-any */
type Doc = jsPDF & { lastAutoTable: { finalY: number } };

function unitLabel(u: 'm2' | 'ml' | 'forfait'): string {
  return u === 'm2' ? 'm²' : u === 'ml' ? 'ml' : 'forf.';
}

export function buildPdf(c: Chantier, catalog: PrestationDef[]): jsPDF {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' }) as Doc;
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 40;
  const bottomMargin = 80; // reserved for total band

  // Header band
  doc.setFillColor(...ACCENT);
  doc.rect(0, 0, pageWidth, 80, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text('CPR Métré', margin, 38);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.text('Récapitulatif de chiffrage chantier', margin, 58);
  const dateStr = new Date().toLocaleDateString('fr-FR');
  doc.text(dateStr, pageWidth - margin, 58, { align: 'right' });
  doc.setTextColor(...DARK);

  let y = 110;

  // Chantier name
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(c.name || 'Chantier sans nom', margin, y);
  y += 16;

  // Adresse + extra info
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(...MUTED);
  if (c.address) {
    const addrLines = doc.splitTextToSize(c.address, pageWidth - margin * 2);
    doc.text(addrLines, margin, y);
    y += addrLines.length * 12;
  }
  if (c.extraInfo) {
    y += 4;
    doc.setFont('helvetica', 'italic');
    const infoLines = doc.splitTextToSize(c.extraInfo, pageWidth - margin * 2);
    doc.text(infoLines, margin, y);
    y += infoLines.length * 12;
    doc.setFont('helvetica', 'normal');
  }
  doc.setTextColor(...DARK);
  y += 16;

  for (const p of c.pieces) {
    const t = pieceTotals(p, catalog);

    // Pagination check
    if (y > pageHeight - bottomMargin - 80) {
      doc.addPage();
      y = 60;
    }

    // Piece header
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(...ACCENT);
    doc.text(p.name || 'Pièce', margin, y);
    doc.setTextColor(...DARK);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    y += 14;

    // Dimensions block on two lines (avoid overflow)
    const dimsLine1 = `${formatNumPdf(p.length)} × ${formatNumPdf(p.width)} × ${formatNumPdf(p.height)} m`;
    const dimsLine2 = `Murs ${formatNumPdf(t.wallArea)} m²  ·  Sol ${formatNumPdf(t.floorArea)} m²  ·  Plafond ${formatNumPdf(t.ceilingArea)} m²  ·  Périmètre ${formatNumPdf(t.perimeter)} ml`;
    doc.setTextColor(...MUTED);
    doc.text(dimsLine1, margin, y);
    y += 11;
    doc.text(dimsLine2, margin, y);
    doc.setTextColor(...DARK);
    y += 8;

    if (t.lines.length > 0) {
      autoTable(doc, {
        startY: y,
        margin: { left: margin, right: margin },
        head: [['Prestation', 'Qté', 'Unité', 'P.U.', 'Total']],
        body: t.lines.map((l) => [
          l.label,
          formatNumPdf(l.quantity),
          unitLabel(l.unit),
          formatEURpdf(l.price),
          formatEURpdf(l.total),
        ]),
        theme: 'grid',
        headStyles: { fillColor: ACCENT, textColor: 255, fontStyle: 'bold', fontSize: 9, halign: 'left' },
        bodyStyles: { fontSize: 9, textColor: DARK, cellPadding: { top: 5, right: 6, bottom: 5, left: 6 } },
        columnStyles: {
          0: { cellWidth: 'auto' },
          1: { halign: 'right', cellWidth: 50 },
          2: { halign: 'center', cellWidth: 40 },
          3: { halign: 'right', cellWidth: 70 },
          4: { halign: 'right', cellWidth: 80, fontStyle: 'bold' },
        },
        didDrawPage: () => {
          /* keep header on each page */
        },
      });

      const finalY = doc.lastAutoTable.finalY;

      // Sous-total clean (full width band, not split across cols)
      const stripeY = finalY + 2;
      doc.setFillColor(240, 240, 240);
      doc.rect(margin, stripeY, pageWidth - margin * 2, 22, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(...DARK);
      doc.text('Sous-total pièce', margin + 8, stripeY + 14);
      doc.text(formatEURpdf(t.total), pageWidth - margin - 8, stripeY + 14, { align: 'right' });
      y = stripeY + 32;
    } else {
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(9);
      doc.setTextColor(140, 140, 140);
      doc.text('Aucune prestation cochée', margin, y + 6);
      doc.setTextColor(...DARK);
      y += 26;
    }
  }

  // Total chantier band — always at the end of the last page (or a fresh page if needed)
  if (y > pageHeight - 110) {
    doc.addPage();
    y = 60;
  }

  doc.setFillColor(...ACCENT);
  doc.roundedRect(margin, y, pageWidth - margin * 2, 56, 8, 8, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('TOTAL HT', margin + 18, y + 34);
  doc.setFontSize(20);
  doc.text(formatEURpdf(chantierTotal(c.pieces, catalog)), pageWidth - margin - 18, y + 36, { align: 'right' });

  // Footer mention on each page
  const pageCount = (doc as unknown as { internal: { getNumberOfPages: () => number } }).internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(160, 160, 160);
    doc.text(`Groupe CPR — Métré généré le ${dateStr}`, margin, pageHeight - 20);
    doc.text(`${i} / ${pageCount}`, pageWidth - margin, pageHeight - 20, { align: 'right' });
  }

  return doc;
}

export function downloadPdf(c: Chantier, catalog: PrestationDef[]) {
  const doc = buildPdf(c, catalog);
  const safe = (c.name || 'chantier').replace(/[^a-z0-9]/gi, '-').toLowerCase();
  doc.save(`metre-${safe || 'sans-nom'}.pdf`);
}

export function pdfAsBase64(c: Chantier, catalog: PrestationDef[]): string {
  const doc = buildPdf(c, catalog);
  const dataUri = doc.output('datauristring');
  const idx = dataUri.indexOf(',');
  return idx >= 0 ? dataUri.slice(idx + 1) : dataUri;
}

export function buildHtmlSummary(c: Chantier, catalog: PrestationDef[]): string {
  const total = chantierTotal(c.pieces, catalog);
  const piecesHtml = c.pieces
    .map((p) => {
      const t = pieceTotals(p, catalog);
      const rows = t.lines
        .map(
          (l) => `
            <tr>
              <td style="padding:6px 8px;border-bottom:1px solid #eee;">${escapeHtml(l.label)}</td>
              <td style="padding:6px 8px;border-bottom:1px solid #eee;text-align:right;">${formatNum(l.quantity)}</td>
              <td style="padding:6px 8px;border-bottom:1px solid #eee;text-align:center;">${unitLabel(l.unit)}</td>
              <td style="padding:6px 8px;border-bottom:1px solid #eee;text-align:right;">${formatEUR(l.price)}</td>
              <td style="padding:6px 8px;border-bottom:1px solid #eee;text-align:right;font-weight:600;">${formatEUR(l.total)}</td>
            </tr>`
        )
        .join('');
      return `
        <h3 style="margin:24px 0 4px;color:#2563EB;font-family:Arial,sans-serif;">${escapeHtml(p.name || 'Pièce')}</h3>
        <p style="margin:0 0 8px;color:#666;font-family:Arial,sans-serif;font-size:13px;">
          ${formatNum(p.length)} × ${formatNum(p.width)} × ${formatNum(p.height)} m —
          Murs ${formatNum(t.wallArea)} m² · Sol ${formatNum(t.floorArea)} m² ·
          Plafond ${formatNum(t.ceilingArea)} m² · Périmètre ${formatNum(t.perimeter)} ml
        </p>
        ${
          rows
            ? `<table style="width:100%;border-collapse:collapse;font-family:Arial,sans-serif;font-size:13px;">
                <thead>
                  <tr style="background:#2563EB;color:#fff;">
                    <th style="padding:8px;text-align:left;">Prestation</th>
                    <th style="padding:8px;text-align:right;">Qté</th>
                    <th style="padding:8px;text-align:center;">Unité</th>
                    <th style="padding:8px;text-align:right;">P.U.</th>
                    <th style="padding:8px;text-align:right;">Total</th>
                  </tr>
                </thead>
                <tbody>${rows}</tbody>
                <tfoot>
                  <tr style="background:#f5f5f5;font-weight:bold;">
                    <td colspan="4" style="padding:8px;text-align:right;">Sous-total pièce</td>
                    <td style="padding:8px;text-align:right;">${formatEUR(t.total)}</td>
                  </tr>
                </tfoot>
              </table>`
            : '<p style="color:#999;font-style:italic;font-family:Arial,sans-serif;font-size:13px;">Aucune prestation cochée</p>'
        }`;
    })
    .join('');

  return `
    <div style="max-width:680px;margin:0 auto;padding:24px;background:#fff;color:#171717;">
      <div style="background:#2563EB;color:#fff;padding:20px 24px;border-radius:10px;font-family:Arial,sans-serif;">
        <h1 style="margin:0;font-size:22px;">CPR Métré</h1>
        <p style="margin:4px 0 0;opacity:0.9;font-size:13px;">Récapitulatif de chiffrage</p>
      </div>
      <div style="padding:20px 0 0;font-family:Arial,sans-serif;">
        <h2 style="margin:0;font-size:18px;">${escapeHtml(c.name || 'Chantier sans nom')}</h2>
        ${c.address ? `<p style="margin:4px 0 0;color:#666;font-size:13px;">${escapeHtml(c.address)}</p>` : ''}
        ${c.extraInfo ? `<p style="margin:6px 0 0;color:#444;font-size:13px;font-style:italic;">${escapeHtml(c.extraInfo)}</p>` : ''}
      </div>
      ${piecesHtml}
      <div style="margin-top:32px;background:#2563EB;color:#fff;padding:18px 24px;border-radius:10px;display:flex;justify-content:space-between;align-items:center;font-family:Arial,sans-serif;">
        <span style="font-size:15px;font-weight:600;">TOTAL HT</span>
        <span style="font-size:22px;font-weight:800;">${formatEUR(total)}</span>
      </div>
      <p style="margin-top:24px;color:#999;font-size:12px;font-family:Arial,sans-serif;text-align:center;">
        Document généré automatiquement — Groupe CPR (PDF en pièce jointe)
      </p>
    </div>`;
}

export function buildPlainText(c: Chantier, catalog: PrestationDef[]): string {
  const lines: string[] = [];
  lines.push(`CPR Métré — ${c.name || 'Chantier'}`);
  if (c.address) lines.push(c.address);
  if (c.extraInfo) lines.push(c.extraInfo);
  lines.push('');
  for (const p of c.pieces) {
    const t = pieceTotals(p, catalog);
    lines.push(`▸ ${p.name || 'Pièce'} (${formatNum(p.length)} × ${formatNum(p.width)} × ${formatNum(p.height)} m)`);
    lines.push(`  Murs ${formatNum(t.wallArea)} m² | Sol ${formatNum(t.floorArea)} m² | Plafond ${formatNum(t.ceilingArea)} m² | Périmètre ${formatNum(t.perimeter)} ml`);
    for (const l of t.lines) {
      lines.push(`  · ${l.label}  —  ${formatNum(l.quantity)} ${unitLabel(l.unit)} × ${formatEUR(l.price)} = ${formatEUR(l.total)}`);
    }
    lines.push(`  Sous-total : ${formatEUR(t.total)}`);
    lines.push('');
  }
  lines.push(`TOTAL HT : ${formatEUR(chantierTotal(c.pieces, catalog))}`);
  return lines.join('\n');
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}
