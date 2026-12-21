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
  'Brasil', 'Portugal', 'Angola', 'Moçambique', 'Cabo Verde', 'Guiné-Bissau',
  'São Tomé e Príncipe', 'Timor-Leste', 'Estados Unidos', 'Canadá', 'Reino Unido',
  'Espanha', 'França', 'Alemanha', 'Suíça', 'Argentina', 'Uruguai', 'Paraguai',
  'Bolívia', 'Peru', 'Colômbia', 'México', 'Nigéria', 'Quênia', 'África do Sul',
  'Gana', 'Índia', 'Indonésia', 'Filipinas', 'Japão', 'Coreia do Sul', 'Austrália'
];

const isValidAvatarUrl = (url = '') => {
  const trimmed = (url || '').trim();
  if (!trimmed) return true;
  return /^https?:\/\/.+/i.test(trimmed);
};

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
      ? 'Limite temporário de envio de e-mails atingido. Aguarde alguns minutos ou confirme no Supabase.'
      : 'Temporary email sending rate limit exceeded. Please wait or confirm manually in Supabase.';
  }
  if (lower.includes('invalid login credentials')) {
    return lang === 'pt' ? 'E-mail ou senha inválidos.' : 'Invalid email or password.';
  }
  if (lower.includes('email not confirmed')) {
    return lang === 'pt' ? 'Seu e-mail ainda não foi confirmado.' : 'Your email has not been confirmed yet.';
  }
  if (lower.includes('user already registered')) {
    return lang === 'pt' ? 'Este e-mail já está cadastrado.' : 'This email is already registered.';
  }
  return message || (lang === 'pt' ? 'Falha na autenticação.' : 'Authentication failed.');
};

const getVideoEmbed = (url = '') => {
  const clean = (url || '').trim();
  if (!clean) return null;
  try {
    const parsed = new URL(clean);
    if (parsed.hostname.includes('youtube.com') && parsed.searchParams.get('v')) {
      return { type: 'iframe', src: `https://www.youtube.com/embed/${parsed.searchParams.get('v')}` };
    }
    if (parsed.hostname.includes('youtu.be') && parsed.pathname.length > 1) {
      return { type: 'iframe', src: `https://www.youtube.com/embed/${parsed.pathname.slice(1)}` };
    }
    if (parsed.hostname.includes('vimeo.com')) {
      const id = parsed.pathname.split('/').filter(Boolean).pop();
      if (id && /^\d+$/.test(id)) {
        return { type: 'iframe', src: `https://player.vimeo.com/video/${id}` };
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

const isDonationConfirmed = (donation) => Boolean(donation?.is_confirmed);

// ============================================================================
// ÍCONES SVG LOCAIS
// ============================================================================
const InstagramIcon = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>
);

const PendingClockIcon = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);

const SyncRefreshIcon = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
    <path d="M21 3v5h-5" />
  </svg>
);

const CameraIcon = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
    <circle cx="12" cy="13" r="3" />
  </svg>
);

// ============================================================================
// LOGO & AVATAR
// ============================================================================
const ObtLogo = ({ dark = false, compact = false }) => (
  <div className="flex items-center space-x-2.5 select-none">
    <div className={`${compact ? 'w-9 h-9 rounded-xl' : 'w-11 h-11 rounded-xl'} bg-[#3F3E20] border border-[#C5C29F]/40 flex items-center justify-center p-1.5 shadow-sm shrink-0`}>
      <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
        <path d="M 15,29 C 26,23 38,24 46,30 L 46,74 C 38,68 26,67 15,73 Z" fill="#F6F5EB" />
        <path d="M 22,41 L 39,41" stroke="#3F3E20" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M 22,51 L 39,51" stroke="#3F3E20" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M 22,61 L 34,61" stroke="#3F3E20" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="51" cy="50" r="5" fill="#BE4A01" />
        <path d="M 58,39 A 15,15 0 0,1 58,61" fill="none" stroke="#F6F5EB" strokeWidth="5.5" strokeLinecap="round" />
        <path d="M 66,31 A 26,26 0 0,1 66,69" fill="none" stroke="#89AAA3" strokeWidth="5.5" strokeLinecap="round" />
        <path d="M 74,23 A 37,37 0 0,1 74,77" fill="none" stroke="#C5C29F" strokeWidth="5" strokeLinecap="round" />
        <path d="M 20,84 Q 50,92 80,84" fill="none" stroke="#BE4A01" strokeWidth="4.8" strokeLinecap="round" />
      </svg>
    </div>
    <div className="leading-none">
      <div className="flex items-center space-x-1.5">
        <span className={`font-extrabold tracking-tight ${compact ? 'text-lg' : 'text-xl'} ${dark ? 'text-[#F6F5EB]' : 'text-[#3F3E20]'}`}>
          OBT
        </span>
        <span className="bg-[#89AAA3] text-[#3F3E20] text-[9px] font-extrabold px-1.5 py-0.5 rounded uppercase tracking-wider">
          by SHEMA
        </span>
      </div>
      {!compact && (
        <span className={`text-[9px] font-bold tracking-[0.16em] uppercase block mt-1 ${dark ? 'text-[#C5C29F]' : 'text-[#BE4A01]'}`}>
          Oral Biblical Translation
        </span>
      )}
    </div>
  </div>
);

const UserAvatar = ({ src = '', name = '', size = 'md', className = '' }) => {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  const sizeMap = {
    sm: 'w-8 h-8 text-[11px]',
    md: 'w-9 h-9 text-xs',
    lg: 'w-12 h-12 text-sm',
    xl: 'w-20 h-20 text-xl'
  };
  const validSrc = src && isValidAvatarUrl(src) ? src.trim() : '';
  return (
    <div className={`${sizeMap[size] || sizeMap.md} rounded-full bg-[#3F3E20] text-[#F6F5EB] font-bold flex items-center justify-center shrink-0 shadow overflow-hidden border border-[#C5C29F]/70 ${className}`}>
      {validSrc && !failed ? (
        <img src={validSrc} alt={name || 'Avatar'} className="w-full h-full object-cover" onError={() => setFailed(true)} />
      ) : (
        <span>{getInitials(name)}</span>
      )}
    </div>
  );
};

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Erro inesperado na aplicação.' };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F6F5EB] text-[#3F3E20] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#C5C29F] rounded-2xl shadow-xl p-8 text-center space-y-4">
            <ObtLogo />
            <h1 className="text-lg font-extrabold">Ops! Algo saiu do esperado.</h1>
            <p className="text-xs text-[#3F3E20]/75">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-xl bg-[#BE4A01] text-white text-xs font-bold"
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
// DICIONÁRIO BILÍNGUE & DADOS INICIAIS
// ============================================================================
const TRANSLATIONS = {
  pt: {
    nav_shema: 'Base SHEMA', nav_modules: 'Módulos', nav_news: 'Notícias', nav_donate: 'Ofertar',
    btn_access: 'Acessar Plataforma', btn_enter_lms: 'Área do Aluno', btn_admin_panel: 'Painel Admin',
    btn_public_site: 'Site Público', btn_logout: 'Sair', verifying_email: 'Validando confirmação...',
    signup_pending_toast: 'Solicitação enviada! Aguarde aprovação de um Administrador.',
    signup_confirm_email_pending_toast: 'Cadastro criado! Confirme seu e-mail e aguarde aprovação.',
    country_label: 'País', country_placeholder: 'Ex.: Brasil', avatar_url_label: 'Foto / Avatar (opcional)',
    avatar_url_placeholder: 'https://.../sua-foto.jpg',
    avatar_signup_hint: 'Opcional: cole um link de imagem ou envie depois em Meu Perfil.',
    profile_btn: 'Meu Perfil', profile_modal_title: 'Meu Perfil',
    profile_modal_sub: 'Atualize seus dados pessoais, país e foto de perfil.',
    profile_complete_banner_title: 'Complete seu cadastro',
    profile_complete_banner_desc: 'Adicione seu país e foto de perfil.',
    profile_complete_btn: 'Completar Perfil', profile_save_btn: 'Salvar Perfil', profile_saving: 'Salvando...',
    profile_saved_toast: 'Perfil atualizado com sucesso!', profile_upload_btn: 'Enviar Foto',
    profile_uploading: 'Enviando...', profile_remove_avatar: 'Remover foto',
    profile_email_readonly: 'E-mail (não editável)', profile_invalid_url: 'Informe uma URL http(s) válida.',
    hero_quote: '"Assim na terra como no céu — Até que todos ouçam."',
    hero_badge: 'Ferramenta OBT • Derivada do SHEMA',
    hero_title: 'OBT: Formação em Tradução Oral da Bíblia',
    hero_subtitle: 'Plataforma derivada do SHEMA, capacitando missionários em coleta de áudio, cordéis e análise de gêneros.',
    hero_cta_start: 'Iniciar Treinamento', hero_cta_donate: 'Apoiar o Ministério',
    stat_1: 'Módulos', stat_2: 'Cordel', stat_3: 'App SHEMA',
    app_card_title: 'Aplicativo SHEMA — Oral Collector', app_card_badge: 'App Oficial SHEMA',
    app_card_desc: 'Baixe o Oral Collector no Android ou iPhone para gravar, editar e classificar histórias orais.',
    app_download_android: 'Android', app_download_ios: 'iPhone',
    cordel_card_title: 'Cordel Completo em Áudio', cordel_card_sub: 'Internalização diária por módulo',
    shema_tag: 'BASE PRINCIPAL', shema_title: 'SHEMA: A Base da Plataforma OBT',
    shema_desc: 'Inspirado em Deuteronômio 6, o SHEMA é a base missionária da qual nasce a plataforma OBT.',
    obt_model_title: 'OBT (Oral Biblical Translation)', obt_model_desc: 'Tradução bíblica direta na modalidade oral.',
    omt_model_title: 'OMT (Oral Multimodal Translation)', omt_model_desc: 'Integração de áudio, arte, drama e cordel.',
    tripe_title: 'O Tripé da Base SHEMA',
    tripe_1_t: 'Metodologia Pedagógica OBT', tripe_1_d: 'Trilha modular focada em gêneros discursivos.',
    tripe_2_t: 'Aplicativo SHEMA — Oral Collector', tripe_2_d: 'Gravação, edição e checagem em campo.',
    tripe_3_t: 'Cordel & Internalização', tripe_3_d: 'Poesia popular em áudio para retenção diária.',
    modules_tag: 'CURRÍCULO', modules_title: 'Trilha de Módulos OBT',
    modules_desc: 'Acompanhe seu progresso individualmente em cada módulo.', modules_card_cta: 'Acessar Módulo',
    news_tag: 'NOTÍCIAS & CAMPO', news_title: 'Notícias e Projetos Ativos', news_follow: 'Siga',
    news_read_more: 'Ver detalhes', news_empty: 'Nenhuma notícia publicada no momento.',
    donate_tag: 'APOIE O MINISTÉRIO', donate_title: 'Invista na Tradução Bíblica Oral',
    donate_desc: 'Sua oferta viabiliza workshops e ferramentas da OBT e do SHEMA.',
    donate_card_title: 'Registrar uma Oferta', donate_custom_label: 'Outro valor',
    donate_name_label: 'Seu nome (opcional)', donate_email_label: 'Seu e-mail (opcional)',
    donate_method_label: 'Forma de Contribuição', donate_copy_pix: 'Copiar Chave PIX',
    donate_confirm_btn: 'Registrar Oferta', footer_copy: '"Assim na terra como no céu."',
    footer_sub: 'OBT — Oral Biblical Translation • Derivada do SHEMA', footer_cta: 'Acessar Módulos',
    pending_badge: 'Aguardando Liberação', pending_title: 'Seu cadastro está aguardando aprovação',
    pending_desc: 'Assim que um Administrador aprovar sua conta, o acesso será liberado.',
    pending_email_label: 'E-mail', pending_base_label: 'Base', pending_status_label: 'Status',
    pending_check_btn: 'Verificar status', pending_checking: 'Verificando...',
    pending_still: 'Sua conta ainda aguarda aprovação.',
    lms_back_site: 'Voltar ao Site', lms_dashboard_title: 'Seus Módulos de Treinamento',
    lms_dashboard_sub: 'Progresso registrado separadamente em cada módulo.',
    lms_summary_total: 'Módulos', lms_summary_progress: 'Em andamento', lms_summary_done: 'Concluídos',
    lms_status_not_started: 'Não iniciado', lms_status_in_progress: 'Em andamento',
    lms_status_completed: 'Concluído', lms_status_soon: 'Em breve',
    lms_lessons_count: 'aulas', lms_lesson_count_one: 'aula', lms_enter_module: 'Abrir Módulo',
    lms_back_modules: 'Todos os Módulos', lms_module_progress: 'Progresso do Módulo',
    lms_no_lessons: 'Nenhuma aula publicada neste módulo ainda.',
    lms_mark_complete: 'Concluir Aula', lms_marked_complete: 'Aula Concluída',
    lms_cordel_title: 'Cordel do Módulo', lms_cordel_sub: 'Áudio e letra para internalização.',
    lms_cordel_show_lyrics: 'Ver Letra', lms_cordel_hide_lyrics: 'Ocultar Letra',
    lms_tab_qa: 'Dúvidas (Q&A)', lms_tab_dynamic: 'Dinâmica Prática', lms_tab_materials: 'PDFs de Apoio',
    lms_qa_placeholder: 'Escreva sua dúvida...', lms_qa_send: 'Enviar Dúvida', lms_qa_empty: 'Nenhuma dúvida ainda.',
    lms_answer_placeholder: 'Responder como instrutor/admin...', lms_answer_send: 'Publicar Resposta',
    lms_dynamic_done: 'Dinâmica Concluída', lms_dynamic_mark: 'Marcar Dinâmica como Concluída',
    lms_materials_empty: 'Nenhum PDF anexado.', lms_support_title: 'Suporte via WhatsApp',
    lms_support_desc: 'Dúvidas técnicas? Fale com a equipe.', lms_support_btn: 'Conversar no WhatsApp'
  },
  en: {
    nav_shema: 'SHEMA Base', nav_modules: 'Modules', nav_news: 'News', nav_donate: 'Donate',
    btn_access: 'Access Platform', btn_enter_lms: 'Student Portal', btn_admin_panel: 'Admin Panel',
    btn_public_site: 'Public Site', btn_logout: 'Sign Out', verifying_email: 'Verifying confirmation...',
    signup_pending_toast: 'Request submitted! Awaiting Administrator approval.',
    signup_confirm_email_pending_toast: 'Account created! Confirm email and await approval.',
    country_label: 'Country', country_placeholder: 'e.g., Brazil', avatar_url_label: 'Photo / Avatar (optional)',
    avatar_url_placeholder: 'https://.../your-photo.jpg',
    avatar_signup_hint: 'Optional: paste an image URL or upload later in My Profile.',
    profile_btn: 'My Profile', profile_modal_title: 'My Profile',
    profile_modal_sub: 'Update your personal info, country, and avatar.',
    profile_complete_banner_title: 'Complete your profile',
    profile_complete_banner_desc: 'Add your country and avatar.',
    profile_complete_btn: 'Complete Profile', profile_save_btn: 'Save Profile', profile_saving: 'Saving...',
    profile_saved_toast: 'Profile updated!', profile_upload_btn: 'Upload Photo',
    profile_uploading: 'Uploading...', profile_remove_avatar: 'Remove photo',
    profile_email_readonly: 'Email (read-only)', profile_invalid_url: 'Enter a valid http(s) URL.',
    hero_quote: '"On earth as it is in heaven — Until all hear."',
    hero_badge: 'OBT Tool • Derived from SHEMA',
    hero_title: 'OBT: Oral Biblical Translation Training',
    hero_subtitle: 'Platform derived from SHEMA, equipping missionaries in audio collection and cordel.',
    hero_cta_start: 'Start Training', hero_cta_donate: 'Support Ministry',
    stat_1: 'Modules', stat_2: 'Cordel', stat_3: 'SHEMA App',
    app_card_title: 'SHEMA App — Oral Collector', app_card_badge: 'Official SHEMA App',
    app_card_desc: 'Download Oral Collector on Android or iPhone.',
    app_download_android: 'Android', app_download_ios: 'iPhone',
    cordel_card_title: 'Complete Audio Cordel', cordel_card_sub: 'Daily internalization per module',
    shema_tag: 'FOUNDATION', shema_title: 'SHEMA: Foundation of OBT',
    shema_desc: 'Inspired by Deuteronomy 6, SHEMA is the foundation of OBT.',
    obt_model_title: 'OBT (Oral Biblical Translation)', obt_model_desc: 'Direct oral Bible translation.',
    omt_model_title: 'OMT (Oral Multimodal Translation)', omt_model_desc: 'Audio, art, drama, and cordel.',
    tripe_title: 'The SHEMA Base Tripod',
    tripe_1_t: 'OBT Methodology', tripe_1_d: 'Modular discourse genre track.',
    tripe_2_t: 'Oral Collector App', tripe_2_d: 'Field recording and editing.',
    tripe_3_t: 'Cordel & Internalization', tripe_3_d: 'Audio poetry for retention.',
    modules_tag: 'CURRICULUM', modules_title: 'OBT Learning Modules',
    modules_desc: 'Track progress per module.', modules_card_cta: 'Open Module',
    news_tag: 'NEWS & FIELD', news_title: 'News & Active Projects', news_follow: 'Follow',
    news_read_more: 'Learn more', news_empty: 'No news published yet.',
    donate_tag: 'SUPPORT MINISTRY', donate_title: 'Invest in Oral Bible Translation',
    donate_desc: 'Your gift supports workshops and OBT/SHEMA tools.',
    donate_card_title: 'Record an Offering', donate_custom_label: 'Custom amount',
    donate_name_label: 'Name (optional)', donate_email_label: 'Email (optional)',
    donate_method_label: 'Method', donate_copy_pix: 'Copy PIX Key',
    donate_confirm_btn: 'Submit Offering', footer_copy: '"On earth as it is in heaven."',
    footer_sub: 'OBT • Derived from SHEMA', footer_cta: 'Access Modules',
    pending_badge: 'Awaiting Approval', pending_title: 'Account awaiting approval',
    pending_desc: 'Once approved by an Administrator, access will unlock.',
    pending_email_label: 'Email', pending_base_label: 'Base', pending_status_label: 'Status',
    pending_check_btn: 'Check status', pending_checking: 'Checking...',
    pending_still: 'Still awaiting approval.',
    lms_back_site: 'Back to Site', lms_dashboard_title: 'Your Training Modules',
    lms_dashboard_sub: 'Progress tracked per module.',
    lms_summary_total: 'Modules', lms_summary_progress: 'In progress', lms_summary_done: 'Completed',
    lms_status_not_started: 'Not started', lms_status_in_progress: 'In progress',
    lms_status_completed: 'Completed', lms_status_soon: 'Coming soon',
    lms_lessons_count: 'lessons', lms_lesson_count_one: 'lesson', lms_enter_module: 'Open Module',
    lms_back_modules: 'All Modules', lms_module_progress: 'Module Progress',
    lms_no_lessons: 'No lessons published yet.',
    lms_mark_complete: 'Complete Lesson', lms_marked_complete: 'Lesson Completed',
    lms_cordel_title: 'Module Cordel', lms_cordel_sub: 'Audio and lyrics.',
    lms_cordel_show_lyrics: 'Show Lyrics', lms_cordel_hide_lyrics: 'Hide Lyrics',
    lms_tab_qa: 'Q&A', lms_tab_dynamic: 'Exercise', lms_tab_materials: 'PDFs',
    lms_qa_placeholder: 'Write your question...', lms_qa_send: 'Send Question', lms_qa_empty: 'No questions yet.',
    lms_answer_placeholder: 'Reply as instructor/admin...', lms_answer_send: 'Post Reply',
    lms_dynamic_done: 'Completed', lms_dynamic_mark: 'Mark Complete',
    lms_materials_empty: 'No PDFs attached.', lms_support_title: 'WhatsApp Support',
    lms_support_desc: 'Need help? Contact our team.', lms_support_btn: 'Chat on WhatsApp'
  }
};

const INITIAL_MODULES = [
  { id: 'm1', order_index: 1, title_pt: 'Introdução ao OBT & Base SHEMA', title_en: 'Intro to OBT & SHEMA Base', description_pt: 'Origem do SHEMA, conceitos de OBT/OMT e tripé.', description_en: 'SHEMA origin, OBT/OMT concepts, and tripod.', cordel_audio_url: '', cordel_lyrics_pt: 'Escuta bem, meu irmão,\nO Shemá nos ensinou.', cordel_lyrics_en: 'Listen well, friend,\nShema taught the way.', is_published: true },
  { id: 'm2', order_index: 2, title_pt: 'Cordel de Internalização', title_en: 'Internalization Cordel', description_pt: 'Cordel em áudio para retenção diária.', description_en: 'Audio cordel for daily retention.', cordel_audio_url: '', cordel_lyrics_pt: '', cordel_lyrics_en: '', is_published: true },
  { id: 'm3', order_index: 3, title_pt: 'Aplicativo SHEMA — Oral Collector', title_en: 'SHEMA App — Oral Collector', description_pt: 'Abas 1 a 5, gravação e edição.', description_en: 'Tabs 1 to 5, recording and editing.', cordel_audio_url: '', cordel_lyrics_pt: '', cordel_lyrics_en: '', is_published: true }
];

const INITIAL_LESSONS = [
  { id: 'l1', module_id: 'm1', order_index: 1, title_pt: 'O que é a Tradução Bíblica Oral (OBT)', title_en: 'What is Oral Biblical Translation', description_pt: 'Fundamentos de Deuteronômio 6.', description_en: 'Deuteronomy 6 foundations.', video_url: '', instructor_name: 'Equipe SHEMA / OBT', duration_label: '10:20', dynamic_pt: 'Anote 3 razões para a comunicação oral.', dynamic_en: 'Note 3 reasons for oral communication.', is_published: true }
];

const INITIAL_NEWS = [
  { id: 'n1', order_index: 1, title_pt: 'Workshop OBT no campo', title_en: 'OBT Workshop in the field', summary_pt: 'Missionários concluindo coleta narrativa.', summary_en: 'Missionaries completing narrative collection.', category_pt: 'Projeto Ativo', category_en: 'Active Project', badge_color: 'telha', image_url: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&q=80&w=600', external_url: INSTAGRAM_URL, is_published: true }
];

const INITIAL_USERS = [
  { id: 'u1', full_name: 'Lucas Silva', email: 'lucas@jocum.org', ywam_base: 'JOCUM Recife', country: 'Brasil', avatar_url: '', role: 'student', is_approved: true }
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
  const [lang, setLang] = useState('pt');
  const t = TRANSLATIONS[lang] || TRANSLATIONS.pt;
  const [activeView, setActiveView] = useState('landing');
  const [lmsScreen, setLmsScreen] = useState('dashboard');
  const [adminTab, setAdminTab] = useState('modules');
  const [isVerifyingAuthCallback, setIsVerifyingAuthCallback] = useState(false);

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

  const [modules, setModules] = useState(INITIAL_MODULES);
  const [lessons, setLessons] = useState(INITIAL_LESSONS);
  const [materials, setMaterials] = useState([]);
  const [userProgress, setUserProgress] = useState({});
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState([]);
  const [newsList, setNewsList] = useState(INITIAL_NEWS);
  const [usersList, setUsersList] = useState(INITIAL_USERS);
  const [donationsList, setDonationsList] = useState([]);

  const [selectedModuleId, setSelectedModuleId] = useState(null);
  const [selectedLessonId, setSelectedLessonId] = useState(null);
  const [lessonTab, setLessonTab] = useState('qa');
  const [showCordelLyrics, setShowCordelLyrics] = useState(false);
  const [questionInput, setQuestionInput] = useState('');
  const [replyDrafts, setReplyDrafts] = useState({});
  const [postingQa, setPostingQa] = useState(false);

  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [showPassword, setShowPassword] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authForm, setAuthForm] = useState({
    full_name: '', ywam_base: '', country: '', avatar_url: '', email: '', password: ''
  });

  const [showProfileModal, setShowProfileModal] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [profileForm, setProfileForm] = useState({ full_name: '', ywam_base: '', country: '', avatar_url: '' });
  const avatarFileInputRef = useRef(null);

  const [confirmModal, setConfirmModal] = useState(null);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const [offerAmount, setOfferAmount] = useState(100);
  const [offerCustom, setOfferCustom] = useState('');
  const [offerMethod, setOfferMethod] = useState('pix');
  const [offerDonorName, setOfferDonorName] = useState('');
  const [offerDonorEmail, setOfferDonorEmail] = useState('');
  const [offerSubmitting, setOfferSubmitting] = useState(false);

  const [adminSelectedModuleId, setAdminSelectedModuleId] = useState(null);
  const [adminModuleSubTab, setAdminModuleSubTab] = useState('lessons');
  const [showNewModuleForm, setShowNewModuleForm] = useState(false);
  const [moduleForm, setModuleForm] = useState({
    id: null, order_index: 1, title_pt: '', title_en: '', description_pt: '', description_en: '',
    cordel_audio_url: '', cordel_lyrics_pt: '', cordel_lyrics_en: '', is_published: true
  });

  const [showLessonForm, setShowLessonForm] = useState(false);
  const [newLessonForm, setNewLessonForm] = useState({
    id: null, order_index: 1, title_pt: '', title_en: '', description_pt: '', description_en: '',
    video_url: '', instructor_name: 'Equipe SHEMA / OBT', duration_label: '10:00',
    dynamic_pt: '', dynamic_en: '', is_published: true
  });
  const [materialDrafts, setMaterialDrafts] = useState({});

  const [showNewsForm, setShowNewsForm] = useState(false);
  const [newsForm, setNewsForm] = useState({
    id: null, order_index: 1, title_pt: '', title_en: '', summary_pt: '', summary_en: '',
    category_pt: 'Projeto Ativo', category_en: 'Active Project', badge_color: 'telha',
    image_url: '', external_url: '', is_published: true
  });

  const [userSearch, setUserSearch] = useState('');
  const [userFilter, setUserFilter] = useState('all');

  const notify = useCallback((message, type = 'success') => {
    setToast({ message, type });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 4500);
  }, []);

  useEffect(() => () => { if (toastTimerRef.current) clearTimeout(toastTimerRef.current); }, []);

  const fetchOrCreateProfile = useCallback(async (authUser, token) => {
    const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
    if (!authUser?.id || !token) return null;
    const fallbackProfile = {
      id: authUser.id,
      full_name: authUser.user_metadata?.full_name || authUser.email?.split('@')[0] || 'Missionário',
      email: authUser.email || '',
      ywam_base: authUser.user_metadata?.ywam_base || '',
      country: authUser.user_metadata?.country || '',
      avatar_url: authUser.user_metadata?.avatar_url || '',
      role: 'student',
      is_approved: false
    };
    try {
      const res = await fetch(`${cleanUrl}/rest/v1/profiles?id=eq.${authUser.id}&select=*`, {
        headers: buildHeaders(token)
      });
      if (res.ok) {
        const rows = await res.json().catch(() => []);
        if (rows?.[0]) return rows[0];
      }
      const createRes = await fetch(`${cleanUrl}/rest/v1/profiles`, {
        method: 'POST',
        headers: buildHeaders(token, { 'Content-Type': 'application/json', Prefer: 'return=representation' }),
        body: JSON.stringify(fallbackProfile)
      });
      if (createRes.ok) {
        const created = await createRes.json().catch(() => []);
        if (created?.[0]) return created[0];
      }
      return fallbackProfile;
    } catch {
      return fallbackProfile;
    }
  }, []);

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
    notify(lang === 'pt' ? 'Você saiu da plataforma.' : 'Signed out.');
  }, [lang, notify]);

  const fetchSupabaseData = useCallback(async (tokenOverride = null) => {
    const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
    const activeToken = tokenOverride !== null ? tokenOverride : sessionToken;
    try {
      const [modRes, newsRes] = await Promise.all([
        fetch(`${cleanUrl}/rest/v1/modules?select=*&order=order_index.asc`, { headers: buildHeaders(activeToken) }),
        fetch(`${cleanUrl}/rest/v1/news?select=*&order=order_index.asc,created_at.desc`, { headers: buildHeaders(activeToken) })
      ]);
      if (modRes.ok) {
        const data = await modRes.json().catch(() => []);
        if (Array.isArray(data)) { setModules(data); setIsConnectedLive(true); }
      }
      if (newsRes.ok) {
        const data = await newsRes.json().catch(() => []);
        if (Array.isArray(data)) setNewsList(data);
      }
      if (!activeToken) return;

      const authUserRes = await fetch(`${cleanUrl}/auth/v1/user`, { headers: buildHeaders(activeToken) });
      if (!authUserRes.ok) return;
      const authUser = await authUserRes.json().catch(() => null);
      if (!authUser?.id) return;

      const profile = await fetchOrCreateProfile(authUser, activeToken);
      if (!profile) return;
      setCurrentUser(profile);
      safeStorage.set('rv_user', JSON.stringify(profile));
      if (!isUserApproved(profile)) {
        setActiveView((prev) => (prev === 'lms' || prev === 'admin' ? 'pending' : prev));
        return;
      }

      const reqs = [
        fetch(`${cleanUrl}/rest/v1/lessons?select=*&order=order_index.asc`, { headers: buildHeaders(activeToken) }),
        fetch(`${cleanUrl}/rest/v1/lesson_materials?select=*&order=created_at.asc`, { headers: buildHeaders(activeToken) }),
        fetch(`${cleanUrl}/rest/v1/user_progress?user_id=eq.${profile.id}&select=*`, { headers: buildHeaders(activeToken) }),
        fetch(`${cleanUrl}/rest/v1/lesson_questions?select=*&order=created_at.desc`, { headers: buildHeaders(activeToken) }),
        fetch(`${cleanUrl}/rest/v1/lesson_answers?select=*&order=created_at.asc`, { headers: buildHeaders(activeToken) }),
        fetch(`${cleanUrl}/rest/v1/profiles?select=*&order=created_at.desc`, { headers: buildHeaders(activeToken) })
      ];
      if (profile.role === 'admin') {
        reqs.push(fetch(`${cleanUrl}/rest/v1/donations?select=*&order=created_at.desc`, { headers: buildHeaders(activeToken) }));
      }
      const [lessonRes, matRes, progRes, qRes, aRes, profRes, donRes] = await Promise.all(reqs);
      if (lessonRes?.ok) setLessons(await lessonRes.json().catch(() => []));
      if (matRes?.ok) setMaterials(await matRes.json().catch(() => []));
      if (progRes?.ok) {
        const rows = await progRes.json().catch(() => []);
        const map = {};
        (rows || []).forEach((r) => { map[r.lesson_id] = { status: r.status, dynamic_completed: Boolean(r.dynamic_completed) }; });
        setUserProgress(map);
      }
      if (qRes?.ok) setQuestions(await qRes.json().catch(() => []));
      if (aRes?.ok) setAnswers(await aRes.json().catch(() => []));
      if (profRes?.ok) setUsersList(await profRes.json().catch(() => []));
      if (donRes?.ok) setDonationsList(await donRes.json().catch(() => []));
    } catch {
      // Fallback silencioso
    }
  }, [fetchOrCreateProfile, sessionToken]);

  useEffect(() => {
    fetchSupabaseData(sessionToken || '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openAuth = (mode = 'login') => { setAuthMode(mode); setShowAuthModal(true); };
  const handleEnterPortal = () => {
    if (!currentUser) return openAuth('login');
    if (!isUserApproved(currentUser)) return setActiveView('pending');
    setActiveView('lms');
    setLmsScreen('dashboard');
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
    setAuthLoading(true);
    try {
      const endpoint = authMode === 'signup' ? `${cleanUrl}/auth/v1/signup` : `${cleanUrl}/auth/v1/token?grant_type=password`;
      const body = authMode === 'signup'
        ? {
            email: authForm.email.trim(),
            password: authForm.password,
            data: {
              full_name: authForm.full_name.trim(),
              ywam_base: authForm.ywam_base.trim(),
              country: authForm.country.trim() || null,
              avatar_url: authForm.avatar_url.trim() || null
            }
          }
        : { email: authForm.email.trim(), password: authForm.password };
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: buildHeaders('', { 'Content-Type': 'application/json' }),
        body: JSON.stringify(body)
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(getFriendlyAuthError(data.error_description || data.msg || data.message, lang));
      if (data.access_token) {
        safeStorage.set('rv_token', data.access_token);
        setSessionToken(data.access_token);
        const profile = await fetchOrCreateProfile(data.user, data.access_token);
        setCurrentUser(profile);
        safeStorage.set('rv_user', JSON.stringify(profile));
        setShowAuthModal(false);
        if (isUserApproved(profile)) { setActiveView('lms'); setLmsScreen('dashboard'); }
        else { setActiveView('pending'); notify(t.signup_pending_toast); }
        fetchSupabaseData(data.access_token);
      } else {
        setShowAuthModal(false);
        notify(t.signup_confirm_email_pending_toast);
      }
    } catch (err) {
      notify(err?.message || 'Erro na autenticação.', 'error');
    } finally {
      setAuthLoading(false);
    }
  };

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

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!currentUser) return;
    setProfileSaving(true);
    const patch = {
      full_name: profileForm.full_name.trim(),
      ywam_base: profileForm.ywam_base.trim() || null,
      country: profileForm.country.trim() || null,
      avatar_url: profileForm.avatar_url.trim() || null
    };
    try {
      let updated = { ...currentUser, ...patch };
      if (sessionToken && isUuid(currentUser.id)) {
        const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
        const res = await fetch(`${cleanUrl}/rest/v1/profiles?id=eq.${currentUser.id}`, {
          method: 'PATCH',
          headers: buildHeaders(sessionToken, { 'Content-Type': 'application/json', Prefer: 'return=representation' }),
          body: JSON.stringify(patch)
        });
        if (res.ok) {
          const rows = await res.json().catch(() => []);
          if (rows?.[0]) updated = rows[0];
        }
      }
      setCurrentUser(updated);
      safeStorage.set('rv_user', JSON.stringify(updated));
      setShowProfileModal(false);
      notify(t.profile_saved_toast);
    } finally {
      setProfileSaving(false);
    }
  };

  const handleSubmitDonation = async (e) => {
    e.preventDefault();
    const numericAmount = Number(String(offerCustom || offerAmount).replace(',', '.'));
    if (!numericAmount || numericAmount <= 0) {
      notify('Informe um valor válido.', 'error');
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
        headers: buildHeaders(sessionToken, { 'Content-Type': 'application/json', Prefer: 'return=minimal' }),
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Não foi possível registrar a oferta.');
      setDonationsList((prev) => [{ id: `d-${Date.now()}`, ...payload, is_confirmed: false, created_at: new Date().toISOString() }, ...prev]);
      setOfferDonorName(''); setOfferDonorEmail(''); setOfferCustom('');
      notify('Oferta registrada como Pendente!');
    } catch (err) {
      notify(err?.message || 'Erro ao registrar oferta.', 'error');
    } finally {
      setOfferSubmitting(false);
    }
  };

  const publicModules = useMemo(() => modules.filter((m) => m.is_published !== false), [modules]);
  const publicNews = useMemo(() => newsList.filter((n) => n.is_published !== false), [newsList]);
  const pendingUsersCount = useMemo(() => usersList.filter((u) => !isUserApproved(u)).length, [usersList]);
  const globalPendingDonationsCount = useMemo(() => donationsList.filter((d) => !isDonationConfirmed(d)).length, [donationsList]);

  const applyUserApprovalUpdate = async (userId, approve) => {
    const payload = approve ? { is_approved: true, approved_at: new Date().toISOString() } : { is_approved: false, approved_at: null };
    if (sessionToken && isUuid(userId)) {
      const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
      await fetch(`${cleanUrl}/rest/v1/profiles?id=eq.${userId}`, {
        method: 'PATCH',
        headers: buildHeaders(sessionToken, { 'Content-Type': 'application/json' }),
        body: JSON.stringify(payload)
      }).catch(() => null);
    }
    setUsersList((prev) => prev.map((u) => (u.id === userId ? { ...u, ...payload } : u)));
    notify(approve ? 'Usuário aprovado!' : 'Acesso revogado.');
  };

  const handleUpdateUserRole = async (userId, nextRole) => {
    if (sessionToken && isUuid(userId)) {
      const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
      await fetch(`${cleanUrl}/rest/v1/profiles?id=eq.${userId}`, {
        method: 'PATCH',
        headers: buildHeaders(sessionToken, { 'Content-Type': 'application/json' }),
        body: JSON.stringify({ role: nextRole, is_approved: nextRole === 'admin' ? true : undefined })
      }).catch(() => null);
    }
    setUsersList((prev) => prev.map((u) => (u.id === userId ? { ...u, role: nextRole } : u)));
    notify('Cargo atualizado!');
  };

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return usersList.filter((u) => {
      const approved = isUserApproved(u);
      if (userFilter === 'pending' && approved) return false;
      if (userFilter === 'approved' && !approved) return false;
      if (q && !(u.full_name || '').toLowerCase().includes(q) && !(u.email || '').toLowerCase().includes(q)) return false;
      return true;
    });
  }, [usersList, userFilter, userSearch]);

  if (isVerifyingAuthCallback) {
    return <div className="min-h-screen bg-[#F6F5EB] flex items-center justify-center">{t.verifying_email}</div>;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F5EB] text-[#0A0703] overflow-x-hidden">
      <datalist id="obt-countries-list">
        {COMMON_COUNTRIES.map((c) => <option key={c} value={c} />)}
      </datalist>

      {currentUser?.role === 'admin' && (
        <div className="bg-[#3F3E20] text-[#F6F5EB] text-xs px-4 py-2 sticky top-0 z-50 border-b border-[#C5C29F]/30">
          <div className="max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-2">
            <div className="flex items-center space-x-2">
              <Shield className="w-4 h-4 text-[#BE4A01]" />
              <span className="font-bold uppercase tracking-wider text-[#C5C29F]">Admin OBT</span>
              <span className="hidden sm:inline text-[#F6F5EB]/70">| {isConnectedLive ? 'Supabase Ao Vivo' : 'Modo Local'}</span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <button type="button" onClick={() => setActiveView('landing')} className={`px-3 py-1 rounded-lg font-bold ${activeView === 'landing' ? 'bg-[#BE4A01] text-white' : 'bg-black/25 text-[#C5C29F]'}`}>{t.btn_public_site}</button>
              <button type="button" onClick={() => { setActiveView('lms'); setLmsScreen('dashboard'); }} className={`px-3 py-1 rounded-lg font-bold ${activeView === 'lms' ? 'bg-[#BE4A01] text-white' : 'bg-black/25 text-[#C5C29F]'}`}>{t.btn_enter_lms}</button>
              <button type="button" onClick={() => setActiveView('admin')} className={`px-3 py-1 rounded-lg font-bold ${activeView === 'admin' ? 'bg-[#BE4A01] text-white' : 'bg-black/25 text-[#C5C29F]'}`}>{t.btn_admin_panel}</button>
              <button type="button" onClick={handleLogout} className="p-1.5 rounded-lg bg-[#F6F5EB] text-[#3F3E20]" title={t.btn_logout}><LogOut className="w-3.5 h-3.5" /></button>
            </div>
          </div>
        </div>
      )}

      {activeView === 'landing' && (
        <div className="flex-1 flex flex-col">
          <header className="border-b border-[#C5C29F]/50 bg-[#F6F5EB]/95 backdrop-blur sticky top-0 z-40">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex justify-between items-center gap-4">
              <ObtLogo />
              <div className="flex items-center space-x-2.5">
                <button type="button" onClick={() => setLang((p) => (p === 'pt' ? 'en' : 'pt'))} className="px-2.5 py-1 rounded-lg border border-[#C5C29F] text-xs font-extrabold">{lang.toUpperCase()}</button>
                <button type="button" onClick={handleEnterPortal} className="bg-[#BE4A01] hover:bg-[#9E3B00] text-white px-4 py-2.5 rounded-xl text-xs font-bold flex items-center space-x-2">
                  <span>{currentUser ? t.btn_enter_lms : t.btn_access}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </header>

          <section className="py-16 lg:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-5">
              <p className="italic text-2xl text-[#BE4A01] font-semibold">{t.hero_quote}</p>
              <h1 className="text-4xl font-extrabold text-[#3F3E20]">{t.hero_title}</h1>
              <p className="text-sm text-[#3F3E20]/80 leading-relaxed">{t.hero_subtitle}</p>
              <div className="flex gap-3">
                <button type="button" onClick={handleEnterPortal} className="bg-[#BE4A01] text-white px-6 py-3.5 rounded-xl font-bold text-sm">{t.hero_cta_start}</button>
                <a href="#ofertar" className="bg-white border border-[#C5C29F] text-[#3F3E20] px-6 py-3.5 rounded-xl font-bold text-sm">{t.hero_cta_donate}</a>
              </div>
            </div>
            <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-[#C5C29F] shadow-lg space-y-3">
              <h3 className="font-bold text-sm text-[#3F3E20]">{t.app_card_title}</h3>
              <p className="text-xs text-[#3F3E20]/75">{t.app_card_desc}</p>
              <div className="grid grid-cols-2 gap-2">
                <a href={ORAL_COLLECTOR_ANDROID_URL} target="_blank" rel="noopener noreferrer" className="bg-[#3F3E20] text-[#F6F5EB] py-2.5 rounded-xl text-xs font-bold text-center">{t.app_download_android}</a>
                <a href={ORAL_COLLECTOR_IOS_URL} target="_blank" rel="noopener noreferrer" className="bg-[#89AAA3] text-[#3F3E20] py-2.5 rounded-xl text-xs font-bold text-center">{t.app_download_ios}</a>
              </div>
            </div>
          </section>

          <section id="ofertar" className="py-16 bg-[#3F3E20] text-[#F6F5EB]">
            <div className="max-w-3xl mx-auto px-4">
              <form onSubmit={handleSubmitDonation} className="bg-white text-[#3F3E20] p-6 rounded-2xl space-y-4">
                <h3 className="text-lg font-bold">{t.donate_card_title}</h3>
                <div className="grid grid-cols-3 gap-2">
                  {[50, 100, 250].map((v) => (
                    <button type="button" key={v} onClick={() => { setOfferAmount(v); setOfferCustom(''); }} className={`py-2 rounded-xl border text-xs font-bold ${!offerCustom && offerAmount === v ? 'border-[#BE4A01] text-[#BE4A01]' : 'border-[#C5C29F]'}`}>R$ {v}</button>
                  ))}
                </div>
                <input type="number" value={offerCustom} onChange={(e) => setOfferCustom(e.target.value)} placeholder={t.donate_custom_label} className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F]" />
                <div className="grid sm:grid-cols-2 gap-2">
                  <input type="text" value={offerDonorName} onChange={(e) => setOfferDonorName(e.target.value)} placeholder={t.donate_name_label} className="p-2.5 text-xs rounded-xl border border-[#C5C29F]" />
                  <input type="email" value={offerDonorEmail} onChange={(e) => setOfferDonorEmail(e.target.value)} placeholder={t.donate_email_label} className="p-2.5 text-xs rounded-xl border border-[#C5C29F]" />
                </div>
                <button type="submit" disabled={offerSubmitting} className="w-full py-3 rounded-xl bg-[#BE4A01] text-white text-xs font-bold">{offerSubmitting ? 'Registrando...' : t.donate_confirm_btn}</button>
              </form>
            </div>
          </section>
        </div>
      )}

      {activeView === 'admin' && currentUser?.role === 'admin' && (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full space-y-6">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'modules', label: 'Módulos', icon: BookOpen },
              { id: 'news', label: 'Notícias', icon: Newspaper },
              { id: 'users', label: 'Usuários', icon: Users, badge: pendingUsersCount },
              { id: 'donations', label: 'Ofertas', icon: Heart, badge: globalPendingDonationsCount }
            ].map((tabItem) => {
              const IconComp = tabItem.icon;
              return (
                <button
                  key={tabItem.id}
                  type="button"
                  onClick={() => setAdminTab(tabItem.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center space-x-2 border ${adminTab === tabItem.id ? 'bg-[#3F3E20] text-white border-[#3F3E20]' : 'bg-white text-[#3F3E20] border-[#C5C29F]'}`}
                >
                  <IconComp className="w-4 h-4" />
                  <span>{tabItem.label}</span>
                  {tabItem.badge > 0 && <span className="bg-amber-400 text-[#3F3E20] text-[10px] font-extrabold px-1.5 py-0.5 rounded-full">{tabItem.badge}</span>}
                </button>
              );
            })}
          </div>

          {adminTab === 'modules' && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {publicModules.map((mod) => (
                <div key={mod.id} className="bg-white rounded-2xl border border-[#C5C29F] p-5 space-y-2">
                  <p className="text-[10px] font-extrabold text-[#BE4A01] uppercase">Módulo {mod.order_index}</p>
                  <h3 className="font-bold text-sm text-[#3F3E20]">{mod.title_pt}</h3>
                  <p className="text-xs text-[#3F3E20]/70">{mod.description_pt}</p>
                </div>
              ))}
            </div>
          )}

          {adminTab === 'news' && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {publicNews.map((item) => (
                <div key={item.id} className="bg-white rounded-2xl border border-[#C5C29F] p-5 space-y-2">
                  <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full ${BADGE_COLOR_CLASSES[item.badge_color] || BADGE_COLOR_CLASSES.telha}`}>{item.category_pt}</span>
                  <h3 className="font-bold text-sm text-[#3F3E20]">{item.title_pt}</h3>
                  <p className="text-xs text-[#3F3E20]/70">{item.summary_pt}</p>
                </div>
              ))}
            </div>
          )}

          {adminTab === 'users' && (
            <div className="bg-white rounded-2xl border border-[#C5C29F] p-6 space-y-4">
              <div className="flex flex-wrap gap-2">
                <input type="text" value={userSearch} onChange={(e) => setUserSearch(e.target.value)} placeholder="Buscar usuário..." className="px-3 py-2 text-xs rounded-xl border border-[#C5C29F]" />
                <select value={userFilter} onChange={(e) => setUserFilter(e.target.value)} className="px-3 py-2 text-xs font-bold rounded-xl border border-[#C5C29F]">
                  <option value="all">Todos</option>
                  <option value="pending">Pendentes</option>
                  <option value="approved">Aprovados</option>
                </select>
              </div>
              <div className="divide-y divide-[#C5C29F]/40 text-xs">
                {filteredUsers.map((u) => (
                  <div key={u.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-bold text-[#3F3E20]">{u.full_name}</p>
                      <p className="text-[#3F3E20]/70">{u.email}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <select value={u.role || 'student'} onChange={(e) => handleUpdateUserRole(u.id, e.target.value)} className="px-2 py-1 rounded-lg border border-[#C5C29F] font-bold">
                        <option value="student">Estudante</option>
                        <option value="teacher">Professor</option>
                        <option value="admin">Admin</option>
                      </select>
                      <button type="button" onClick={() => applyUserApprovalUpdate(u.id, !isUserApproved(u))} className="px-3 py-1.5 rounded-lg bg-[#777D45] text-white font-bold">
                        {isUserApproved(u) ? 'Revogar' : 'Aprovar'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {adminTab === 'donations' && (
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
          )}
        </main>
      )}

      {showAuthModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form onSubmit={handleAuthSubmit} className="bg-white w-full max-w-md rounded-2xl border border-[#C5C29F] p-6 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-extrabold text-base text-[#3F3E20]">{authMode === 'login' ? 'Entrar' : 'Criar Conta'}</h3>
              <button type="button" onClick={() => setShowAuthModal(false)}><X className="w-4 h-4" /></button>
            </div>
            {authMode === 'signup' && (
              <>
                <input type="text" required value={authForm.full_name} onChange={(e) => setAuthForm((p) => ({ ...p, full_name: e.target.value }))} placeholder="Nome completo" className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F]" />
                <input type="text" value={authForm.ywam_base} onChange={(e) => setAuthForm((p) => ({ ...p, ywam_base: e.target.value }))} placeholder="Base / Organização" className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F]" />
              </>
            )}
            <input type="email" required value={authForm.email} onChange={(e) => setAuthForm((p) => ({ ...p, email: e.target.value }))} placeholder="E-mail" className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F]" />
            <input type="password" required value={authForm.password} onChange={(e) => setAuthForm((p) => ({ ...p, password: e.target.value }))} placeholder="Senha" className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F]" />
            <button type="submit" disabled={authLoading} className="w-full py-2.5 rounded-xl bg-[#BE4A01] text-white text-xs font-bold">{authLoading ? 'Aguarde...' : authMode === 'login' ? 'Entrar' : 'Cadastrar'}</button>
            <button type="button" onClick={() => setAuthMode((m) => (m === 'login' ? 'signup' : 'login'))} className="w-full text-xs font-bold text-[#3F3E20] underline">{authMode === 'login' ? 'Não tem conta? Cadastre-se' : 'Já tem conta? Entrar'}</button>
          </form>
        </div>
      )}

      {showProfileModal && currentUser && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form onSubmit={handleSaveProfile} className="bg-white w-full max-w-md rounded-2xl border border-[#C5C29F] p-6 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-extrabold text-base text-[#3F3E20]">{t.profile_modal_title}</h3>
              <button type="button" onClick={() => setShowProfileModal(false)}><X className="w-4 h-4" /></button>
            </div>
            <input type="text" required value={profileForm.full_name} onChange={(e) => setProfileForm((p) => ({ ...p, full_name: e.target.value }))} className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F]" />
            <input type="text" list="obt-countries-list" value={profileForm.country} onChange={(e) => setProfileForm((p) => ({ ...p, country: e.target.value }))} placeholder={t.country_placeholder} className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F]" />
            <input type="url" value={profileForm.avatar_url} onChange={(e) => setProfileForm((p) => ({ ...p, avatar_url: e.target.value }))} placeholder={t.avatar_url_placeholder} className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F]" />
            <button type="submit" disabled={profileSaving} className="w-full py-2.5 rounded-xl bg-[#BE4A01] text-white text-xs font-bold">{profileSaving ? t.profile_saving : t.profile_save_btn}</button>
          </form>
        </div>
      )}

      {confirmModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded-2xl border border-[#C5C29F] p-6 space-y-4">
            <h3 className="font-extrabold text-base text-[#3F3E20]">{confirmModal.title}</h3>
            <p className="text-xs text-[#3F3E20]/80">{confirmModal.message}</p>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setConfirmModal(null)} className="px-4 py-2 rounded-xl border border-[#C5C29F] text-xs font-bold">Cancelar</button>
              <button type="button" onClick={() => { const fn = confirmModal.onConfirm; setConfirmModal(null); fn?.(); }} className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-bold">{confirmModal.confirmLabel || 'Confirmar'}</button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-5 right-5 z-50">
          <div className={`px-4 py-3 rounded-xl shadow-lg text-xs font-bold text-white flex items-center gap-2 ${toast.type === 'error' ? 'bg-red-600' : 'bg-[#3F3E20]'}`}>
            <span>{toast.message}</span>
            <button type="button" onClick={() => setToast(null)}><X className="w-4 h-4" /></button>
          </div>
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
