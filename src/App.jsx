import React, { Component, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle,
  ChevronRight,
  CreditCard,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Globe,
  Heart,
  Layers,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  MessageCircle,
  MessageSquare,
  Mic,
  Music,
  Newspaper,
  Pause,
  Pencil,
  Play,
  PlayCircle,
  Plus,
  QrCode,
  Save,
  Search,
  Send,
  Settings,
  Shield,
  Sparkles,
  Trash2,
  Unlock,
  UserCheck,
  Users,
  Video,
  X
} from 'lucide-react';
import AdminDonationsTab from './components/AdminDonationsTab';
// ============================================================================
// CONFIGURAÇÃO DO SUPABASE (SEM import.meta PARA COMPATIBILIDADE UNIVERSAL)
// ============================================================================
const getEnvVar = (key, fallback = '') => {
  try {
    if (typeof process !== 'undefined' && process.env && process.env[key]) {
      return process.env[key];
    }
  } catch {
    // Ambiente sem process.env
  }
  try {
    if (typeof window !== 'undefined' && window.__ENV__ && window.__ENV__[key]) {
      return window.__ENV__[key];
    }
  } catch {
    // Ambiente sem window.__ENV__
  }
  return fallback;
};

const SUPABASE_URL = getEnvVar('VITE_SUPABASE_URL', 'https://buccswnrmghajttvwtro.supabase.co');
const SUPABASE_ANON_KEY = getEnvVar(
  'VITE_SUPABASE_ANON_KEY',
  'sb_publishable_hBC-cj5NFsF3CikfkTSqZA_ENFedRgs'
);

const INSTAGRAM_URL = 'https://www.instagram.com/shema.ywam/';
const INSTAGRAM_HANDLE = '@shema.ywam';
const ORAL_COLLECTOR_ANDROID_URL =
  'https://play.google.com/store/apps/details?id=com.shema.oralCollector';
const ORAL_COLLECTOR_IOS_URL =
  'https://apps.apple.com/es/app/oral-collector/id6759813650';
const PIX_KEY = 'ofertas@shemaywam.org';
const WHATSAPP_SUPPORT_URL = 'https://wa.me/5541999999999';

// ============================================================================
// HELPERS SEGUROS DE STORAGE, AUTH, MÍDIA E FORMATAÇÃO
// ============================================================================
const safeStorage = {
  get(key) {
    try {
      return typeof window !== 'undefined' ? window.localStorage.getItem(key) : null;
    } catch {
      return null;
    }
  },
  set(key, value) {
    try {
      if (typeof window !== 'undefined') window.localStorage.setItem(key, value);
    } catch {
      // Ignora SecurityError em iframes restritos
    }
  },
  remove(key) {
    try {
      if (typeof window !== 'undefined') window.localStorage.removeItem(key);
    } catch {
      // Ignora SecurityError em iframes restritos
    }
  }
};

const isUuid = (value = '') =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(value || ''));

const isUserApproved = (user) => {
  if (!user) return false;
  if (user.role === 'admin') return true;
  if (typeof user.is_approved === 'boolean') return user.is_approved;
  return false;
};

// Evita enviar chaves sb_publishable_... no cabeçalho Authorization: Bearer
const buildHeaders = (userToken = '', extra = {}) => {
  const headers = {
    apikey: SUPABASE_ANON_KEY,
    ...extra
  };
  if (userToken) {
    headers.Authorization = `Bearer ${userToken}`;
  } else if (SUPABASE_ANON_KEY.startsWith('eyJ')) {
    headers.Authorization = `Bearer ${SUPABASE_ANON_KEY}`;
  }
  return headers;
};

const getRoleLabel = (role, lang = 'pt') => {
  if (role === 'admin') return lang === 'pt' ? 'Administrador' : 'Administrator';
  if (role === 'teacher') return lang === 'pt' ? 'Professor OBT' : 'OBT Instructor';
  return lang === 'pt' ? 'Estudante' : 'Student';
};

const getInitials = (name = '') => {
  const cleaned = (name || 'OB').trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase();
};

const COMMON_COUNTRIES = [
  'Brasil',
  'Portugal',
  'Angola',
  'Moçambique',
  'Cabo Verde',
  'Guiné-Bissau',
  'São Tomé e Príncipe',
  'Timor-Leste',
  'Estados Unidos',
  'Canadá',
  'Reino Unido',
  'Espanha',
  'França',
  'Alemanha',
  'Suíça',
  'Argentina',
  'Uruguai',
  'Paraguai',
  'Bolívia',
  'Peru',
  'Colômbia',
  'México',
  'Nigéria',
  'Quênia',
  'África do Sul',
  'Gana',
  'Índia',
  'Indonésia',
  'Filipinas',
  'Japão',
  'Coreia do Sul',
  'Austrália'
];

// Valida links de avatar aceitando apenas http:// ou https://
const isValidAvatarUrl = (url = '') => {
  const trimmed = (url || '').trim();
  if (!trimmed) return true;
  return /^https?:\/\/.+/i.test(trimmed);
};

// Redimensiona e comprime fotos enviadas do dispositivo (máx. 256px JPEG)
const resizeImageFileToBlob = (file, maxSize = 256) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Não foi possível ler o arquivo de imagem.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Arquivo de imagem inválido.'));
      img.onload = () => {
        const ratio = Math.min(maxSize / img.width, maxSize / img.height, 1);
        const width = Math.max(1, Math.round(img.width * ratio));
        const height = Math.max(1, Math.round(img.height * ratio));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Não foi possível processar a imagem.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            if (blob) resolve(blob);
            else reject(new Error('Erro ao converter imagem.'));
          },
          'image/jpeg',
          0.85
        );
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });

const getFriendlyAuthError = (message = '', lang = 'pt') => {
  const lower = String(message || '').toLowerCase();
  if (lower.includes('email rate limit exceeded') || lower.includes('over_email_send_rate_limit')) {
    return lang === 'pt'
      ? 'Limite temporário de envio de e-mails atingido (email rate limit exceeded). Aguarde alguns minutos ou confirme o usuário manualmente no painel do Supabase.'
      : 'Temporary email sending rate limit exceeded. Please wait a few minutes or confirm the user manually in Supabase.';
  }
  if (lower.includes('invalid login credentials')) {
    return lang === 'pt' ? 'E-mail ou senha inválidos.' : 'Invalid email or password.';
  }
  if (lower.includes('email not confirmed')) {
    return lang === 'pt'
      ? 'Seu e-mail ainda não foi confirmado. Verifique sua caixa de entrada.'
      : 'Your email has not been confirmed yet. Please check your inbox.';
  }
  if (lower.includes('user already registered')) {
    return lang === 'pt'
      ? 'Este e-mail já está cadastrado. Tente entrar com sua senha.'
      : 'This email is already registered. Try signing in instead.';
  }
  return message || (lang === 'pt' ? 'Falha na autenticação.' : 'Authentication failed.');
};

const getVideoEmbed = (url = '') => {
  const clean = (url || '').trim();
  if (!clean) return null;
  try {
    const parsed = new URL(clean);
    if (parsed.hostname.includes('youtube.com') && parsed.searchParams.get('v')) {
      return {
        type: 'iframe',
        src: `https://www.youtube.com/embed/${parsed.searchParams.get('v')}`
      };
    }
    if (parsed.hostname.includes('youtu.be') && parsed.pathname.length > 1) {
      return {
        type: 'iframe',
        src: `https://www.youtube.com/embed/${parsed.pathname.slice(1)}`
      };
    }
    if (parsed.hostname.includes('vimeo.com')) {
      const id = parsed.pathname.split('/').filter(Boolean).pop();
      if (id && /^\d+$/.test(id)) {
        return {
          type: 'iframe',
          src: `https://player.vimeo.com/video/${id}`
        };
      }
    }
    if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(clean)) {
      return { type: 'video', src: clean };
    }
    return { type: 'link', src: clean };
  } catch {
    return null;
  }
};

const formatCurrency = (amount = 0, currency = 'BRL') => {
  try {
    return new Intl.NumberFormat(currency === 'BRL' ? 'pt-BR' : 'en-US', {
      style: 'currency',
      currency: currency || 'BRL'
    }).format(Number(amount || 0));
  } catch {
    return `${currency} ${Number(amount || 0).toFixed(2)}`;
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

// ============================================================================
// HELPERS DO RELATÓRIO DE OFERTAS E GERADOR NATIVO DE PDF (PDF 1.4 / SEM CDN)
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

const DONATION_SORT_OPTIONS = [
  { value: 'date_desc', label: 'Data: Mais recentes' },
  { value: 'date_asc', label: 'Data: Mais antigas' },
  { value: 'amount_desc', label: 'Valor: Maior primeiro' },
  { value: 'amount_asc', label: 'Valor: Menor primeiro' },
  { value: 'name_asc', label: 'Apoiador: A–Z' },
  { value: 'name_desc', label: 'Apoiador: Z–A' },
  { value: 'status_pending', label: 'Status: Pendentes primeiro' },
  { value: 'status_confirmed', label: 'Status: Confirmadas primeiro' }
];

const isDonationConfirmed = (donation) => Boolean(donation?.is_confirmed);

const getDonationPaymentLabel = (method = '') => {
  const lower = String(method || '').toLowerCase();
  if (lower === 'pix') return 'PIX';
  if (lower === 'card' || lower === 'cartao') return 'Cartão / Global';
  return method ? String(method).toUpperCase() : 'PIX';
};

// Extrai ano/mês no fuso local para coincidir exatamente com a data exibida na tabela
const getDonationDateParts = (iso) => {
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

// Mapeia texto Unicode para bytes WinAnsiEncoding (suporta acentos do português no PDF)
const WIN_ANSI_SPECIAL_MAP = {
  0x00a0: 0x20, // Espaço inseparável (gerado pelo Intl.NumberFormat BRL)
  0x202f: 0x20, // Espaço estreito inseparável
  0x20ac: 0x80, // €
  0x201a: 0x82, // ‚
  0x201e: 0x84, // „
  0x2026: 0x85, // …
  0x2018: 0x91, // ‘
  0x2019: 0x92, // ’
  0x201c: 0x93, // “
  0x201d: 0x94, // ”
  0x2022: 0x95, // •
  0x2013: 0x96, // –
  0x2014: 0x97 // —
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
      bytes.push(0x3f); // '?' para símbolos não suportados por WinAnsi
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

// Estimativa proporcional de largura de glifo para Helvetica / Helvetica-Bold
const estimatePdfTextWidth = (str = '', fontSize = 8, isBold = false) => {
  const text = String(str ?? '').replace(/[\u00A0\u202F]/g, ' ');
  let units = 0;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if ('ilIj.,:;!|\'`'.includes(ch)) units += 0.27;
    else if (ch === ' ') units += 0.28;
    else if ('tfr()[]'.includes(ch)) units += 0.34;
    else if ('MWm'.includes(ch)) units += 0.85;
    else if (ch === '@') units += 0.98;
    else if ('wOQGCD%'.includes(ch)) units += 0.78;
    else if (ch >= 'A' && ch <= 'Z') units += 0.68;
    else if (ch >= '0' && ch <= '9' || ch === '$') units += 0.56;
    else if (ch === '—') units += 1.0;
    else units += 0.52;
  }
  return units * fontSize * (isBold ? 1.06 : 1);
};

const truncatePdfText = (str = '', maxWidth = 100, fontSize = 8, isBold = false) => {
  const clean = String(str ?? '').replace(/[\u00A0\u202F\r\n\t]+/g, ' ').trim();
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
  summary = {
    confirmedTotal: 0,
    confirmedCount: 0,
    pendingTotal: 0,
    pendingCount: 0,
    totalCount: 0
  },
  fileName = 'relatorio-ofertas-obt.pdf'
}) => {
  const PAGE_W = 595.28; // A4 portrait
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
    cmds.push(`BT /${fontKey} ${size.toFixed(2)} Tf ${x.toFixed(2)} ${y.toFixed(2)} Td (${escapePdfLiteral(text)}) Tj ET`);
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

  // Página 1: Cabeçalho completo institucional
  const headerH = 60;
  const headerBottom = PAGE_H - 32 - headerH;
  drawRect(cmds, MARGIN_X, headerBottom, CONTENT_W, headerH, COLORS.verde);
  drawRect(cmds, MARGIN_X, headerBottom, CONTENT_W, 4, COLORS.telha);
  drawText(cmds, 'OBT — ORAL BIBLICAL TRANSLATION (BY SHEMA)', MARGIN_X + 14, headerBottom + 41, 7.5, 'F2', COLORS.areia);
  drawText(cmds, 'Relatório de Ofertas', MARGIN_X + 14, headerBottom + 19, 17, 'F2', COLORS.white);
  drawTextRight(cmds, 'Painel Administrativo', MARGIN_X + CONTENT_W - 14, headerBottom + 40, 8, 'F2', COLORS.areia);
  drawTextRight(cmds, emissionText, MARGIN_X + CONTENT_W - 14, headerBottom + 23, 7.5, 'F1', COLORS.branco);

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

  // 3 Cards de Resumo (KPI)
  const cardGap = 10;
  const cardW = (CONTENT_W - cardGap * 2) / 3;
  const cardH = 52;
  const cardBottom = filterBarBottom - 12 - cardH;

  // Card 1: Total Confirmado (Contabilizado)
  drawRect(cmds, MARGIN_X, cardBottom, cardW, cardH, COLORS.emeraldBg, COLORS.verdeClaro, 0.7);
  drawRect(cmds, MARGIN_X, cardBottom, 4, cardH, COLORS.verdeClaro);
  drawText(cmds, 'TOTAL CONFIRMADO', MARGIN_X + 11, cardBottom + 38, 6.8, 'F2', COLORS.emeraldText);
  drawText(
    cmds,
    truncatePdfText(formatCurrency(summary.confirmedTotal, 'BRL'), cardW - 16, 13, true),
    MARGIN_X + 11,
    cardBottom + 20,
    13,
    'F2',
    COLORS.emeraldText
  );
  drawText(
    cmds,
    `${summary.confirmedCount} ${summary.confirmedCount === 1 ? 'oferta contabilizada' : 'ofertas contabilizadas'}`,
    MARGIN_X + 11,
    cardBottom + 7,
    6.8,
    'F1',
    COLORS.emeraldText
  );

  // Card 2: Pendentes (Não contabilizadas)
  const c2x = MARGIN_X + cardW + cardGap;
  drawRect(cmds, c2x, cardBottom, cardW, cardH, COLORS.amberBg, COLORS.telha, 0.7);
  drawRect(cmds, c2x, cardBottom, 4, cardH, COLORS.telha);
  drawText(cmds, 'PENDENTES (NÃO CONTABIL.)', c2x + 11, cardBottom + 38, 6.8, 'F2', COLORS.amberText);
  drawText(
    cmds,
    truncatePdfText(formatCurrency(summary.pendingTotal, 'BRL'), cardW - 16, 13, true),
    c2x + 11,
    cardBottom + 20,
    13,
    'F2',
    COLORS.amberText
  );
  drawText(
    cmds,
    `${summary.pendingCount} ${summary.pendingCount === 1 ? 'aguardando confirmação' : 'aguardando confirmação'}`,
    c2x + 11,
    cardBottom + 7,
    6.8,
    'F1',
    COLORS.amberText
  );

  // Card 3: Total de Registros no Filtro
  const c3x = MARGIN_X + (cardW + cardGap) * 2;
  drawRect(cmds, c3x, cardBottom, cardW, cardH, COLORS.branco, COLORS.areia, 0.7);
  drawRect(cmds, c3x, cardBottom, 4, cardH, COLORS.verde);
  drawText(cmds, 'REGISTROS NO RELATÓRIO', c3x + 11, cardBottom + 38, 6.8, 'F2', COLORS.verde);
  drawText(
    cmds,
    `${summary.totalCount}`,
    c3x + 11,
    cardBottom + 20,
    13,
    'F2',
    COLORS.verde
  );
  drawText(
    cmds,
    'Apenas confirmadas somam no total',
    c3x + 11,
    cardBottom + 7,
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
    drawText(cmds, 'OBT — Relatório de Ofertas (continuação)', MARGIN_X + 12, contBottom + 10, 9.5, 'F2', COLORS.white);
    drawTextRight(cmds, periodLabel, MARGIN_X + CONTENT_W - 12, contBottom + 11, 7.5, 'F1', COLORS.areia);
    cursorY = drawTableHeader(cmds, contBottom - 10);
  };

  // Linhas da tabela
  donations.forEach((don, index) => {
    const confirmed = isDonationConfirmed(don);
    const rowH = confirmed && don.confirmed_at ? 28 : 22;

    if (cursorY - rowH < FOOTER_RESERVED_Y) {
      startContinuationPage();
    }

    const rowBottom = cursorY - rowH;
    drawRect(
      cmds,
      MARGIN_X,
      rowBottom,
      CONTENT_W,
      rowH,
      index % 2 === 1 ? COLORS.branco : COLORS.white
    );
    drawLine(cmds, MARGIN_X, rowBottom, MARGIN_X + CONTENT_W, rowBottom, COLORS.areia, 0.45);

    const textY = rowBottom + rowH - 13.5;

    const donorText = truncatePdfText(don.donor_name || 'Apoiador Anônimo', 128, 7.6, true);
    const emailText = truncatePdfText(don.donor_email || '—', 128, 7.2, false);
    const dateText = formatDateCompact(don.created_at);
    const methodText = truncatePdfText(getDonationPaymentLabel(don.payment_method), 50, 7.2, false);
    const amountText = formatCurrency(don.amount, don.currency || 'BRL');

    drawText(cmds, donorText, MARGIN_X + 8, textY, 7.6, 'F2', COLORS.verde);
    drawText(cmds, emailText, MARGIN_X + 142, textY, 7.2, 'F1', COLORS.muted);
    drawText(cmds, dateText, MARGIN_X + 276, textY, 7.2, 'F1', COLORS.ink);
    drawText(cmds, methodText, MARGIN_X + 336, textY, 7.2, 'F1', COLORS.ink);

    // Selo de status
    const badgeW = 54;
    const badgeH = 12;
    const badgeX = MARGIN_X + 390;
    const badgeY = rowBottom + rowH - 16.5;
    drawRect(
      cmds,
      badgeX,
      badgeY,
      badgeW,
      badgeH,
      confirmed ? COLORS.emeraldBg : COLORS.amberBg
    );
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

  // Faixa de total contabilizado ao final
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
    formatCurrency(summary.confirmedTotal, 'BRL'),
    MARGIN_X + CONTENT_W - 10,
    totalBarBottom + 8,
    10.5,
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

  // Adiciona rodapé com numeração "Página X de Y" em todas as páginas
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
    drawTextRight(
      pageCmds,
      `Página ${i + 1} de ${totalPages}`,
      MARGIN_X + CONTENT_W,
      29,
      7,
      'F2',
      COLORS.verde
    );
  });

  // Monta o arquivo binário PDF 1.4 com tabela xref e offsets exatos em bytes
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

  const writeObject = (id, bodyAscii, streamBytes = null) => {
    offsets[id] = totalBytes;
    pushAscii(`${id} 0 obj\n`);
    pushAscii(bodyAscii);
    if (streamBytes) {
      pushAscii(`\n<< /Length ${streamBytes.length} >>\nstream\n`);
      pushBytes(streamBytes);
      pushAscii('\nendstream');
    }
    pushAscii('\nendobj\n');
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
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W.toFixed(2)} ${PAGE_H.toFixed(2)}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentId} 0 R >>`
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
// ÍCONES SVG LOCAIS (EVITAM INCOMPATIBILIDADES ENTRE VERSÕES DO LUCIDE)
// ============================================================================
const InstagramIcon = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>
);

const PendingClockIcon = ({ className = 'w-6 h-6' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);

const SyncRefreshIcon = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
    <path d="M21 3v5h-5" />
  </svg>
);

const ApprovalAlertIcon = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
    <path d="M12 9v4" />
    <path d="M12 17h.01" />
  </svg>
);

const MapPinIcon = ({ className = 'w-3.5 h-3.5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);

const CameraIcon = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
    <circle cx="12" cy="13" r="3" />
  </svg>
);

const SortArrowsIcon = ({ className = 'w-3.5 h-3.5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="m7 15 5 5 5-5" />
    <path d="m7 9 5-5 5 5" />
  </svg>
);

const UndoIcon = ({ className = 'w-3.5 h-3.5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M3 7v6h6" />
    <path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13" />
  </svg>
);

// ============================================================================
// COMPONENTE: LOGO OFICIAL OBT (BY SHEMA)
// ============================================================================
const ObtLogo = ({ dark = false, compact = false }) => (
  <div className="flex items-center space-x-2.5 select-none">
    <div
      className={`${compact ? 'w-9 h-9 rounded-xl' : 'w-11 h-11 rounded-xl'
        } bg-[#3F3E20] border border-[#C5C29F]/40 flex items-center justify-center p-1.5 shadow-sm shrink-0`}
    >
      <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
        <path
          d="M 15,29 C 26,23 38,24 46,30 L 46,74 C 38,68 26,67 15,73 Z"
          fill="#F6F5EB"
        />
        <path d="M 22,41 L 39,41" stroke="#3F3E20" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M 22,51 L 39,51" stroke="#3F3E20" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M 22,61 L 34,61" stroke="#3F3E20" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="51" cy="50" r="5" fill="#BE4A01" />
        <path
          d="M 58,39 A 15,15 0 0,1 58,61"
          fill="none"
          stroke="#F6F5EB"
          strokeWidth="5.5"
          strokeLinecap="round"
        />
        <path
          d="M 66,31 A 26,26 0 0,1 66,69"
          fill="none"
          stroke="#89AAA3"
          strokeWidth="5.5"
          strokeLinecap="round"
        />
        <path
          d="M 74,23 A 37,37 0 0,1 74,77"
          fill="none"
          stroke="#C5C29F"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M 20,84 Q 50,92 80,84"
          fill="none"
          stroke="#BE4A01"
          strokeWidth="4.8"
          strokeLinecap="round"
        />
      </svg>
    </div>
    <div className="leading-none">
      <div className="flex items-center space-x-1.5">
        <span
          className={`font-extrabold tracking-tight ${compact ? 'text-lg' : 'text-xl'
            } ${dark ? 'text-[#F6F5EB]' : 'text-[#3F3E20]'}`}
        >
          OBT
        </span>
        <span className="bg-[#89AAA3] text-[#3F3E20] text-[9px] font-extrabold px-1.5 py-0.5 rounded uppercase tracking-wider">
          by SHEMA
        </span>
      </div>
      {!compact && (
        <span
          className={`text-[9px] font-bold tracking-[0.16em] uppercase block mt-1 ${dark ? 'text-[#C5C29F]' : 'text-[#BE4A01]'
            }`}
        >
          Oral Biblical Translation
        </span>
      )}
    </div>
  </div>
);

// Avatar reutilizável com fallback automático para iniciais
const UserAvatar = ({ src = '', name = '', size = 'md', className = '' }) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const sizeMap = {
    sm: 'w-8 h-8 text-[11px]',
    md: 'w-9 h-9 text-xs',
    lg: 'w-12 h-12 text-sm',
    xl: 'w-20 h-20 text-xl'
  };

  const validSrc = src && isValidAvatarUrl(src) ? src.trim() : '';

  return (
    <div
      className={`${sizeMap[size] || sizeMap.md
        } rounded-full bg-[#3F3E20] text-[#F6F5EB] font-bold flex items-center justify-center shrink-0 shadow overflow-hidden border border-[#C5C29F]/70 ${className}`}
    >
      {validSrc && !failed ? (
        <img
          src={validSrc}
          alt={name || 'Avatar'}
          className="w-full h-full object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        <span>{getInitials(name)}</span>
      )}
    </div>
  );
};

// ============================================================================
// ERROR BOUNDARY PARA EVITAR TELAS EM BRANCO
// ============================================================================
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || 'Erro inesperado ao renderizar a aplicação.'
    };
  }

  componentDidCatch(error) {
    if (typeof console !== 'undefined') {
      console.error('OBT ErrorBoundary:', error);
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F6F5EB] text-[#3F3E20] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#C5C29F] rounded-2xl shadow-xl p-8 text-center space-y-4">
            <div className="flex justify-center">
              <ObtLogo />
            </div>
            <h1 className="text-lg font-extrabold">Ops! Algo saiu do esperado.</h1>
            <p className="text-xs text-[#3F3E20]/75 leading-relaxed">{this.state.message}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-xl bg-[#BE4A01] hover:bg-[#9E3B00] text-white text-xs font-bold shadow transition"
            >
              Recarregar Plataforma
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// ============================================================================
// DICIONÁRIO BILÍNGUE (PORTUGUÊS / INGLÊS)
// ============================================================================
const TRANSLATIONS = {
  pt: {
    tagline: 'ORAL BIBLICAL TRANSLATION',
    nav_shema: 'Base SHEMA',
    nav_modules: 'Módulos',
    nav_news: 'Notícias',
    nav_donate: 'Ofertar',
    btn_access: 'Acessar Plataforma',
    btn_enter_lms: 'Área do Aluno',
    btn_admin_panel: 'Painel Admin',
    btn_public_site: 'Site Público',
    btn_logout: 'Sair',
    verifying_email: 'Validando sua confirmação de e-mail...',
    signup_pending_toast:
      'Solicitação enviada! Sua conta aguarda aprovação de um Administrador para liberar os módulos.',
    signup_confirm_email_pending_toast:
      'Cadastro criado! Confirme seu e-mail pelo link enviado e aguarde a aprovação de um Administrador para acessar os módulos.',
    country_label: 'País',
    country_placeholder: 'Ex.: Brasil',
    avatar_url_label: 'Foto / Avatar (opcional)',
    avatar_url_placeholder: 'https://.../sua-foto.jpg',
    avatar_signup_hint:
      'Opcional: cole um link de imagem ou envie uma foto do seu celular/PC depois em "Meu Perfil".',
    profile_btn: 'Meu Perfil',
    profile_modal_title: 'Meu Perfil',
    profile_modal_sub:
      'Complete ou atualize seus dados pessoais, país e foto de perfil na plataforma OBT.',
    profile_complete_banner_title: 'Complete seu cadastro',
    profile_complete_banner_desc:
      'Adicione seu país e uma foto de perfil (avatar) para facilitar sua identificação pelas equipes e instrutores.',
    profile_complete_btn: 'Completar Perfil',
    profile_save_btn: 'Salvar Perfil',
    profile_saving: 'Salvando...',
    profile_saved_toast: 'Perfil atualizado com sucesso!',
    profile_upload_btn: 'Enviar Foto',
    profile_uploading: 'Enviando...',
    profile_remove_avatar: 'Remover foto',
    profile_email_readonly: 'E-mail (não editável)',
    profile_invalid_url: 'Informe um link de avatar válido (iniciando com https:// ou http://).',
    hero_quote: '"Assim na terra como no céu — Até que todos ouçam."',
    hero_badge: 'Ferramenta OBT • Derivada do SHEMA',
    hero_title: 'OBT: Formação em Tradução Oral da Bíblia',
    hero_subtitle:
      'Uma ferramenta própria da OBT, derivada do SHEMA (base principal do projeto), capacitando missionários em coleta de áudio, cordéis de memorização e análise de gêneros discursivos.',
    hero_cta_start: 'Iniciar Treinamento',
    hero_cta_donate: 'Apoiar o Ministério',
    stat_1: 'Módulos Estruturados',
    stat_2: 'Cordel em Áudio',
    stat_3: 'App Oral Collector',
    app_card_title: 'Aplicativo SHEMA — Oral Collector',
    app_card_badge: 'App Oficial SHEMA',
    app_card_desc:
      'O aplicativo de coleta de campo é do próprio SHEMA (Oral Collector). Baixe no Android ou iPhone para gravar, editar e classificar histórias orais com qualidade.',
    app_download_android: 'Baixar no Android',
    app_download_ios: 'Baixar no iPhone',
    cordel_card_title: 'Cordel Completo em Áudio',
    cordel_card_sub: 'Internalização diária por módulo',
    shema_tag: 'BASE PRINCIPAL DO PROJETO',
    shema_title: 'SHEMA: A Base da Plataforma OBT',
    shema_desc:
      'Inspirado em Deuteronômio 6 (Shemá = Ouvir e Internalizar), o SHEMA é a base principal e comunidade missionária da qual nasce a plataforma OBT.',
    obt_model_title: 'OBT (Oral Biblical Translation)',
    obt_model_desc:
      'Tradução bíblica direta na modalidade oral, priorizando povos de tradição oratória e não-alfabetizados.',
    omt_model_title: 'OMT (Oral Multimodal Translation)',
    omt_model_desc:
      'Integração de áudio, arte visual, drama e cordel para comunicação integral em diferentes culturas.',
    tripe_title: 'O Tripé da Base SHEMA',
    tripe_1_t: 'Metodologia Pedagógica OBT',
    tripe_1_d: 'Trilha modular focada em gêneros discursivos e registros linguísticos.',
    tripe_2_t: 'Aplicativo SHEMA — Oral Collector',
    tripe_2_d: 'App oficial do SHEMA para gravação, edição e checagem de áudios em campo (Android e iPhone).',
    tripe_3_t: 'Cordel & Internalização',
    tripe_3_d: 'Poesia popular em áudio para retenção diária das lições pela equipe.',
    modules_tag: 'CURRÍCULO DO TREINAMENTO',
    modules_title: 'Trilha de Módulos OBT',
    modules_desc:
      'Escolha o módulo desejado na área logada e acompanhe seu progresso individualmente em cada etapa.',
    modules_card_cta: 'Acessar Módulo',
    news_tag: 'NOTÍCIAS & CAMPO',
    news_title: 'Notícias e Projetos Ativos',
    news_follow: 'Siga',
    news_read_more: 'Ver detalhes',
    news_empty: 'Nenhuma notícia publicada no momento.',
    donate_tag: 'APOIE O MINISTÉRIO',
    donate_title: 'Invista na Tradução Bíblica Oral',
    donate_desc:
      'Sua oferta viabiliza workshops presenciais, treinamento de tutores locais e o desenvolvimento contínuo das ferramentas da OBT e do SHEMA.',
    donate_card_title: 'Registrar uma Oferta',
    donate_custom_label: 'Outro valor',
    donate_name_label: 'Seu nome (opcional)',
    donate_email_label: 'Seu e-mail (opcional)',
    donate_method_label: 'Forma de Contribuição',
    donate_copy_pix: 'Copiar Chave PIX',
    donate_confirm_btn: 'Registrar Oferta',
    footer_copy: '"Assim na terra como no céu."',
    footer_sub: 'OBT — Oral Biblical Translation • Ferramenta derivada do SHEMA',
    footer_cta: 'Acessar Módulos',
    pending_badge: 'Aguardando Liberação',
    pending_title: 'Seu cadastro está aguardando aprovação',
    pending_desc:
      'Recebemos sua solicitação na plataforma OBT. Assim que um Administrador aprovar sua conta, o acesso completo aos módulos será liberado automaticamente.',
    pending_email_label: 'E-mail cadastrado',
    pending_base_label: 'Base / Organização',
    pending_status_label: 'Status atual',
    pending_check_btn: 'Verificar status agora',
    pending_checking: 'Verificando...',
    pending_still: 'Sua conta ainda aguarda aprovação de um Administrador.',
    lms_back_site: 'Voltar ao Site',
    lms_dashboard_title: 'Seus Módulos de Treinamento',
    lms_dashboard_sub:
      'Escolha o módulo que deseja estudar. Seu progresso é registrado separadamente em cada módulo.',
    lms_summary_total: 'Módulos',
    lms_summary_progress: 'Em andamento',
    lms_summary_done: 'Concluídos',
    lms_status_not_started: 'Não iniciado',
    lms_status_in_progress: 'Em andamento',
    lms_status_completed: 'Concluído',
    lms_status_soon: 'Em breve',
    lms_lessons_count: 'aulas',
    lms_lesson_count_one: 'aula',
    lms_enter_module: 'Abrir Módulo',
    lms_back_modules: 'Todos os Módulos',
    lms_module_progress: 'Progresso do Módulo',
    lms_no_lessons: 'Nenhuma aula publicada neste módulo ainda.',
    lms_mark_complete: 'Concluir Aula',
    lms_marked_complete: 'Aula Concluída',
    lms_cordel_title: 'Cordel do Módulo (Áudio Diário)',
    lms_cordel_sub: 'Ouça o cordel e acompanhe a letra para internalizar o conteúdo.',
    lms_cordel_show_lyrics: 'Ver Letra',
    lms_cordel_hide_lyrics: 'Ocultar Letra',
    lms_tab_qa: 'Dúvidas (Q&A)',
    lms_tab_dynamic: 'Dinâmica Prática',
    lms_tab_materials: 'PDFs de Apoio',
    lms_qa_placeholder: 'Escreva sua dúvida sobre esta aula...',
    lms_qa_send: 'Enviar Dúvida',
    lms_qa_empty: 'Nenhuma dúvida enviada nesta aula ainda. Seja o primeiro!',
    lms_answer_placeholder: 'Responder como instrutor/admin oficial...',
    lms_answer_send: 'Publicar Resposta',
    lms_dynamic_done: 'Dinâmica Concluída',
    lms_dynamic_mark: 'Marcar Dinâmica como Concluída',
    lms_materials_empty: 'Nenhum PDF de apoio anexado a esta aula.',
    lms_support_title: 'Suporte via WhatsApp',
    lms_support_desc: 'Dúvidas técnicas ou no aplicativo Oral Collector? Fale com a equipe.',
    lms_support_btn: 'Conversar no WhatsApp'
  },
  en: {
    tagline: 'ORAL BIBLICAL TRANSLATION',
    nav_shema: 'SHEMA Base',
    nav_modules: 'Modules',
    nav_news: 'News',
    nav_donate: 'Donate',
    btn_access: 'Access Platform',
    btn_enter_lms: 'Student Portal',
    btn_admin_panel: 'Admin Panel',
    btn_public_site: 'Public Site',
    btn_logout: 'Sign Out',
    verifying_email: 'Verifying your email confirmation...',
    signup_pending_toast:
      'Request submitted! Your account is awaiting Administrator approval before accessing modules.',
    signup_confirm_email_pending_toast:
      'Account created! Confirm your email via the link sent and await Administrator approval to access the modules.',
    country_label: 'Country',
    country_placeholder: 'e.g., Brazil',
    avatar_url_label: 'Photo / Avatar (optional)',
    avatar_url_placeholder: 'https://.../your-photo.jpg',
    avatar_signup_hint:
      'Optional: paste an image link, or upload a photo from your device later under "My Profile".',
    profile_btn: 'My Profile',
    profile_modal_title: 'My Profile',
    profile_modal_sub:
      'Complete or update your personal info, country, and profile photo on the OBT platform.',
    profile_complete_banner_title: 'Complete your profile',
    profile_complete_banner_desc:
      'Add your country and a profile photo (avatar) so teams and instructors can recognize you easily.',
    profile_complete_btn: 'Complete Profile',
    profile_save_btn: 'Save Profile',
    profile_saving: 'Saving...',
    profile_saved_toast: 'Profile updated successfully!',
    profile_upload_btn: 'Upload Photo',
    profile_uploading: 'Uploading...',
    profile_remove_avatar: 'Remove photo',
    profile_email_readonly: 'Email (read-only)',
    profile_invalid_url: 'Please enter a valid avatar URL (starting with https:// or http://).',
    hero_quote: '"On earth as it is in heaven — Until all hear."',
    hero_badge: 'OBT Tool • Derived from SHEMA',
    hero_title: 'OBT: Oral Biblical Translation Training',
    hero_subtitle:
      'A dedicated OBT platform derived from SHEMA (the main foundation of the project), equipping missionaries with audio collection, cordel memorization, and discourse genre analysis.',
    hero_cta_start: 'Start Training',
    hero_cta_donate: 'Support Ministry',
    stat_1: 'Structured Modules',
    stat_2: 'Audio Cordel',
    stat_3: 'Oral Collector App',
    app_card_title: 'SHEMA App — Oral Collector',
    app_card_badge: 'Official SHEMA App',
    app_card_desc:
      'The field collection app belongs to SHEMA (Oral Collector). Download it on Android or iPhone to record, edit, and classify oral stories cleanly.',
    app_download_android: 'Get on Android',
    app_download_ios: 'Get on iPhone',
    cordel_card_title: 'Complete Audio Cordel',
    cordel_card_sub: 'Daily internalization per module',
    shema_tag: 'PROJECT FOUNDATION',
    shema_title: 'SHEMA: Foundation of the OBT Platform',
    shema_desc:
      'Inspired by Deuteronomy 6 (Shema = Hear and Internalize), SHEMA is the primary foundation and missionary community from which the OBT platform derives.',
    obt_model_title: 'OBT (Oral Biblical Translation)',
    obt_model_desc:
      'Direct Bible translation in oral form, prioritizing non-literate communities and oral traditions.',
    omt_model_title: 'OMT (Oral Multimodal Translation)',
    omt_model_desc:
      'Integration of audio, visual art, drama, and cordel for holistic communication across cultures.',
    tripe_title: 'The SHEMA Base Tripod',
    tripe_1_t: 'OBT Pedagogical Methodology',
    tripe_1_d: 'Modular track focused on discourse genres and linguistic registers.',
    tripe_2_t: 'SHEMA App — Oral Collector',
    tripe_2_d: 'Official SHEMA app for field recording, editing, and checking (Android & iPhone).',
    tripe_3_t: 'Cordel & Internalization',
    tripe_3_d: 'Popular audio poetry for daily team retention of key lessons.',
    modules_tag: 'TRAINING CURRICULUM',
    modules_title: 'OBT Learning Modules',
    modules_desc:
      'Pick any module inside the logged portal and track your learning progress separately per module.',
    modules_card_cta: 'Open Module',
    news_tag: 'NEWS & FIELD',
    news_title: 'News & Active Projects',
    news_follow: 'Follow',
    news_read_more: 'Learn more',
    news_empty: 'No news published yet.',
    donate_tag: 'SUPPORT THE MINISTRY',
    donate_title: 'Invest in Oral Biblical Translation',
    donate_desc:
      'Your gift empowers in-person workshops, local tutor training, and continuous development of OBT and SHEMA tools.',
    donate_card_title: 'Record an Offering',
    donate_custom_label: 'Custom amount',
    donate_name_label: 'Your name (optional)',
    donate_email_label: 'Your email (optional)',
    donate_method_label: 'Contribution Method',
    donate_copy_pix: 'Copy PIX Key',
    donate_confirm_btn: 'Submit Offering',
    footer_copy: '"On earth as it is in heaven."',
    footer_sub: 'OBT — Oral Biblical Translation • Derived from SHEMA',
    footer_cta: 'Access Modules',
    pending_badge: 'Awaiting Approval',
    pending_title: 'Your account is awaiting approval',
    pending_desc:
      'We received your registration on the OBT platform. Once an Administrator approves your account, full access to all modules will be unlocked automatically.',
    pending_email_label: 'Registered email',
    pending_base_label: 'Base / Organization',
    pending_status_label: 'Current status',
    pending_check_btn: 'Check status now',
    pending_checking: 'Checking...',
    pending_still: 'Your account is still awaiting Administrator approval.',
    lms_back_site: 'Back to Site',
    lms_dashboard_title: 'Your Training Modules',
    lms_dashboard_sub:
      'Select the module you want to study. Your learning progress is tracked independently per module.',
    lms_summary_total: 'Modules',
    lms_summary_progress: 'In progress',
    lms_summary_done: 'Completed',
    lms_status_not_started: 'Not started',
    lms_status_in_progress: 'In progress',
    lms_status_completed: 'Completed',
    lms_status_soon: 'Coming soon',
    lms_lessons_count: 'lessons',
    lms_lesson_count_one: 'lesson',
    lms_enter_module: 'Open Module',
    lms_back_modules: 'All Modules',
    lms_module_progress: 'Module Progress',
    lms_no_lessons: 'No lessons published in this module yet.',
    lms_mark_complete: 'Complete Lesson',
    lms_marked_complete: 'Lesson Completed',
    lms_cordel_title: 'Module Cordel (Daily Audio)',
    lms_cordel_sub: 'Listen to the cordel and follow the lyrics to internalize the content.',
    lms_cordel_show_lyrics: 'Show Lyrics',
    lms_cordel_hide_lyrics: 'Hide Lyrics',
    lms_tab_qa: 'Questions (Q&A)',
    lms_tab_dynamic: 'Practical Exercise',
    lms_tab_materials: 'Support PDFs',
    lms_qa_placeholder: 'Write your question about this lesson...',
    lms_qa_send: 'Submit Question',
    lms_qa_empty: 'No questions yet for this lesson. Be the first!',
    lms_answer_placeholder: 'Reply as official instructor/admin...',
    lms_answer_send: 'Post Reply',
    lms_dynamic_done: 'Exercise Completed',
    lms_dynamic_mark: 'Mark Exercise Complete',
    lms_materials_empty: 'No support PDFs attached to this lesson.',
    lms_support_title: 'WhatsApp Support',
    lms_support_desc: 'Questions about the Oral Collector app or training? Contact our team.',
    lms_support_btn: 'Chat on WhatsApp'
  }
};

// ============================================================================
// DADOS DE FALLBACK (USADOS APENAS ANTES DA CARGA DO SUPABASE)
// ============================================================================
const INITIAL_MODULES = [
  {
    id: 'm1',
    order_index: 1,
    title_pt: 'Introdução ao OBT & Base SHEMA',
    title_en: 'Intro to OBT & SHEMA Base',
    description_pt: 'Origem do projeto SHEMA, conceitos de OBT/OMT e o tripé da formação oral.',
    description_en: 'Origin of SHEMA, OBT/OMT concepts, and the oral training tripod.',
    cordel_audio_url: '',
    cordel_lyrics_pt:
      'Escuta bem, meu irmão,\nO Shemá nos ensinou:\nA Palavra no coração\nComo a voz que nos chamou.',
    cordel_lyrics_en:
      'Listen well, dear friend,\nShema taught the way:\nLet the Word live within,\nSpoken clearly every day.',
    is_published: true
  },
  {
    id: 'm2',
    order_index: 2,
    title_pt: 'Cordel de Internalização',
    title_en: 'Internalization Cordel',
    description_pt: 'O cordel em áudio como ferramenta mnemônica para retenção diária no campo.',
    description_en: 'Audio cordel as a mnemonic tool for daily retention in the field.',
    cordel_audio_url: '',
    cordel_lyrics_pt: '',
    cordel_lyrics_en: '',
    is_published: true
  },
  {
    id: 'm3',
    order_index: 3,
    title_pt: 'Aplicativo SHEMA — Oral Collector',
    title_en: 'SHEMA App — Oral Collector',
    description_pt: 'Abas 1 a 5, gravação, edição de som e critérios de qualidade no Oral Collector.',
    description_en: 'Tabs 1 to 5, recording, sound editing, and quality criteria in Oral Collector.',
    cordel_audio_url: '',
    cordel_lyrics_pt: '',
    cordel_lyrics_en: '',
    is_published: true
  },
  {
    id: 'm4',
    order_index: 4,
    title_pt: 'Gêneros Discursivos e Registros',
    title_en: 'Discourse Genres & Registers',
    description_pt: 'Importância e taxonomias para classificação exegética dos áudios coletados.',
    description_en: 'Importance and taxonomies for exegetical classification of audio.',
    cordel_audio_url: '',
    cordel_lyrics_pt: '',
    cordel_lyrics_en: '',
    is_published: true
  },
  {
    id: 'm5',
    order_index: 5,
    title_pt: 'Gênero Narrativo',
    title_en: 'Narrative Genre',
    description_pt: 'Narrativa histórica, subdivisões e identificação de clímax na tradição oral.',
    description_en: 'Historical narrative, subdivisions, and identifying climax in oral tradition.',
    cordel_audio_url: '',
    cordel_lyrics_pt: '',
    cordel_lyrics_en: '',
    is_published: true
  }
];

const INITIAL_LESSONS = [
  {
    id: 'l1',
    module_id: 'm1',
    order_index: 1,
    title_pt: 'O que é a Tradução Bíblica Oral (OBT)',
    title_en: 'What is Oral Biblical Translation (OBT)',
    description_pt: 'Fundamentos bíblicos a partir de Deuteronômio 6 e visão missionária do SHEMA.',
    description_en: 'Biblical foundations from Deuteronomy 6 and the SHEMA missionary vision.',
    video_url: '',
    instructor_name: 'Equipe SHEMA / OBT',
    duration_label: '10:20',
    dynamic_pt: 'Anote 3 razões pelas quais a comunicação oral é essencial no contexto do povo em que você atua.',
    dynamic_en: 'Write down 3 reasons why oral communication is vital among the people you serve.',
    is_published: true
  },
  {
    id: 'l2',
    module_id: 'm1',
    order_index: 2,
    title_pt: 'OBT, OMT e o Tripé do Treinamento',
    title_en: 'OBT, OMT, and the Training Tripod',
    description_pt: 'Como metodologia, Oral Collector e cordel caminham juntos em campo.',
    description_en: 'How methodology, Oral Collector, and cordel work together in the field.',
    video_url: '',
    instructor_name: 'Equipe SHEMA / OBT',
    duration_label: '08:45',
    dynamic_pt: 'Apresente o tripé metodológico em 2 minutos para um colega de equipe.',
    dynamic_en: 'Explain the methodological tripod in 2 minutes to a teammate.',
    is_published: true
  },
  {
    id: 'l3',
    module_id: 'm3',
    order_index: 1,
    title_pt: 'Instalando e Conhecendo o Oral Collector',
    title_en: 'Installing & Touring Oral Collector',
    description_pt: 'Passo a passo nas abas 1 a 5 do aplicativo oficial do SHEMA.',
    description_en: 'Step-by-step walkthrough of tabs 1 to 5 in the official SHEMA app.',
    video_url: '',
    instructor_name: 'Dr. Roberto Mendes',
    duration_label: '12:10',
    dynamic_pt: 'Instale o Oral Collector no seu celular, grave um áudio teste de 1 minuto e revise a qualidade de som.',
    dynamic_en: 'Install Oral Collector on your phone, record a 1-minute test clip, and review audio quality.',
    is_published: true
  }
];

const INITIAL_NEWS = [
  {
    id: 'n1',
    order_index: 1,
    title_pt: 'Workshop OBT no campo',
    title_en: 'OBT Workshop in the field',
    summary_pt: 'Missionários locais concluindo a coleta do primeiro grupo de histórias narrativas.',
    summary_en: 'Local missionaries completing collection of the first set of narrative stories.',
    category_pt: 'Projeto Ativo',
    category_en: 'Active Project',
    badge_color: 'telha',
    image_url:
      'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&q=80&w=600',
    external_url: INSTAGRAM_URL,
    is_published: true
  },
  {
    id: 'n2',
    order_index: 2,
    title_pt: 'Uso do Cordel em Áudio',
    title_en: 'Using Audio Cordel',
    summary_pt: '“A memorização em rima facilitou a retenção exegética de toda a equipe.”',
    summary_en: '“Rhymed memorization made exegetical retention easier for the whole team.”',
    category_pt: 'Depoimento',
    category_en: 'Testimony',
    badge_color: 'azul',
    image_url:
      'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=600',
    external_url: INSTAGRAM_URL,
    is_published: true
  },
  {
    id: 'n3',
    order_index: 3,
    title_pt: 'Melhorias no App SHEMA (Oral Collector)',
    title_en: 'Updates to the SHEMA App (Oral Collector)',
    summary_pt: 'Novas ferramentas de edição rápida e filtragem de ruído para gravações de campo.',
    summary_en: 'New quick-editing tools and noise filtering for field recordings.',
    category_pt: 'Atualização',
    category_en: 'Update',
    badge_color: 'verde',
    image_url:
      'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&q=80&w=600',
    external_url: ORAL_COLLECTOR_ANDROID_URL,
    is_published: true
  }
];

const INITIAL_USERS = [
  {
    id: 'u1',
    full_name: 'Lucas Silva',
    email: 'lucas@jocum.org',
    ywam_base: 'JOCUM Recife',
    country: 'Brasil',
    avatar_url: '',
    role: 'student',
    is_approved: true
  },
  {
    id: 'u2',
    full_name: 'Dr. Roberto Mendes',
    email: 'roberto@shema.org',
    ywam_base: 'SHEMA Global',
    country: 'Brasil',
    avatar_url: '',
    role: 'teacher',
    is_approved: true
  }
];

const BADGE_COLOR_CLASSES = {
  telha: 'bg-[#BE4A01] text-white',
  azul: 'bg-[#89AAA3] text-[#3F3E20]',
  verde: 'bg-[#777D45] text-white'
};

// ============================================================================
// APLICAÇÃO PRINCIPAL
// ============================================================================
function ObtPlatformApp() {
  // Navegação e idioma
  const [lang, setLang] = useState('pt');
  const t = TRANSLATIONS[lang] || TRANSLATIONS.pt;
  const [activeView, setActiveView] = useState('landing'); // landing | pending | lms | admin
  const [lmsScreen, setLmsScreen] = useState('dashboard'); // dashboard | classroom
  const [adminTab, setAdminTab] = useState('modules'); // modules | news | users | donations
  const [isVerifyingAuthCallback, setIsVerifyingAuthCallback] = useState(false);

  // Sessão e perfil
  const [sessionToken, setSessionToken] = useState(() => safeStorage.get('rv_token') || '');
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = safeStorage.get('rv_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [isConnectedLive, setIsConnectedLive] = useState(false);
  const [checkingApproval, setCheckingApproval] = useState(false);

  // Dados principais
  const [modules, setModules] = useState(INITIAL_MODULES);
  const [lessons, setLessons] = useState(INITIAL_LESSONS);
  const [materials, setMaterials] = useState([]);
  const [userProgress, setUserProgress] = useState({}); // { [lessonId]: { status, dynamic_completed } }
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState([]);
  const [newsList, setNewsList] = useState(INITIAL_NEWS);
  const [usersList, setUsersList] = useState(INITIAL_USERS);
  const [donationsList, setDonationsList] = useState([]);

  // Estado da sala de aula (LMS)
  const [selectedModuleId, setSelectedModuleId] = useState(null);
  const [selectedLessonId, setSelectedLessonId] = useState(null);
  const [lessonTab, setLessonTab] = useState('qa'); // qa | dynamic | materials
  const [showCordelLyrics, setShowCordelLyrics] = useState(false);
  const [questionInput, setQuestionInput] = useState('');
  const [replyDrafts, setReplyDrafts] = useState({});
  const [postingQa, setPostingQa] = useState(false);

  // Modal de Login / Cadastro
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState('login'); // login | signup
  const [showPassword, setShowPassword] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authForm, setAuthForm] = useState({
    full_name: '',
    ywam_base: '',
    country: '',
    avatar_url: '',
    email: '',
    password: ''
  });

  // Modal Meu Perfil (complementação e edição)
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [profileForm, setProfileForm] = useState({
    full_name: '',
    ywam_base: '',
    country: '',
    avatar_url: ''
  });
  const avatarFileInputRef = useRef(null);

  // Modal de confirmação seguro (sem alert/confirm)
  const [confirmModal, setConfirmModal] = useState(null); // { title, message, confirmLabel, onConfirm, danger }

  // Toast
  const [toast, setToast] = useState(null); // { message, type }
  const toastTimerRef = useRef(null);

  // Ofertas (Landing Page)
  const [offerAmount, setOfferAmount] = useState(100);
  const [offerCustom, setOfferCustom] = useState('');
  const [offerMethod, setOfferMethod] = useState('pix');
  const [offerDonorName, setOfferDonorName] = useState('');
  const [offerDonorEmail, setOfferDonorEmail] = useState('');
  const [offerSubmitting, setOfferSubmitting] = useState(false);

  // Admin: Gestão de Módulos, Aulas & PDFs
  const [adminSelectedModuleId, setAdminSelectedModuleId] = useState(null);
  const [adminModuleSubTab, setAdminModuleSubTab] = useState('lessons'); // lessons | settings
  const [moduleForm, setModuleForm] = useState({
    id: null,
    order_index: 1,
    title_pt: '',
    title_en: '',
    description_pt: '',
    description_en: '',
    cordel_audio_url: '',
    cordel_lyrics_pt: '',
    cordel_lyrics_en: '',
    is_published: true
  });
  const [showNewModuleForm, setShowNewModuleForm] = useState(false);
  const [newLessonForm, setNewLessonForm] = useState({
    id: null,
    order_index: 1,
    title_pt: '',
    title_en: '',
    description_pt: '',
    description_en: '',
    video_url: '',
    instructor_name: 'Equipe SHEMA / OBT',
    duration_label: '10:00',
    dynamic_pt: '',
    dynamic_en: '',
    is_published: true
  });
  const [showLessonForm, setShowLessonForm] = useState(false);
  const [materialDrafts, setMaterialDrafts] = useState({}); // { [lessonId]: { title, file_url } }

  // Admin: Gestão de Notícias
  const [newsForm, setNewsForm] = useState({
    id: null,
    order_index: 1,
    title_pt: '',
    title_en: '',
    summary_pt: '',
    summary_en: '',
    category_pt: 'Projeto Ativo',
    category_en: 'Active Project',
    badge_color: 'telha',
    image_url: '',
    external_url: '',
    is_published: true
  });
  const [showNewsForm, setShowNewsForm] = useState(false);

  // Admin: Gestão de Usuários
  const [userSearch, setUserSearch] = useState('');
  const [userFilter, setUserFilter] = useState('all'); // all | pending | approved
  const [refreshingUsers, setRefreshingUsers] = useState(false);

  // Admin: Relatório de Ofertas (confirmação manual, filtros por mês/ano, ordenação e PDF)
  const [donationFilterYear, setDonationFilterYear] = useState('all');
  const [donationFilterMonth, setDonationFilterMonth] = useState('all');
  const [donationFilterStatus, setDonationFilterStatus] = useState('all'); // all | confirmed | pending
  const [donationSearch, setDonationSearch] = useState('');
  const [donationSort, setDonationSort] = useState('date_desc');
  const [refreshingDonations, setRefreshingDonations] = useState(false);
  const [confirmingDonationId, setConfirmingDonationId] = useState(null);

  // --------------------------------------------------------------------------
  // NOTIFICAÇÕES TOAST
  // --------------------------------------------------------------------------
  const notify = useCallback((message, type = 'success') => {
    setToast({ message, type });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 4500);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // --------------------------------------------------------------------------
  // BUSCA / CRIAÇÃO DO PERFIL NO SUPABASE
  // --------------------------------------------------------------------------
  const fetchOrCreateProfile = useCallback(
    async (authUser, token) => {
      const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
      if (!authUser?.id || !token) return null;

      const fallbackProfile = {
        id: authUser.id,
        full_name:
          authUser.user_metadata?.full_name ||
          authUser.email?.split('@')[0] ||
          'Missionário',
        email: authUser.email || '',
        ywam_base: authUser.user_metadata?.ywam_base || '',
        country: authUser.user_metadata?.country || '',
        avatar_url: authUser.user_metadata?.avatar_url || '',
        role: 'student',
        is_approved: false,
        preferred_language: authUser.user_metadata?.preferred_language || lang
      };

      try {
        const res = await fetch(
          `${cleanUrl}/rest/v1/profiles?id=eq.${authUser.id}&select=*`,
          {
            headers: buildHeaders(token)
          }
        );

        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          notify(
            `Aviso ao ler tabela profiles (${res.status}): ${err.message || err.hint || 'Verifique as permissões SQL.'
            }`,
            'error'
          );
          return fallbackProfile;
        }

        const rows = await res.json().catch(() => []);
        if (rows && rows[0]) {
          return rows[0];
        }

        // Perfil ainda não existe: cria como Estudante pendente
        const createRes = await fetch(`${cleanUrl}/rest/v1/profiles`, {
          method: 'POST',
          headers: buildHeaders(token, {
            'Content-Type': 'application/json',
            Prefer: 'return=representation'
          }),
          body: JSON.stringify(fallbackProfile)
        });

        if (createRes.ok) {
          const created = await createRes.json().catch(() => []);
          if (created?.[0]) return created[0];
        } else {
          const createErr = await createRes.json().catch(() => ({}));
          const errMsg = createErr.message || '';
          if (
            createErr.code === '42703' ||
            createErr.code === 'PGRST204' ||
            errMsg.includes('is_approved') ||
            errMsg.includes('country') ||
            errMsg.includes('avatar_url')
          ) {
            const legacyProfile = { ...fallbackProfile };
            if (errMsg.includes('is_approved')) delete legacyProfile.is_approved;
            if (errMsg.includes('country')) delete legacyProfile.country;
            if (errMsg.includes('avatar_url')) delete legacyProfile.avatar_url;
            const retryRes = await fetch(`${cleanUrl}/rest/v1/profiles`, {
              method: 'POST',
              headers: buildHeaders(token, {
                'Content-Type': 'application/json',
                Prefer: 'return=representation'
              }),
              body: JSON.stringify(legacyProfile)
            });
            if (retryRes.ok) {
              const created = await retryRes.json().catch(() => []);
              if (created?.[0]) return created[0];
            }
          }
        }
        return fallbackProfile;
      } catch {
        return fallbackProfile;
      }
    },
    [lang, notify]
  );

  // --------------------------------------------------------------------------
  // LOGOUT
  // --------------------------------------------------------------------------
  const handleLogout = useCallback(() => {
    safeStorage.remove('rv_token');
    safeStorage.remove('rv_user');
    setSessionToken('');
    setCurrentUser(null);
    setUserProgress({});
    setSelectedModuleId(null);
    setSelectedLessonId(null);
    setAdminSelectedModuleId(null);
    setShowProfileModal(false);
    setActiveView('landing');
    notify(lang === 'pt' ? 'Você saiu da plataforma.' : 'Signed out successfully.');
  }, [lang, notify]);

  // --------------------------------------------------------------------------
  // CARREGAMENTO COMPLETO DO SUPABASE
  // --------------------------------------------------------------------------
  const fetchSupabaseData = useCallback(
    async (tokenOverride = null, { silentToast = true } = {}) => {
      const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
      const activeToken = tokenOverride !== null ? tokenOverride : sessionToken;
      const publicHeaders = buildHeaders('');
      const authHeaders = buildHeaders(activeToken);

      try {
        // 1. Dados públicos (vitrine de módulos e notícias)
        const [modRes, newsRes] = await Promise.all([
          fetch(`${cleanUrl}/rest/v1/modules?select=*&order=order_index.asc`, {
            headers: activeToken ? authHeaders : publicHeaders
          }),
          fetch(`${cleanUrl}/rest/v1/news?select=*&order=order_index.asc,created_at.desc`, {
            headers: activeToken ? authHeaders : publicHeaders
          })
        ]);

        if (modRes.ok) {
          const data = await modRes.json().catch(() => []);
          if (Array.isArray(data)) {
            setModules(data);
            setIsConnectedLive(true);
          }
        }
        if (newsRes.ok) {
          const data = await newsRes.json().catch(() => []);
          if (Array.isArray(data)) {
            setNewsList(data);
          }
        }

        if (!activeToken) return;

        // 2. Valida sessão e perfil atual do usuário
        const authUserRes = await fetch(`${cleanUrl}/auth/v1/user`, {
          headers: buildHeaders(activeToken)
        });

        if (authUserRes.status === 401 || authUserRes.status === 403) {
          safeStorage.remove('rv_token');
          safeStorage.remove('rv_user');
          setSessionToken('');
          setCurrentUser(null);
          setActiveView('landing');
          if (!silentToast) {
            notify(
              lang === 'pt'
                ? 'Sua sessão expirou. Faça login novamente.'
                : 'Your session expired. Please sign in again.',
              'error'
            );
          }
          return;
        }

        if (!authUserRes.ok) return;
        const authUser = await authUserRes.json().catch(() => null);
        if (!authUser?.id) return;

        const profile = await fetchOrCreateProfile(authUser, activeToken);
        if (!profile) return;

        setCurrentUser(profile);
        safeStorage.set('rv_user', JSON.stringify(profile));

        const approved = isUserApproved(profile);
        if (!approved) {
          setActiveView((prev) => (prev === 'lms' || prev === 'admin' ? 'pending' : prev));
          return;
        }

        // 3. Dados protegidos (somente aprovados e admins)
        const requests = [
          fetch(`${cleanUrl}/rest/v1/lessons?select=*&order=order_index.asc`, {
            headers: authHeaders
          }),
          fetch(`${cleanUrl}/rest/v1/lesson_materials?select=*&order=created_at.asc`, {
            headers: authHeaders
          }),
          fetch(
            `${cleanUrl}/rest/v1/user_progress?user_id=eq.${profile.id}&select=*`,
            { headers: authHeaders }
          ),
          fetch(`${cleanUrl}/rest/v1/lesson_questions?select=*&order=created_at.desc`, {
            headers: authHeaders
          }),
          fetch(`${cleanUrl}/rest/v1/lesson_answers?select=*&order=created_at.asc`, {
            headers: authHeaders
          }),
          fetch(`${cleanUrl}/rest/v1/profiles?select=*&order=created_at.desc`, {
            headers: authHeaders
          })
        ];

        if (profile.role === 'admin') {
          requests.push(
            fetch(`${cleanUrl}/rest/v1/donations?select=*&order=created_at.desc`, {
              headers: authHeaders
            })
          );
        }

        const responses = await Promise.all(requests);
        const [lessonRes, matRes, progRes, qRes, aRes, profRes, donRes] = responses;

        if (lessonRes?.ok) {
          const data = await lessonRes.json().catch(() => []);
          if (Array.isArray(data)) setLessons(data);
        }
        if (matRes?.ok) {
          const data = await matRes.json().catch(() => []);
          if (Array.isArray(data)) setMaterials(data);
        }
        if (progRes?.ok) {
          const rows = await progRes.json().catch(() => []);
          if (Array.isArray(rows)) {
            const map = {};
            rows.forEach((row) => {
              map[row.lesson_id] = {
                status: row.status,
                dynamic_completed: Boolean(row.dynamic_completed)
              };
            });
            setUserProgress(map);
          }
        }
        if (qRes?.ok) {
          const data = await qRes.json().catch(() => []);
          if (Array.isArray(data)) setQuestions(data);
        }
        if (aRes?.ok) {
          const data = await aRes.json().catch(() => []);
          if (Array.isArray(data)) setAnswers(data);
        }
        if (profRes?.ok) {
          const data = await profRes.json().catch(() => []);
          if (Array.isArray(data)) setUsersList(data);
        }
        if (donRes?.ok) {
          const data = await donRes.json().catch(() => []);
          if (Array.isArray(data)) setDonationsList(data);
        }
      } catch {
        // Mantém fallback local silenciosamente
      }
    },
    [fetchOrCreateProfile, lang, notify, sessionToken]
  );

  // --------------------------------------------------------------------------
  // TRATAMENTO DO LINK DE CONFIRMAÇÃO DE E-MAIL + CARGA INICIAL
  // --------------------------------------------------------------------------
  useEffect(() => {
    let active = true;

    const init = async () => {
      try {
        if (typeof window !== 'undefined' && window.location.hash) {
          const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
          const accessToken = hashParams.get('access_token');
          const authError = hashParams.get('error_description') || hashParams.get('error');

          if (authError) {
            try {
              window.history.replaceState({}, document.title, window.location.pathname);
            } catch {
              // ignore
            }
            if (active) {
              notify(getFriendlyAuthError(decodeURIComponent(authError), lang), 'error');
              setActiveView('landing');
            }
            return;
          }

          if (accessToken) {
            setIsVerifyingAuthCallback(true);
            try {
              window.history.replaceState({}, document.title, window.location.pathname);
            } catch {
              // ignore
            }

            safeStorage.set('rv_token', accessToken);
            if (!active) return;
            setSessionToken(accessToken);

            const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
            const userRes = await fetch(`${cleanUrl}/auth/v1/user`, {
              headers: buildHeaders(accessToken)
            }).catch(() => null);

            if (userRes?.ok) {
              const authUser = await userRes.json().catch(() => null);
              if (authUser?.id) {
                const profile = await fetchOrCreateProfile(authUser, accessToken);
                if (active && profile) {
                  setCurrentUser(profile);
                  safeStorage.set('rv_user', JSON.stringify(profile));
                  if (isUserApproved(profile)) {
                    setActiveView('lms');
                    setLmsScreen('dashboard');
                    notify(
                      lang === 'pt'
                        ? 'E-mail confirmado com sucesso! Bem-vindo(a).'
                        : 'Email confirmed successfully! Welcome.'
                    );
                  } else {
                    setActiveView('pending');
                    notify(
                      lang === 'pt'
                        ? 'E-mail confirmado! Agora aguarde a aprovação de um Administrador.'
                        : 'Email confirmed! Now await Administrator approval.'
                    );
                  }
                }
              }
            } else if (active) {
              setActiveView('landing');
              notify(
                lang === 'pt'
                  ? 'Não foi possível validar o link de confirmação. Tente entrar com e-mail e senha.'
                  : 'Could not validate confirmation link. Please sign in manually.',
                'error'
              );
            }

            if (active) {
              setIsVerifyingAuthCallback(false);
              fetchSupabaseData(accessToken, { silentToast: true });
            }
            return;
          }
        }
      } catch {
        if (active) {
          setIsVerifyingAuthCallback(false);
          setActiveView('landing');
        }
      }

      if (active) {
        fetchSupabaseData(sessionToken || '', { silentToast: true });
      }
    };

    init();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-sincroniza perfil e aprovação automaticamente ao voltar para a aba
  useEffect(() => {
    const handleFocus = () => {
      if (sessionToken) {
        fetchSupabaseData(sessionToken, { silentToast: true });
      }
    };
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [fetchSupabaseData, sessionToken]);

  // --------------------------------------------------------------------------
  // AUTENTICAÇÃO (LOGIN & CADASTRO COM PAÍS E AVATAR OPCIONAL)
  // --------------------------------------------------------------------------
  const openAuth = (mode = 'login') => {
    setAuthMode(mode);
    setShowAuthModal(true);
  };

  const handleEnterPortal = () => {
    if (!currentUser) {
      openAuth('login');
      return;
    }
    if (!isUserApproved(currentUser)) {
      setActiveView('pending');
      return;
    }
    setActiveView('lms');
    setLmsScreen('dashboard');
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
    setAuthLoading(true);

    try {
      if (authMode === 'signup') {
        const rawAvatar = authForm.avatar_url.trim();
        const rawCountry = authForm.country.trim();
        if (rawAvatar && !isValidAvatarUrl(rawAvatar)) {
          throw new Error(t.profile_invalid_url);
        }

        const redirectTo =
          typeof window !== 'undefined' ? window.location.origin : undefined;
        const res = await fetch(`${cleanUrl}/auth/v1/signup`, {
          method: 'POST',
          headers: buildHeaders('', { 'Content-Type': 'application/json' }),
          body: JSON.stringify({
            email: authForm.email.trim(),
            password: authForm.password,
            options: {
              emailRedirectTo: redirectTo,
              data: {
                full_name: authForm.full_name.trim(),
                ywam_base: authForm.ywam_base.trim(),
                country: rawCountry || null,
                avatar_url: rawAvatar || null,
                preferred_language: lang
              }
            },
            data: {
              full_name: authForm.full_name.trim(),
              ywam_base: authForm.ywam_base.trim(),
              country: rawCountry || null,
              avatar_url: rawAvatar || null,
              preferred_language: lang
            }
          })
        });

        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(
            getFriendlyAuthError(data.error_description || data.msg || data.message, lang)
          );
        }

        if (data.access_token) {
          safeStorage.set('rv_token', data.access_token);
          setSessionToken(data.access_token);
          let profile = await fetchOrCreateProfile(data.user, data.access_token);

          // Garante gravação de country/avatar_url mesmo se trigger antigo não copiar
          if (
            profile &&
            isUuid(profile.id) &&
            ((rawCountry && !profile.country) || (rawAvatar && !profile.avatar_url))
          ) {
            const patchBody = {
              ...(rawCountry && !profile.country ? { country: rawCountry } : {}),
              ...(rawAvatar && !profile.avatar_url ? { avatar_url: rawAvatar } : {})
            };
            const patchRes = await fetch(`${cleanUrl}/rest/v1/profiles?id=eq.${profile.id}`, {
              method: 'PATCH',
              headers: buildHeaders(data.access_token, {
                'Content-Type': 'application/json',
                Prefer: 'return=representation'
              }),
              body: JSON.stringify(patchBody)
            }).catch(() => null);
            if (patchRes?.ok) {
              const patchedRows = await patchRes.json().catch(() => []);
              if (patchedRows?.[0]) profile = patchedRows[0];
            }
          }

          setCurrentUser(profile);
          safeStorage.set('rv_user', JSON.stringify(profile));
          setShowAuthModal(false);
          if (isUserApproved(profile)) {
            setActiveView('lms');
            setLmsScreen('dashboard');
            notify(lang === 'pt' ? 'Conta criada com sucesso!' : 'Account created successfully!');
          } else {
            setActiveView('pending');
            notify(t.signup_pending_toast);
          }
          fetchSupabaseData(data.access_token, { silentToast: true });
        } else {
          setShowAuthModal(false);
          notify(t.signup_confirm_email_pending_toast);
        }
      } else {
        const res = await fetch(`${cleanUrl}/auth/v1/token?grant_type=password`, {
          method: 'POST',
          headers: buildHeaders('', { 'Content-Type': 'application/json' }),
          body: JSON.stringify({
            email: authForm.email.trim(),
            password: authForm.password
          })
        });

        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(
            getFriendlyAuthError(data.error_description || data.msg || data.message, lang)
          );
        }

        safeStorage.set('rv_token', data.access_token);
        setSessionToken(data.access_token);
        const profile = await fetchOrCreateProfile(data.user, data.access_token);
        setCurrentUser(profile);
        safeStorage.set('rv_user', JSON.stringify(profile));
        setShowAuthModal(false);

        if (isUserApproved(profile)) {
          setActiveView('lms');
          setLmsScreen('dashboard');
          notify(
            lang === 'pt'
              ? `Bem-vindo(a), ${profile.full_name}!`
              : `Welcome back, ${profile.full_name}!`
          );
        } else {
          setActiveView('pending');
          notify(t.pending_still);
        }

        fetchSupabaseData(data.access_token, { silentToast: true });
      }

      setAuthForm({
        full_name: '',
        ywam_base: '',
        country: '',
        avatar_url: '',
        email: '',
        password: ''
      });
    } catch (err) {
      notify(err?.message || 'Erro na autenticação.', 'error');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleCheckApprovalStatus = async () => {
    if (!sessionToken) return;
    setCheckingApproval(true);
    try {
      await fetchSupabaseData(sessionToken, { silentToast: false });
      const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
      if (currentUser?.id && isUuid(currentUser.id)) {
        const res = await fetch(
          `${cleanUrl}/rest/v1/profiles?id=eq.${currentUser.id}&select=*`,
          { headers: buildHeaders(sessionToken) }
        );
        if (res.ok) {
          const rows = await res.json().catch(() => []);
          const fresh = rows?.[0];
          if (fresh) {
            setCurrentUser(fresh);
            safeStorage.set('rv_user', JSON.stringify(fresh));
            if (isUserApproved(fresh)) {
              setActiveView('lms');
              setLmsScreen('dashboard');
              notify(
                lang === 'pt'
                  ? 'Conta aprovada! Bem-vindo(a) aos módulos OBT.'
                  : 'Account approved! Welcome to OBT modules.'
              );
              return;
            }
          }
        }
      }
      notify(t.pending_still);
    } finally {
      setCheckingApproval(false);
    }
  };

  // --------------------------------------------------------------------------
  // COMPLEMENTAÇÃO / EDIÇÃO DO PERFIL (NOME, BASE, PAÍS E AVATAR)
  // --------------------------------------------------------------------------
  const openProfileModal = () => {
    if (!currentUser) return;
    setProfileForm({
      full_name: currentUser.full_name || '',
      ywam_base: currentUser.ywam_base || '',
      country: currentUser.country || '',
      avatar_url: currentUser.avatar_url || ''
    });
    setShowProfileModal(true);
  };

  const handleAvatarFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      notify(
        lang === 'pt'
          ? 'Selecione um arquivo de imagem válido (JPG, PNG ou WebP).'
          : 'Please select a valid image file.',
        'error'
      );
      e.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      notify(
        lang === 'pt' ? 'A imagem deve ter no máximo 5 MB.' : 'Image must be 5 MB or smaller.',
        'error'
      );
      e.target.value = '';
      return;
    }

    if (!sessionToken || !currentUser?.id || !isUuid(currentUser.id)) {
      notify(
        lang === 'pt'
          ? 'No modo demonstração ou offline, informe um link de imagem (https://...).'
          : 'In demo/offline mode, please paste an image URL (https://...).',
        'error'
      );
      e.target.value = '';
      return;
    }

    setAvatarUploading(true);
    try {
      const blob = await resizeImageFileToBlob(file, 256);
      const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
      const storagePath = `${currentUser.id}/avatar.jpg`;

      const uploadRes = await fetch(`${cleanUrl}/storage/v1/object/avatars/${storagePath}`, {
        method: 'POST',
        headers: buildHeaders(sessionToken, {
          'Content-Type': 'image/jpeg',
          'x-upsert': 'true'
        }),
        body: blob
      });

      if (!uploadRes.ok) {
        const err = await uploadRes.json().catch(() => ({}));
        throw new Error(
          err.message ||
          err.error ||
          (lang === 'pt'
            ? 'Bucket "avatars" não encontrado no Storage. Execute o schema atualizado ou cole uma URL de imagem.'
            : 'Storage bucket "avatars" not found. Run the updated schema or paste an image URL.')
        );
      }

      const publicUrl = `${cleanUrl}/storage/v1/object/public/avatars/${storagePath}?t=${Date.now()}`;
      setProfileForm((prev) => ({ ...prev, avatar_url: publicUrl }));
      notify(
        lang === 'pt'
          ? 'Foto enviada! Clique em "Salvar Perfil" para confirmar.'
          : 'Photo uploaded! Click "Save Profile" to confirm.'
      );
    } catch (err) {
      notify(err?.message || 'Erro ao enviar foto.', 'error');
    } finally {
      setAvatarUploading(false);
      e.target.value = '';
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!currentUser) return;

    const cleanName = profileForm.full_name.trim();
    const cleanBase = profileForm.ywam_base.trim();
    const cleanCountry = profileForm.country.trim();
    const cleanAvatar = profileForm.avatar_url.trim();

    if (!cleanName) {
      notify(
        lang === 'pt' ? 'Informe seu nome completo.' : 'Please enter your full name.',
        'error'
      );
      return;
    }

    if (cleanAvatar && !isValidAvatarUrl(cleanAvatar)) {
      notify(t.profile_invalid_url, 'error');
      return;
    }

    setProfileSaving(true);
    const patchPayload = {
      full_name: cleanName,
      ywam_base: cleanBase || null,
      country: cleanCountry || null,
      avatar_url: cleanAvatar || null
    };

    try {
      let updatedUser = { ...currentUser, ...patchPayload };

      if (sessionToken && isUuid(currentUser.id)) {
        const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
        const res = await fetch(`${cleanUrl}/rest/v1/profiles?id=eq.${currentUser.id}`, {
          method: 'PATCH',
          headers: buildHeaders(sessionToken, {
            'Content-Type': 'application/json',
            Prefer: 'return=representation'
          }),
          body: JSON.stringify(patchPayload)
        });

        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          const msg = err.message || '';
          throw new Error(
            err.code === '42703' ||
              err.code === 'PGRST204' ||
              msg.includes('country') ||
              msg.includes('avatar_url')
              ? 'As colunas "country" e/ou "avatar_url" não existem no banco. Execute o supabase_schema_obt.sql atualizado no SQL Editor.'
              : msg || 'Erro ao salvar perfil.'
          );
        }

        const rows = await res.json().catch(() => []);
        if (rows?.[0]) updatedUser = rows[0];
      }

      setCurrentUser(updatedUser);
      safeStorage.set('rv_user', JSON.stringify(updatedUser));
      setUsersList((prev) =>
        prev.map((u) => (u.id === updatedUser.id ? { ...u, ...updatedUser } : u))
      );
      setShowProfileModal(false);
      notify(t.profile_saved_toast);
    } catch (err) {
      notify(err?.message || 'Erro ao salvar perfil.', 'error');
    } finally {
      setProfileSaving(false);
    }
  };

  // --------------------------------------------------------------------------
  // PROGRESSO POR MÓDULO (PERSISTIDO EM `user_progress`)
  // --------------------------------------------------------------------------
  const saveLessonProgress = async (lessonId, nextState) => {
    if (!lessonId) return;
    setUserProgress((prev) => ({ ...prev, [lessonId]: nextState }));

    if (sessionToken && currentUser?.id && isUuid(currentUser.id) && isUuid(lessonId)) {
      const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
      try {
        const res = await fetch(
          `${cleanUrl}/rest/v1/user_progress?on_conflict=user_id,lesson_id`,
          {
            method: 'POST',
            headers: buildHeaders(sessionToken, {
              'Content-Type': 'application/json',
              Prefer: 'resolution=merge-duplicates,return=representation'
            }),
            body: JSON.stringify({
              user_id: currentUser.id,
              lesson_id: lessonId,
              status: nextState.status,
              dynamic_completed: Boolean(nextState.dynamic_completed)
            })
          }
        );
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          notify(err.message || 'Erro ao salvar progresso no Supabase.', 'error');
        }
      } catch {
        notify('Falha de rede ao salvar progresso.', 'error');
      }
    }
  };

  const handleToggleLessonComplete = async (lessonId) => {
    if (!lessonId) return;
    const prev = userProgress[lessonId] || { status: 'not_started', dynamic_completed: false };
    const nextStatus = prev.status === 'completed' ? 'in_progress' : 'completed';
    await saveLessonProgress(lessonId, { ...prev, status: nextStatus });
    notify(
      nextStatus === 'completed'
        ? lang === 'pt'
          ? 'Aula marcada como concluída!'
          : 'Lesson marked as completed!'
        : lang === 'pt'
          ? 'Aula reaberta como em andamento.'
          : 'Lesson reopened as in progress.'
    );
  };

  const handleToggleDynamicComplete = async (lessonId) => {
    if (!lessonId) return;
    const prev = userProgress[lessonId] || { status: 'in_progress', dynamic_completed: false };
    const nextDynamic = !prev.dynamic_completed;
    await saveLessonProgress(lessonId, {
      status: prev.status === 'not_started' ? 'in_progress' : prev.status,
      dynamic_completed: nextDynamic
    });
    notify(
      nextDynamic
        ? lang === 'pt'
          ? 'Dinâmica prática concluída!'
          : 'Practical exercise completed!'
        : lang === 'pt'
          ? 'Dinâmica desmarcada.'
          : 'Exercise unmarked.'
    );
  };

  // --------------------------------------------------------------------------
  // FÓRUM Q&A (PERGUNTAS & RESPOSTAS OFICIAIS)
  // --------------------------------------------------------------------------
  const handlePostQuestion = async (e) => {
    e.preventDefault();
    const text = questionInput.trim();
    if (!text || !selectedLessonId || !currentUser) return;

    setPostingQa(true);
    try {
      if (sessionToken && isUuid(currentUser.id) && isUuid(selectedLessonId)) {
        const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
        const res = await fetch(`${cleanUrl}/rest/v1/lesson_questions`, {
          method: 'POST',
          headers: buildHeaders(sessionToken, {
            'Content-Type': 'application/json',
            Prefer: 'return=representation'
          }),
          body: JSON.stringify({
            lesson_id: selectedLessonId,
            student_id: currentUser.id,
            question_text: text
          })
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.message || 'Erro ao enviar dúvida.');
        }
        const rows = await res.json().catch(() => []);
        if (rows?.[0]) setQuestions((prev) => [rows[0], ...prev]);
      } else {
        setQuestions((prev) => [
          {
            id: `q-${Date.now()}`,
            lesson_id: selectedLessonId,
            student_id: currentUser.id,
            question_text: text,
            created_at: new Date().toISOString()
          },
          ...prev
        ]);
      }
      setQuestionInput('');
      notify(lang === 'pt' ? 'Dúvida enviada!' : 'Question submitted!');
    } catch (err) {
      notify(err?.message || 'Erro ao enviar dúvida.', 'error');
    } finally {
      setPostingQa(false);
    }
  };

  const handlePostAnswer = async (questionId) => {
    const text = (replyDrafts[questionId] || '').trim();
    if (!text || !currentUser || !['teacher', 'admin'].includes(currentUser.role)) return;

    try {
      if (sessionToken && isUuid(currentUser.id) && isUuid(questionId)) {
        const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
        const res = await fetch(`${cleanUrl}/rest/v1/lesson_answers`, {
          method: 'POST',
          headers: buildHeaders(sessionToken, {
            'Content-Type': 'application/json',
            Prefer: 'return=representation'
          }),
          body: JSON.stringify({
            question_id: questionId,
            teacher_id: currentUser.id,
            answer_text: text
          })
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.message || 'Erro ao publicar resposta.');
        }
        const rows = await res.json().catch(() => []);
        if (rows?.[0]) setAnswers((prev) => [...prev, rows[0]]);
      } else {
        setAnswers((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            question_id: questionId,
            teacher_id: currentUser.id,
            answer_text: text,
            created_at: new Date().toISOString()
          }
        ]);
      }
      setReplyDrafts((prev) => ({ ...prev, [questionId]: '' }));
      notify(lang === 'pt' ? 'Resposta oficial publicada!' : 'Official reply posted!');
    } catch (err) {
      notify(err?.message || 'Erro ao publicar resposta.', 'error');
    }
  };

  const handleDeleteQuestion = async (questionId) => {
    try {
      if (sessionToken && isUuid(questionId)) {
        const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
        const res = await fetch(`${cleanUrl}/rest/v1/lesson_questions?id=eq.${questionId}`, {
          method: 'DELETE',
          headers: buildHeaders(sessionToken)
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.message || 'Erro ao excluir pergunta.');
        }
      }
      setQuestions((prev) => prev.filter((q) => q.id !== questionId));
      setAnswers((prev) => prev.filter((a) => a.question_id !== questionId));
      notify(lang === 'pt' ? 'Pergunta removida.' : 'Question removed.');
    } catch (err) {
      notify(err?.message || 'Erro ao excluir.', 'error');
    }
  };

  // --------------------------------------------------------------------------
  // OFERTAS / DOAÇÕES (LANDING PAGE)
  // --------------------------------------------------------------------------
  const handleCopyPix = async () => {
    try {
      await navigator.clipboard.writeText(PIX_KEY);
      notify(lang === 'pt' ? 'Chave PIX copiada!' : 'PIX key copied!');
    } catch {
      notify(`${PIX_KEY}`);
    }
  };

  const handleSubmitDonation = async (e) => {
    e.preventDefault();
    const numericAmount = Number(String(offerCustom || offerAmount).replace(',', '.'));
    if (!numericAmount || numericAmount <= 0) {
      notify(lang === 'pt' ? 'Informe um valor válido.' : 'Enter a valid amount.', 'error');
      return;
    }

    setOfferSubmitting(true);
    const payload = {
      donor_name: offerDonorName.trim() || 'Apoiador Anônimo',
      donor_email: offerDonorEmail.trim() || null,
      amount: numericAmount,
      currency: 'BRL',
      payment_method: offerMethod
    };

    try {
      const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
      const res = await fetch(`${cleanUrl}/rest/v1/donations`, {
        method: 'POST',
        headers: buildHeaders(sessionToken, {
          'Content-Type': 'application/json',
          Prefer: 'return=minimal'
        }),
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || 'Não foi possível registrar a oferta.');
      }

      if (currentUser?.role === 'admin') {
        setDonationsList((prev) => [
          {
            id: `d-${Date.now()}`,
            ...payload,
            is_confirmed: false,
            confirmed_at: null,
            created_at: new Date().toISOString()
          },
          ...prev
        ]);
        if (sessionToken) {
          const refreshRes = await fetch(
            `${cleanUrl}/rest/v1/donations?select=*&order=created_at.desc`,
            { headers: buildHeaders(sessionToken) }
          ).catch(() => null);
          if (refreshRes?.ok) {
            const refreshedRows = await refreshRes.json().catch(() => []);
            if (Array.isArray(refreshedRows)) setDonationsList(refreshedRows);
          }
        }
      }

      setOfferDonorName('');
      setOfferDonorEmail('');
      setOfferCustom('');
      notify(
        lang === 'pt'
          ? 'Oferta registrada! Ela entrará na contabilização assim que for confirmada pela equipe.'
          : 'Offering recorded! It will be counted once confirmed by our team.'
      );
    } catch (err) {
      notify(err?.message || 'Erro ao registrar oferta.', 'error');
    } finally {
      setOfferSubmitting(false);
    }
  };

  // --------------------------------------------------------------------------
  // ADMIN: CRUD DE MÓDULOS, AULAS E PDFs
  // --------------------------------------------------------------------------
  const openCreateModule = () => {
    setModuleForm({
      id: null,
      order_index: modules.length + 1,
      title_pt: '',
      title_en: '',
      description_pt: '',
      description_en: '',
      cordel_audio_url: '',
      cordel_lyrics_pt: '',
      cordel_lyrics_en: '',
      is_published: true
    });
    setShowNewModuleForm(true);
  };

  const openManageModule = (mod) => {
    setAdminSelectedModuleId(mod.id);
    setAdminModuleSubTab('lessons');
    setShowLessonForm(false);
    setModuleForm({
      id: mod.id,
      order_index: mod.order_index || 1,
      title_pt: mod.title_pt || '',
      title_en: mod.title_en || '',
      description_pt: mod.description_pt || '',
      description_en: mod.description_en || '',
      cordel_audio_url: mod.cordel_audio_url || '',
      cordel_lyrics_pt: mod.cordel_lyrics_pt || '',
      cordel_lyrics_en: mod.cordel_lyrics_en || '',
      is_published: mod.is_published !== false
    });
  };

  const handleSaveModule = async (e) => {
    e.preventDefault();
    if (!moduleForm.title_pt.trim()) {
      notify('Informe o título em português.', 'error');
      return;
    }
    const payload = {
      order_index: Number(moduleForm.order_index) || 1,
      title_pt: moduleForm.title_pt.trim(),
      title_en: moduleForm.title_en.trim() || null,
      description_pt: moduleForm.description_pt.trim() || null,
      description_en: moduleForm.description_en.trim() || null,
      cordel_audio_url: moduleForm.cordel_audio_url.trim() || null,
      cordel_lyrics_pt: moduleForm.cordel_lyrics_pt.trim() || null,
      cordel_lyrics_en: moduleForm.cordel_lyrics_en.trim() || null,
      is_published: Boolean(moduleForm.is_published)
    };

    try {
      const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
      if (moduleForm.id) {
        if (sessionToken && isUuid(moduleForm.id)) {
          const res = await fetch(`${cleanUrl}/rest/v1/modules?id=eq.${moduleForm.id}`, {
            method: 'PATCH',
            headers: buildHeaders(sessionToken, {
              'Content-Type': 'application/json',
              Prefer: 'return=representation'
            }),
            body: JSON.stringify(payload)
          });
          if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.message || 'Erro ao atualizar módulo.');
          }
          const rows = await res.json().catch(() => []);
          const updated = rows?.[0] || { id: moduleForm.id, ...payload };
          setModules((prev) =>
            prev
              .map((m) => (m.id === moduleForm.id ? updated : m))
              .sort((a, b) => (a.order_index || 0) - (b.order_index || 0))
          );
        } else {
          setModules((prev) =>
            prev
              .map((m) => (m.id === moduleForm.id ? { ...m, ...payload } : m))
              .sort((a, b) => (a.order_index || 0) - (b.order_index || 0))
          );
        }
        notify('Módulo atualizado com sucesso!');
      } else {
        if (sessionToken && isConnectedLive) {
          const res = await fetch(`${cleanUrl}/rest/v1/modules`, {
            method: 'POST',
            headers: buildHeaders(sessionToken, {
              'Content-Type': 'application/json',
              Prefer: 'return=representation'
            }),
            body: JSON.stringify(payload)
          });
          if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.message || 'Erro ao criar módulo.');
          }
          const rows = await res.json().catch(() => []);
          if (rows?.[0]) {
            setModules((prev) =>
              [...prev, rows[0]].sort((a, b) => (a.order_index || 0) - (b.order_index || 0))
            );
          }
        } else {
          setModules((prev) =>
            [...prev, { id: `m-${Date.now()}`, ...payload }].sort(
              (a, b) => (a.order_index || 0) - (b.order_index || 0)
            )
          );
        }
        setShowNewModuleForm(false);
        notify('Novo módulo criado!');
      }
    } catch (err) {
      notify(err?.message || 'Erro ao salvar módulo.', 'error');
    }
  };

  const handleToggleModulePublished = async (mod) => {
    const nextVal = !mod.is_published;
    try {
      if (sessionToken && isUuid(mod.id)) {
        const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
        const res = await fetch(`${cleanUrl}/rest/v1/modules?id=eq.${mod.id}`, {
          method: 'PATCH',
          headers: buildHeaders(sessionToken, { 'Content-Type': 'application/json' }),
          body: JSON.stringify({ is_published: nextVal })
        });
        if (!res.ok) throw new Error('Erro ao alterar visibilidade.');
      }
      setModules((prev) =>
        prev.map((m) => (m.id === mod.id ? { ...m, is_published: nextVal } : m))
      );
      notify(nextVal ? 'Módulo publicado!' : 'Módulo ocultado.');
    } catch (err) {
      notify(err?.message || 'Erro ao atualizar.', 'error');
    }
  };

  const handleDeleteModule = async (mod) => {
    try {
      if (sessionToken && isUuid(mod.id)) {
        const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
        const res = await fetch(`${cleanUrl}/rest/v1/modules?id=eq.${mod.id}`, {
          method: 'DELETE',
          headers: buildHeaders(sessionToken)
        });
        if (!res.ok) throw new Error('Erro ao excluir módulo.');
      }
      setModules((prev) => prev.filter((m) => m.id !== mod.id));
      setLessons((prev) => prev.filter((l) => l.module_id !== mod.id));
      if (adminSelectedModuleId === mod.id) setAdminSelectedModuleId(null);
      notify('Módulo excluído.');
    } catch (err) {
      notify(err?.message || 'Erro ao excluir módulo.', 'error');
    }
  };

  const openCreateLesson = (moduleId) => {
    const count = lessons.filter((l) => l.module_id === moduleId).length;
    setNewLessonForm({
      id: null,
      order_index: count + 1,
      title_pt: '',
      title_en: '',
      description_pt: '',
      description_en: '',
      video_url: '',
      instructor_name: 'Equipe SHEMA / OBT',
      duration_label: '10:00',
      dynamic_pt: '',
      dynamic_en: '',
      is_published: true
    });
    setShowLessonForm(true);
  };

  const openEditLesson = (lesson) => {
    setNewLessonForm({
      id: lesson.id,
      order_index: lesson.order_index || 1,
      title_pt: lesson.title_pt || '',
      title_en: lesson.title_en || '',
      description_pt: lesson.description_pt || '',
      description_en: lesson.description_en || '',
      video_url: lesson.video_url || '',
      instructor_name: lesson.instructor_name || 'Equipe SHEMA / OBT',
      duration_label: lesson.duration_label || '',
      dynamic_pt: lesson.dynamic_pt || '',
      dynamic_en: lesson.dynamic_en || '',
      is_published: lesson.is_published !== false
    });
    setShowLessonForm(true);
  };

  const handleSaveLesson = async (e) => {
    e.preventDefault();
    if (!adminSelectedModuleId || !newLessonForm.title_pt.trim()) {
      notify('Informe o título da aula em português.', 'error');
      return;
    }

    const payload = {
      module_id: adminSelectedModuleId,
      order_index: Number(newLessonForm.order_index) || 1,
      title_pt: newLessonForm.title_pt.trim(),
      title_en: newLessonForm.title_en.trim() || null,
      description_pt: newLessonForm.description_pt.trim() || null,
      description_en: newLessonForm.description_en.trim() || null,
      video_url: newLessonForm.video_url.trim() || null,
      instructor_name: newLessonForm.instructor_name.trim() || 'Equipe SHEMA / OBT',
      duration_label: newLessonForm.duration_label.trim() || null,
      dynamic_pt: newLessonForm.dynamic_pt.trim() || null,
      dynamic_en: newLessonForm.dynamic_en.trim() || null,
      is_published: Boolean(newLessonForm.is_published)
    };

    try {
      const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
      if (newLessonForm.id) {
        if (sessionToken && isUuid(newLessonForm.id)) {
          const res = await fetch(`${cleanUrl}/rest/v1/lessons?id=eq.${newLessonForm.id}`, {
            method: 'PATCH',
            headers: buildHeaders(sessionToken, {
              'Content-Type': 'application/json',
              Prefer: 'return=representation'
            }),
            body: JSON.stringify(payload)
          });
          if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.message || 'Erro ao atualizar aula.');
          }
          const rows = await res.json().catch(() => []);
          const updated = rows?.[0] || { id: newLessonForm.id, ...payload };
          setLessons((prev) =>
            prev
              .map((l) => (l.id === newLessonForm.id ? updated : l))
              .sort((a, b) => (a.order_index || 0) - (b.order_index || 0))
          );
        } else {
          setLessons((prev) =>
            prev
              .map((l) => (l.id === newLessonForm.id ? { ...l, ...payload } : l))
              .sort((a, b) => (a.order_index || 0) - (b.order_index || 0))
          );
        }
        notify('Aula atualizada!');
      } else {
        if (sessionToken && isUuid(adminSelectedModuleId)) {
          const res = await fetch(`${cleanUrl}/rest/v1/lessons`, {
            method: 'POST',
            headers: buildHeaders(sessionToken, {
              'Content-Type': 'application/json',
              Prefer: 'return=representation'
            }),
            body: JSON.stringify(payload)
          });
          if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.message || 'Erro ao criar aula.');
          }
          const rows = await res.json().catch(() => []);
          if (rows?.[0]) {
            setLessons((prev) =>
              [...prev, rows[0]].sort((a, b) => (a.order_index || 0) - (b.order_index || 0))
            );
          }
        } else {
          setLessons((prev) =>
            [...prev, { id: `l-${Date.now()}`, ...payload }].sort(
              (a, b) => (a.order_index || 0) - (b.order_index || 0)
            )
          );
        }
        notify('Nova aula adicionada!');
      }
      setShowLessonForm(false);
    } catch (err) {
      notify(err?.message || 'Erro ao salvar aula.', 'error');
    }
  };

  const handleToggleLessonPublished = async (lesson) => {
    const nextVal = !lesson.is_published;
    try {
      if (sessionToken && isUuid(lesson.id)) {
        const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
        const res = await fetch(`${cleanUrl}/rest/v1/lessons?id=eq.${lesson.id}`, {
          method: 'PATCH',
          headers: buildHeaders(sessionToken, { 'Content-Type': 'application/json' }),
          body: JSON.stringify({ is_published: nextVal })
        });
        if (!res.ok) throw new Error('Erro ao alterar visibilidade.');
      }
      setLessons((prev) =>
        prev.map((l) => (l.id === lesson.id ? { ...l, is_published: nextVal } : l))
      );
      notify(nextVal ? 'Aula publicada!' : 'Aula ocultada.');
    } catch (err) {
      notify(err?.message || 'Erro ao atualizar.', 'error');
    }
  };

  const handleDeleteLesson = async (lesson) => {
    try {
      if (sessionToken && isUuid(lesson.id)) {
        const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
        const res = await fetch(`${cleanUrl}/rest/v1/lessons?id=eq.${lesson.id}`, {
          method: 'DELETE',
          headers: buildHeaders(sessionToken)
        });
        if (!res.ok) throw new Error('Erro ao excluir aula.');
      }
      setLessons((prev) => prev.filter((l) => l.id !== lesson.id));
      setMaterials((prev) => prev.filter((m) => m.lesson_id !== lesson.id));
      notify('Aula excluída.');
    } catch (err) {
      notify(err?.message || 'Erro ao excluir aula.', 'error');
    }
  };

  const handleAddMaterial = async (lessonId) => {
    const draft = materialDrafts[lessonId] || {};
    const title = (draft.title || '').trim();
    const fileUrl = (draft.file_url || '').trim();
    if (!title || !fileUrl) {
      notify('Informe título e URL do PDF.', 'error');
      return;
    }
    try {
      if (sessionToken && isUuid(lessonId)) {
        const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
        const res = await fetch(`${cleanUrl}/rest/v1/lesson_materials`, {
          method: 'POST',
          headers: buildHeaders(sessionToken, {
            'Content-Type': 'application/json',
            Prefer: 'return=representation'
          }),
          body: JSON.stringify({ lesson_id: lessonId, title, file_url: fileUrl })
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.message || 'Erro ao adicionar PDF.');
        }
        const rows = await res.json().catch(() => []);
        if (rows?.[0]) setMaterials((prev) => [...prev, rows[0]]);
      } else {
        setMaterials((prev) => [
          ...prev,
          { id: `mat-${Date.now()}`, lesson_id: lessonId, title, file_url: fileUrl }
        ]);
      }
      setMaterialDrafts((prev) => ({ ...prev, [lessonId]: { title: '', file_url: '' } }));
      notify('PDF anexado à aula!');
    } catch (err) {
      notify(err?.message || 'Erro ao anexar PDF.', 'error');
    }
  };

  const handleDeleteMaterial = async (matId) => {
    try {
      if (sessionToken && isUuid(matId)) {
        const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
        const res = await fetch(`${cleanUrl}/rest/v1/lesson_materials?id=eq.${matId}`, {
          method: 'DELETE',
          headers: buildHeaders(sessionToken)
        });
        if (!res.ok) throw new Error('Erro ao remover PDF.');
      }
      setMaterials((prev) => prev.filter((m) => m.id !== matId));
      notify('PDF removido.');
    } catch (err) {
      notify(err?.message || 'Erro ao remover PDF.', 'error');
    }
  };

  // --------------------------------------------------------------------------
  // ADMIN: CRUD DE NOTÍCIAS
  // --------------------------------------------------------------------------
  const openCreateNews = () => {
    setNewsForm({
      id: null,
      order_index: newsList.length + 1,
      title_pt: '',
      title_en: '',
      summary_pt: '',
      summary_en: '',
      category_pt: 'Projeto Ativo',
      category_en: 'Active Project',
      badge_color: 'telha',
      image_url: '',
      external_url: '',
      is_published: true
    });
    setShowNewsForm(true);
  };

  const openEditNews = (item) => {
    setNewsForm({
      id: item.id,
      order_index: item.order_index || 1,
      title_pt: item.title_pt || '',
      title_en: item.title_en || '',
      summary_pt: item.summary_pt || '',
      summary_en: item.summary_en || '',
      category_pt: item.category_pt || 'Notícia',
      category_en: item.category_en || 'News',
      badge_color: item.badge_color || 'telha',
      image_url: item.image_url || '',
      external_url: item.external_url || '',
      is_published: item.is_published !== false
    });
    setShowNewsForm(true);
  };

  const handleSaveNews = async (e) => {
    e.preventDefault();
    if (!newsForm.title_pt.trim()) {
      notify('Informe o título da notícia em português.', 'error');
      return;
    }

    const payload = {
      order_index: Number(newsForm.order_index) || 1,
      title_pt: newsForm.title_pt.trim(),
      title_en: newsForm.title_en.trim() || null,
      summary_pt: newsForm.summary_pt.trim() || null,
      summary_en: newsForm.summary_en.trim() || null,
      category_pt: newsForm.category_pt.trim() || 'Notícia',
      category_en: newsForm.category_en.trim() || 'News',
      badge_color: ['telha', 'azul', 'verde'].includes(newsForm.badge_color)
        ? newsForm.badge_color
        : 'telha',
      image_url: newsForm.image_url.trim() || null,
      external_url: newsForm.external_url.trim() || null,
      is_published: Boolean(newsForm.is_published)
    };

    try {
      const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
      if (newsForm.id) {
        if (sessionToken && isUuid(newsForm.id)) {
          const res = await fetch(`${cleanUrl}/rest/v1/news?id=eq.${newsForm.id}`, {
            method: 'PATCH',
            headers: buildHeaders(sessionToken, {
              'Content-Type': 'application/json',
              Prefer: 'return=representation'
            }),
            body: JSON.stringify(payload)
          });
          if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.message || 'Erro ao atualizar notícia.');
          }
          const rows = await res.json().catch(() => []);
          const updated = rows?.[0] || { id: newsForm.id, ...payload };
          setNewsList((prev) =>
            prev
              .map((n) => (n.id === newsForm.id ? updated : n))
              .sort((a, b) => (a.order_index || 0) - (b.order_index || 0))
          );
        } else {
          setNewsList((prev) =>
            prev
              .map((n) => (n.id === newsForm.id ? { ...n, ...payload } : n))
              .sort((a, b) => (a.order_index || 0) - (b.order_index || 0))
          );
        }
        notify('Notícia atualizada!');
      } else {
        if (sessionToken && isConnectedLive) {
          const res = await fetch(`${cleanUrl}/rest/v1/news`, {
            method: 'POST',
            headers: buildHeaders(sessionToken, {
              'Content-Type': 'application/json',
              Prefer: 'return=representation'
            }),
            body: JSON.stringify(payload)
          });
          if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.message || 'Erro ao criar notícia.');
          }
          const rows = await res.json().catch(() => []);
          if (rows?.[0]) {
            setNewsList((prev) =>
              [...prev, rows[0]].sort((a, b) => (a.order_index || 0) - (b.order_index || 0))
            );
          }
        } else {
          setNewsList((prev) =>
            [...prev, { id: `n-${Date.now()}`, ...payload }].sort(
              (a, b) => (a.order_index || 0) - (b.order_index || 0)
            )
          );
        }
        notify('Notícia criada!');
      }
      setShowNewsForm(false);
    } catch (err) {
      notify(err?.message || 'Erro ao salvar notícia.', 'error');
    }
  };

  const handleToggleNewsPublished = async (item) => {
    const nextVal = !item.is_published;
    try {
      if (sessionToken && isUuid(item.id)) {
        const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
        const res = await fetch(`${cleanUrl}/rest/v1/news?id=eq.${item.id}`, {
          method: 'PATCH',
          headers: buildHeaders(sessionToken, { 'Content-Type': 'application/json' }),
          body: JSON.stringify({ is_published: nextVal })
        });
        if (!res.ok) throw new Error('Erro ao atualizar visibilidade.');
      }
      setNewsList((prev) =>
        prev.map((n) => (n.id === item.id ? { ...n, is_published: nextVal } : n))
      );
      notify(nextVal ? 'Notícia publicada!' : 'Notícia ocultada.');
    } catch (err) {
      notify(err?.message || 'Erro ao atualizar.', 'error');
    }
  };

  const handleDeleteNews = async (item) => {
    try {
      if (sessionToken && isUuid(item.id)) {
        const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
        const res = await fetch(`${cleanUrl}/rest/v1/news?id=eq.${item.id}`, {
          method: 'DELETE',
          headers: buildHeaders(sessionToken)
        });
        if (!res.ok) throw new Error('Erro ao excluir notícia.');
      }
      setNewsList((prev) => prev.filter((n) => n.id !== item.id));
      notify('Notícia removida.');
    } catch (err) {
      notify(err?.message || 'Erro ao excluir.', 'error');
    }
  };

  // --------------------------------------------------------------------------
  // ADMIN: GESTÃO DE USUÁRIOS (APROVAÇÃO, REVOGAÇÃO E CARGOS)
  // --------------------------------------------------------------------------
  const handleRefreshUsers = async () => {
    if (!sessionToken) return;
    setRefreshingUsers(true);
    try {
      const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
      const res = await fetch(`${cleanUrl}/rest/v1/profiles?select=*&order=created_at.desc`, {
        headers: buildHeaders(sessionToken)
      });
      if (res.ok) {
        const rows = await res.json().catch(() => []);
        if (Array.isArray(rows)) setUsersList(rows);
        notify('Lista de usuários atualizada.');
      }
    } finally {
      setRefreshingUsers(false);
    }
  };

  const handleUpdateUserRole = async (userId, nextRole) => {
    try {
      if (sessionToken && isUuid(userId)) {
        const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
        const body = nextRole === 'admin' ? { role: nextRole, is_approved: true } : { role: nextRole };
        const res = await fetch(`${cleanUrl}/rest/v1/profiles?id=eq.${userId}`, {
          method: 'PATCH',
          headers: buildHeaders(sessionToken, {
            'Content-Type': 'application/json',
            Prefer: 'return=representation'
          }),
          body: JSON.stringify(body)
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.message || 'Erro ao atualizar cargo.');
        }
      }
      setUsersList((prev) =>
        prev.map((u) =>
          u.id === userId
            ? { ...u, role: nextRole, is_approved: nextRole === 'admin' ? true : u.is_approved }
            : u
        )
      );
      if (currentUser?.id === userId) {
        const updated = { ...currentUser, role: nextRole };
        setCurrentUser(updated);
        safeStorage.set('rv_user', JSON.stringify(updated));
      }
      notify('Cargo do usuário atualizado!');
    } catch (err) {
      notify(err?.message || 'Erro ao atualizar cargo.', 'error');
    }
  };

  const applyUserApprovalUpdate = async (userId, approve) => {
    try {
      const payload = approve
        ? { is_approved: true, approved_at: new Date().toISOString() }
        : { is_approved: false, approved_at: null };

      if (sessionToken && isUuid(userId)) {
        const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
        const res = await fetch(`${cleanUrl}/rest/v1/profiles?id=eq.${userId}`, {
          method: 'PATCH',
          headers: buildHeaders(sessionToken, {
            'Content-Type': 'application/json',
            Prefer: 'return=representation'
          }),
          body: JSON.stringify(payload)
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          const msg = err.message || '';
          throw new Error(
            err.code === 'PGRST204' || msg.includes('approved_at') || msg.includes('is_approved')
              ? 'Colunas de aprovação ausentes no Supabase. Execute supabase_schema_obt.sql no SQL Editor.'
              : msg || 'Erro ao atualizar aprovação.'
          );
        }
      }

      setUsersList((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, ...payload } : u))
      );
      notify(approve ? 'Usuário aprovado e liberado!' : 'Acesso do usuário revogado.');
    } catch (err) {
      notify(err?.message || 'Erro ao atualizar aprovação.', 'error');
    }
  };

  // --------------------------------------------------------------------------
  // ADMIN: RELATÓRIO DE OFERTAS (CONFIRMAÇÃO, FILTROS, ORDENAÇÃO E PDF)
  // --------------------------------------------------------------------------
  const handleRefreshDonations = async () => {
    if (!sessionToken || currentUser?.role !== 'admin') return;
    setRefreshingDonations(true);
    try {
      const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
      const res = await fetch(`${cleanUrl}/rest/v1/donations?select=*&order=created_at.desc`, {
        headers: buildHeaders(sessionToken)
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || 'Erro ao atualizar lista de ofertas.');
      }
      const rows = await res.json().catch(() => []);
      if (Array.isArray(rows)) setDonationsList(rows);
      notify('Relatório de ofertas atualizado.');
    } catch (err) {
      notify(err?.message || 'Erro ao atualizar ofertas.', 'error');
    } finally {
      setRefreshingDonations(false);
    }
  };

  const handleSetDonationConfirmation = async (donation, confirm) => {
    if (!donation?.id) return;
    setConfirmingDonationId(donation.id);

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
      if (sessionToken && isUuid(donation.id)) {
        const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
        const res = await fetch(`${cleanUrl}/rest/v1/donations?id=eq.${donation.id}`, {
          method: 'PATCH',
          headers: buildHeaders(sessionToken, {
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
              ? 'As colunas de confirmação não existem na tabela donations. Execute o supabase_schema_obt.sql atualizado no SQL Editor.'
              : msg || 'Não foi possível atualizar a confirmação da oferta.'
          );
        }
        const rows = await res.json().catch(() => []);
        const updated = rows?.[0] || { ...donation, ...payload };
        setDonationsList((prev) =>
          prev.map((item) => (item.id === donation.id ? updated : item))
        );
      } else {
        setDonationsList((prev) =>
          prev.map((item) => (item.id === donation.id ? { ...item, ...payload } : item))
        );
      }

      notify(
        confirm
          ? `Oferta de ${formatCurrency(donation.amount, donation.currency || 'BRL')} confirmada e contabilizada!`
          : 'Confirmação desfeita. A oferta voltou para o status Pendente.'
      );
    } catch (err) {
      notify(err?.message || 'Erro ao confirmar oferta.', 'error');
    } finally {
      setConfirmingDonationId(null);
    }
  };

  const handleDeleteDonation = async (donation) => {
    if (!donation?.id) return;
    try {
      if (sessionToken && isUuid(donation.id)) {
        const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
        const res = await fetch(`${cleanUrl}/rest/v1/donations?id=eq.${donation.id}`, {
          method: 'DELETE',
          headers: buildHeaders(sessionToken)
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.message || 'Erro ao remover oferta (verifique as políticas RLS).');
        }
      }
      setDonationsList((prev) => prev.filter((item) => item.id !== donation.id));
      notify('Registro de oferta removido.');
    } catch (err) {
      notify(err?.message || 'Erro ao remover oferta.', 'error');
    }
  };

  const handleToggleDonationColumnSort = (column) => {
    setDonationSort((prev) => {
      if (column === 'date') return prev === 'date_desc' ? 'date_asc' : 'date_desc';
      if (column === 'amount') return prev === 'amount_desc' ? 'amount_asc' : 'amount_desc';
      if (column === 'name') return prev === 'name_asc' ? 'name_desc' : 'name_asc';
      if (column === 'status') {
        return prev === 'status_pending' ? 'status_confirmed' : 'status_pending';
      }
      return 'date_desc';
    });
  };

  const handleResetDonationFilters = () => {
    setDonationFilterYear('all');
    setDonationFilterMonth('all');
    setDonationFilterStatus('all');
    setDonationSearch('');
    setDonationSort('date_desc');
  };

  // --------------------------------------------------------------------------
  // CÁLCULOS DERIVADOS (PROGRESSO POR MÓDULO, FILTROS E PERFIL)
  // --------------------------------------------------------------------------
  const publicModules = useMemo(
    () =>
      modules
        .filter((m) => m.is_published !== false)
        .sort((a, b) => (a.order_index || 0) - (b.order_index || 0)),
    [modules]
  );

  const publicNews = useMemo(
    () =>
      newsList
        .filter((n) => n.is_published !== false)
        .sort((a, b) => (a.order_index || 0) - (b.order_index || 0)),
    [newsList]
  );

  const moduleProgressMap = useMemo(() => {
    const map = {};
    modules.forEach((mod) => {
      const modLessons = lessons.filter(
        (l) => l.module_id === mod.id && l.is_published !== false
      );
      const total = modLessons.length;
      if (total === 0) {
        map[mod.id] = { total: 0, completed: 0, percent: 0, status: 'soon' };
        return;
      }

      let completed = 0;
      let started = 0;
      modLessons.forEach((lesson) => {
        const p = userProgress[lesson.id];
        if (p?.status === 'completed') {
          completed += 1;
          started += 1;
        } else if (p?.status === 'in_progress' || p?.dynamic_completed) {
          started += 1;
        }
      });

      const percent = Math.round((completed / total) * 100);
      let status = 'not_started';
      if (completed === total) status = 'completed';
      else if (started > 0) status = 'in_progress';

      map[mod.id] = { total, completed, percent, status };
    });
    return map;
  }, [modules, lessons, userProgress]);

  const dashboardSummary = useMemo(() => {
    let inProgress = 0;
    let completed = 0;
    publicModules.forEach((mod) => {
      const status = moduleProgressMap[mod.id]?.status;
      if (status === 'completed') completed += 1;
      else if (status === 'in_progress') inProgress += 1;
    });
    return {
      total: publicModules.length,
      inProgress,
      completed
    };
  }, [publicModules, moduleProgressMap]);

  const activeModule = useMemo(
    () => modules.find((m) => m.id === selectedModuleId) || null,
    [modules, selectedModuleId]
  );

  const activeModuleLessons = useMemo(
    () =>
      lessons
        .filter((l) => l.module_id === selectedModuleId && l.is_published !== false)
        .sort((a, b) => (a.order_index || 0) - (b.order_index || 0)),
    [lessons, selectedModuleId]
  );

  const currentLesson = useMemo(() => {
    if (!activeModuleLessons.length) return null;
    return (
      activeModuleLessons.find((l) => l.id === selectedLessonId) ||
      activeModuleLessons[0]
    );
  }, [activeModuleLessons, selectedLessonId]);

  const currentLessonQuestions = useMemo(() => {
    if (!currentLesson?.id) return [];
    return questions
      .filter((q) => q.lesson_id === currentLesson.id)
      .sort(
        (a, b) =>
          (new Date(b.created_at || 0).getTime() || 0) -
          (new Date(a.created_at || 0).getTime() || 0)
      );
  }, [questions, currentLesson]);

  const currentLessonMaterials = useMemo(() => {
    if (!currentLesson?.id) return [];
    return materials.filter((m) => m.lesson_id === currentLesson.id);
  }, [materials, currentLesson]);

  const adminActiveModule = useMemo(
    () => modules.find((m) => m.id === adminSelectedModuleId) || null,
    [modules, adminSelectedModuleId]
  );

  const adminModuleLessons = useMemo(() => {
    if (!adminSelectedModuleId) return [];
    return lessons
      .filter((l) => l.module_id === adminSelectedModuleId)
      .sort((a, b) => (a.order_index || 0) - (b.order_index || 0));
  }, [lessons, adminSelectedModuleId]);

  const pendingUsersCount = useMemo(
    () => usersList.filter((u) => !isUserApproved(u)).length,
    [usersList]
  );

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return usersList.filter((u) => {
      const approved = isUserApproved(u);
      if (userFilter === 'pending' && approved) return false;
      if (userFilter === 'approved' && !approved) return false;
      if (q) {
        const matchName = (u.full_name || '').toLowerCase().includes(q);
        const matchEmail = (u.email || '').toLowerCase().includes(q);
        const matchBase = (u.ywam_base || '').toLowerCase().includes(q);
        const matchCountry = (u.country || '').toLowerCase().includes(q);
        if (!matchName && !matchEmail && !matchBase && !matchCountry) return false;
      }
      return true;
    });
  }, [usersList, userFilter, userSearch]);

  const hasIncompleteProfile = useMemo(() => {
    if (!currentUser) return false;
    return (
      !String(currentUser.country || '').trim() ||
      !String(currentUser.avatar_url || '').trim()
    );
  }, [currentUser]);

  const availableDonationYears = useMemo(() => {
    const yearSet = new Set([new Date().getFullYear()]);
    (donationsList || []).forEach((don) => {
      const parsed = don?.created_at ? new Date(don.created_at) : null;
      if (parsed && !Number.isNaN(parsed.getTime())) {
        yearSet.add(parsed.getFullYear());
      }
    });
    return Array.from(yearSet).sort((a, b) => b - a);
  }, [donationsList]);

  // --------------------------------------------------------------------------
  // COMPONENTE INTERNO: ABA DE OFERTAS
  // --------------------------------------------------------------------------
  const AdminDonationsTab = () => {
    const [refreshing, setRefreshing] = useState(false);
    const [busyId, setBusyId] = useState(null);
    const [loadError, setLoadError] = useState('');
    const [confirmDialog, setConfirmDialog] = useState(null);

    const isConfirmed = (don) => Boolean(don?.is_confirmed);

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

    const formatDateShort = (iso) => {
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
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return '—';
      return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
    };

    const filteredDonations = useMemo(() => {
      const q = (donationSearch || '').trim().toLowerCase();
      const list = (donationsList || []).filter((don) => {
        const d = don?.created_at ? new Date(don.created_at) : null;
        const valid = d && !Number.isNaN(d.getTime());
        if (donationFilterYear !== 'all' && (!valid || String(d.getFullYear()) !== donationFilterYear)) {
          return false;
        }
        if (donationFilterMonth !== 'all' && (!valid || String(d.getMonth() + 1) !== donationFilterMonth)) {
          return false;
        }
        const confirmed = isConfirmed(don);
        if (donationFilterStatus === 'confirmed' && !confirmed) return false;
        if (donationFilterStatus === 'pending' && confirmed) return false;
        if (q) {
          const matchName = (don.donor_name || '').toLowerCase().includes(q);
          const matchEmail = (don.donor_email || '').toLowerCase().includes(q);
          if (!matchName && !matchEmail) return false;
        }
        return true;
      });

      return list.slice().sort((a, b) => {
        const aTime = a?.created_at ? new Date(a.created_at).getTime() || 0 : 0;
        const bTime = b?.created_at ? new Date(b.created_at).getTime() || 0 : 0;
        const aAmt = Number(a?.amount || 0);
        const bAmt = Number(b?.amount || 0);
        const aName = (a?.donor_name || 'Apoiador Anônimo').trim();
        const bName = (b?.donor_name || 'Apoiador Anônimo').trim();
        const aConf = isConfirmed(a);
        const bConf = isConfirmed(b);

        switch (donationSort) {
          case 'date_asc':
            return aTime - bTime;
          case 'amount_desc':
            return bAmt - aAmt || bTime - aTime;
          case 'amount_asc':
            return aAmt - bAmt || bTime - aTime;
          case 'name_asc':
            return aName.localeCompare(bName, 'pt-BR') || bTime - aTime;
          case 'name_desc':
            return bName.localeCompare(aName, 'pt-BR') || bTime - aTime;
          case 'status_pending':
            return Number(aConf) - Number(bConf) || bTime - aTime;
          case 'status_confirmed':
            return Number(bConf) - Number(aConf) || bTime - aTime;
          case 'date_desc':
          default:
            return bTime - aTime;
        }
      });
    }, [
      donationsList,
      donationFilterYear,
      donationFilterMonth,
      donationFilterStatus,
      donationSearch,
      donationSort
    ]);

    const summary = useMemo(() => {
      const sumRows = (rows) => {
        const map = {};
        rows.forEach((r) => {
          const code = String(r?.currency || 'BRL').toUpperCase();
          map[code] = (map[code] || 0) + Number(r?.amount || 0);
        });
        const entries = Object.entries(map);
        if (!entries.length) return [formatCurrency(0, 'BRL')];
        entries.sort(([a], [b]) => (a === 'BRL' ? -1 : b === 'BRL' ? 1 : a.localeCompare(b)));
        return entries.map(([code, val]) => formatCurrency(val, code));
      };
      const confirmed = filteredDonations.filter(isConfirmed);
      const pending = filteredDonations.filter((d) => !isConfirmed(d));
      return {
        confirmedCount: confirmed.length,
        confirmedLabels: sumRows(confirmed),
        pendingCount: pending.length,
        pendingLabels: sumRows(pending),
        totalCount: filteredDonations.length
      };
    }, [filteredDonations]);

    const refreshDonations = async () => {
      if (!SUPABASE_URL || !SUPABASE_ANON_KEY || !sessionToken) return;
      setRefreshing(true);
      setLoadError('');
      try {
        const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
        const res = await fetch(`${cleanUrl}/rest/v1/donations?select=*&order=created_at.desc`, {
          headers: buildHeaders(SUPABASE_ANON_KEY, sessionToken)
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.message || 'Erro ao carregar ofertas.');
        }
        const rows = await res.json().catch(() => []);
        if (Array.isArray(rows)) setDonationsList(rows);
        notify?.('Relatório de ofertas atualizado.');
      } catch (err) {
        const msg = err?.message || 'Falha ao atualizar ofertas.';
        setLoadError(msg);
        notify?.(msg, 'error');
      } finally {
        setRefreshing(false);
      }
    };

    const toggleConfirmation = async (don, confirm) => {
      if (!don?.id) return;
      setBusyId(don.id);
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
        let updated = { ...don, ...payload };
        if (sessionToken && SUPABASE_URL && SUPABASE_ANON_KEY && isUuid(don.id)) {
          const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
          const res = await fetch(`${cleanUrl}/rest/v1/donations?id=eq.${don.id}`, {
            method: 'PATCH',
            headers: buildHeaders(SUPABASE_ANON_KEY, sessionToken, {
              'Content-Type': 'application/json',
              Prefer: 'return=representation'
            }),
            body: JSON.stringify(payload)
          });
          if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.message || 'Não foi possível atualizar a confirmação.');
          }
          const rows = await res.json().catch(() => []);
          if (rows?.[0]) updated = rows[0];
        }
        setDonationsList((prev) => prev.map((item) => (item.id === don.id ? updated : item)));
        notify?.(
          confirm
            ? `Oferta de ${formatCurrency(don.amount, don.currency || 'BRL')} confirmada!`
            : 'Confirmação desfeita.'
        );
      } catch (err) {
        const msg = err?.message || 'Erro ao confirmar oferta.';
        setLoadError(msg);
        notify?.(msg, 'error');
      } finally {
        setBusyId(null);
      }
    };

    const deleteDonation = async (don) => {
      if (!don?.id) return;
      setBusyId(don.id);
      try {
        if (sessionToken && SUPABASE_URL && SUPABASE_ANON_KEY && isUuid(don.id)) {
          const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
          const res = await fetch(`${cleanUrl}/rest/v1/donations?id=eq.${don.id}`, {
            method: 'DELETE',
            headers: buildHeaders(SUPABASE_ANON_KEY, sessionToken)
          });
          if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.message || 'Erro ao remover oferta.');
          }
        }
        setDonationsList((prev) => prev.filter((item) => item.id !== don.id));
        notify?.('Registro de oferta removido.');
      } catch (err) {
        notify?.(err?.message || 'Erro ao remover oferta.', 'error');
      } finally {
        setBusyId(null);
      }
    };

    const handlePrintReport = () => {
      if (!filteredDonations.length) {
        notify?.('Não há ofertas no filtro atual para exportar.', 'error');
        return;
      }
      window.print();
    };

    return (
      <div className="bg-white rounded-2xl border border-[#C5C29F]/70 p-6 shadow-sm space-y-6">
        <div className="flex flex-wrap justify-between items-start gap-4">
          <div className="space-y-1">
            <h2 className="text-base font-extrabold text-[#3F3E20]">Relatório de Ofertas</h2>
            <p className="text-xs text-[#3F3E20]/70">
              Somente ofertas <strong>Confirmadas</strong> entram na contabilização oficial.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={refreshDonations}
              disabled={refreshing}
              className="px-3.5 py-2 rounded-xl border border-[#C5C29F] bg-[#F6F5EB] hover:bg-[#C5C29F]/30 text-[#3F3E20] text-xs font-bold flex items-center space-x-1.5 transition disabled:opacity-60"
            >
              <ArrowLeft className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              <span>{refreshing ? 'Atualizando...' : 'Atualizar'}</span>
            </button>
            <button
              type="button"
              onClick={handlePrintReport}
              disabled={!filteredDonations.length}
              className="px-4 py-2 rounded-xl bg-[#BE4A01] hover:bg-[#9E3B00] text-white text-xs font-bold flex items-center space-x-1.5 shadow transition disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              <span>Exportar / Imprimir</span>
            </button>
          </div>
        </div>

        {loadError && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-center justify-between gap-3">
            <span>{loadError}</span>
            <button type="button" onClick={() => setLoadError('')} aria-label="Fechar aviso">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="grid sm:grid-cols-3 gap-4">
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 space-y-1">
            <p className="text-[10px] uppercase font-extrabold tracking-wider text-emerald-800">
              Total Confirmado
            </p>
            <p className="text-2xl font-extrabold text-emerald-900">{summary.confirmedLabels[0]}</p>
            <p className="text-[11px] font-bold text-emerald-700">
              {summary.confirmedCount} {summary.confirmedCount === 1 ? 'oferta confirmada' : 'ofertas confirmadas'}
            </p>
          </div>
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-1">
            <p className="text-[10px] uppercase font-extrabold tracking-wider text-amber-800">
              Pendentes
            </p>
            <p className="text-2xl font-extrabold text-amber-900">{summary.pendingLabels[0]}</p>
            <p className="text-[11px] font-bold text-amber-700">
              {summary.pendingCount} aguardando confirmação
            </p>
          </div>
          <div className="bg-[#3F3E20] text-[#F6F5EB] rounded-2xl p-4 space-y-1">
            <p className="text-[10px] uppercase font-extrabold tracking-wider text-[#C5C29F]">
              Registros no Filtro
            </p>
            <p className="text-2xl font-extrabold">{summary.totalCount}</p>
            <p className="text-[11px] text-[#C5C29F]/90">Apenas confirmadas somam</p>
          </div>
        </div>

        <div className="bg-[#F6F5EB] rounded-2xl border border-[#C5C29F]/60 p-4 grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#3F3E20]/40 absolute left-3 top-2.5" />
            <input
              type="text"
              value={donationSearch}
              onChange={(e) => setDonationSearch(e.target.value)}
              placeholder="Buscar apoiador ou e-mail..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-[#C5C29F] bg-white"
            />
          </div>
          <select
            value={donationFilterYear}
            onChange={(e) => setDonationFilterYear(e.target.value)}
            className="w-full px-3 py-2 text-xs font-bold rounded-xl border border-[#C5C29F] bg-white"
          >
            <option value="all">Todos os anos</option>
            {availableDonationYears.map((yr) => (
              <option key={yr} value={String(yr)}>Ano: {yr}</option>
            ))}
          </select>
          <select
            value={donationFilterMonth}
            onChange={(e) => setDonationFilterMonth(e.target.value)}
            className="w-full px-3 py-2 text-xs font-bold rounded-xl border border-[#C5C29F] bg-white"
          >
            <option value="all">Todos os meses</option>
            {[
              'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
              'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
            ].map((label, idx) => (
              <option key={label} value={String(idx + 1)}>{label}</option>
            ))}
          </select>
          <select
            value={donationFilterStatus}
            onChange={(e) => setDonationFilterStatus(e.target.value)}
            className="w-full px-3 py-2 text-xs font-bold rounded-xl border border-[#C5C29F] bg-white"
          >
            <option value="all">Status: Todas</option>
            <option value="confirmed">Confirmadas</option>
            <option value="pending">Pendentes</option>
          </select>
          <div className="flex gap-2">
            <select
              value={donationSort}
              onChange={(e) => setDonationSort(e.target.value)}
              className="w-full px-3 py-2 text-xs font-bold rounded-xl border border-[#C5C29F] bg-white"
            >
              <option value="date_desc">Mais recentes</option>
              <option value="date_asc">Mais antigas</option>
              <option value="amount_desc">Maior valor</option>
              <option value="amount_asc">Menor valor</option>
              <option value="name_asc">Apoiador A–Z</option>
              <option value="status_pending">Pendentes primeiro</option>
            </select>
            <button
              type="button"
              onClick={handleResetDonationFilters}
              className="px-2.5 py-2 rounded-xl border border-[#C5C29F] bg-white text-xs font-bold text-[#BE4A01]"
              title="Limpar filtros"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#C5C29F]/60 text-[#3F3E20]/70 uppercase text-[10px]">
                <th className="py-3 px-3">Apoiador</th>
                <th className="py-3 px-3">E-mail</th>
                <th className="py-3 px-3">Data</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3 text-right">Valor</th>
                <th className="py-3 px-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#C5C29F]/30">
              {filteredDonations.map((don) => {
                const confirmed = isConfirmed(don);
                const busy = busyId === don.id;
                return (
                  <tr key={don.id} className={confirmed ? 'hover:bg-[#F6F5EB]/60' : 'bg-amber-50/35'}>
                    <td className="py-3 px-3 font-bold text-[#3F3E20]">{don.donor_name || 'Apoiador Anônimo'}</td>
                    <td className="py-3 px-3 text-[#3F3E20]/70">{don.donor_email || '—'}</td>
                    <td className="py-3 px-3 text-[#3F3E20]/75 whitespace-nowrap">{formatDateShort(don.created_at)}</td>
                    <td className="py-3 px-3">
                      <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${confirmed ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                        {confirmed ? 'Confirmada' : 'Pendente'}
                      </span>
                      {confirmed && don.confirmed_at && (
                        <p className="text-[10px] text-[#3F3E20]/55 mt-0.5">em {formatDateCompact(don.confirmed_at)}</p>
                      )}
                    </td>
                    <td className={`py-3 px-3 text-right font-extrabold whitespace-nowrap ${confirmed ? 'text-[#3F3E20]' : 'text-[#3F3E20]/50 italic'}`}>
                      {formatCurrency(don.amount, don.currency || 'BRL')}
                    </td>
                    <td className="py-3 px-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => toggleConfirmation(don, !confirmed)}
                          className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 ${confirmed
                              ? 'border border-[#C5C29F] bg-white text-[#3F3E20]'
                              : 'bg-[#777D45] text-white'
                            }`}
                        >
                          <CheckCircle className="w-3.5 h-3.5" />
                          <span>{confirmed ? 'Desfazer' : 'Confirmar'}</span>
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            setConfirmDialog({
                              title: 'Excluir registro de oferta?',
                              message: `Remover ${formatCurrency(don.amount, don.currency || 'BRL')} de ${don.donor_name || 'Apoiador Anônimo'}?`,
                              onConfirm: () => deleteDonation(don)
                            })
                          }
                          className="p-1.5 rounded-lg border border-[#C5C29F] hover:bg-red-50 hover:text-red-600 text-[#3F3E20]/70"
                          title="Excluir"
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
                  <td colSpan={6} className="py-10 text-center text-[#3F3E20]/60">
                    Nenhuma oferta encontrada para os filtros selecionados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {confirmDialog && (
          <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-sm rounded-2xl border border-[#C5C29F] p-6 space-y-4">
              <h3 className="text-base font-extrabold text-[#3F3E20]">{confirmDialog.title}</h3>
              <p className="text-xs text-[#3F3E20]/80">{confirmDialog.message}</p>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmDialog(null)}
                  className="px-4 py-2 rounded-xl border border-[#C5C29F] text-xs font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const fn = confirmDialog.onConfirm;
                    setConfirmDialog(null);
                    fn?.();
                  }}
                  className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-bold"
                >
                  Excluir
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };
  // --------------------------------------------------------------------------
  // CÁLCULOS DERIVADOS (PROGRESSO POR MÓDULO, FILTROS E PERFIL)
  const availableDonationYears = useMemo(() => {
    const yearSet = new Set([new Date().getFullYear()]);
    donationsList.forEach((don) => {
      const { year } = getDonationDateParts(don.created_at);
      if (year) yearSet.add(year);
    });
    return Array.from(yearSet).sort((a, b) => b - a);
  }, [donationsList]);

  const globalPendingDonationsCount = useMemo(
    () => donationsList.filter((don) => !isDonationConfirmed(don)).length,
    [donationsList]
  );

  const filteredDonations = useMemo(() => {
    const q = donationSearch.trim().toLowerCase();
    const filtered = donationsList.filter((don) => {
      const { year, month } = getDonationDateParts(don.created_at);
      if (donationFilterYear !== 'all' && String(year) !== donationFilterYear) {
        return false;
      }
      if (donationFilterMonth !== 'all' && String(month) !== donationFilterMonth) {
        return false;
      }
      const confirmed = isDonationConfirmed(don);
      if (donationFilterStatus === 'confirmed' && !confirmed) return false;
      if (donationFilterStatus === 'pending' && confirmed) return false;
      if (q) {
        const nameMatch = (don.donor_name || '').toLowerCase().includes(q);
        const emailMatch = (don.donor_email || '').toLowerCase().includes(q);
        if (!nameMatch && !emailMatch) return false;
      }
      return true;
    });

    return filtered.slice().sort((a, b) => {
      const aDate = getDonationDateParts(a.created_at).timestamp;
      const bDate = getDonationDateParts(b.created_at).timestamp;
      const aAmount = Number(a.amount || 0);
      const bAmount = Number(b.amount || 0);
      const aName = (a.donor_name || 'Apoiador Anônimo').trim();
      const bName = (b.donor_name || 'Apoiador Anônimo').trim();
      const aConfirmed = isDonationConfirmed(a);
      const bConfirmed = isDonationConfirmed(b);

      switch (donationSort) {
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
          return Number(aConfirmed) - Number(bConfirmed) || bDate - aDate;
        case 'status_confirmed':
          return Number(bConfirmed) - Number(aConfirmed) || bDate - aDate;
        case 'date_desc':
        default:
          return bDate - aDate;
      }
    });
  }, [
    donationsList,
    donationFilterYear,
    donationFilterMonth,
    donationFilterStatus,
    donationSearch,
    donationSort
  ]);

  // Somente ofertas confirmadas entram na contabilização oficial
  const donationSummary = useMemo(() => {
    let confirmedTotal = 0;
    let confirmedCount = 0;
    let pendingTotal = 0;
    let pendingCount = 0;

    filteredDonations.forEach((don) => {
      const amount = Number(don.amount || 0);
      if (isDonationConfirmed(don)) {
        confirmedTotal += amount;
        confirmedCount += 1;
      } else {
        pendingTotal += amount;
        pendingCount += 1;
      }
    });

    return {
      confirmedTotal,
      confirmedCount,
      pendingTotal,
      pendingCount,
      totalCount: filteredDonations.length
    };
  }, [filteredDonations]);

  const hasActiveDonationFilters = Boolean(
    donationFilterYear !== 'all' ||
    donationFilterMonth !== 'all' ||
    donationFilterStatus !== 'all' ||
    donationSearch.trim()
  );

  const handleExportDonationsPdf = () => {
    if (filteredDonations.length === 0) {
      notify('Não há ofertas no filtro atual para exportar.', 'error');
      return;
    }

    try {
      const selectedMonthObj = MONTH_OPTIONS.find((m) => m.value === donationFilterMonth);
      let periodLabel = 'Todos os períodos';
      if (selectedMonthObj && donationFilterYear !== 'all') {
        periodLabel = `${selectedMonthObj.label} de ${donationFilterYear}`;
      } else if (selectedMonthObj) {
        periodLabel = `Mês de ${selectedMonthObj.label} (todos os anos)`;
      } else if (donationFilterYear !== 'all') {
        periodLabel = `Ano de ${donationFilterYear}`;
      }

      const statusLabelMap = {
        all: 'Todas (confirmadas e pendentes)',
        confirmed: 'Somente confirmadas',
        pending: 'Somente pendentes'
      };
      const sortLabel =
        DONATION_SORT_OPTIONS.find((opt) => opt.value === donationSort)?.label ||
        'Data: Mais recentes';

      const fileParts = ['relatorio-ofertas-obt'];
      if (donationFilterYear !== 'all') fileParts.push(donationFilterYear);
      if (donationFilterMonth !== 'all') {
        fileParts.push(String(donationFilterMonth).padStart(2, '0'));
      }
      if (donationFilterYear === 'all' && donationFilterMonth === 'all') {
        fileParts.push('todos');
      }

      generateDonationsReportPdf({
        donations: filteredDonations,
        periodLabel,
        statusLabel: statusLabelMap[donationFilterStatus] || 'Todas',
        sortLabel,
        searchTerm: donationSearch.trim(),
        summary: donationSummary,
        fileName: `${fileParts.join('-')}.pdf`
      });

      notify('Relatório PDF exportado com sucesso!');
    } catch (err) {
      notify(err?.message || 'Erro ao gerar arquivo PDF.', 'error');
    }
  };

  const openModuleClassroom = (mod) => {
    setSelectedModuleId(mod.id);
    const modLessons = lessons
      .filter((l) => l.module_id === mod.id && l.is_published !== false)
      .sort((a, b) => (a.order_index || 0) - (b.order_index || 0));
    setSelectedLessonId(modLessons[0]?.id || null);
    setLessonTab('qa');
    setShowCordelLyrics(false);
    setLmsScreen('classroom');
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Tela de carregamento durante validação do link de e-mail
  if (isVerifyingAuthCallback) {
    return (
      <div className="min-h-screen bg-[#F6F5EB] flex flex-col items-center justify-center p-6 text-center space-y-5">
        <ObtLogo />
        <div className="w-8 h-8 border-4 border-[#BE4A01] border-t-transparent rounded-full animate-spin" />
        <p className="text-sm font-bold text-[#3F3E20]">{t.verifying_email}</p>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen flex flex-col bg-[#F6F5EB] text-[#0A0703] overflow-x-hidden selection:bg-[#BE4A01] selection:text-white"
      style={{ fontFamily: "'Montserrat', sans-serif" }}
    >
      {/* Lista compartilhada de países para autocomplete */}
      <datalist id="obt-countries-list">
        {COMMON_COUNTRIES.map((countryName) => (
          <option key={countryName} value={countryName} />
        ))}
      </datalist>

      {/* BARRA SUPERIOR DE CONTROLE — EXCLUSIVA PARA ADMINISTRADORES */}
      {currentUser?.role === 'admin' && (
        <div className="bg-[#3F3E20] text-[#F6F5EB] text-xs px-4 py-2 sticky top-0 z-50 border-b border-[#C5C29F]/30 shadow-md">
          <div className="max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-2">
            <div className="flex items-center space-x-2">
              <Shield className="w-4 h-4 text-[#BE4A01]" />
              <span className="font-bold uppercase tracking-wider text-[#C5C29F]">
                Admin OBT
              </span>
              <span className="hidden sm:inline text-[#F6F5EB]/70">
                | {isConnectedLive ? 'Supabase Ao Vivo' : 'Modo Local'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                onClick={() => setActiveView('landing')}
                className={`px-3 py-1 rounded-lg font-bold transition ${activeView === 'landing'
                    ? 'bg-[#BE4A01] text-white'
                    : 'bg-black/25 text-[#C5C29F] hover:text-white'
                  }`}
              >
                {t.btn_public_site}
              </button>
              <button
                onClick={() => {
                  setActiveView('lms');
                  setLmsScreen('dashboard');
                }}
                className={`px-3 py-1 rounded-lg font-bold transition ${activeView === 'lms'
                    ? 'bg-[#BE4A01] text-white'
                    : 'bg-black/25 text-[#C5C29F] hover:text-white'
                  }`}
              >
                {t.btn_enter_lms}
              </button>
              <button
                onClick={() => setActiveView('admin')}
                className={`px-3 py-1 rounded-lg font-bold transition flex items-center space-x-1.5 ${activeView === 'admin'
                    ? 'bg-[#BE4A01] text-white'
                    : 'bg-black/25 text-[#C5C29F] hover:text-white'
                  }`}
              >
                <span>{t.btn_admin_panel}</span>
                {pendingUsersCount > 0 && (
                  <span className="bg-amber-400 text-[#3F3E20] px-1.5 py-0.2 rounded-full text-[10px] font-extrabold">
                    {pendingUsersCount}
                  </span>
                )}
              </button>
              <button
                onClick={openProfileModal}
                className="inline-flex items-center space-x-2 text-xs font-bold text-[#3F3E20] hover:text-[#BE4A01] px-2.5 py-1 rounded-lg border border-[#C5C29F]/60 bg-[#F6F5EB] transition ml-1"
                title={t.profile_btn}
              >
                <UserAvatar
                  src={currentUser.avatar_url}
                  name={currentUser.full_name}
                  size="sm"
                  className="w-6 h-6 text-[10px]"
                />
                <span className="hidden sm:inline">{t.profile_btn}</span>
              </button>
              <button
                onClick={handleLogout}
                className="inline-flex items-center space-x-1 text-xs font-bold text-[#3F3E20]/80 hover:text-[#BE4A01] px-2.5 py-1 rounded-lg border border-[#C5C29F]/60 bg-[#F6F5EB] transition"
                title={t.btn_logout}
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* VISÃO 1: LANDING PAGE PÚBLICA                                     */}
      {/* ================================================================= */}
      {activeView === 'landing' && (
        <div className="flex-1 flex flex-col">
          <header
            className={`border-b border-[#C5C29F]/50 bg-[#F6F5EB]/95 backdrop-blur sticky z-40 ${currentUser?.role === 'admin' ? 'top-[42px]' : 'top-0'
              }`}
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex justify-between items-center gap-4">
              <a href="#top" className="shrink-0">
                <ObtLogo />
              </a>

              <nav className="hidden lg:flex space-x-7 text-xs font-bold uppercase tracking-wider text-[#3F3E20]/90">
                <a href="#sobre-shema" className="hover:text-[#BE4A01] transition">
                  {t.nav_shema}
                </a>
                <a href="#trilha" className="hover:text-[#BE4A01] transition">
                  {t.nav_modules}
                </a>
                <a href="#noticias" className="hover:text-[#BE4A01] transition">
                  {t.nav_news}
                </a>
                <a
                  href="#ofertar"
                  className="hover:text-[#BE4A01] transition text-[#BE4A01] flex items-center"
                >
                  <Heart className="w-3.5 h-3.5 mr-1 fill-[#BE4A01]" />
                  {t.nav_donate}
                </a>
              </nav>

              <div className="flex items-center space-x-2.5">
                <div className="flex items-center bg-[#3F3E20]/10 rounded-lg p-1 border border-[#C5C29F]/60">
                  <button
                    onClick={() => setLang('pt')}
                    className={`px-2 py-0.5 rounded text-[11px] font-extrabold transition ${lang === 'pt' ? 'bg-[#3F3E20] text-[#F6F5EB]' : 'text-[#3F3E20]'
                      }`}
                  >
                    PT
                  </button>
                  <button
                    onClick={() => setLang('en')}
                    className={`px-2 py-0.5 rounded text-[11px] font-extrabold transition ${lang === 'en' ? 'bg-[#3F3E20] text-[#F6F5EB]' : 'text-[#3F3E20]'
                      }`}
                  >
                    EN
                  </button>
                </div>

                <button
                  onClick={handleEnterPortal}
                  className="bg-[#BE4A01] hover:bg-[#9E3B00] text-white px-4 sm:px-5 py-2.5 rounded-xl text-xs font-bold transition shadow-md flex items-center space-x-2"
                >
                  <span>{currentUser ? t.btn_enter_lms : t.btn_access}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </header>

          {/* Hero */}
          <section
            id="top"
            className="py-16 lg:py-24 bg-gradient-to-b from-[#F6F5EB] via-[#F6F5EB] to-[#C5C29F]/25"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid lg:grid-cols-12 gap-12 items-center">
                <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
                  <p
                    className="italic text-2xl sm:text-3xl text-[#BE4A01] font-semibold"
                    style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                  >
                    {t.hero_quote}
                  </p>

                  <div className="inline-flex items-center space-x-2 bg-[#C5C29F]/35 border border-[#C5C29F] text-[#3F3E20] px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider">
                    <Mic className="w-4 h-4 text-[#BE4A01]" />
                    <span>{t.hero_badge}</span>
                  </div>

                  <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#3F3E20] leading-[1.18]">
                    {t.hero_title}
                  </h1>

                  <p
                    className="text-base sm:text-lg text-[#3F3E20]/80 max-w-2xl mx-auto lg:mx-0 leading-relaxed"
                    style={{ fontFamily: "'Merriweather', Georgia, serif" }}
                  >
                    {t.hero_subtitle}
                  </p>

                  <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
                    <button
                      onClick={handleEnterPortal}
                      className="bg-[#BE4A01] hover:bg-[#9E3B00] text-white px-7 py-4 rounded-xl font-bold shadow-lg transition flex items-center justify-center space-x-2.5 text-sm sm:text-base"
                    >
                      <PlayCircle className="w-5 h-5" />
                      <span>{t.hero_cta_start}</span>
                    </button>
                    <a
                      href="#ofertar"
                      className="bg-white hover:bg-[#C5C29F]/25 border border-[#C5C29F] text-[#3F3E20] px-7 py-4 rounded-xl font-bold transition flex items-center justify-center space-x-2 text-sm sm:text-base shadow-sm"
                    >
                      <Heart className="w-4 h-4 text-[#BE4A01]" />
                      <span>{t.hero_cta_donate}</span>
                    </a>
                  </div>

                  <div className="pt-6 grid grid-cols-3 gap-4 border-t border-[#C5C29F]/50 text-center lg:text-left">
                    <div>
                      <p className="text-2xl font-extrabold text-[#BE4A01]">
                        {publicModules.length}
                      </p>
                      <p className="text-xs font-bold text-[#3F3E20]/70 mt-0.5">{t.stat_1}</p>
                    </div>
                    <div>
                      <p className="text-2xl font-extrabold text-[#777D45]">Cordel</p>
                      <p className="text-xs font-bold text-[#3F3E20]/70 mt-0.5">{t.stat_2}</p>
                    </div>
                    <div>
                      <p className="text-2xl font-extrabold text-[#89AAA3]">SHEMA</p>
                      <p className="text-xs font-bold text-[#3F3E20]/70 mt-0.5">{t.stat_3}</p>
                    </div>
                  </div>
                </div>

                {/* Card Aplicativo SHEMA — Oral Collector */}
                <div className="lg:col-span-5">
                  <div className="bg-white p-6 rounded-2xl shadow-xl border border-[#C5C29F]/70 space-y-4">
                    <div className="flex items-center justify-between border-b border-[#C5C29F]/40 pb-3">
                      <div className="flex items-center space-x-2">
                        <span className="w-3 h-3 rounded-full bg-[#BE4A01]" />
                        <span className="font-bold text-xs text-[#3F3E20] uppercase tracking-wider">
                          {t.app_card_title}
                        </span>
                      </div>
                      <span className="bg-[#89AAA3]/30 text-[#3F3E20] text-[10px] font-bold px-2 py-0.5 rounded">
                        {t.app_card_badge}
                      </span>
                    </div>

                    <div className="p-4 bg-[#F6F5EB] rounded-xl border border-[#C5C29F]/40 space-y-3">
                      <p
                        className="text-xs text-[#3F3E20]/85 leading-relaxed"
                        style={{ fontFamily: "'Merriweather', Georgia, serif" }}
                      >
                        {t.app_card_desc}
                      </p>
                      <div className="grid grid-cols-2 gap-2.5">
                        <a
                          href={ORAL_COLLECTOR_ANDROID_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-[#3F3E20] hover:bg-[#BE4A01] text-[#F6F5EB] px-3 py-2.5 rounded-xl text-[11px] font-bold transition flex items-center justify-center space-x-1.5"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>{t.app_download_android}</span>
                        </a>
                        <a
                          href={ORAL_COLLECTOR_IOS_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-[#89AAA3] hover:bg-[#3F3E20] hover:text-white text-[#3F3E20] px-3 py-2.5 rounded-xl text-[11px] font-bold transition flex items-center justify-center space-x-1.5"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>{t.app_download_ios}</span>
                        </a>
                      </div>
                    </div>

                    <div className="p-4 bg-[#3F3E20] text-[#F6F5EB] rounded-xl flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <Music className="w-6 h-6 text-[#C5C29F]" />
                        <div>
                          <h4 className="text-xs font-bold">{t.cordel_card_title}</h4>
                          <p className="text-[10px] text-[#C5C29F]">{t.cordel_card_sub}</p>
                        </div>
                      </div>
                      <button
                        onClick={handleEnterPortal}
                        className="bg-[#BE4A01] hover:bg-[#9E3B00] text-white p-2 rounded-lg transition"
                        aria-label={t.hero_cta_start}
                      >
                        <Play className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Sobre o SHEMA (Base Principal) */}
          <section id="sobre-shema" className="py-20 bg-[#F6F5EB]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-12 items-center">
              <div className="space-y-5">
                <span className="text-xs font-bold uppercase tracking-widest text-[#BE4A01] block">
                  {t.shema_tag}
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-[#3F3E20]">
                  {t.shema_title}
                </h2>
                <p
                  className="text-[#3F3E20]/80 text-sm sm:text-base leading-relaxed"
                  style={{ fontFamily: "'Merriweather', Georgia, serif" }}
                >
                  {t.shema_desc}
                </p>

                <div className="space-y-3">
                  <div className="p-4 bg-white rounded-xl border border-[#C5C29F]/60">
                    <h4 className="font-bold text-[#3F3E20] text-sm flex items-center">
                      <Mic className="w-4 h-4 mr-2 text-[#BE4A01]" />
                      {t.obt_model_title}
                    </h4>
                    <p
                      className="text-xs text-[#3F3E20]/75 mt-1"
                      style={{ fontFamily: "'Merriweather', Georgia, serif" }}
                    >
                      {t.obt_model_desc}
                    </p>
                  </div>
                  <div className="p-4 bg-white rounded-xl border border-[#C5C29F]/60">
                    <h4 className="font-bold text-[#3F3E20] text-sm flex items-center">
                      <Layers className="w-4 h-4 mr-2 text-[#89AAA3]" />
                      {t.omt_model_title}
                    </h4>
                    <p
                      className="text-xs text-[#3F3E20]/75 mt-1"
                      style={{ fontFamily: "'Merriweather', Georgia, serif" }}
                    >
                      {t.omt_model_desc}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-[#3F3E20] text-[#F6F5EB] p-8 rounded-2xl shadow-xl space-y-6">
                <h3 className="text-xl font-bold text-[#C5C29F] border-b border-[#C5C29F]/30 pb-3">
                  {t.tripe_title}
                </h3>
                <div className="space-y-4">
                  <div className="flex items-start space-x-3">
                    <span className="w-6 h-6 rounded-full bg-[#BE4A01] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      1
                    </span>
                    <div>
                      <h4 className="font-bold text-sm">{t.tripe_1_t}</h4>
                      <p className="text-xs text-[#C5C29F]/90 mt-1">{t.tripe_1_d}</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <span className="w-6 h-6 rounded-full bg-[#89AAA3] text-[#3F3E20] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      2
                    </span>
                    <div className="space-y-2">
                      <h4 className="font-bold text-sm">{t.tripe_2_t}</h4>
                      <p className="text-xs text-[#C5C29F]/90">{t.tripe_2_d}</p>
                      <div className="flex flex-wrap gap-2">
                        <a
                          href={ORAL_COLLECTOR_ANDROID_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[11px] font-bold bg-[#F6F5EB] text-[#3F3E20] hover:bg-[#BE4A01] hover:text-white px-3 py-1.5 rounded-lg transition inline-flex items-center space-x-1"
                        >
                          <Download className="w-3 h-3" />
                          <span>Android</span>
                        </a>
                        <a
                          href={ORAL_COLLECTOR_IOS_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[11px] font-bold bg-[#89AAA3] text-[#3F3E20] hover:bg-white px-3 py-1.5 rounded-lg transition inline-flex items-center space-x-1"
                        >
                          <ExternalLink className="w-3 h-3" />
                          <span>iPhone</span>
                        </a>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <span className="w-6 h-6 rounded-full bg-[#777D45] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      3
                    </span>
                    <div>
                      <h4 className="font-bold text-sm">{t.tripe_3_t}</h4>
                      <p className="text-xs text-[#C5C29F]/90 mt-1">{t.tripe_3_d}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Módulos */}
          <section id="trilha" className="py-20 bg-[#C5C29F]/20 border-t border-[#C5C29F]/40">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center max-w-3xl mx-auto mb-12 space-y-2">
                <span className="text-xs font-bold uppercase tracking-widest text-[#BE4A01] block">
                  {t.modules_tag}
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-[#3F3E20]">
                  {t.modules_title}
                </h2>
                <p
                  className="text-[#3F3E20]/80 text-sm sm:text-base"
                  style={{ fontFamily: "'Merriweather', Georgia, serif" }}
                >
                  {t.modules_desc}
                </p>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {publicModules.map((mod) => (
                  <button
                    key={mod.id}
                    onClick={() => {
                      if (!currentUser) {
                        openAuth('login');
                      } else if (!isUserApproved(currentUser)) {
                        setActiveView('pending');
                      } else {
                        setActiveView('lms');
                        openModuleClassroom(mod);
                      }
                    }}
                    className="text-left bg-white p-6 rounded-2xl border border-[#C5C29F]/60 shadow-sm hover:shadow-md hover:border-[#BE4A01] transition flex flex-col justify-between gap-4 group"
                  >
                    <div>
                      <span className="text-[11px] font-extrabold text-[#BE4A01] uppercase tracking-wider">
                        {lang === 'pt'
                          ? `Módulo ${String(mod.order_index || 1).padStart(2, '0')}`
                          : `Module ${String(mod.order_index || 1).padStart(2, '0')}`}
                      </span>
                      <h3 className="font-bold text-[#3F3E20] text-base mt-1 group-hover:text-[#BE4A01] transition">
                        {lang === 'pt' ? mod.title_pt : mod.title_en || mod.title_pt}
                      </h3>
                      <p
                        className="text-xs text-[#3F3E20]/75 mt-2 leading-relaxed"
                        style={{ fontFamily: "'Merriweather', Georgia, serif" }}
                      >
                        {lang === 'pt'
                          ? mod.description_pt
                          : mod.description_en || mod.description_pt}
                      </p>
                    </div>
                    <div className="flex items-center text-xs font-bold text-[#BE4A01]">
                      <span>{t.modules_card_cta}</span>
                      <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Notícias Dinâmicas */}
          <section id="noticias" className="py-20 bg-[#F6F5EB]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col sm:flex-row justify-between items-center mb-12 gap-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-[#BE4A01] block">
                    {t.news_tag}
                  </span>
                  <h2 className="text-3xl font-extrabold text-[#3F3E20]">{t.news_title}</h2>
                </div>
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-bold text-[#BE4A01] hover:underline flex items-center space-x-1.5"
                >
                  <InstagramIcon className="w-4 h-4" />
                  <span>
                    {t.news_follow} {INSTAGRAM_HANDLE}
                  </span>
                </a>
              </div>

              {publicNews.length === 0 ? (
                <div className="bg-white rounded-2xl border border-[#C5C29F]/60 p-10 text-center text-sm text-[#3F3E20]/70">
                  {t.news_empty}
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {publicNews.map((item) => {
                    const badgeCls = BADGE_COLOR_CLASSES[item.badge_color] || BADGE_COLOR_CLASSES.telha;
                    const title = lang === 'pt' ? item.title_pt : item.title_en || item.title_pt;
                    const summary =
                      lang === 'pt' ? item.summary_pt : item.summary_en || item.summary_pt;
                    const category =
                      lang === 'pt' ? item.category_pt : item.category_en || item.category_pt;
                    return (
                      <article
                        key={item.id}
                        className="bg-white rounded-2xl border border-[#C5C29F]/60 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col"
                      >
                        <div className="h-44 bg-[#3F3E20] relative overflow-hidden">
                          {item.image_url ? (
                            <img
                              src={item.image_url}
                              alt={title}
                              className="w-full h-full object-cover opacity-90"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-[#C5C29F]/60">
                              <Newspaper className="w-10 h-10" />
                            </div>
                          )}
                          <span
                            className={`absolute top-3 right-3 text-[10px] font-bold px-2.5 py-0.5 rounded-full ${badgeCls}`}
                          >
                            {category}
                          </span>
                        </div>
                        <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                          <div className="space-y-1.5">
                            <h3 className="font-bold text-sm text-[#3F3E20]">{title}</h3>
                            <p
                              className="text-xs text-[#3F3E20]/75 leading-relaxed"
                              style={{ fontFamily: "'Merriweather', Georgia, serif" }}
                            >
                              {summary}
                            </p>
                          </div>
                          {item.external_url && (
                            <a
                              href={item.external_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center space-x-1 text-xs font-bold text-[#BE4A01] hover:underline"
                            >
                              <span>{t.news_read_more}</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </section>

          {/* Ofertas */}
          <section id="ofertar" className="py-20 bg-[#3F3E20] text-[#F6F5EB]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-6 space-y-4">
                <span className="text-xs font-bold uppercase tracking-widest text-[#C5C29F] block">
                  {t.donate_tag}
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
                  {t.donate_title}
                </h2>
                <p
                  className="text-[#C5C29F]/90 text-sm leading-relaxed"
                  style={{ fontFamily: "'Merriweather', Georgia, serif" }}
                >
                  {t.donate_desc}
                </p>
                <div className="pt-2 space-y-2 text-xs text-[#C5C29F]">
                  <p className="flex items-center">
                    <Check className="w-4 h-4 mr-2 text-[#BE4A01]" />
                    Chave PIX oficial: <strong className="ml-1 text-white">{PIX_KEY}</strong>
                  </p>
                  <button
                    type="button"
                    onClick={handleCopyPix}
                    className="inline-flex items-center space-x-1.5 bg-[#F6F5EB]/10 hover:bg-[#F6F5EB]/20 border border-[#C5C29F]/40 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition"
                  >
                    <QrCode className="w-3.5 h-3.5 text-[#BE4A01]" />
                    <span>{t.donate_copy_pix}</span>
                  </button>
                </div>
              </div>

              <div className="lg:col-span-6">
                <form
                  onSubmit={handleSubmitDonation}
                  className="bg-white text-[#3F3E20] p-6 sm:p-8 rounded-2xl shadow-2xl border border-[#C5C29F]/60 space-y-5"
                >
                  <h3 className="text-xl font-bold border-b border-[#C5C29F]/40 pb-3">
                    {t.donate_card_title}
                  </h3>

                  <div className="grid grid-cols-3 gap-3">
                    {[50, 100, 250].map((val) => (
                      <button
                        type="button"
                        key={val}
                        onClick={() => {
                          setOfferAmount(val);
                          setOfferCustom('');
                        }}
                        className={`border-2 py-2.5 rounded-xl font-bold text-sm transition ${!offerCustom && offerAmount === val
                            ? 'border-[#BE4A01] bg-[#BE4A01]/10 text-[#BE4A01]'
                            : 'border-[#C5C29F] hover:border-[#BE4A01]'
                          }`}
                      >
                        R$ {val}
                      </button>
                    ))}
                  </div>

                  <div>
                    <label className="block text-xs font-bold mb-1">{t.donate_custom_label}</label>
                    <input
                      type="number"
                      min="1"
                      step="0.01"
                      value={offerCustom}
                      onChange={(e) => setOfferCustom(e.target.value)}
                      placeholder="Ex.: 150.00"
                      className="w-full p-3 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB] focus:outline-none focus:border-[#BE4A01]"
                    />
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold mb-1">{t.donate_name_label}</label>
                      <input
                        type="text"
                        value={offerDonorName}
                        onChange={(e) => setOfferDonorName(e.target.value)}
                        className="w-full p-3 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB] focus:outline-none focus:border-[#BE4A01]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">{t.donate_email_label}</label>
                      <input
                        type="email"
                        value={offerDonorEmail}
                        onChange={(e) => setOfferDonorEmail(e.target.value)}
                        className="w-full p-3 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB] focus:outline-none focus:border-[#BE4A01]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold mb-1.5">
                      {t.donate_method_label}
                    </label>
                    <div className="grid grid-cols-2 gap-3 text-xs font-bold">
                      <button
                        type="button"
                        onClick={() => setOfferMethod('pix')}
                        className={`p-3 border rounded-xl flex items-center justify-center space-x-2 transition ${offerMethod === 'pix'
                            ? 'border-[#BE4A01] bg-[#BE4A01]/10 text-[#BE4A01]'
                            : 'border-[#C5C29F] bg-[#F6F5EB]'
                          }`}
                      >
                        <QrCode className="w-4 h-4" />
                        <span>PIX</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setOfferMethod('card')}
                        className={`p-3 border rounded-xl flex items-center justify-center space-x-2 transition ${offerMethod === 'card'
                            ? 'border-[#BE4A01] bg-[#BE4A01]/10 text-[#BE4A01]'
                            : 'border-[#C5C29F] bg-[#F6F5EB]'
                          }`}
                      >
                        <CreditCard className="w-4 h-4" />
                        <span>Cartão / Global</span>
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={offerSubmitting}
                    className="w-full py-3.5 bg-[#BE4A01] hover:bg-[#9E3B00] text-white rounded-xl text-xs font-bold uppercase tracking-wider transition shadow-md disabled:opacity-60"
                  >
                    {offerSubmitting ? 'Registrando...' : t.donate_confirm_btn}
                  </button>
                </form>
              </div>
            </div>
          </section>

          {/* Footer */}
          <footer className="bg-[#0A0703] text-[#F6F5EB] py-12 border-t border-[#C5C29F]/20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-6">
              <div className="space-y-2 text-center sm:text-left flex flex-col items-center sm:items-start">
                <ObtLogo dark />
                <p
                  className="italic text-[#C5C29F]/90 text-sm"
                  style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                >
                  {t.footer_copy}
                </p>
                <p className="text-[11px] text-[#C5C29F]/60">{t.footer_sub}</p>
              </div>
              <div className="flex items-center space-x-4">
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#C5C29F] hover:text-white transition inline-flex items-center space-x-1.5 text-xs font-bold"
                >
                  <InstagramIcon className="w-5 h-5" />
                  <span>{INSTAGRAM_HANDLE}</span>
                </a>
                <button
                  onClick={handleEnterPortal}
                  className="bg-[#BE4A01] hover:bg-[#9E3B00] text-white text-xs px-5 py-2.5 rounded-xl font-bold shadow transition"
                >
                  {t.footer_cta}
                </button>
              </div>
            </div>
          </footer>
        </div>
      )}

      {/* ================================================================= */}
      {/* VISÃO 1B: AGUARDANDO APROVAÇÃO DO ADMINISTRADOR                   */}
      {/* ================================================================= */}
      {activeView === 'pending' && (
        <div className="flex-1 flex items-center justify-center p-6">
          {!currentUser ? (
            <div className="flex flex-col items-center space-y-3">
              <div className="w-8 h-8 border-4 border-[#BE4A01] border-t-transparent rounded-full animate-spin" />
              <p className="text-xs font-bold text-[#3F3E20]">Carregando perfil...</p>
            </div>
          ) : (
            <div className="max-w-lg w-full bg-white rounded-3xl border border-[#C5C29F] shadow-xl p-8 text-center space-y-6">
              <div className="flex justify-center">
                <ObtLogo />
              </div>

              <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center border border-amber-200">
                <PendingClockIcon className="w-8 h-8" />
              </div>

              <div className="space-y-2">
                <span className="inline-block px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-[10px] font-extrabold uppercase tracking-wider">
                  {t.pending_badge}
                </span>
                <h1 className="text-2xl font-extrabold text-[#3F3E20]">{t.pending_title}</h1>
                <p
                  className="text-xs text-[#3F3E20]/80 leading-relaxed"
                  style={{ fontFamily: "'Merriweather', Georgia, serif" }}
                >
                  {t.pending_desc}
                </p>
              </div>

              <div className="bg-[#F6F5EB] rounded-2xl border border-[#C5C29F]/60 p-4 text-left text-xs space-y-2">
                <div className="flex items-center space-x-3 pb-2 border-b border-[#C5C29F]/40">
                  <UserAvatar
                    src={currentUser.avatar_url}
                    name={currentUser.full_name}
                    size="md"
                  />
                  <div>
                    <p className="font-bold text-[#3F3E20]">{currentUser.full_name}</p>
                    <p className="text-[11px] text-[#3F3E20]/65">{currentUser.email}</p>
                  </div>
                </div>
                {currentUser.ywam_base && (
                  <div className="flex justify-between gap-2">
                    <span className="font-bold text-[#3F3E20]/70">{t.pending_base_label}:</span>
                    <span className="font-bold text-[#3F3E20]">{currentUser.ywam_base}</span>
                  </div>
                )}
                {currentUser.country && (
                  <div className="flex justify-between gap-2">
                    <span className="font-bold text-[#3F3E20]/70">{t.country_label}:</span>
                    <span className="font-bold text-[#3F3E20]">{currentUser.country}</span>
                  </div>
                )}
                <div className="flex justify-between gap-2 pt-1 border-t border-[#C5C29F]/40">
                  <span className="font-bold text-[#3F3E20]/70">{t.pending_status_label}:</span>
                  <span className="font-bold text-amber-700">{t.pending_badge}</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={handleCheckApprovalStatus}
                  disabled={checkingApproval}
                  className="flex-1 bg-[#BE4A01] hover:bg-[#9E3B00] text-white px-5 py-3 rounded-xl text-xs font-bold flex items-center justify-center space-x-2 shadow-md transition disabled:opacity-60"
                >
                  <SyncRefreshIcon className={`w-4 h-4 ${checkingApproval ? 'animate-spin' : ''}`} />
                  <span>{checkingApproval ? t.pending_checking : t.pending_check_btn}</span>
                </button>
                <button
                  onClick={openProfileModal}
                  className="px-5 py-3 rounded-xl border border-[#C5C29F] bg-white hover:bg-[#F6F5EB] text-[#3F3E20] text-xs font-bold transition"
                >
                  {hasIncompleteProfile ? t.profile_complete_btn : t.profile_btn}
                </button>
              </div>

              <div className="flex justify-center space-x-6 pt-2 text-xs font-bold text-[#3F3E20]/70">
                <button
                  onClick={() => setActiveView('landing')}
                  className="hover:text-[#BE4A01] transition"
                >
                  {t.lms_back_site}
                </button>
                <button
                  onClick={handleLogout}
                  className="hover:text-[#BE4A01] transition inline-flex items-center space-x-1"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{t.btn_logout}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ================================================================= */}
      {/* VISÃO 2A: DASHBOARD DE MÓDULOS (ÁREA LOGADA)                      */}
      {/* ================================================================= */}
      {activeView === 'lms' && lmsScreen === 'dashboard' && currentUser && (
        <div className="flex-1 flex flex-col">
          <header
            className={`bg-white border-b border-[#C5C29F]/60 px-4 lg:px-8 py-3.5 sticky z-40 shadow-sm ${currentUser.role === 'admin' ? 'top-[42px]' : 'top-0'
              }`}
          >
            <div className="max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-4">
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => setActiveView('landing')}
                  className="text-[#3F3E20] hover:text-[#BE4A01] text-xs font-bold flex items-center bg-[#F6F5EB] px-3 py-1.5 rounded-lg border border-[#C5C29F]/60 transition"
                >
                  <ArrowLeft className="w-3.5 h-3.5 mr-1" />
                  <span className="hidden sm:inline">{t.lms_back_site}</span>
                </button>
                <ObtLogo compact />
              </div>

              <div className="flex items-center space-x-3">
                <div className="flex items-center bg-[#3F3E20]/10 rounded-lg p-1 border border-[#C5C29F]/60">
                  <button
                    onClick={() => setLang('pt')}
                    className={`px-2 py-0.5 rounded text-xs font-extrabold transition ${lang === 'pt' ? 'bg-[#3F3E20] text-[#F6F5EB]' : 'text-[#3F3E20]'
                      }`}
                  >
                    PT
                  </button>
                  <button
                    onClick={() => setLang('en')}
                    className={`px-2 py-0.5 rounded text-xs font-extrabold transition ${lang === 'en' ? 'bg-[#3F3E20] text-[#F6F5EB]' : 'text-[#3F3E20]'
                      }`}
                  >
                    EN
                  </button>
                </div>

                <div className="flex items-center space-x-2.5 border-l border-[#C5C29F]/60 pl-3">
                  <button
                    onClick={openProfileModal}
                    className="flex items-center space-x-2.5 text-left rounded-xl px-1.5 py-1 hover:bg-[#F6F5EB] transition group"
                    title={t.profile_btn}
                  >
                    <UserAvatar
                      src={currentUser.avatar_url}
                      name={currentUser.full_name}
                      size="md"
                    />
                    <div className="hidden sm:block text-left text-xs">
                      <p className="font-bold text-[#3F3E20] leading-tight group-hover:text-[#BE4A01] transition">
                        {currentUser.full_name}
                      </p>
                      <p className="text-[10px] font-bold uppercase text-[#777D45]">
                        {getRoleLabel(currentUser.role, lang)}
                      </p>
                    </div>
                  </button>
                  <button
                    onClick={handleLogout}
                    className="p-2 rounded-lg text-[#3F3E20]/70 hover:text-[#BE4A01] hover:bg-[#F6F5EB] transition"
                    title={t.btn_logout}
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </header>

          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div className="space-y-1">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#3F3E20]">
                  {t.lms_dashboard_title}
                </h1>
                <p
                  className="text-xs sm:text-sm text-[#3F3E20]/75"
                  style={{ fontFamily: "'Merriweather', Georgia, serif" }}
                >
                  {t.lms_dashboard_sub}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3 w-full md:w-auto">
                <div className="bg-white border border-[#C5C29F]/60 rounded-xl px-4 py-3 text-center shadow-sm">
                  <p className="text-xl font-extrabold text-[#3F3E20]">{dashboardSummary.total}</p>
                  <p className="text-[10px] font-bold uppercase text-[#3F3E20]/60">
                    {t.lms_summary_total}
                  </p>
                </div>
                <div className="bg-white border border-[#C5C29F]/60 rounded-xl px-4 py-3 text-center shadow-sm">
                  <p className="text-xl font-extrabold text-[#BE4A01]">
                    {dashboardSummary.inProgress}
                  </p>
                  <p className="text-[10px] font-bold uppercase text-[#3F3E20]/60">
                    {t.lms_summary_progress}
                  </p>
                </div>
                <div className="bg-white border border-[#C5C29F]/60 rounded-xl px-4 py-3 text-center shadow-sm">
                  <p className="text-xl font-extrabold text-[#777D45]">
                    {dashboardSummary.completed}
                  </p>
                  <p className="text-[10px] font-bold uppercase text-[#3F3E20]/60">
                    {t.lms_summary_done}
                  </p>
                </div>
              </div>
            </div>

            {hasIncompleteProfile && (
              <div className="bg-white border border-[#BE4A01]/35 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center space-x-3.5">
                  <UserAvatar
                    src={currentUser.avatar_url}
                    name={currentUser.full_name}
                    size="lg"
                  />
                  <div className="space-y-0.5">
                    <h3 className="text-sm font-extrabold text-[#3F3E20]">
                      {t.profile_complete_banner_title}
                    </h3>
                    <p className="text-xs text-[#3F3E20]/75 leading-relaxed">
                      {t.profile_complete_banner_desc}
                    </p>
                  </div>
                </div>
                <button
                  onClick={openProfileModal}
                  className="px-4 py-2.5 rounded-xl bg-[#BE4A01] hover:bg-[#9E3B00] text-white text-xs font-bold shadow transition shrink-0 flex items-center space-x-2"
                >
                  <CameraIcon className="w-4 h-4" />
                  <span>{t.profile_complete_btn}</span>
                </button>
              </div>
            )}

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {publicModules.map((mod) => {
                const info = moduleProgressMap[mod.id] || {
                  total: 0,
                  completed: 0,
                  percent: 0,
                  status: 'soon'
                };
                const statusBadge = {
                  completed: 'bg-emerald-100 text-emerald-800',
                  in_progress: 'bg-[#BE4A01]/15 text-[#BE4A01]',
                  not_started: 'bg-[#C5C29F]/40 text-[#3F3E20]',
                  soon: 'bg-slate-100 text-slate-600'
                }[info.status];
                const statusLabel = {
                  completed: t.lms_status_completed,
                  in_progress: t.lms_status_in_progress,
                  not_started: t.lms_status_not_started,
                  soon: t.lms_status_soon
                }[info.status];

                return (
                  <div
                    key={mod.id}
                    className="bg-white rounded-2xl border border-[#C5C29F]/70 p-6 shadow-sm hover:shadow-md hover:border-[#BE4A01] transition flex flex-col justify-between gap-5"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#BE4A01]">
                          {lang === 'pt'
                            ? `Módulo ${String(mod.order_index || 1).padStart(2, '0')}`
                            : `Module ${String(mod.order_index || 1).padStart(2, '0')}`}
                        </span>
                        <span
                          className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${statusBadge}`}
                        >
                          {statusLabel}
                        </span>
                      </div>

                      <h3 className="text-base font-extrabold text-[#3F3E20]">
                        {lang === 'pt' ? mod.title_pt : mod.title_en || mod.title_pt}
                      </h3>

                      <p
                        className="text-xs text-[#3F3E20]/75 leading-relaxed"
                        style={{ fontFamily: "'Merriweather', Georgia, serif" }}
                      >
                        {lang === 'pt'
                          ? mod.description_pt
                          : mod.description_en || mod.description_pt}
                      </p>
                    </div>

                    <div className="space-y-3">
                      <div className="space-y-1.5">
                        <div className="flex justify-between text-[11px] font-bold text-[#3F3E20]">
                          <span>
                            {info.completed}/{info.total}{' '}
                            {info.total === 1 ? t.lms_lesson_count_one : t.lms_lessons_count}
                          </span>
                          <span className="text-[#BE4A01]">{info.percent}%</span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-[#C5C29F]/35 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${info.status === 'completed' ? 'bg-[#777D45]' : 'bg-[#BE4A01]'
                              }`}
                            style={{ width: `${info.percent}%` }}
                          />
                        </div>
                      </div>

                      <button
                        onClick={() => openModuleClassroom(mod)}
                        className="w-full py-2.5 rounded-xl bg-[#3F3E20] hover:bg-[#BE4A01] text-[#F6F5EB] text-xs font-bold transition flex items-center justify-center space-x-2"
                      >
                        <BookOpen className="w-4 h-4" />
                        <span>{t.lms_enter_module}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </main>
        </div>
      )}

      {/* ================================================================= */}
      {/* VISÃO 2B: SALA DE AULA DO MÓDULO                                  */}
      {/* ================================================================= */}
      {activeView === 'lms' && lmsScreen === 'classroom' && currentUser && (
        <div className="flex-1 flex flex-col">
          <header
            className={`bg-white border-b border-[#C5C29F]/60 px-4 lg:px-8 py-3 flex flex-wrap justify-between items-center gap-4 sticky z-40 shadow-sm ${currentUser.role === 'admin' ? 'top-[42px]' : 'top-0'
              }`}
          >
            <div className="flex items-center space-x-3 min-w-0">
              <button
                onClick={() => setLmsScreen('dashboard')}
                className="text-[#3F3E20] hover:text-[#BE4A01] text-xs font-bold flex items-center bg-[#F6F5EB] px-3 py-1.5 rounded-lg border border-[#C5C29F]/60 shrink-0"
              >
                <ArrowLeft className="w-4 h-4 mr-1" />
                <span>{t.lms_back_modules}</span>
              </button>
              <div className="min-w-0">
                <h2 className="font-bold text-sm text-[#3F3E20] truncate">
                  {activeModule
                    ? lang === 'pt'
                      ? activeModule.title_pt
                      : activeModule.title_en || activeModule.title_pt
                    : '—'}
                </h2>
                {currentLesson && (
                  <p className="text-[11px] text-[#3F3E20]/70 truncate">
                    {lang === 'pt'
                      ? currentLesson.title_pt
                      : currentLesson.title_en || currentLesson.title_pt}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center space-x-4">
              {activeModule && (
                <div className="hidden sm:block text-right">
                  <div className="flex justify-between text-[11px] font-bold text-[#3F3E20] mb-1 space-x-3">
                    <span>{t.lms_module_progress}</span>
                    <span className="text-[#BE4A01]">
                      {moduleProgressMap[activeModule.id]?.percent || 0}%
                    </span>
                  </div>
                  <div className="w-36 bg-[#C5C29F]/35 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-[#BE4A01] h-2 rounded-full transition-all"
                      style={{
                        width: `${moduleProgressMap[activeModule.id]?.percent || 0}%`
                      }}
                    />
                  </div>
                </div>
              )}

              <div className="flex items-center bg-[#3F3E20]/10 rounded-lg p-1 border border-[#C5C29F]/60">
                <button
                  onClick={() => setLang('pt')}
                  className={`px-2 py-0.5 rounded text-xs font-extrabold transition ${lang === 'pt' ? 'bg-[#3F3E20] text-[#F6F5EB]' : 'text-[#3F3E20]'
                    }`}
                >
                  PT
                </button>
                <button
                  onClick={() => setLang('en')}
                  className={`px-2 py-0.5 rounded text-xs font-extrabold transition ${lang === 'en' ? 'bg-[#3F3E20] text-[#F6F5EB]' : 'text-[#3F3E20]'
                    }`}
                >
                  EN
                </button>
              </div>

              <button
                onClick={openProfileModal}
                className="rounded-full ring-2 ring-transparent hover:ring-[#BE4A01] transition"
                title={t.profile_btn}
              >
                <UserAvatar
                  src={currentUser.avatar_url}
                  name={currentUser.full_name}
                  size="sm"
                />
              </button>
            </div>
          </header>

          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full grid lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-6">
              {/* Player de Vídeo */}
              {currentLesson ? (
                <>
                  <div className="bg-[#3F3E20] rounded-2xl overflow-hidden shadow-xl border border-[#3F3E20]/20">
                    {(() => {
                      const embed = getVideoEmbed(currentLesson.video_url);
                      if (embed?.type === 'iframe') {
                        return (
                          <div className="aspect-video w-full">
                            <iframe
                              src={embed.src}
                              title={currentLesson.title_pt}
                              className="w-full h-full"
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                              allowFullScreen
                            />
                          </div>
                        );
                      }
                      if (embed?.type === 'video') {
                        return (
                          <video
                            src={embed.src}
                            controls
                            className="aspect-video w-full bg-black"
                          />
                        );
                      }
                      return (
                        <div className="aspect-video w-full flex flex-col items-center justify-center p-6 text-center text-[#F6F5EB] space-y-3 bg-gradient-to-br from-[#3F3E20] to-[#0A0703]">
                          <Video className="w-12 h-12 text-[#C5C29F]" />
                          <p className="font-bold text-sm">
                            {lang === 'pt'
                              ? currentLesson.title_pt
                              : currentLesson.title_en || currentLesson.title_pt}
                          </p>
                          {embed?.type === 'link' ? (
                            <a
                              href={embed.src}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center space-x-2 bg-[#BE4A01] hover:bg-[#9E3B00] text-white px-4 py-2 rounded-xl text-xs font-bold transition"
                            >
                              <ExternalLink className="w-4 h-4" />
                              <span>Abrir vídeo da aula</span>
                            </a>
                          ) : (
                            <p className="text-xs text-[#C5C29F]/80">
                              Vídeo em preparação pela equipe OBT.
                            </p>
                          )}
                        </div>
                      );
                    })()}
                  </div>

                  {/* Ação da aula */}
                  <div className="bg-white p-5 rounded-2xl border border-[#C5C29F]/60 flex flex-wrap justify-between items-center gap-4 shadow-sm">
                    <div className="space-y-1">
                      <h3 className="font-bold text-[#3F3E20] text-base">
                        {lang === 'pt'
                          ? currentLesson.title_pt
                          : currentLesson.title_en || currentLesson.title_pt}
                      </h3>
                      <p className="text-xs text-[#3F3E20]/70">
                        {currentLesson.instructor_name || 'Equipe SHEMA / OBT'}
                        {currentLesson.duration_label ? ` • ${currentLesson.duration_label}` : ''}
                      </p>
                      {(currentLesson.description_pt || currentLesson.description_en) && (
                        <p
                          className="text-xs text-[#3F3E20]/80 pt-1 max-w-2xl"
                          style={{ fontFamily: "'Merriweather', Georgia, serif" }}
                        >
                          {lang === 'pt'
                            ? currentLesson.description_pt
                            : currentLesson.description_en || currentLesson.description_pt}
                        </p>
                      )}
                    </div>

                    <button
                      onClick={() => handleToggleLessonComplete(currentLesson?.id)}
                      className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center space-x-2 shadow ${userProgress[currentLesson.id]?.status === 'completed'
                          ? 'bg-[#777D45] text-white hover:bg-[#3F3E20]'
                          : 'bg-[#BE4A01] text-white hover:bg-[#9E3B00]'
                        }`}
                    >
                      <CheckCircle className="w-4 h-4" />
                      <span>
                        {userProgress[currentLesson.id]?.status === 'completed'
                          ? t.lms_marked_complete
                          : t.lms_mark_complete}
                      </span>
                    </button>
                  </div>
                </>
              ) : (
                <div className="bg-white rounded-2xl border border-[#C5C29F]/60 p-10 text-center space-y-2">
                  <BookOpen className="w-10 h-10 mx-auto text-[#C5C29F]" />
                  <p className="text-sm font-bold text-[#3F3E20]">{t.lms_no_lessons}</p>
                </div>
              )}

              {/* Cordel do Módulo */}
              {activeModule &&
                (activeModule.cordel_audio_url ||
                  activeModule.cordel_lyrics_pt ||
                  activeModule.cordel_lyrics_en) && (
                  <div className="bg-[#3F3E20] text-[#F6F5EB] p-5 rounded-2xl border border-[#C5C29F]/40 space-y-4 shadow-md">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-[#BE4A01] rounded-xl flex items-center justify-center">
                          <Music className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <h4 className="font-bold text-xs text-[#C5C29F] uppercase tracking-wider">
                            {t.lms_cordel_title}
                          </h4>
                          <p className="text-xs text-white/90">{t.lms_cordel_sub}</p>
                        </div>
                      </div>
                      {(activeModule.cordel_lyrics_pt || activeModule.cordel_lyrics_en) && (
                        <button
                          onClick={() => setShowCordelLyrics((v) => !v)}
                          className="bg-[#C5C29F] text-[#3F3E20] px-3.5 py-2 rounded-xl text-xs font-bold hover:bg-white transition"
                        >
                          {showCordelLyrics ? t.lms_cordel_hide_lyrics : t.lms_cordel_show_lyrics}
                        </button>
                      )}
                    </div>

                    {activeModule.cordel_audio_url && (
                      <audio controls className="w-full" src={activeModule.cordel_audio_url} />
                    )}

                    {showCordelLyrics && (
                      <pre
                        className="whitespace-pre-wrap text-xs leading-relaxed bg-black/25 p-4 rounded-xl text-[#F6F5EB]/95 border border-[#C5C29F]/20"
                        style={{ fontFamily: "'Merriweather', Georgia, serif" }}
                      >
                        {lang === 'pt'
                          ? activeModule.cordel_lyrics_pt || activeModule.cordel_lyrics_en
                          : activeModule.cordel_lyrics_en || activeModule.cordel_lyrics_pt}
                      </pre>
                    )}
                  </div>
                )}

              {/* Abas da Aula */}
              {currentLesson && (
                <div className="bg-white rounded-2xl border border-[#C5C29F]/60 overflow-hidden shadow-sm">
                  <div className="flex flex-wrap border-b border-[#C5C29F]/40 bg-[#F6F5EB]">
                    <button
                      onClick={() => setLessonTab('qa')}
                      className={`px-5 py-3.5 text-xs font-bold border-b-2 flex items-center space-x-2 transition ${lessonTab === 'qa'
                          ? 'border-[#BE4A01] text-[#BE4A01]'
                          : 'border-transparent text-[#3F3E20]/70 hover:text-[#3F3E20]'
                        }`}
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span>{t.lms_tab_qa}</span>
                    </button>
                    <button
                      onClick={() => setLessonTab('dynamic')}
                      className={`px-5 py-3.5 text-xs font-bold border-b-2 flex items-center space-x-2 transition ${lessonTab === 'dynamic'
                          ? 'border-[#BE4A01] text-[#BE4A01]'
                          : 'border-transparent text-[#3F3E20]/70 hover:text-[#3F3E20]'
                        }`}
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>{t.lms_tab_dynamic}</span>
                    </button>
                    <button
                      onClick={() => setLessonTab('materials')}
                      className={`px-5 py-3.5 text-xs font-bold border-b-2 flex items-center space-x-2 transition ${lessonTab === 'materials'
                          ? 'border-[#BE4A01] text-[#BE4A01]'
                          : 'border-transparent text-[#3F3E20]/70 hover:text-[#3F3E20]'
                        }`}
                    >
                      <FileText className="w-4 h-4" />
                      <span>{t.lms_tab_materials}</span>
                    </button>
                  </div>

                  {lessonTab === 'qa' && (
                    <div className="p-6 space-y-6">
                      <form
                        onSubmit={handlePostQuestion}
                        className="bg-[#F6F5EB] p-4 rounded-xl border border-[#C5C29F]/60 space-y-3"
                      >
                        <textarea
                          rows={3}
                          value={questionInput}
                          onChange={(e) => setQuestionInput(e.target.value)}
                          placeholder={t.lms_qa_placeholder}
                          className="w-full text-xs p-3 rounded-xl border border-[#C5C29F]/70 bg-white focus:outline-none focus:border-[#BE4A01]"
                        />
                        <div className="flex justify-end">
                          <button
                            type="submit"
                            disabled={postingQa || !questionInput.trim()}
                            className="bg-[#BE4A01] hover:bg-[#9E3B00] text-white px-4 py-2 rounded-lg text-xs font-bold flex items-center space-x-1.5 shadow disabled:opacity-60"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>{t.lms_qa_send}</span>
                          </button>
                        </div>
                      </form>

                      {currentLessonQuestions.length === 0 ? (
                        <p className="text-xs text-[#3F3E20]/60 text-center py-6">
                          {t.lms_qa_empty}
                        </p>
                      ) : (
                        <div className="space-y-4">
                          {currentLessonQuestions.map((q) => {
                            const author = usersList.find((u) => u.id === q.student_id);
                            const qAnswers = answers.filter((a) => a.question_id === q.id);
                            return (
                              <div
                                key={q.id}
                                className="border border-[#C5C29F]/60 rounded-xl p-4 bg-white space-y-3"
                              >
                                <div className="flex items-start justify-between gap-3">
                                  <div className="flex items-center space-x-3">
                                    <UserAvatar
                                      src={author?.avatar_url}
                                      name={author?.full_name || 'Aluno'}
                                      size="sm"
                                    />
                                    <div>
                                      <p className="text-xs font-bold text-[#3F3E20]">
                                        {author?.full_name || 'Estudante'}
                                      </p>
                                      <p className="text-[10px] text-[#3F3E20]/50">
                                        {formatDateShort(q.created_at, lang)}
                                      </p>
                                    </div>
                                  </div>
                                  {currentUser.role === 'admin' && (
                                    <button
                                      onClick={() =>
                                        setConfirmModal({
                                          title: 'Excluir dúvida?',
                                          message:
                                            'Esta pergunta e suas respostas serão removidas permanentemente.',
                                          confirmLabel: 'Excluir',
                                          danger: true,
                                          onConfirm: () => handleDeleteQuestion(q.id)
                                        })
                                      }
                                      className="p-1.5 rounded-lg text-[#3F3E20]/40 hover:text-red-600 hover:bg-red-50 transition"
                                      title="Excluir pergunta"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  )}
                                </div>

                                <p
                                  className="text-xs text-[#3F3E20]/90 pl-11"
                                  style={{ fontFamily: "'Merriweather', Georgia, serif" }}
                                >
                                  {q.question_text}
                                </p>

                                {qAnswers.map((ans) => {
                                  const teacher = usersList.find((u) => u.id === ans.teacher_id);
                                  return (
                                    <div
                                      key={ans.id}
                                      className="ml-6 sm:ml-8 p-4 bg-[#F6F5EB] rounded-xl border-l-4 border-[#BE4A01] space-y-2"
                                    >
                                      <div className="flex items-center space-x-2">
                                        <UserAvatar
                                          src={teacher?.avatar_url}
                                          name={teacher?.full_name || 'OBT'}
                                          size="sm"
                                          className="w-6 h-6 text-[10px]"
                                        />
                                        <span className="text-xs font-bold text-[#3F3E20]">
                                          {teacher?.full_name || 'Equipe OBT'}
                                        </span>
                                        <span className="bg-[#BE4A01] text-white text-[9px] font-extrabold px-2 py-0.5 rounded uppercase">
                                          {getRoleLabel(teacher?.role || 'teacher', lang)}
                                        </span>
                                      </div>
                                      <p
                                        className="text-xs text-[#3F3E20]/90"
                                        style={{ fontFamily: "'Merriweather', Georgia, serif" }}
                                      >
                                        {ans.answer_text}
                                      </p>
                                    </div>
                                  );
                                })}

                                {['teacher', 'admin'].includes(currentUser.role) && (
                                  <div className="ml-6 sm:ml-8 flex gap-2 pt-1">
                                    <input
                                      type="text"
                                      value={replyDrafts[q.id] || ''}
                                      onChange={(e) =>
                                        setReplyDrafts((prev) => ({
                                          ...prev,
                                          [q.id]: e.target.value
                                        }))
                                      }
                                      placeholder={t.lms_answer_placeholder}
                                      className="flex-1 text-xs px-3 py-2 rounded-lg border border-[#C5C29F] bg-[#F6F5EB] focus:outline-none focus:border-[#BE4A01]"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => handlePostAnswer(q.id)}
                                      className="bg-[#3F3E20] hover:bg-[#BE4A01] text-white px-3.5 py-2 rounded-lg text-xs font-bold transition shrink-0"
                                    >
                                      {t.lms_answer_send}
                                    </button>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}

                  {lessonTab === 'dynamic' && (
                    <div className="p-6 space-y-4">
                      <div className="p-5 bg-[#F6F5EB] rounded-xl border border-[#C5C29F]/60 space-y-4">
                        <p
                          className="text-xs text-[#3F3E20]/85 leading-relaxed"
                          style={{ fontFamily: "'Merriweather', Georgia, serif" }}
                        >
                          {lang === 'pt'
                            ? currentLesson.dynamic_pt ||
                            'Nenhuma dinâmica cadastrada para esta aula.'
                            : currentLesson.dynamic_en ||
                            currentLesson.dynamic_pt ||
                            'No exercise registered for this lesson.'}
                        </p>
                        <button
                          onClick={() => handleToggleDynamicComplete(currentLesson?.id)}
                          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center space-x-2 ${userProgress[currentLesson.id]?.dynamic_completed
                              ? 'bg-[#777D45] text-white'
                              : 'bg-[#3F3E20] hover:bg-[#BE4A01] text-white'
                            }`}
                        >
                          <CheckCircle className="w-4 h-4" />
                          <span>
                            {userProgress[currentLesson.id]?.dynamic_completed
                              ? t.lms_dynamic_done
                              : t.lms_dynamic_mark}
                          </span>
                        </button>
                      </div>
                    </div>
                  )}

                  {lessonTab === 'materials' && (
                    <div className="p-6 space-y-3">
                      {currentLessonMaterials.length === 0 ? (
                        <p className="text-xs text-[#3F3E20]/60 text-center py-6">
                          {t.lms_materials_empty}
                        </p>
                      ) : (
                        currentLessonMaterials.map((mat) => (
                          <div
                            key={mat.id}
                            className="p-3.5 bg-[#F6F5EB] rounded-xl border border-[#C5C29F]/60 flex justify-between items-center gap-3"
                          >
                            <div className="flex items-center space-x-2.5 min-w-0">
                              <FileText className="w-4 h-4 text-[#BE4A01] shrink-0" />
                              <span className="text-xs font-bold text-[#3F3E20] truncate">
                                {mat.title}
                              </span>
                            </div>
                            <a
                              href={mat.file_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs font-bold text-[#BE4A01] hover:underline shrink-0 inline-flex items-center space-x-1"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>Abrir PDF</span>
                            </a>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Playlist de aulas do módulo */}
            <aside className="lg:col-span-4 space-y-6">
              <div className="bg-white rounded-2xl border border-[#C5C29F]/60 p-5 shadow-sm space-y-4">
                <div className="flex justify-between items-center border-b border-[#C5C29F]/40 pb-3">
                  <h3 className="text-sm font-bold text-[#3F3E20]">
                    {lang === 'pt' ? 'Aulas do Módulo' : 'Module Lessons'}
                  </h3>
                  <span className="text-[10px] bg-[#C5C29F]/30 px-2 py-0.5 rounded font-bold text-[#3F3E20]">
                    {activeModuleLessons.length}
                  </span>
                </div>

                {activeModuleLessons.length === 0 ? (
                  <p className="text-xs text-[#3F3E20]/60 py-4 text-center">{t.lms_no_lessons}</p>
                ) : (
                  <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
                    {activeModuleLessons.map((lesson) => {
                      const isActive = currentLesson?.id === lesson.id;
                      const isDone = userProgress[lesson.id]?.status === 'completed';
                      return (
                        <button
                          key={lesson.id}
                          onClick={() => {
                            setSelectedLessonId(lesson.id);
                            setLessonTab('qa');
                          }}
                          className={`w-full text-left p-3 rounded-xl border transition flex items-start justify-between gap-2 ${isActive
                              ? 'border-[#BE4A01] bg-[#BE4A01]/5'
                              : 'border-[#C5C29F]/40 bg-[#F6F5EB] hover:border-[#C5C29F]'
                            }`}
                        >
                          <div className="min-w-0">
                            <p
                              className={`text-xs font-bold ${isActive ? 'text-[#BE4A01]' : 'text-[#3F3E20]'
                                }`}
                            >
                              {String(lesson.order_index || 1).padStart(2, '0')}.{' '}
                              {lang === 'pt' ? lesson.title_pt : lesson.title_en || lesson.title_pt}
                            </p>
                            {lesson.duration_label && (
                              <p className="text-[10px] text-[#3F3E20]/60 mt-0.5">
                                {lesson.duration_label}
                              </p>
                            )}
                          </div>
                          {isDone ? (
                            <CheckCircle className="w-4 h-4 text-[#777D45] shrink-0 mt-0.5" />
                          ) : isActive ? (
                            <PlayCircle className="w-4 h-4 text-[#BE4A01] shrink-0 mt-0.5" />
                          ) : (
                            <div className="w-4 h-4 rounded-full border-2 border-[#C5C29F] shrink-0 mt-0.5" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="bg-[#3F3E20] rounded-2xl p-5 text-[#F6F5EB] space-y-3">
                <div className="flex items-center space-x-2 text-[#C5C29F]">
                  <MessageCircle className="w-5 h-5" />
                  <h4 className="font-bold text-xs uppercase tracking-wider">
                    {t.lms_support_title}
                  </h4>
                </div>
                <p
                  className="text-xs text-[#C5C29F]/90"
                  style={{ fontFamily: "'Merriweather', Georgia, serif" }}
                >
                  {t.lms_support_desc}
                </p>
                <a
                  href={WHATSAPP_SUPPORT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 bg-[#BE4A01] hover:bg-[#9E3B00] text-white font-bold rounded-xl text-xs transition flex items-center justify-center space-x-2"
                >
                  <span>{t.lms_support_btn}</span>
                </a>
              </div>
            </aside>
          </main>
        </div>
      )}

      {/* ================================================================= */}
      {/* VISÃO 3: PAINEL ADMINISTRATIVO (CMS)                              */}
      {/* ================================================================= */}
      {activeView === 'admin' && currentUser?.role === 'admin' && (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold text-[#3F3E20]">
                Painel Administrativo — OBT
              </h1>
              <p className="text-xs text-[#3F3E20]/70">
                Gerencie módulos individualmente, aulas, PDFs, notícias, aprovações de usuários e
                ofertas.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'modules', label: 'Módulos', icon: BookOpen },
                { id: 'news', label: 'Notícias', icon: Newspaper },
                {
                  id: 'users',
                  label: 'Usuários',
                  icon: Users,
                  badge: pendingUsersCount
                },
                {
                  id: 'donations',
                  label: 'Ofertas',
                  icon: Heart,
                  badge: globalPendingDonationsCount
                }
              ].map((tabItem) => {
                const IconComp = tabItem.icon;
                return (
                  <button
                    key={tabItem.id}
                    onClick={() => {
                      setAdminTab(tabItem.id);
                      if (tabItem.id !== 'modules') setAdminSelectedModuleId(null);
                    }}
                    className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center space-x-2 border transition ${adminTab === tabItem.id
                        ? 'bg-[#3F3E20] text-white border-[#3F3E20]'
                        : 'bg-white text-[#3F3E20] border-[#C5C29F] hover:border-[#BE4A01]'
                      }`}
                  >
                    <IconComp className="w-4 h-4" />
                    <span>{tabItem.label}</span>
                    {tabItem.badge > 0 && (
                      <span className="bg-amber-400 text-[#3F3E20] text-[10px] font-extrabold px-1.5 py-0.5 rounded-full">
                        {tabItem.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* ABA: MÓDULOS */}
          {adminTab === 'modules' && !adminSelectedModuleId && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-base font-extrabold text-[#3F3E20]">
                  Módulos Cadastrados ({modules.length})
                </h2>
                <button
                  onClick={openCreateModule}
                  className="bg-[#BE4A01] hover:bg-[#9E3B00] text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center space-x-1.5 shadow"
                >
                  <Plus className="w-4 h-4" />
                  <span>Novo Módulo</span>
                </button>
              </div>

              {showNewModuleForm && (
                <form
                  onSubmit={handleSaveModule}
                  className="bg-white rounded-2xl border border-[#C5C29F] p-6 shadow-sm space-y-4"
                >
                  <div className="flex justify-between items-center">
                    <h3 className="text-sm font-extrabold text-[#3F3E20]">Criar Novo Módulo</h3>
                    <button
                      type="button"
                      onClick={() => setShowNewModuleForm(false)}
                      className="text-[#3F3E20]/60 hover:text-[#BE4A01]"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid sm:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold mb-1">Ordem</label>
                      <input
                        type="number"
                        min="1"
                        value={moduleForm.order_index}
                        onChange={(e) =>
                          setModuleForm((p) => ({ ...p, order_index: e.target.value }))
                        }
                        className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <label className="block text-[11px] font-bold mb-1">Título (PT) *</label>
                      <input
                        type="text"
                        required
                        value={moduleForm.title_pt}
                        onChange={(e) =>
                          setModuleForm((p) => ({ ...p, title_pt: e.target.value }))
                        }
                        className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                      />
                    </div>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold mb-1">Título (EN)</label>
                      <input
                        type="text"
                        value={moduleForm.title_en}
                        onChange={(e) =>
                          setModuleForm((p) => ({ ...p, title_en: e.target.value }))
                        }
                        className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold mb-1">
                        URL do Áudio do Cordel
                      </label>
                      <input
                        type="url"
                        value={moduleForm.cordel_audio_url}
                        onChange={(e) =>
                          setModuleForm((p) => ({ ...p, cordel_audio_url: e.target.value }))
                        }
                        className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                      />
                    </div>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold mb-1">Descrição (PT)</label>
                      <textarea
                        rows={2}
                        value={moduleForm.description_pt}
                        onChange={(e) =>
                          setModuleForm((p) => ({ ...p, description_pt: e.target.value }))
                        }
                        className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold mb-1">Descrição (EN)</label>
                      <textarea
                        rows={2}
                        value={moduleForm.description_en}
                        onChange={(e) =>
                          setModuleForm((p) => ({ ...p, description_en: e.target.value }))
                        }
                        className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowNewModuleForm(false)}
                      className="px-4 py-2 rounded-xl border border-[#C5C29F] text-xs font-bold"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl bg-[#BE4A01] text-white text-xs font-bold flex items-center space-x-1.5"
                    >
                      <Save className="w-4 h-4" />
                      <span>Salvar Módulo</span>
                    </button>
                  </div>
                </form>
              )}

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {modules.map((mod) => {
                  const lessonCount = lessons.filter((l) => l.module_id === mod.id).length;
                  return (
                    <div
                      key={mod.id}
                      className="bg-white rounded-2xl border border-[#C5C29F]/70 p-5 shadow-sm flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-extrabold text-[#BE4A01] uppercase">
                            Módulo {String(mod.order_index || 1).padStart(2, '0')}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${mod.is_published !== false
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-slate-200 text-slate-700'
                              }`}
                          >
                            {mod.is_published !== false ? 'Publicado' : 'Oculto'}
                          </span>
                        </div>
                        <h3 className="font-extrabold text-sm text-[#3F3E20]">{mod.title_pt}</h3>
                        <p className="text-[11px] text-[#3F3E20]/70 line-clamp-2">
                          {mod.description_pt || 'Sem descrição'}
                        </p>
                        <p className="text-[11px] font-bold text-[#777D45]">
                          {lessonCount} {lessonCount === 1 ? 'aula' : 'aulas'}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 pt-2 border-t border-[#C5C29F]/40">
                        <button
                          onClick={() => openManageModule(mod)}
                          className="flex-1 bg-[#3F3E20] hover:bg-[#BE4A01] text-white px-3 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center space-x-1.5"
                        >
                          <Settings className="w-3.5 h-3.5" />
                          <span>Gerenciar Módulo</span>
                        </button>
                        <button
                          onClick={() => handleToggleModulePublished(mod)}
                          className="p-2 rounded-xl border border-[#C5C29F] hover:bg-[#F6F5EB] text-[#3F3E20]"
                          title={mod.is_published !== false ? 'Ocultar' : 'Publicar'}
                        >
                          {mod.is_published !== false ? (
                            <Eye className="w-4 h-4" />
                          ) : (
                            <EyeOff className="w-4 h-4" />
                          )}
                        </button>
                        <button
                          onClick={() =>
                            setConfirmModal({
                              title: 'Excluir módulo?',
                              message: `Todas as aulas e PDFs vinculados a "${mod.title_pt}" também serão excluídos.`,
                              confirmLabel: 'Excluir Módulo',
                              danger: true,
                              onConfirm: () => handleDeleteModule(mod)
                            })
                          }
                          className="p-2 rounded-xl border border-[#C5C29F] hover:bg-red-50 hover:text-red-600 text-[#3F3E20]"
                          title="Excluir módulo"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ABA: GESTÃO INDIVIDUAL DE UM MÓDULO */}
          {adminTab === 'modules' && adminActiveModule && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 bg-white rounded-2xl border border-[#C5C29F]/70 p-4">
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => setAdminSelectedModuleId(null)}
                    className="px-3 py-1.5 rounded-lg border border-[#C5C29F] bg-[#F6F5EB] text-xs font-bold text-[#3F3E20] hover:text-[#BE4A01] flex items-center"
                  >
                    <ArrowLeft className="w-3.5 h-3.5 mr-1" />
                    Voltar aos Módulos
                  </button>
                  <div>
                    <p className="text-[10px] font-bold uppercase text-[#BE4A01]">
                      Módulo {String(adminActiveModule.order_index || 1).padStart(2, '0')}
                    </p>
                    <h2 className="text-sm font-extrabold text-[#3F3E20]">
                      {adminActiveModule.title_pt}
                    </h2>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => setAdminModuleSubTab('lessons')}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${adminModuleSubTab === 'lessons'
                        ? 'bg-[#BE4A01] text-white'
                        : 'bg-[#F6F5EB] text-[#3F3E20]'
                      }`}
                  >
                    Aulas deste Módulo ({adminModuleLessons.length})
                  </button>
                  <button
                    onClick={() => setAdminModuleSubTab('settings')}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${adminModuleSubTab === 'settings'
                        ? 'bg-[#BE4A01] text-white'
                        : 'bg-[#F6F5EB] text-[#3F3E20]'
                      }`}
                  >
                    Dados do Módulo & Cordel
                  </button>
                </div>
              </div>

              {adminModuleSubTab === 'lessons' && (
                <div className="space-y-4">
                  <div className="flex justify-end">
                    <button
                      onClick={() => openCreateLesson(adminActiveModule.id)}
                      className="bg-[#BE4A01] hover:bg-[#9E3B00] text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center space-x-1.5 shadow"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Nova Aula</span>
                    </button>
                  </div>

                  {showLessonForm && (
                    <form
                      onSubmit={handleSaveLesson}
                      className="bg-white rounded-2xl border border-[#C5C29F] p-6 shadow-sm space-y-4"
                    >
                      <div className="flex justify-between items-center">
                        <h3 className="text-sm font-extrabold text-[#3F3E20]">
                          {newLessonForm.id ? 'Editar Aula' : 'Adicionar Nova Aula'}
                        </h3>
                        <button
                          type="button"
                          onClick={() => setShowLessonForm(false)}
                          className="text-[#3F3E20]/60 hover:text-[#BE4A01]"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="grid sm:grid-cols-4 gap-3">
                        <div>
                          <label className="block text-[11px] font-bold mb-1">Ordem</label>
                          <input
                            type="number"
                            min="1"
                            value={newLessonForm.order_index}
                            onChange={(e) =>
                              setNewLessonForm((p) => ({ ...p, order_index: e.target.value }))
                            }
                            className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                          />
                        </div>
                        <div className="sm:col-span-3">
                          <label className="block text-[11px] font-bold mb-1">
                            Título (PT) *
                          </label>
                          <input
                            type="text"
                            required
                            value={newLessonForm.title_pt}
                            onChange={(e) =>
                              setNewLessonForm((p) => ({ ...p, title_pt: e.target.value }))
                            }
                            className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                          />
                        </div>
                      </div>

                      <div className="grid sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-bold mb-1">Título (EN)</label>
                          <input
                            type="text"
                            value={newLessonForm.title_en}
                            onChange={(e) =>
                              setNewLessonForm((p) => ({ ...p, title_en: e.target.value }))
                            }
                            className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold mb-1">
                            URL do Vídeo (YouTube, Vimeo ou MP4)
                          </label>
                          <input
                            type="url"
                            value={newLessonForm.video_url}
                            onChange={(e) =>
                              setNewLessonForm((p) => ({ ...p, video_url: e.target.value }))
                            }
                            className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                          />
                        </div>
                      </div>

                      <div className="grid sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-bold mb-1">Descrição (PT)</label>
                          <textarea
                            rows={2}
                            value={newLessonForm.description_pt}
                            onChange={(e) =>
                              setNewLessonForm((p) => ({ ...p, description_pt: e.target.value }))
                            }
                            className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold mb-1">Descrição (EN)</label>
                          <textarea
                            rows={2}
                            value={newLessonForm.description_en}
                            onChange={(e) =>
                              setNewLessonForm((p) => ({ ...p, description_en: e.target.value }))
                            }
                            className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                          />
                        </div>
                      </div>

                      <div className="grid sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-bold mb-1">Instrutor</label>
                          <input
                            type="text"
                            value={newLessonForm.instructor_name}
                            onChange={(e) =>
                              setNewLessonForm((p) => ({ ...p, instructor_name: e.target.value }))
                            }
                            className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold mb-1">Duração</label>
                          <input
                            type="text"
                            placeholder="10:20"
                            value={newLessonForm.duration_label}
                            onChange={(e) =>
                              setNewLessonForm((p) => ({ ...p, duration_label: e.target.value }))
                            }
                            className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                          />
                        </div>
                      </div>

                      <div className="grid sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-bold mb-1">
                            Dinâmica Prática (PT)
                          </label>
                          <textarea
                            rows={2}
                            value={newLessonForm.dynamic_pt}
                            onChange={(e) =>
                              setNewLessonForm((p) => ({ ...p, dynamic_pt: e.target.value }))
                            }
                            className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold mb-1">
                            Dinâmica Prática (EN)
                          </label>
                          <textarea
                            rows={2}
                            value={newLessonForm.dynamic_en}
                            onChange={(e) =>
                              setNewLessonForm((p) => ({ ...p, dynamic_en: e.target.value }))
                            }
                            className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                          />
                        </div>
                      </div>

                      <div className="flex justify-between items-center pt-2">
                        <label className="inline-flex items-center space-x-2 text-xs font-bold">
                          <input
                            type="checkbox"
                            checked={newLessonForm.is_published}
                            onChange={(e) =>
                              setNewLessonForm((p) => ({ ...p, is_published: e.target.checked }))
                            }
                          />
                          <span>Publicar imediatamente</span>
                        </label>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setShowLessonForm(false)}
                            className="px-4 py-2 rounded-xl border border-[#C5C29F] text-xs font-bold"
                          >
                            Cancelar
                          </button>
                          <button
                            type="submit"
                            className="px-5 py-2 rounded-xl bg-[#BE4A01] text-white text-xs font-bold flex items-center space-x-1.5"
                          >
                            <Save className="w-4 h-4" />
                            <span>Salvar Aula</span>
                          </button>
                        </div>
                      </div>
                    </form>
                  )}

                  {adminModuleLessons.length === 0 ? (
                    <div className="bg-white rounded-2xl border border-[#C5C29F]/60 p-8 text-center text-xs text-[#3F3E20]/70">
                      Nenhuma aula cadastrada neste módulo ainda.
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {adminModuleLessons.map((lesson) => {
                        const lessonMats = materials.filter((m) => m.lesson_id === lesson.id);
                        const draft = materialDrafts[lesson.id] || { title: '', file_url: '' };
                        return (
                          <div
                            key={lesson.id}
                            className="bg-white rounded-2xl border border-[#C5C29F]/70 p-5 space-y-4"
                          >
                            <div className="flex flex-wrap justify-between items-start gap-3">
                              <div>
                                <p className="text-[10px] font-bold uppercase text-[#BE4A01]">
                                  Aula {String(lesson.order_index || 1).padStart(2, '0')}
                                  {lesson.duration_label ? ` • ${lesson.duration_label}` : ''}
                                </p>
                                <h4 className="font-extrabold text-sm text-[#3F3E20]">
                                  {lesson.title_pt}
                                </h4>
                                <p className="text-[11px] text-[#3F3E20]/70">
                                  {lesson.instructor_name || 'Equipe SHEMA / OBT'}
                                </p>
                              </div>
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => openEditLesson(lesson)}
                                  className="px-3 py-1.5 rounded-lg border border-[#C5C29F] hover:bg-[#F6F5EB] text-xs font-bold inline-flex items-center space-x-1"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                  <span>Editar</span>
                                </button>
                                <button
                                  onClick={() => handleToggleLessonPublished(lesson)}
                                  className="p-1.5 rounded-lg border border-[#C5C29F] hover:bg-[#F6F5EB]"
                                  title={lesson.is_published !== false ? 'Ocultar' : 'Publicar'}
                                >
                                  {lesson.is_published !== false ? (
                                    <Eye className="w-4 h-4 text-[#777D45]" />
                                  ) : (
                                    <EyeOff className="w-4 h-4 text-slate-400" />
                                  )}
                                </button>
                                <button
                                  onClick={() =>
                                    setConfirmModal({
                                      title: 'Excluir aula?',
                                      message: `Tem certeza que deseja excluir "${lesson.title_pt}"?`,
                                      confirmLabel: 'Excluir Aula',
                                      danger: true,
                                      onConfirm: () => handleDeleteLesson(lesson)
                                    })
                                  }
                                  className="p-1.5 rounded-lg border border-[#C5C29F] hover:bg-red-50 hover:text-red-600"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>

                            {/* PDFs desta aula */}
                            <div className="pt-3 border-t border-[#C5C29F]/40 space-y-2">
                              <p className="text-[11px] font-bold text-[#3F3E20]">
                                PDFs de Apoio ({lessonMats.length})
                              </p>
                              {lessonMats.map((m) => (
                                <div
                                  key={m.id}
                                  className="flex justify-between items-center text-xs bg-[#F6F5EB] px-3 py-2 rounded-lg border border-[#C5C29F]/40"
                                >
                                  <a
                                    href={m.file_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="font-bold text-[#3F3E20] hover:text-[#BE4A01] truncate"
                                  >
                                    {m.title}
                                  </a>
                                  <button
                                    onClick={() => handleDeleteMaterial(m.id)}
                                    className="text-red-600 hover:underline text-[11px] font-bold ml-2 shrink-0"
                                  >
                                    Remover
                                  </button>
                                </div>
                              ))}
                              <div className="grid sm:grid-cols-12 gap-2 pt-1">
                                <input
                                  type="text"
                                  placeholder="Título do PDF"
                                  value={draft.title}
                                  onChange={(e) =>
                                    setMaterialDrafts((prev) => ({
                                      ...prev,
                                      [lesson.id]: { ...draft, title: e.target.value }
                                    }))
                                  }
                                  className="sm:col-span-4 px-3 py-2 text-xs rounded-lg border border-[#C5C29F] bg-[#F6F5EB]"
                                />
                                <input
                                  type="url"
                                  placeholder="https://.../arquivo.pdf"
                                  value={draft.file_url}
                                  onChange={(e) =>
                                    setMaterialDrafts((prev) => ({
                                      ...prev,
                                      [lesson.id]: { ...draft, file_url: e.target.value }
                                    }))
                                  }
                                  className="sm:col-span-6 px-3 py-2 text-xs rounded-lg border border-[#C5C29F] bg-[#F6F5EB]"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleAddMaterial(lesson.id)}
                                  className="sm:col-span-2 bg-[#3F3E20] hover:bg-[#BE4A01] text-white text-xs font-bold rounded-lg px-3 py-2 transition"
                                >
                                  + PDF
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {adminModuleSubTab === 'settings' && (
                <form
                  onSubmit={handleSaveModule}
                  className="bg-white rounded-2xl border border-[#C5C29F] p-6 shadow-sm space-y-4"
                >
                  <div className="grid sm:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold mb-1">Ordem</label>
                      <input
                        type="number"
                        min="1"
                        value={moduleForm.order_index}
                        onChange={(e) =>
                          setModuleForm((p) => ({ ...p, order_index: e.target.value }))
                        }
                        className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <label className="block text-[11px] font-bold mb-1">Título (PT) *</label>
                      <input
                        type="text"
                        required
                        value={moduleForm.title_pt}
                        onChange={(e) =>
                          setModuleForm((p) => ({ ...p, title_pt: e.target.value }))
                        }
                        className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                      />
                    </div>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold mb-1">Título (EN)</label>
                      <input
                        type="text"
                        value={moduleForm.title_en}
                        onChange={(e) =>
                          setModuleForm((p) => ({ ...p, title_en: e.target.value }))
                        }
                        className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold mb-1">
                        URL do Áudio do Cordel (MP3)
                      </label>
                      <input
                        type="url"
                        value={moduleForm.cordel_audio_url}
                        onChange={(e) =>
                          setModuleForm((p) => ({ ...p, cordel_audio_url: e.target.value }))
                        }
                        className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                      />
                    </div>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold mb-1">Descrição (PT)</label>
                      <textarea
                        rows={2}
                        value={moduleForm.description_pt}
                        onChange={(e) =>
                          setModuleForm((p) => ({ ...p, description_pt: e.target.value }))
                        }
                        className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold mb-1">Descrição (EN)</label>
                      <textarea
                        rows={2}
                        value={moduleForm.description_en}
                        onChange={(e) =>
                          setModuleForm((p) => ({ ...p, description_en: e.target.value }))
                        }
                        className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                      />
                    </div>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold mb-1">
                        Letra do Cordel (PT)
                      </label>
                      <textarea
                        rows={4}
                        value={moduleForm.cordel_lyrics_pt}
                        onChange={(e) =>
                          setModuleForm((p) => ({ ...p, cordel_lyrics_pt: e.target.value }))
                        }
                        className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold mb-1">
                        Letra do Cordel (EN)
                      </label>
                      <textarea
                        rows={4}
                        value={moduleForm.cordel_lyrics_en}
                        onChange={(e) =>
                          setModuleForm((p) => ({ ...p, cordel_lyrics_en: e.target.value }))
                        }
                        className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                      />
                    </div>
                  </div>
                  <div className="flex justify-between items-center pt-2">
                    <label className="inline-flex items-center space-x-2 text-xs font-bold">
                      <input
                        type="checkbox"
                        checked={moduleForm.is_published}
                        onChange={(e) =>
                          setModuleForm((p) => ({ ...p, is_published: e.target.checked }))
                        }
                      />
                      <span>Módulo publicado</span>
                    </label>
                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-xl bg-[#BE4A01] hover:bg-[#9E3B00] text-white text-xs font-bold flex items-center space-x-1.5"
                    >
                      <Save className="w-4 h-4" />
                      <span>Salvar Alterações</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* ABA: NOTÍCIAS */}
          {adminTab === 'news' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-base font-extrabold text-[#3F3E20]">
                  Notícias da Landing Page ({newsList.length})
                </h2>
                <button
                  onClick={openCreateNews}
                  className="bg-[#BE4A01] hover:bg-[#9E3B00] text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center space-x-1.5 shadow"
                >
                  <Plus className="w-4 h-4" />
                  <span>Nova Notícia</span>
                </button>
              </div>

              {showNewsForm && (
                <form
                  onSubmit={handleSaveNews}
                  className="bg-white rounded-2xl border border-[#C5C29F] p-6 shadow-sm space-y-4"
                >
                  <div className="flex justify-between items-center">
                    <h3 className="text-sm font-extrabold text-[#3F3E20]">
                      {newsForm.id ? 'Editar Notícia' : 'Criar Notícia'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setShowNewsForm(false)}
                      className="text-[#3F3E20]/60 hover:text-[#BE4A01]"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid sm:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold mb-1">Ordem</label>
                      <input
                        type="number"
                        min="1"
                        value={newsForm.order_index}
                        onChange={(e) =>
                          setNewsForm((p) => ({ ...p, order_index: e.target.value }))
                        }
                        className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <label className="block text-[11px] font-bold mb-1">Título (PT) *</label>
                      <input
                        type="text"
                        required
                        value={newsForm.title_pt}
                        onChange={(e) =>
                          setNewsForm((p) => ({ ...p, title_pt: e.target.value }))
                        }
                        className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold mb-1">Título (EN)</label>
                      <input
                        type="text"
                        value={newsForm.title_en}
                        onChange={(e) =>
                          setNewsForm((p) => ({ ...p, title_en: e.target.value }))
                        }
                        className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold mb-1">Cor do Selo</label>
                      <select
                        value={newsForm.badge_color}
                        onChange={(e) =>
                          setNewsForm((p) => ({ ...p, badge_color: e.target.value }))
                        }
                        className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                      >
                        <option value="telha">Telha (#BE4A01)</option>
                        <option value="azul">Azul Shemá (#89AAA3)</option>
                        <option value="verde">Verde Claro (#777D45)</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold mb-1">Categoria (PT)</label>
                      <input
                        type="text"
                        value={newsForm.category_pt}
                        onChange={(e) =>
                          setNewsForm((p) => ({ ...p, category_pt: e.target.value }))
                        }
                        className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold mb-1">Categoria (EN)</label>
                      <input
                        type="text"
                        value={newsForm.category_en}
                        onChange={(e) =>
                          setNewsForm((p) => ({ ...p, category_en: e.target.value }))
                        }
                        className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold mb-1">Resumo (PT)</label>
                      <textarea
                        rows={2}
                        value={newsForm.summary_pt}
                        onChange={(e) =>
                          setNewsForm((p) => ({ ...p, summary_pt: e.target.value }))
                        }
                        className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold mb-1">Resumo (EN)</label>
                      <textarea
                        rows={2}
                        value={newsForm.summary_en}
                        onChange={(e) =>
                          setNewsForm((p) => ({ ...p, summary_en: e.target.value }))
                        }
                        className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold mb-1">URL da Imagem</label>
                      <input
                        type="url"
                        value={newsForm.image_url}
                        onChange={(e) =>
                          setNewsForm((p) => ({ ...p, image_url: e.target.value }))
                        }
                        className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold mb-1">Link Externo</label>
                      <input
                        type="url"
                        value={newsForm.external_url}
                        onChange={(e) =>
                          setNewsForm((p) => ({ ...p, external_url: e.target.value }))
                        }
                        className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                      />
                    </div>
                  </div>

                  <div className="flex justify-between items-center pt-2">
                    <label className="inline-flex items-center space-x-2 text-xs font-bold">
                      <input
                        type="checkbox"
                        checked={newsForm.is_published}
                        onChange={(e) =>
                          setNewsForm((p) => ({ ...p, is_published: e.target.checked }))
                        }
                      />
                      <span>Publicada na página inicial</span>
                    </label>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setShowNewsForm(false)}
                        className="px-4 py-2 rounded-xl border border-[#C5C29F] text-xs font-bold"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2 rounded-xl bg-[#BE4A01] text-white text-xs font-bold flex items-center space-x-1.5"
                      >
                        <Save className="w-4 h-4" />
                        <span>Salvar Notícia</span>
                      </button>
                    </div>
                  </div>
                </form>
              )}

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {newsList.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white rounded-2xl border border-[#C5C29F]/70 overflow-hidden shadow-sm flex flex-col"
                  >
                    <div className="h-32 bg-[#3F3E20] relative">
                      {item.image_url && (
                        <img
                          src={item.image_url}
                          alt={item.title_pt}
                          className="w-full h-full object-cover"
                        />
                      )}
                      <span
                        className={`absolute top-2 right-2 text-[10px] font-bold px-2 py-0.5 rounded-full ${BADGE_COLOR_CLASSES[item.badge_color] || BADGE_COLOR_CLASSES.telha
                          }`}
                      >
                        {item.category_pt}
                      </span>
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                      <div>
                        <p className="text-[10px] font-bold text-[#3F3E20]/50">
                          Ordem #{item.order_index || 1} •{' '}
                          {item.is_published !== false ? 'Publicada' : 'Oculta'}
                        </p>
                        <h3 className="font-extrabold text-sm text-[#3F3E20]">{item.title_pt}</h3>
                        <p className="text-[11px] text-[#3F3E20]/70 line-clamp-2 mt-1">
                          {item.summary_pt}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 pt-2 border-t border-[#C5C29F]/40">
                        <button
                          onClick={() => openEditNews(item)}
                          className="flex-1 px-3 py-1.5 rounded-lg border border-[#C5C29F] hover:bg-[#F6F5EB] text-xs font-bold"
                        >
                          Editar
                        </button>
                        <button
                          onClick={() => handleToggleNewsPublished(item)}
                          className="p-1.5 rounded-lg border border-[#C5C29F] hover:bg-[#F6F5EB]"
                        >
                          {item.is_published !== false ? (
                            <Eye className="w-4 h-4 text-[#777D45]" />
                          ) : (
                            <EyeOff className="w-4 h-4 text-slate-400" />
                          )}
                        </button>
                        <button
                          onClick={() =>
                            setConfirmModal({
                              title: 'Excluir notícia?',
                              message: `Remover "${item.title_pt}" da plataforma?`,
                              confirmLabel: 'Excluir',
                              danger: true,
                              onConfirm: () => handleDeleteNews(item)
                            })
                          }
                          className="p-1.5 rounded-lg border border-[#C5C29F] hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ABA: GESTÃO DE USUÁRIOS */}
          {adminTab === 'users' && (
            <div className="bg-white rounded-2xl border border-[#C5C29F]/70 p-6 shadow-sm space-y-5">
              <div className="flex flex-wrap justify-between items-center gap-3">
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'all', label: `Todos (${usersList.length})` },
                    {
                      id: 'pending',
                      label: `Aguardando Aprovação (${pendingUsersCount})`
                    },
                    {
                      id: 'approved',
                      label: `Aprovados (${usersList.length - pendingUsersCount})`
                    }
                  ].map((f) => (
                    <button
                      key={f.id}
                      onClick={() => setUserFilter(f.id)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition ${userFilter === f.id
                          ? 'bg-[#3F3E20] text-white border-[#3F3E20]'
                          : 'bg-[#F6F5EB] text-[#3F3E20] border-[#C5C29F]'
                        }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <div className="relative flex-1 sm:w-64">
                    <Search className="w-4 h-4 text-[#3F3E20]/40 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      placeholder="Buscar nome, e-mail, base ou país..."
                      className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB] focus:outline-none focus:border-[#BE4A01]"
                    />
                  </div>
                  <button
                    onClick={handleRefreshUsers}
                    disabled={refreshingUsers}
                    className="p-2 rounded-xl border border-[#C5C29F] bg-[#F6F5EB] hover:bg-[#C5C29F]/30 text-[#3F3E20]"
                    title="Atualizar lista"
                  >
                    <SyncRefreshIcon
                      className={`w-4 h-4 ${refreshingUsers ? 'animate-spin' : ''}`}
                    />
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#C5C29F]/60 text-[#3F3E20]/70 uppercase text-[10px]">
                      <th className="py-3 px-3">Usuário</th>
                      <th className="py-3 px-3">Base / País</th>
                      <th className="py-3 px-3">Nível de Acesso</th>
                      <th className="py-3 px-3">Status</th>
                      <th className="py-3 px-3 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#C5C29F]/30">
                    {filteredUsers.map((user) => {
                      const approved = isUserApproved(user);
                      return (
                        <tr key={user.id} className="hover:bg-[#F6F5EB]/60 transition">
                          <td className="py-3.5 px-3">
                            <div className="flex items-center space-x-3">
                              <UserAvatar
                                src={user.avatar_url}
                                name={user.full_name}
                                size="sm"
                              />
                              <div className="min-w-0">
                                <p className="font-bold text-[#3F3E20] truncate">
                                  {user.full_name}
                                </p>
                                <p className="text-[11px] text-[#3F3E20]/60 truncate">
                                  {user.email}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-3 text-[#3F3E20]/80">
                            <p>{user.ywam_base || '—'}</p>
                            {user.country && (
                              <p className="text-[10px] text-[#3F3E20]/60 flex items-center space-x-1 mt-0.5">
                                <MapPinIcon className="w-3 h-3 text-[#BE4A01]" />
                                <span>{user.country}</span>
                              </p>
                            )}
                          </td>
                          <td className="py-3.5 px-3">
                            <select
                              value={user.role || 'student'}
                              onChange={(e) => handleUpdateUserRole(user.id, e.target.value)}
                              className="px-2.5 py-1.5 rounded-lg border border-[#C5C29F] bg-[#F6F5EB] font-bold text-[11px]"
                            >
                              <option value="student">Estudante</option>
                              <option value="teacher">Professor OBT</option>
                              <option value="admin">Administrador</option>
                            </select>
                          </td>
                          <td className="py-3.5 px-3">
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${approved
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-amber-100 text-amber-800'
                                }`}
                            >
                              {approved ? 'Aprovado' : 'Pendente'}
                            </span>
                          </td>
                          <td className="py-3.5 px-3 text-right">
                            {user.role === 'admin' ? (
                              <span className="text-[10px] font-bold text-[#3F3E20]/50">
                                Admin sempre liberado
                              </span>
                            ) : approved ? (
                              <button
                                onClick={() =>
                                  setConfirmModal({
                                    title: 'Revogar acesso?',
                                    message: `Deseja bloquear temporariamente o acesso de "${user.full_name}" aos módulos?`,
                                    confirmLabel: 'Revogar Acesso',
                                    danger: true,
                                    onConfirm: () => applyUserApprovalUpdate(user.id, false)
                                  })
                                }
                                className="px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 font-bold text-[11px] inline-flex items-center space-x-1"
                              >
                                <Lock className="w-3.5 h-3.5" />
                                <span>Revogar</span>
                              </button>
                            ) : (
                              <button
                                onClick={() => applyUserApprovalUpdate(user.id, true)}
                                className="px-3 py-1.5 rounded-lg bg-[#777D45] hover:bg-[#3F3E20] text-white font-bold text-[11px] inline-flex items-center space-x-1 shadow-sm"
                              >
                                <UserCheck className="w-3.5 h-3.5" />
                                <span>Aprovar</span>
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                    {filteredUsers.length === 0 && (
                      <tr>
                        <td
                          colSpan={5}
                          className="py-8 text-center text-[#3F3E20]/60 font-medium"
                        >
                          Nenhum usuário encontrado com esse filtro.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ABA: OFERTAS */}
          {adminTab === 'donations' && <AdminDonationsTab />}
            <AdminDonationsTab
              donations={donationsList}
              onDonationsChange={setDonationsList}
              supabaseUrl={SUPABASE_URL}
              supabaseAnonKey={SUPABASE_ANON_KEY}
              sessionToken={sessionToken}
              currentUser={currentUser}
              lang={lang}
              notify={notify}
            />
        </main>
      )}

      {/* ================================================================= */}
      {/* MODAL DE LOGIN / CADASTRO                                         */}
      {/* ================================================================= */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md max-h-[92vh] overflow-y-auto rounded-2xl border border-[#C5C29F] shadow-2xl p-6 sm:p-8 space-y-5 relative">
            <button
              onClick={() => setShowAuthModal(false)}
              className="absolute top-4 right-4 p-2 rounded-lg text-[#3F3E20]/60 hover:text-[#BE4A01] hover:bg-[#F6F5EB]"
              aria-label="Fechar"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-3">
              <ObtLogo compact />
              <div className="flex bg-[#F6F5EB] p-1 rounded-xl border border-[#C5C29F]/60">
                <button
                  type="button"
                  onClick={() => setAuthMode('login')}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg transition ${authMode === 'login'
                      ? 'bg-[#3F3E20] text-white shadow'
                      : 'text-[#3F3E20]/70 hover:text-[#3F3E20]'
                    }`}
                >
                  Entrar
                </button>
                <button
                  type="button"
                  onClick={() => setAuthMode('signup')}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg transition ${authMode === 'signup'
                      ? 'bg-[#3F3E20] text-white shadow'
                      : 'text-[#3F3E20]/70 hover:text-[#3F3E20]'
                    }`}
                >
                  Solicitar Cadastro
                </button>
              </div>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-3.5">
              {authMode === 'signup' && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-[#3F3E20] mb-1">
                      Nome Completo
                    </label>
                    <input
                      type="text"
                      required
                      value={authForm.full_name}
                      onChange={(e) =>
                        setAuthForm((p) => ({ ...p, full_name: e.target.value }))
                      }
                      placeholder="Ex.: Maria Oliveira"
                      className="w-full p-3 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB] focus:outline-none focus:border-[#BE4A01]"
                    />
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-[#3F3E20] mb-1">
                        Base JOCUM / Organização
                      </label>
                      <input
                        type="text"
                        value={authForm.ywam_base}
                        onChange={(e) =>
                          setAuthForm((p) => ({ ...p, ywam_base: e.target.value }))
                        }
                        placeholder="Ex.: JOCUM Curitiba"
                        className="w-full p-3 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB] focus:outline-none focus:border-[#BE4A01]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#3F3E20] mb-1">
                        {t.country_label}
                      </label>
                      <div className="relative">
                        <MapPinIcon className="w-4 h-4 text-[#3F3E20]/40 absolute left-3 top-3" />
                        <input
                          type="text"
                          list="obt-countries-list"
                          value={authForm.country}
                          onChange={(e) =>
                            setAuthForm((p) => ({ ...p, country: e.target.value }))
                          }
                          placeholder={t.country_placeholder}
                          className="w-full pl-9 pr-3 py-3 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB] focus:outline-none focus:border-[#BE4A01]"
                        />
                      </div>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#3F3E20] mb-1">
                      {t.avatar_url_label}
                    </label>
                    <div className="flex items-center space-x-3">
                      <UserAvatar
                        src={authForm.avatar_url}
                        name={authForm.full_name}
                        size="lg"
                      />
                      <input
                        type="url"
                        value={authForm.avatar_url}
                        onChange={(e) =>
                          setAuthForm((p) => ({ ...p, avatar_url: e.target.value }))
                        }
                        placeholder={t.avatar_url_placeholder}
                        className="flex-1 p-3 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB] focus:outline-none focus:border-[#BE4A01]"
                      />
                    </div>
                    <p className="text-[10px] text-[#3F3E20]/60 mt-1">
                      {t.avatar_signup_hint}
                    </p>
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-bold text-[#3F3E20] mb-1">E-mail</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#3F3E20]/40 absolute left-3 top-3" />
                  <input
                    type="email"
                    required
                    value={authForm.email}
                    onChange={(e) =>
                      setAuthForm((p) => ({ ...p, email: e.target.value }))
                    }
                    placeholder="voce@exemplo.com"
                    className="w-full pl-9 pr-3 py-3 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB] focus:outline-none focus:border-[#BE4A01]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#3F3E20] mb-1">Senha</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#3F3E20]/40 absolute left-3 top-3" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={authForm.password}
                    onChange={(e) =>
                      setAuthForm((p) => ({ ...p, password: e.target.value }))
                    }
                    placeholder="Mínimo 6 caracteres"
                    className="w-full pl-9 pr-10 py-3 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB] focus:outline-none focus:border-[#BE4A01]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-3 text-[#3F3E20]/50 hover:text-[#BE4A01]"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {authMode === 'signup' && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900 flex items-start space-x-2">
                  <ApprovalAlertIcon className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
                  <span>
                    Novos cadastros passam por aprovação de um Administrador antes da liberação dos
                    módulos.
                  </span>
                </div>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3.5 rounded-xl bg-[#BE4A01] hover:bg-[#9E3B00] text-white text-xs font-bold uppercase tracking-wider shadow-md transition disabled:opacity-60"
              >
                {authLoading
                  ? 'Processando...'
                  : authMode === 'login'
                    ? 'Entrar na Plataforma'
                    : 'Enviar Solicitação'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* MODAL DE COMPLEMENTAÇÃO / EDIÇÃO DE PERFIL (MEU PERFIL)           */}
      {/* ================================================================= */}
      {showProfileModal && currentUser && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md max-h-[92vh] overflow-y-auto rounded-2xl border border-[#C5C29F] shadow-2xl p-6 sm:p-8 space-y-5 relative">
            <button
              onClick={() => setShowProfileModal(false)}
              className="absolute top-4 right-4 p-2 rounded-lg text-[#3F3E20]/60 hover:text-[#BE4A01] hover:bg-[#F6F5EB]"
              aria-label="Fechar"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1 pr-6">
              <h3 className="font-extrabold text-lg text-[#3F3E20]">
                {t.profile_modal_title}
              </h3>
              <p className="text-[11px] text-[#3F3E20]/70">{t.profile_modal_sub}</p>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="p-4 rounded-2xl bg-[#F6F5EB] border border-[#C5C29F]/60 flex flex-col sm:flex-row items-center gap-4">
                <UserAvatar
                  src={profileForm.avatar_url}
                  name={profileForm.full_name || currentUser.full_name}
                  size="xl"
                />
                <div className="flex-1 space-y-2 text-center sm:text-left w-full">
                  <input
                    ref={avatarFileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleAvatarFileUpload}
                    className="hidden"
                  />
                  <div className="flex flex-wrap justify-center sm:justify-start gap-2">
                    <button
                      type="button"
                      disabled={avatarUploading}
                      onClick={() => avatarFileInputRef.current?.click()}
                      className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-[#3F3E20] hover:bg-[#BE4A01] text-[#F6F5EB] text-xs font-bold transition disabled:opacity-60"
                    >
                      <CameraIcon className="w-3.5 h-3.5" />
                      <span>
                        {avatarUploading ? t.profile_uploading : t.profile_upload_btn}
                      </span>
                    </button>
                    {profileForm.avatar_url && (
                      <button
                        type="button"
                        onClick={() => setProfileForm((p) => ({ ...p, avatar_url: '' }))}
                        className="px-3 py-2 rounded-xl border border-[#C5C29F] bg-white hover:bg-red-50 hover:text-red-600 text-[11px] font-bold text-[#3F3E20]/80 transition"
                      >
                        {t.profile_remove_avatar}
                      </button>
                    )}
                  </div>
                  <input
                    type="url"
                    value={profileForm.avatar_url}
                    onChange={(e) =>
                      setProfileForm((p) => ({ ...p, avatar_url: e.target.value }))
                    }
                    placeholder={t.avatar_url_placeholder}
                    className="w-full px-3 py-2 text-[11px] rounded-xl border border-[#C5C29F] bg-white focus:outline-none focus:border-[#BE4A01]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#3F3E20] mb-1">
                  Nome Completo *
                </label>
                <input
                  type="text"
                  required
                  value={profileForm.full_name}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, full_name: e.target.value }))
                  }
                  className="w-full p-3 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB] focus:outline-none focus:border-[#BE4A01]"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#3F3E20] mb-1">
                    Base JOCUM / Organização
                  </label>
                  <input
                    type="text"
                    value={profileForm.ywam_base}
                    onChange={(e) =>
                      setProfileForm((p) => ({ ...p, ywam_base: e.target.value }))
                    }
                    className="w-full p-3 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB] focus:outline-none focus:border-[#BE4A01]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#3F3E20] mb-1">
                    {t.country_label}
                  </label>
                  <div className="relative">
                    <MapPinIcon className="w-4 h-4 text-[#3F3E20]/40 absolute left-3 top-3" />
                    <input
                      type="text"
                      list="obt-countries-list"
                      value={profileForm.country}
                      onChange={(e) =>
                        setProfileForm((p) => ({ ...p, country: e.target.value }))
                      }
                      placeholder={t.country_placeholder}
                      className="w-full pl-9 pr-3 py-3 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB] focus:outline-none focus:border-[#BE4A01]"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#3F3E20]/70 mb-1">
                  {t.profile_email_readonly}
                </label>
                <input
                  type="email"
                  disabled
                  value={currentUser.email || ''}
                  className="w-full p-3 text-xs rounded-xl border border-[#C5C29F]/60 bg-[#C5C29F]/20 text-[#3F3E20]/70 cursor-not-allowed"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowProfileModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-[#C5C29F] bg-[#F6F5EB] text-xs font-bold text-[#3F3E20]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={profileSaving || avatarUploading}
                  className="px-5 py-2.5 rounded-xl bg-[#BE4A01] hover:bg-[#9E3B00] text-white text-xs font-bold shadow flex items-center space-x-2 transition disabled:opacity-60"
                >
                  <Save className="w-4 h-4" />
                  <span>{profileSaving ? t.profile_saving : t.profile_save_btn}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* MODAL DE CONFIRMAÇÃO SEGURO (SEM alert/confirm)                   */}
      {/* ================================================================= */}
      {confirmModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded-2xl border border-[#C5C29F] shadow-2xl p-6 space-y-4">
            <h3 className="text-base font-extrabold text-[#3F3E20]">{confirmModal.title}</h3>
            <p className="text-xs text-[#3F3E20]/80 leading-relaxed">{confirmModal.message}</p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setConfirmModal(null)}
                className="px-4 py-2 rounded-xl border border-[#C5C29F] bg-[#F6F5EB] text-xs font-bold text-[#3F3E20]"
              >
                Cancelar
              </button>
              <button
                onClick={() => {
                  const fn = confirmModal.onConfirm;
                  setConfirmModal(null);
                  if (fn) fn();
                }}
                className={`px-4 py-2 rounded-xl text-white text-xs font-bold shadow ${confirmModal.danger
                    ? 'bg-red-600 hover:bg-red-700'
                    : 'bg-[#BE4A01] hover:bg-[#9E3B00]'
                  }`}
              >
                {confirmModal.confirmLabel || 'Confirmar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TOAST NOTIFICATION */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-[60] max-w-sm px-4 py-3 rounded-xl shadow-2xl border flex items-start space-x-3 text-xs font-bold ${toast.type === 'error'
              ? 'bg-red-700 text-white border-red-400'
              : 'bg-[#3F3E20] text-[#F6F5EB] border-[#C5C29F]/40'
            }`}
        >
          {toast.type === 'error' ? (
            <ApprovalAlertIcon className="w-4 h-4 shrink-0 mt-0.5 text-red-200" />
          ) : (
            <CheckCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#BE4A01]" />
          )}
          <span className="leading-snug">{toast.message}</span>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ObtPlatformApp />
    </ErrorBoundary>
  );
}
