import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle, Download, Search, Trash2, X } from 'lucide-react';

// ============================================================================
// CONSTANTES E HELPERS
// ============================================================================
const MONTH_OPTIONS = [
  { value: '1', label: 'Janeiro' },
  { value: '2', label: 'Fevereiro' },
  { value: '3', label: 'Março' },
  { value: '4', label: 'Abril' },
  { value: '5', label: 'Maio' },
  { value: '6', label: 'Junho' },
  { value: '7', label: 'Julho' },
  { value: '8', label: 'Agosto' },
  { value: '9', label: 'Setembro' },
  { value: '10', label: 'Outubro' },
  { value: '11', label: 'Novembro' },
  { value: '12', label: 'Dezembro' }
];

const SORT_OPTIONS = [
  { value: 'date_desc', label: 'Data: Mais recentes' },
  { value: 'date_asc', label: 'Data: Mais antigas' },
  { value: 'amount_desc', label: 'Valor: Maior primeiro' },
  { value: 'amount_asc', label: 'Valor: Menor primeiro' },
  { value: 'name_asc', label: 'Apoiador: A–Z' },
  { value: 'name_desc', label: 'Apoiador: Z–A' },
  { value: 'status_pending', label: 'Status: Pendentes primeiro' },
  { value: 'status_confirmed', label: 'Status: Confirmadas primeiro' }
];

const isUuid = (value = '') =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(value || ''));

const buildHeaders = (anonKey = '', userToken = '', extra = {}) => {
  const headers = {
    apikey: anonKey,
    ...extra
  };
  if (userToken) {
    headers.Authorization = `Bearer ${userToken}`;
  } else if (String(anonKey || '').startsWith('eyJ')) {
    headers.Authorization = `Bearer ${anonKey}`;
  }
  return headers;
};

const isConfirmed = (donation) => Boolean(donation?.is_confirmed);

const getPaymentLabel = (method = '') => {
  const lower = String(method || '').toLowerCase();
  if (lower === 'pix') return 'PIX';
  if (lower === 'card' || lower === 'cartao') return 'Cartão / Global';
  return method ? String(method).toUpperCase() : 'PIX';
};

const getDateParts = (iso) => {
  if (!iso) return { year: null, month: null, timestamp: 0 };
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) {
    return { year: null, month: null, timestamp: 0 };
  }
  return {
    year: parsed.getFullYear(),
    month: parsed.getMonth() + 1,
    timestamp: parsed.getTime()
  };
};

const formatCurrency = (amount = 0, currency = 'BRL') => {
  const code = String(currency || 'BRL').toUpperCase();
  try {
    return new Intl.NumberFormat(code === 'BRL' ? 'pt-BR' : 'en-US', {
      style: 'currency',
      currency: code
    }).format(Number(amount || 0));
  } catch {
    return `${code} ${Number(amount || 0).toFixed(2)}`;
  }
};

const formatDateShort = (iso, lang = 'pt') => {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleDateString(lang === 'pt' ? 'pt-BR' : 'en-US', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  } catch {
    return '—';
  }
};

const formatDateCompact = (iso) => {
  if (!iso) return '—';
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return '—';
  const dd = String(parsed.getDate()).padStart(2, '0');
  const mm = String(parsed.getMonth() + 1).padStart(2, '0');
  const yyyy = parsed.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
};

const formatDateTimeBR = (date = new Date()) => {
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();
  const hh = String(date.getHours()).padStart(2, '0');
  const mi = String(date.getMinutes()).padStart(2, '0');
  return `${dd}/${mm}/${yyyy} às ${hh}:${mi}`;
};

const sumByCurrency = (rows = []) => {
  const totals = {};
  rows.forEach((don) => {
    const code = String(don?.currency || 'BRL').toUpperCase();
    totals[code] = (totals[code] || 0) + Number(don?.amount || 0);
  });
  return totals;
};

const formatTotalsList = (totalsMap = {}) => {
  const entries = Object.entries(totalsMap);
  if (entries.length === 0) return [formatCurrency(0, 'BRL')];
  entries.sort(([a], [b]) => (a === 'BRL' ? -1 : b === 'BRL' ? 1 : a.localeCompare(b)));
  return entries.map(([code, amount]) => formatCurrency(amount, code));
};

// ============================================================================
// GERADOR NATIVO DE PDF 1.4 (ZERO DEPENDÊNCIAS / ACENTUAÇÃO WINANSI)
// ============================================================================
const WIN_ANSI_SPECIAL_MAP = {
  0x00a0: 0x20, // NBSP (gerado pelo Intl.NumberFormat BRL)
  0x202f: 0x20, // NNBSP
  0x20ac: 0x80, // €
  0x201a: 0x82,
  0x201e: 0x84,
  0x2026: 0x85, // …
  0x2018: 0x91,
  0x2019: 0x92,
  0x201c: 0x93,
  0x201d: 0x94,
  0x2022: 0x95, // •
  0x2013: 0x96, // –
  0x2014: 0x97  // —
};

const toWinAnsiBytes = (str = '') => {
  const bytes = [];
  const text = String(str ?? '');
  for (let i = 0; i < text.length; i += 1) {
    const code = text.charCodeAt(i);
    if (WIN_ANSI_SPECIAL_MAP[code] !== undefined) {
      bytes.push(WIN_ANSI_SPECIAL_MAP[code]);
    } else if (code === 0x0a || code === 0x0d || code === 0x09) {
      bytes.push(code);
    } else if ((code >= 0x20 && code <= 0x7e) || (code >= 0xa0 && code <= 0xff)) {
      bytes.push(code);
    } else {
      bytes.push(0x3f); // '?'
    }
  }
  return new Uint8Array(bytes);
};

const escapePdfLiteral = (str = '') =>
  String(str ?? '')
    .replace(/[\u00A0\u202F\r\n\t]+/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');

const estimatePdfTextWidth = (str = '', fontSize = 8, isBold = false) => {
  const text = String(str ?? '').replace(/[\u00A0\u202F]/g, ' ');
  let units = 0;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if ("ilIj.,:;!|'`".includes(ch)) units += 0.27;
    else if (ch === ' ') units += 0.28;
    else if ('tfr()[]'.includes(ch)) units += 0.34;
    else if ('MWm'.includes(ch)) units += 0.85;
    else if (ch === '@') units += 0.98;
    else if ('wOQGCD%'.includes(ch)) units += 0.78;
    else if (ch >= 'A' && ch <= 'Z') units += 0.68;
    else if ((ch >= '0' && ch <= '9') || ch === '$') units += 0.56;
    else if (ch === '—') units += 1.0;
    else units += 0.52;
  }
  return units * fontSize * (isBold ? 1.06 : 1);
};

const truncatePdfText = (str = '', maxWidth = 100, fontSize = 8, isBold = false) => {
  const clean = String(str ?? '')
    .replace(/[\u00A0\u202F\r\n\t]+/g, ' ')
    .trim();
  if (!clean) return '—';
  if (estimatePdfTextWidth(clean, fontSize, isBold) <= maxWidth) return clean;
  let out = clean;
  while (out.length > 1 && estimatePdfTextWidth(`${out}...`, fontSize, isBold) > maxWidth) {
    out = out.slice(0, -1);
  }
  return `${out.trimEnd()}...`;
};

const generateDonationsReportPdf = ({
  donations = [],
  periodLabel = 'Todos os períodos',
  statusLabel = 'Todas',
  sortLabel = 'Data: Mais recentes',
  searchTerm = '',
  confirmedLabels = ['R$ 0,00'],
  confirmedCount = 0,
  pendingLabels = ['R$ 0,00'],
  pendingCount = 0,
  totalCount = 0,
  fileName = 'relatorio-ofertas-obt.pdf'
}) => {
  const PAGE_W = 595.28; // A4 retrato
  const PAGE_H = 841.89;
  const MARGIN_X = 36;
  const CONTENT_W = PAGE_W - MARGIN_X * 2;
  const FOOTER_RESERVED_Y = 58;

  const fmtColor = (hex) => {
    const clean = hex.replace('#', '');
    const r = (parseInt(clean.slice(0, 2), 16) / 255).toFixed(3);
    const g = (parseInt(clean.slice(2, 4), 16) / 255).toFixed(3);
    const b = (parseInt(clean.slice(4, 6), 16) / 255).toFixed(3);
    return `${r} ${g} ${b}`;
  };

  const COLORS = {
    verde: fmtColor('#3F3E20'),
    telha: fmtColor('#BE4A01'),
    branco: fmtColor('#F6F5EB'),
    areia: fmtColor('#C5C29F'),
    verdeClaro: fmtColor('#777D45'),
    white: '1 1 1',
    ink: fmtColor('#0A0703'),
    muted: fmtColor('#5B5A47'),
    emeraldBg: fmtColor('#D1FAE5'),
    emeraldText: fmtColor('#065F46'),
    amberBg: fmtColor('#FEF3C7'),
    amberText: fmtColor('#92400E')
  };

  const drawRect = (cmds, x, y, w, h, fillColor, strokeColor = null, lineWidth = 0.6) => {
    if (fillColor) cmds.push(`${fillColor} rg`);
    if (strokeColor) {
      cmds.push(`${strokeColor} RG`);
      cmds.push(`${lineWidth.toFixed(2)} w`);
    }
    const op = fillColor && strokeColor ? 'B' : fillColor ? 'f' : 'S';
    cmds.push(`${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re ${op}`);
  };

  const drawLine = (cmds, x1, y1, x2, y2, strokeColor, lineWidth = 0.6) => {
    cmds.push(`${strokeColor} RG`);
    cmds.push(`${lineWidth.toFixed(2)} w`);
    cmds.push(`${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S`);
  };

  const drawText = (cmds, text, x, y, size = 8, fontKey = 'F1', color = COLORS.ink) => {
    cmds.push(`${color} rg`);
    cmds.push(
      `BT /${fontKey} ${size.toFixed(2)} Tf ${x.toFixed(2)} ${y.toFixed(2)} Td (${escapePdfLiteral(
        text
      )}) Tj ET`
    );
  };

  const drawTextRight = (cmds, text, rightX, y, size = 8, fontKey = 'F1', color = COLORS.ink) => {
    const w = estimatePdfTextWidth(text, size, fontKey === 'F2');
    drawText(cmds, text, rightX - w, y, size, fontKey, color);
  };

  const drawTableHeader = (cmds, topY) => {
    const h = 22;
    drawRect(cmds, MARGIN_X, topY - h, CONTENT_W, h, COLORS.verde);
    const textY = topY - 14;
    drawText(cmds, 'APOIADOR', MARGIN_X + 8, textY, 7.2, 'F2', COLORS.white);
    drawText(cmds, 'E-MAIL', MARGIN_X + 142, textY, 7.2, 'F2', COLORS.white);
    drawText(cmds, 'DATA', MARGIN_X + 276, textY, 7.2, 'F2', COLORS.white);
    drawText(cmds, 'MÉTODO', MARGIN_X + 336, textY, 7.2, 'F2', COLORS.white);
    drawText(cmds, 'STATUS', MARGIN_X + 392, textY, 7.2, 'F2', COLORS.white);
    drawTextRight(cmds, 'VALOR', MARGIN_X + CONTENT_W - 8, textY, 7.2, 'F2', COLORS.white);
    return topY - h;
  };

  const emissionText = `Emitido em ${formatDateTimeBR(new Date())}`;
  const pages = [];
  let cmds = [];
  let cursorY = PAGE_H;

  // Cabeçalho institucional (Página 1)
  const headerH = 60;
  const headerBottom = PAGE_H - 32 - headerH;
  drawRect(cmds, MARGIN_X, headerBottom, CONTENT_W, headerH, COLORS.verde);
  drawRect(cmds, MARGIN_X, headerBottom, CONTENT_W, 4, COLORS.telha);
  drawText(
    cmds,
    'OBT — ORAL BIBLICAL TRANSLATION (BY SHEMA)',
    MARGIN_X + 14,
    headerBottom + 41,
    7.5,
    'F2',
    COLORS.areia
  );
  drawText(cmds, 'Relatório de Ofertas', MARGIN_X + 14, headerBottom + 19, 17, 'F2', COLORS.white);
  drawTextRight(
    cmds,
    'Painel Administrativo',
    MARGIN_X + CONTENT_W - 14,
    headerBottom + 40,
    8,
    'F2',
    COLORS.areia
  );
  drawTextRight(
    cmds,
    emissionText,
    MARGIN_X + CONTENT_W - 14,
    headerBottom + 23,
    7.5,
    'F1',
    COLORS.branco
  );

  // Faixa de filtros aplicados
  const filterBarH = 22;
  const filterBarBottom = headerBottom - 10 - filterBarH;
  drawRect(cmds, MARGIN_X, filterBarBottom, CONTENT_W, filterBarH, COLORS.branco, COLORS.areia, 0.7);
  const filterParts = [
    `Período: ${periodLabel}`,
    `Status: ${statusLabel}`,
    `Ordem: ${sortLabel}`
  ];
  if (searchTerm) filterParts.push(`Busca: "${searchTerm}"`);
  drawText(
    cmds,
    truncatePdfText(filterParts.join('  |  '), CONTENT_W - 18, 7.5, false),
    MARGIN_X + 9,
    filterBarBottom + 8,
    7.5,
    'F1',
    COLORS.verde
  );

  // Cards de resumo (KPIs)
  const cardGap = 10;
  const cardW = (CONTENT_W - cardGap * 2) / 3;
  const cardH = 54;
  const cardBottom = filterBarBottom - 12 - cardH;

  const confirmedSummaryText = confirmedLabels.join(' + ');
  const pendingSummaryText = pendingLabels.join(' + ');

  // Card 1: Total Confirmado
  drawRect(cmds, MARGIN_X, cardBottom, cardW, cardH, COLORS.emeraldBg, COLORS.verdeClaro, 0.7);
  drawRect(cmds, MARGIN_X, cardBottom, 4, cardH, COLORS.verdeClaro);
  drawText(cmds, 'TOTAL CONFIRMADO', MARGIN_X + 11, cardBottom + 40, 6.8, 'F2', COLORS.emeraldText);
  drawText(
    cmds,
    truncatePdfText(confirmedSummaryText, cardW - 16, confirmedLabels.length > 1 ? 9.5 : 13, true),
    MARGIN_X + 11,
    cardBottom + 21,
    confirmedLabels.length > 1 ? 9.5 : 13,
    'F2',
    COLORS.emeraldText
  );
  drawText(
    cmds,
    `${confirmedCount} ${confirmedCount === 1 ? 'oferta contabilizada' : 'ofertas contabilizadas'}`,
    MARGIN_X + 11,
    cardBottom + 8,
    6.8,
    'F1',
    COLORS.emeraldText
  );

  // Card 2: Pendentes
  const c2x = MARGIN_X + cardW + cardGap;
  drawRect(cmds, c2x, cardBottom, cardW, cardH, COLORS.amberBg, COLORS.telha, 0.7);
  drawRect(cmds, c2x, cardBottom, 4, cardH, COLORS.telha);
  drawText(cmds, 'PENDENTES (NÃO CONTABIL.)', c2x + 11, cardBottom + 40, 6.8, 'F2', COLORS.amberText);
  drawText(
    cmds,
    truncatePdfText(pendingSummaryText, cardW - 16, pendingLabels.length > 1 ? 9.5 : 13, true),
    c2x + 11,
    cardBottom + 21,
    pendingLabels.length > 1 ? 9.5 : 13,
    'F2',
    COLORS.amberText
  );
  drawText(
    cmds,
    `${pendingCount} ${pendingCount === 1 ? 'aguardando confirmação' : 'aguardando confirmação'}`,
    c2x + 11,
    cardBottom + 8,
    6.8,
    'F1',
    COLORS.amberText
  );

  // Card 3: Registros no Relatório
  const c3x = MARGIN_X + (cardW + cardGap) * 2;
  drawRect(cmds, c3x, cardBottom, cardW, cardH, COLORS.branco, COLORS.areia, 0.7);
  drawRect(cmds, c3x, cardBottom, 4, cardH, COLORS.verde);
  drawText(cmds, 'REGISTROS NO RELATÓRIO', c3x + 11, cardBottom + 40, 6.8, 'F2', COLORS.verde);
  drawText(cmds, `${totalCount}`, c3x + 11, cardBottom + 21, 13, 'F2', COLORS.verde);
  drawText(
    cmds,
    'Apenas confirmadas somam no total',
    c3x + 11,
    cardBottom + 8,
    6.8,
    'F1',
    COLORS.muted
  );

  // Cabeçalho inicial da tabela
  cursorY = drawTableHeader(cmds, cardBottom - 16);

  const startContinuationPage = () => {
    pages.push(cmds);
    cmds = [];
    const contH = 28;
    const contBottom = PAGE_H - 32 - contH;
    drawRect(cmds, MARGIN_X, contBottom, CONTENT_W, contH, COLORS.verde);
    drawRect(cmds, MARGIN_X, contBottom, CONTENT_W, 2.5, COLORS.telha);
    drawText(
      cmds,
      'OBT — Relatório de Ofertas (continuação)',
      MARGIN_X + 12,
      contBottom + 10,
      9.5,
      'F2',
      COLORS.white
    );
    drawTextRight(cmds, periodLabel, MARGIN_X + CONTENT_W - 12, contBottom + 11, 7.5, 'F1', COLORS.areia);
    cursorY = drawTableHeader(cmds, contBottom - 10);
  };

  donations.forEach((don, index) => {
    const confirmed = isConfirmed(don);
    const rowH = confirmed && don.confirmed_at ? 28 : 22;

    if (cursorY - rowH < FOOTER_RESERVED_Y) {
      startContinuationPage();
    }

    const rowBottom = cursorY - rowH;
    drawRect(cmds, MARGIN_X, rowBottom, CONTENT_W, rowH, index % 2 === 1 ? COLORS.branco : COLORS.white);
    drawLine(cmds, MARGIN_X, rowBottom, MARGIN_X + CONTENT_W, rowBottom, COLORS.areia, 0.45);

    const textY = rowBottom + rowH - 13.5;

    const donorText = truncatePdfText(don.donor_name || 'Apoiador Anônimo', 128, 7.6, true);
    const emailText = truncatePdfText(don.donor_email || '—', 128, 7.2, false);
    const dateText = formatDateCompact(don.created_at);
    const methodText = truncatePdfText(getPaymentLabel(don.payment_method), 50, 7.2, false);
    const amountText = formatCurrency(don.amount, don.currency || 'BRL');

    drawText(cmds, donorText, MARGIN_X + 8, textY, 7.6, 'F2', COLORS.verde);
    drawText(cmds, emailText, MARGIN_X + 142, textY, 7.2, 'F1', COLORS.muted);
    drawText(cmds, dateText, MARGIN_X + 276, textY, 7.2, 'F1', COLORS.ink);
    drawText(cmds, methodText, MARGIN_X + 336, textY, 7.2, 'F1', COLORS.ink);

    const badgeW = 54;
    const badgeH = 12;
    const badgeX = MARGIN_X + 390;
    const badgeY = rowBottom + rowH - 16.5;
    drawRect(cmds, badgeX, badgeY, badgeW, badgeH, confirmed ? COLORS.emeraldBg : COLORS.amberBg);
    drawText(
      cmds,
      confirmed ? 'Confirmada' : 'Pendente',
      badgeX + (confirmed ? 7 : 10),
      badgeY + 3.4,
      6.7,
      'F2',
      confirmed ? COLORS.emeraldText : COLORS.amberText
    );
    if (confirmed && don.confirmed_at) {
      drawText(
        cmds,
        `em ${formatDateCompact(don.confirmed_at)}`,
        badgeX + 2,
        rowBottom + 3.5,
        5.8,
        'F1',
        COLORS.muted
      );
    }

    drawTextRight(
      cmds,
      amountText,
      MARGIN_X + CONTENT_W - 8,
      textY,
      7.8,
      'F2',
      confirmed ? COLORS.verde : COLORS.muted
    );

    cursorY = rowBottom;
  });

  // Faixa de fechamento ao final
  const closingBlockH = 44;
  if (cursorY - closingBlockH < FOOTER_RESERVED_Y) {
    startContinuationPage();
  }

  const totalBarBottom = cursorY - 12 - 24;
  drawRect(cmds, MARGIN_X, totalBarBottom, CONTENT_W, 24, COLORS.verde);
  drawRect(cmds, MARGIN_X, totalBarBottom, 4, 24, COLORS.telha);
  drawText(
    cmds,
    'TOTAL CONTABILIZADO NO PERÍODO (SOMENTE CONFIRMADAS):',
    MARGIN_X + 12,
    totalBarBottom + 8.5,
    8.2,
    'F2',
    COLORS.white
  );
  drawTextRight(
    cmds,
    truncatePdfText(confirmedSummaryText, 210, confirmedLabels.length > 1 ? 8.5 : 10.5, true),
    MARGIN_X + CONTENT_W - 10,
    totalBarBottom + 8,
    confirmedLabels.length > 1 ? 8.5 : 10.5,
    'F2',
    COLORS.white
  );
  drawText(
    cmds,
    'Nota: ofertas com status "Pendente" não integram o total contabilizado até confirmação manual pelo Administrador.',
    MARGIN_X + 2,
    totalBarBottom - 12,
    6.8,
    'F1',
    COLORS.muted
  );

  pages.push(cmds);

  // Rodapé em todas as páginas
  const totalPages = pages.length;
  pages.forEach((pageCmds, i) => {
    drawLine(pageCmds, MARGIN_X, 42, MARGIN_X + CONTENT_W, 42, COLORS.areia, 0.6);
    drawText(
      pageCmds,
      'OBT — Oral Biblical Translation (by SHEMA) • Relatório financeiro gerado internamente',
      MARGIN_X,
      29,
      6.8,
      'F1',
      COLORS.muted
    );
    drawTextRight(pageCmds, `Página ${i + 1} de ${totalPages}`, MARGIN_X + CONTENT_W, 29, 7, 'F2', COLORS.verde);
  });

  // Montagem binária PDF 1.4 com tabela xref em offsets exatos de bytes
  const chunks = [];
  let totalBytes = 0;

  const pushBytes = (uint8) => {
    chunks.push(uint8);
    totalBytes += uint8.length;
  };
  const pushAscii = (str) => pushBytes(toWinAnsiBytes(str));

  const totalObjects = 4 + totalPages * 2;
  const offsets = new Array(totalObjects + 1).fill(0);

  pushAscii('%PDF-1.4\n%');
  pushBytes(new Uint8Array([0xe2, 0xe3, 0xcf, 0xd3]));
  pushAscii('\n');

  const writeObject = (id, bodyAscii) => {
    offsets[id] = totalBytes;
    pushAscii(`${id} 0 obj\n${bodyAscii}\nendobj\n`);
  };

  const pageKids = pages.map((_, idx) => `${6 + idx * 2} 0 R`).join(' ');
  writeObject(1, '<< /Type /Catalog /Pages 2 0 R >>');
  writeObject(2, `<< /Type /Pages /Kids [ ${pageKids} ] /Count ${totalPages} >>`);
  writeObject(3, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  writeObject(4, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');

  pages.forEach((pageCmds, idx) => {
    const contentId = 5 + idx * 2;
    const pageId = 6 + idx * 2;
    const streamBytes = toWinAnsiBytes(pageCmds.join('\n'));
    offsets[contentId] = totalBytes;
    pushAscii(`${contentId} 0 obj\n<< /Length ${streamBytes.length} >>\nstream\n`);
    pushBytes(streamBytes);
    pushAscii('\nendstream\nendobj\n');

    writeObject(
      pageId,
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W.toFixed(2)} ${PAGE_H.toFixed(
        2
      )}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentId} 0 R >>`
    );
  });

  const xrefOffset = totalBytes;
  pushAscii(`xref\n0 ${totalObjects + 1}\n`);
  pushAscii('0000000000 65535 f \n');
  for (let id = 1; id <= totalObjects; id += 1) {
    pushAscii(`${String(offsets[id]).padStart(10, '0')} 00000 n \n`);
  }
  pushAscii(`trailer\n<< /Size ${totalObjects + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`);

  const merged = new Uint8Array(totalBytes);
  let ptr = 0;
  chunks.forEach((chunk) => {
    merged.set(chunk, ptr);
    ptr += chunk.length;
  });

  const blob = new Blob([merged], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
};

// ============================================================================
// ÍCONES SVG LOCAIS
// ============================================================================
const SyncRefreshIcon = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
    <path d="M21 3v5h-5" />
  </svg>
);

const SortArrowsIcon = ({ className = 'w-3 h-3', active = false }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={`${className} ${active ? 'text-[#BE4A01]' : 'opacity-60'}`} aria-hidden="true">
    <path d="m7 15 5 5 5-5" />
    <path d="m7 9 5-5 5 5" />
  </svg>
);

const UndoIcon = ({ className = 'w-3.5 h-3.5' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M3 7v6h6" />
    <path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13" />
  </svg>
);

// ============================================================================
// COMPONENTE PRINCIPAL
// ============================================================================
export default function AdminDonationsTab({
  donations = [],
  onDonationsChange,
  supabaseUrl = '',
  supabaseAnonKey = '',
  sessionToken = '',
  currentUser = null,
  lang = 'pt',
  notify
}) {
  const [filterYear, setFilterYear] = useState('all');
  const [filterMonth, setFilterMonth] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all'); // all | confirmed | pending
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('date_desc');
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [confirmDialog, setConfirmDialog] = useState(null);
  const hasAutoSyncedRef = useRef(false);

  const emitToast = useCallback(
    (msg, type = 'success') => {
      if (typeof notify === 'function') notify(msg, type);
    },
    [notify]
  );

  const refreshDonations = useCallback(
    async ({ silent = false } = {}) => {
      if (!supabaseUrl || !supabaseAnonKey || !sessionToken || currentUser?.role !== 'admin') {
        return;
      }
      setRefreshing(true);
      setLoadError('');
      try {
        const cleanUrl = supabaseUrl.replace(/\/$/, '');
        const res = await fetch(`${cleanUrl}/rest/v1/donations?select=*&order=created_at.desc`, {
          headers: buildHeaders(supabaseAnonKey, sessionToken)
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(
            err.message ||
              'Erro ao carregar ofertas (verifique as políticas RLS da tabela donations no Supabase).'
          );
        }
        const rows = await res.json().catch(() => []);
        if (Array.isArray(rows) && typeof onDonationsChange === 'function') {
          onDonationsChange(rows);
        }
        if (!silent) emitToast('Relatório de ofertas atualizado.');
      } catch (err) {
        const message = err?.message || 'Falha ao atualizar ofertas.';
        setLoadError(message);
        if (!silent) emitToast(message, 'error');
      } finally {
        setRefreshing(false);
      }
    },
    [supabaseUrl, supabaseAnonKey, sessionToken, currentUser?.role, onDonationsChange, emitToast]
  );

  // Sincronização silenciosa ao abrir a aba de Ofertas
  useEffect(() => {
    if (!hasAutoSyncedRef.current && sessionToken && currentUser?.role === 'admin') {
      hasAutoSyncedRef.current = true;
      refreshDonations({ silent: true });
    }
  }, [refreshDonations, sessionToken, currentUser?.role]);

  const handleSetConfirmation = async (donation, confirm) => {
    if (!donation?.id) return;
    setBusyId(donation.id);
    setLoadError('');

    const payload = confirm
      ? {
          is_confirmed: true,
          confirmed_at: new Date().toISOString(),
          confirmed_by: isUuid(currentUser?.id) ? currentUser.id : null
        }
      : {
          is_confirmed: false,
          confirmed_at: null,
          confirmed_by: null
        };

    try {
      let updatedRow = { ...donation, ...payload };

      if (sessionToken && supabaseUrl && supabaseAnonKey && isUuid(donation.id)) {
        const cleanUrl = supabaseUrl.replace(/\/$/, '');
        const res = await fetch(`${cleanUrl}/rest/v1/donations?id=eq.${donation.id}`, {
          method: 'PATCH',
          headers: buildHeaders(supabaseAnonKey, sessionToken, {
            'Content-Type': 'application/json',
            Prefer: 'return=representation'
          }),
          body: JSON.stringify(payload)
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          const msg = err.message || '';
          throw new Error(
            err.code === '42703' ||
              err.code === 'PGRST204' ||
              msg.includes('is_confirmed') ||
              msg.includes('confirmed_at') ||
              msg.includes('confirmed_by')
              ? 'As colunas is_confirmed / confirmed_at / confirmed_by não existem em public.donations. Execute o SQL atualizado no Supabase.'
              : msg || 'Não foi possível atualizar a confirmação da oferta.'
          );
        }
        const rows = await res.json().catch(() => []);
        if (rows?.[0]) updatedRow = rows[0];
      }

      if (typeof onDonationsChange === 'function') {
        onDonationsChange((prev) =>
          (Array.isArray(prev) ? prev : []).map((item) =>
            item.id === donation.id ? updatedRow : item
          )
        );
      }

      emitToast(
        confirm
          ? `Oferta de ${formatCurrency(donation.amount, donation.currency || 'BRL')} confirmada e contabilizada!`
          : 'Confirmação desfeita. A oferta voltou para Pendente.'
      );
    } catch (err) {
      const msg = err?.message || 'Erro ao confirmar oferta.';
      setLoadError(msg);
      emitToast(msg, 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (donation) => {
    if (!donation?.id) return;
    setBusyId(donation.id);
    setLoadError('');
    try {
      if (sessionToken && supabaseUrl && supabaseAnonKey && isUuid(donation.id)) {
        const cleanUrl = supabaseUrl.replace(/\/$/, '');
        const res = await fetch(`${cleanUrl}/rest/v1/donations?id=eq.${donation.id}`, {
          method: 'DELETE',
          headers: buildHeaders(supabaseAnonKey, sessionToken)
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.message || 'Erro ao remover oferta (verifique as políticas RLS).');
        }
      }
      if (typeof onDonationsChange === 'function') {
        onDonationsChange((prev) =>
          (Array.isArray(prev) ? prev : []).filter((item) => item.id !== donation.id)
        );
      }
      emitToast('Registro de oferta removido.');
    } catch (err) {
      const msg = err?.message || 'Erro ao remover oferta.';
      setLoadError(msg);
      emitToast(msg, 'error');
    } finally {
      setBusyId(null);
    }
  };

  const toggleColumnSort = (col) => {
    setSort((prev) => {
      if (col === 'date') return prev === 'date_desc' ? 'date_asc' : 'date_desc';
      if (col === 'amount') return prev === 'amount_desc' ? 'amount_asc' : 'amount_desc';
      if (col === 'name') return prev === 'name_asc' ? 'name_desc' : 'name_asc';
      if (col === 'status') return prev === 'status_pending' ? 'status_confirmed' : 'status_pending';
      return 'date_desc';
    });
  };

  const resetFilters = () => {
    setFilterYear('all');
    setFilterMonth('all');
    setFilterStatus('all');
    setSearch('');
    setSort('date_desc');
  };

  // Anos disponíveis (ano atual + anos presentes nos registros)
  const availableYears = useMemo(() => {
    const yearSet = new Set([new Date().getFullYear()]);
    donations.forEach((don) => {
      const { year } = getDateParts(don.created_at);
      if (year) yearSet.add(year);
    });
    return Array.from(yearSet).sort((a, b) => b - a);
  }, [donations]);

  // Lista filtrada e ordenada
  const filteredDonations = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = donations.filter((don) => {
      const { year, month } = getDateParts(don.created_at);
      if (filterYear !== 'all' && String(year) !== filterYear) return false;
      if (filterMonth !== 'all' && String(month) !== filterMonth) return false;
      const confirmed = isConfirmed(don);
      if (filterStatus === 'confirmed' && !confirmed) return false;
      if (filterStatus === 'pending' && confirmed) return false;
      if (q) {
        const matchName = (don.donor_name || '').toLowerCase().includes(q);
        const matchEmail = (don.donor_email || '').toLowerCase().includes(q);
        if (!matchName && !matchEmail) return false;
      }
      return true;
    });

    return list.slice().sort((a, b) => {
      const aDate = getDateParts(a.created_at).timestamp;
      const bDate = getDateParts(b.created_at).timestamp;
      const aAmount = Number(a.amount || 0);
      const bAmount = Number(b.amount || 0);
      const aName = (a.donor_name || 'Apoiador Anônimo').trim();
      const bName = (b.donor_name || 'Apoiador Anônimo').trim();
      const aConf = isConfirmed(a);
      const bConf = isConfirmed(b);

      switch (sort) {
        case 'date_asc':
          return aDate - bDate;
        case 'amount_desc':
          return bAmount - aAmount || bDate - aDate;
        case 'amount_asc':
          return aAmount - bAmount || bDate - aDate;
        case 'name_asc':
          return aName.localeCompare(bName, 'pt-BR') || bDate - aDate;
        case 'name_desc':
          return bName.localeCompare(aName, 'pt-BR') || bDate - aDate;
        case 'status_pending':
          return Number(aConf) - Number(bConf) || bDate - aDate;
        case 'status_confirmed':
          return Number(bConf) - Number(aConf) || bDate - aDate;
        case 'date_desc':
        default:
          return bDate - aDate;
      }
    });
  }, [donations, filterYear, filterMonth, filterStatus, search, sort]);

  // Totais separados (somente Confirmadas contabilizam; multi-moeda seguro)
  const summary = useMemo(() => {
    const confirmedRows = filteredDonations.filter(isConfirmed);
    const pendingRows = filteredDonations.filter((d) => !isConfirmed(d));
    return {
      confirmedCount: confirmedRows.length,
      confirmedLabels: formatTotalsList(sumByCurrency(confirmedRows)),
      pendingCount: pendingRows.length,
      pendingLabels: formatTotalsList(sumByCurrency(pendingRows)),
      totalCount: filteredDonations.length
    };
  }, [filteredDonations]);

  const hasActiveFilters = Boolean(
    filterYear !== 'all' || filterMonth !== 'all' || filterStatus !== 'all' || search.trim()
  );

  const selectedPeriodLabel = useMemo(() => {
    const monthObj = MONTH_OPTIONS.find((m) => m.value === filterMonth);
    if (monthObj && filterYear !== 'all') return `${monthObj.label} de ${filterYear}`;
    if (monthObj) return `Mês de ${monthObj.label} (todos os anos)`;
    if (filterYear !== 'all') return `Ano de ${filterYear}`;
    return 'Todos os períodos';
  }, [filterMonth, filterYear]);

  const handleExportPdf = () => {
    if (filteredDonations.length === 0) {
      emitToast('Não há ofertas no filtro atual para exportar.', 'error');
      return;
    }

    try {
      const statusLabelMap = {
        all: 'Todas (confirmadas e pendentes)',
        confirmed: 'Somente confirmadas',
        pending: 'Somente pendentes'
      };
      const sortLabel =
        SORT_OPTIONS.find((opt) => opt.value === sort)?.label || 'Data: Mais recentes';

      const fileParts = ['relatorio-ofertas-obt'];
      if (filterYear !== 'all') fileParts.push(filterYear);
      if (filterMonth !== 'all') fileParts.push(String(filterMonth).padStart(2, '0'));
      if (filterYear === 'all' && filterMonth === 'all') fileParts.push('todos');

      generateDonationsReportPdf({
        donations: filteredDonations,
        periodLabel: selectedPeriodLabel,
        statusLabel: statusLabelMap[filterStatus] || 'Todas',
        sortLabel,
        searchTerm: search.trim(),
        confirmedLabels: summary.confirmedLabels,
        confirmedCount: summary.confirmedCount,
        pendingLabels: summary.pendingLabels,
        pendingCount: summary.pendingCount,
        totalCount: summary.totalCount,
        fileName: `${fileParts.join('-')}.pdf`
      });

      emitToast('Relatório PDF exportado com sucesso!');
    } catch (err) {
      emitToast(err?.message || 'Erro ao gerar arquivo PDF.', 'error');
    }
  };

  if (currentUser?.role !== 'admin') return null;

  return (
    <div className="bg-white rounded-2xl border border-[#C5C29F]/70 p-6 shadow-sm space-y-6">
      {/* Cabeçalho e Ações */}
      <div className="flex flex-wrap justify-between items-start gap-4">
        <div className="space-y-1">
          <h2 className="text-base font-extrabold text-[#3F3E20]">Relatório de Ofertas</h2>
          <p className="text-xs text-[#3F3E20]/70">
            Somente ofertas <strong>Confirmadas</strong> entram na contabilização oficial. Filtre
            por mês/ano, ordene e exporte o relatório em PDF.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => refreshDonations({ silent: false })}
            disabled={refreshing}
            className="px-3.5 py-2 rounded-xl border border-[#C5C29F] bg-[#F6F5EB] hover:bg-[#C5C29F]/30 text-[#3F3E20] text-xs font-bold flex items-center space-x-1.5 transition disabled:opacity-60"
            title="Atualizar ofertas"
          >
            <SyncRefreshIcon className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            <span>{refreshing ? 'Atualizando...' : 'Atualizar'}</span>
          </button>
          <button
            type="button"
            onClick={handleExportPdf}
            disabled={filteredDonations.length === 0}
            className="px-4 py-2 rounded-xl bg-[#BE4A01] hover:bg-[#9E3B00] text-white text-xs font-bold flex items-center space-x-1.5 shadow transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Download className="w-4 h-4" />
            <span>Exportar PDF</span>
          </button>
        </div>
      </div>

      {/* Aviso de erro de banco/permissão, se houver */}
      {loadError && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-center justify-between gap-3">
          <span>{loadError}</span>
          <button
            type="button"
            onClick={() => setLoadError('')}
            className="p-1 text-red-600 hover:text-red-900"
            aria-label="Fechar aviso"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Cards de Resumo (KPIs) */}
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 space-y-1">
          <p className="text-[10px] uppercase font-extrabold tracking-wider text-emerald-800">
            Total Confirmado (Contabilizado)
          </p>
          <p className="text-2xl font-extrabold text-emerald-900">
            {summary.confirmedLabels[0]}
          </p>
          {summary.confirmedLabels.length > 1 && (
            <p className="text-[11px] font-bold text-emerald-800/80">
              + {summary.confirmedLabels.slice(1).join(' • ')}
            </p>
          )}
          <p className="text-[11px] font-bold text-emerald-700">
            {summary.confirmedCount}{' '}
            {summary.confirmedCount === 1 ? 'oferta confirmada' : 'ofertas confirmadas'}
          </p>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-1">
          <p className="text-[10px] uppercase font-extrabold tracking-wider text-amber-800">
            Pendentes (Não Contabilizado)
          </p>
          <p className="text-2xl font-extrabold text-amber-900">{summary.pendingLabels[0]}</p>
          {summary.pendingLabels.length > 1 && (
            <p className="text-[11px] font-bold text-amber-800/80">
              + {summary.pendingLabels.slice(1).join(' • ')}
            </p>
          )}
          <p className="text-[11px] font-bold text-amber-700">
            {summary.pendingCount}{' '}
            {summary.pendingCount === 1 ? 'aguardando confirmação' : 'aguardando confirmação'}
          </p>
        </div>

        <div className="bg-[#3F3E20] text-[#F6F5EB] rounded-2xl p-4 space-y-1">
          <p className="text-[10px] uppercase font-extrabold tracking-wider text-[#C5C29F]">
            Registros no Período
          </p>
          <p className="text-2xl font-extrabold">{summary.totalCount}</p>
          <p className="text-[11px] text-[#C5C29F]/90">{selectedPeriodLabel}</p>
        </div>
      </div>

      {/* Filtros e Ordenação */}
      <div className="bg-[#F6F5EB] rounded-2xl border border-[#C5C29F]/60 p-4 space-y-3">
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#3F3E20]/40 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar apoiador ou e-mail..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-[#C5C29F] bg-white focus:outline-none focus:border-[#BE4A01]"
            />
          </div>

          <select
            aria-label="Filtrar por ano"
            value={filterYear}
            onChange={(e) => setFilterYear(e.target.value)}
            className="w-full px-3 py-2 text-xs font-bold rounded-xl border border-[#C5C29F] bg-white focus:outline-none focus:border-[#BE4A01]"
          >
            <option value="all">Todos os anos</option>
            {availableYears.map((yr) => (
              <option key={yr} value={String(yr)}>
                Ano: {yr}
              </option>
            ))}
          </select>

          <select
            aria-label="Filtrar por mês"
            value={filterMonth}
            onChange={(e) => setFilterMonth(e.target.value)}
            className="w-full px-3 py-2 text-xs font-bold rounded-xl border border-[#C5C29F] bg-white focus:outline-none focus:border-[#BE4A01]"
          >
            <option value="all">Todos os meses</option>
            {MONTH_OPTIONS.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Filtrar por status"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="w-full px-3 py-2 text-xs font-bold rounded-xl border border-[#C5C29F] bg-white focus:outline-none focus:border-[#BE4A01]"
          >
            <option value="all">Status: Todas</option>
            <option value="confirmed">Somente Confirmadas</option>
            <option value="pending">Somente Pendentes</option>
          </select>

          <select
            aria-label="Ordenar relatório"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="w-full px-3 py-2 text-xs font-bold rounded-xl border border-[#C5C29F] bg-white focus:outline-none focus:border-[#BE4A01]"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {hasActiveFilters && (
          <div className="flex justify-between items-center pt-1 text-[11px]">
            <span className="text-[#3F3E20]/70 font-medium">
              Exibindo {filteredDonations.length} de {donations.length} registros.
            </span>
            <button
              type="button"
              onClick={resetFilters}
              className="text-[#BE4A01] hover:underline font-bold inline-flex items-center space-x-1"
            >
              <X className="w-3.5 h-3.5" />
              <span>Limpar filtros</span>
            </button>
          </div>
        )}
      </div>

      {/* Tabela */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-[#C5C29F]/60 text-[#3F3E20]/70 uppercase text-[10px]">
              <th className="py-3 px-3">
                <button
                  type="button"
                  onClick={() => toggleColumnSort('name')}
                  className="inline-flex items-center space-x-1 hover:text-[#BE4A01] font-extrabold uppercase"
                >
                  <span>Apoiador</span>
                  <SortArrowsIcon active={sort.startsWith('name_')} />
                </button>
              </th>
              <th className="py-3 px-3">E-mail</th>
              <th className="py-3 px-3">
                <button
                  type="button"
                  onClick={() => toggleColumnSort('date')}
                  className="inline-flex items-center space-x-1 hover:text-[#BE4A01] font-extrabold uppercase"
                >
                  <span>Data</span>
                  <SortArrowsIcon active={sort.startsWith('date_')} />
                </button>
              </th>
              <th className="py-3 px-3">Método</th>
              <th className="py-3 px-3">
                <button
                  type="button"
                  onClick={() => toggleColumnSort('status')}
                  className="inline-flex items-center space-x-1 hover:text-[#BE4A01] font-extrabold uppercase"
                >
                  <span>Status</span>
                  <SortArrowsIcon active={sort.startsWith('status_')} />
                </button>
              </th>
              <th className="py-3 px-3 text-right">
                <button
                  type="button"
                  onClick={() => toggleColumnSort('amount')}
                  className="inline-flex items-center space-x-1 hover:text-[#BE4A01] font-extrabold uppercase ml-auto"
                >
                  <span>Valor</span>
                  <SortArrowsIcon active={sort.startsWith('amount_')} />
                </button>
              </th>
              <th className="py-3 px-3 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#C5C29F]/30">
            {filteredDonations.map((don) => {
              const confirmed = isConfirmed(don);
              const isBusy = busyId === don.id;
              return (
                <tr
                  key={don.id}
                  className={`transition ${
                    confirmed
                      ? 'hover:bg-[#F6F5EB]/60'
                      : 'bg-amber-50/35 hover:bg-amber-50/70'
                  }`}
                >
                  <td className="py-3.5 px-3 font-bold text-[#3F3E20]">
                    {don.donor_name || 'Apoiador Anônimo'}
                  </td>
                  <td className="py-3.5 px-3 text-[#3F3E20]/70">{don.donor_email || '—'}</td>
                  <td className="py-3.5 px-3 text-[#3F3E20]/75 whitespace-nowrap">
                    {formatDateShort(don.created_at, lang)}
                  </td>
                  <td className="py-3.5 px-3 uppercase font-bold text-[10px] text-[#3F3E20]/80">
                    {getPaymentLabel(don.payment_method)}
                  </td>
                  <td className="py-3.5 px-3">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                        confirmed
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {confirmed ? 'Confirmada' : 'Pendente'}
                    </span>
                    {confirmed && don.confirmed_at && (
                      <p className="text-[10px] text-[#3F3E20]/55 mt-0.5">
                        em {formatDateCompact(don.confirmed_at)}
                      </p>
                    )}
                  </td>
                  <td
                    className={`py-3.5 px-3 text-right font-extrabold whitespace-nowrap ${
                      confirmed ? 'text-[#3F3E20]' : 'text-[#3F3E20]/50 italic'
                    }`}
                  >
                    {formatCurrency(don.amount, don.currency || 'BRL')}
                  </td>
                  <td className="py-3.5 px-3 text-right whitespace-nowrap">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      {confirmed ? (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            setConfirmDialog({
                              title: 'Desfazer confirmação?',
                              message: `A oferta de ${formatCurrency(
                                don.amount,
                                don.currency || 'BRL'
                              )} (${
                                don.donor_name || 'Apoiador Anônimo'
                              }) voltará para Pendente e deixará de ser contabilizada até nova confirmação.`,
                              confirmLabel: 'Voltar para Pendente',
                              danger: false,
                              onConfirm: () => handleSetConfirmation(don, false)
                            })
                          }
                          className="px-2.5 py-1.5 rounded-lg border border-[#C5C29F] bg-white hover:bg-[#F6F5EB] text-[#3F3E20] font-bold text-[11px] inline-flex items-center space-x-1 transition disabled:opacity-50"
                          title="Desfazer confirmação"
                        >
                          <UndoIcon className="w-3.5 h-3.5" />
                          <span>Desfazer</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleSetConfirmation(don, true)}
                          className="px-3 py-1.5 rounded-lg bg-[#777D45] hover:bg-[#3F3E20] text-white font-bold text-[11px] inline-flex items-center space-x-1 shadow-sm transition disabled:opacity-50"
                        >
                          <CheckCircle className="w-3.5 h-3.5" />
                          <span>{isBusy ? 'Confirmando...' : 'Confirmar'}</span>
                        </button>
                      )}

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          setConfirmDialog({
                            title: 'Excluir registro de oferta?',
                            message: `Deseja remover permanentemente o registro de ${formatCurrency(
                              don.amount,
                              don.currency || 'BRL'
                            )} (${don.donor_name || 'Apoiador Anônimo'})?`,
                            confirmLabel: 'Excluir',
                            danger: true,
                            onConfirm: () => handleDelete(don)
                          })
                        }
                        className="p-1.5 rounded-lg border border-[#C5C29F] hover:bg-red-50 hover:text-red-600 text-[#3F3E20]/70 transition disabled:opacity-50"
                        title="Excluir registro"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}

            {filteredDonations.length === 0 && (
              <tr>
                <td colSpan={7} className="py-10 text-center text-[#3F3E20]/60">
                  {donations.length === 0
                    ? 'Nenhuma oferta registrada ainda.'
                    : 'Nenhuma oferta encontrada para os filtros selecionados.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <p className="text-[11px] text-[#3F3E20]/60 border-t border-[#C5C29F]/40 pt-3">
        Valores em destaque cinza/itálico indicam registros ainda pendentes de conferência e não
        entram no <strong>Total Confirmado</strong> nem no fechamento oficial do PDF.
      </p>

      {/* Modal local de confirmação (Desfazer / Excluir) */}
      {confirmDialog && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded-2xl border border-[#C5C29F] shadow-2xl p-6 space-y-4">
            <h3 className="text-base font-extrabold text-[#3F3E20]">{confirmDialog.title}</h3>
            <p className="text-xs text-[#3F3E20]/80 leading-relaxed">{confirmDialog.message}</p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDialog(null)}
                className="px-4 py-2 rounded-xl border border-[#C5C29F] bg-[#F6F5EB] text-xs font-bold text-[#3F3E20]"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  const fn = confirmDialog.onConfirm;
                  setConfirmDialog(null);
                  if (fn) fn();
                }}
                className={`px-4 py-2 rounded-xl text-white text-xs font-bold shadow ${
                  confirmDialog.danger
                    ? 'bg-red-600 hover:bg-red-700'
                    : 'bg-[#BE4A01] hover:bg-[#9E3B00]'
                }`}
              >
                {confirmDialog.confirmLabel || 'Confirmar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
