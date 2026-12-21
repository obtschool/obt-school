import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle,
  CheckSquare,
  Copy,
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
  LogOut,
  Mail,
  Menu,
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
  Smartphone,
  Sparkles,
  Trash2,
  UserCheck,
  UserX,
  Users,
  X
} from 'lucide-react';

// ============================================================================
// CONFIGURAÇÃO SUPABASE & LINKS OFICIAIS (SHEMA / OBT)
// ============================================================================
const SUPABASE_URL = 'https://buccswnrmghajttvwtro.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_hBC-cj5NFsF3CikfkTSqZA_ENFedRgs';

const SHEMA_INSTAGRAM_URL = 'https://www.instagram.com/shema.ywam/';
const ORAL_COLLECTOR_ANDROID_URL =
  'https://play.google.com/store/apps/details?id=com.shema.oralCollector';
const ORAL_COLLECTOR_IOS_URL =
  'https://apps.apple.com/es/app/oral-collector/id6759813650';
const SHEMA_PIX_KEY = 'ofertas@shemaywam.org';
const WHATSAPP_SUPPORT_URL = 'https://wa.me/5500000000000';

// ============================================================================
// UTILITÁRIOS SEGUROS (STORAGE, HEADERS, VALIDAÇÃO, ERROS)
// ============================================================================
const safeStorage = {
  get(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // Ignora em ambientes sem permissão de localStorage
    }
  },
  remove(key) {
    try {
      window.localStorage.removeItem(key);
    } catch {
      // Ignora em ambientes sem permissão de localStorage
    }
  }
};

const isUuid = (value) =>
  typeof value === 'string' &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);

// Evita enviar chaves sb_publishable_ como Authorization Bearer em rotas públicas
const buildHeaders = (token = '', extra = {}) => {
  const headers = {
    apikey: SUPABASE_ANON_KEY,
    ...extra
  };
  if (token && !token.startsWith('sb_publishable_')) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
};

const getRoleLabel = (role, lang = 'pt') => {
  if (role === 'admin') return lang === 'pt' ? 'Administrador' : 'Administrator';
  if (role === 'teacher') return lang === 'pt' ? 'Professor OBT' : 'OBT Instructor';
  return lang === 'pt' ? 'Estudante' : 'Student';
};

// Administradores permanecem sempre aprovados para evitar auto-bloqueio
const isUserApproved = (user) =>
  Boolean(user && (user.role === 'admin' || user.is_approved === true));

const getInitials = (name = '') => {
  const cleaned = (name || 'OB').trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase();
};

const getFriendlyAuthError = (message = '', lang = 'pt') => {
  const lower = String(message || '').toLowerCase();
  if (lower.includes('email rate limit exceeded')) {
    return lang === 'pt'
      ? 'Limite temporário de e-mails atingido no servidor. Aguarde cerca de 1 hora ou peça ao Administrador para confirmar seu acesso no painel.'
      : 'Temporary email rate limit reached. Please wait about 1 hour or ask an Administrator to confirm your account.';
  }
  if (lower.includes('invalid login credentials')) {
    return lang === 'pt'
      ? 'E-mail ou senha incorretos. Verifique seus dados e tente novamente.'
      : 'Incorrect email or password. Please check your credentials and try again.';
  }
  if (lower.includes('email not confirmed')) {
    return lang === 'pt'
      ? 'Confirme seu e-mail pelo link enviado antes de fazer login.'
      : 'Please confirm your email via the link sent before signing in.';
  }
  if (lower.includes('user already registered')) {
    return lang === 'pt'
      ? 'Este e-mail já está cadastrado. Tente entrar na plataforma.'
      : 'This email is already registered. Try signing in instead.';
  }
  if (lower.includes('password should be at least')) {
    return lang === 'pt'
      ? 'A senha precisa ter pelo menos 6 caracteres.'
      : 'Password must be at least 6 characters long.';
  }
  return (
    message ||
    (lang === 'pt'
      ? 'Não foi possível concluir a autenticação. Tente novamente.'
      : 'Could not complete authentication. Please try again.')
  );
};

// Converte links do YouTube / Vimeo / MP4 em formato seguro para o player
const getEmbedVideoSource = (url = '') => {
  const trimmed = (url || '').trim();
  if (!trimmed) return { type: 'none', src: '' };

  const ytMatch = trimmed.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{6,})/
  );
  if (ytMatch) {
    return {
      type: 'iframe',
      src: `https://www.youtube.com/embed/${ytMatch[1]}?rel=0`
    };
  }

  const vimeoMatch = trimmed.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeoMatch) {
    return {
      type: 'iframe',
      src: `https://player.vimeo.com/video/${vimeoMatch[1]}`
    };
  }

  if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(trimmed)) {
    return { type: 'video', src: trimmed };
  }

  return { type: 'iframe', src: trimmed };
};

// ============================================================================
// COMPONENTES SVG INLINE (COMPATÍVEIS COM TODAS AS VERSÕES DE LUCIDE-REACT)
// ============================================================================
const ObtLogo = ({ className = 'w-full h-full' }) => (
  <svg
    viewBox="0 0 100 100"
    className={className}
    role="img"
    aria-label="OBT — Oral Biblical Translation by SHEMA"
  >
    <rect x="0" y="0" width="100" height="100" rx="22" fill="#3F3E20" />
    <rect
      x="3"
      y="3"
      width="94"
      height="94"
      rx="19"
      fill="none"
      stroke="#C5C29F"
      strokeWidth="1.2"
      strokeOpacity="0.3"
    />
    <g transform="translate(0, -3)">
      <path
        d="M 15,29 C 26,23 38,24 46,30 L 46,74 C 38,68 26,67 15,73 Z"
        fill="#F6F5EB"
      />
      <path d="M 22,41 L 39,41" stroke="#3F3E20" strokeWidth="3" strokeLinecap="round" />
      <path d="M 22,51 L 39,51" stroke="#3F3E20" strokeWidth="3" strokeLinecap="round" />
      <path d="M 22,61 L 34,61" stroke="#3F3E20" strokeWidth="3" strokeLinecap="round" />
      <circle cx="51" cy="50" r="4.5" fill="#BE4A01" />
      <path
        d="M 57.6,39.4 A 15,15 0 0,1 57.6,60.6"
        fill="none"
        stroke="#F6F5EB"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M 65.1,31.3 A 26,26 0 0,1 65.1,68.7"
        fill="none"
        stroke="#89AAA3"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M 72.2,23.0 A 37,37 0 0,1 72.2,77.0"
        fill="none"
        stroke="#C5C29F"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <path
        d="M 20,83 Q 50,91 80,83"
        fill="none"
        stroke="#BE4A01"
        strokeWidth="4.2"
        strokeLinecap="round"
      />
    </g>
  </svg>
);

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
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

const PendingClockIcon = ({ className = 'w-4 h-4' }) => (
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
    <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
    <path d="M3 3v5h5" />
    <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
    <path d="M16 16h5v5" />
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
    <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
    <path d="M12 9v4" />
    <path d="M12 17h.01" />
  </svg>
);

// ============================================================================
// ERROR BOUNDARY PARA EVITAR TELAS EM BRANCO
// ============================================================================
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Erro inesperado.' };
  }

  componentDidCatch(error, info) {
    console.error('OBT ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F6F5EB] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#C5C29F] rounded-2xl shadow-xl p-8 text-center space-y-4">
            <div className="w-14 h-14 mx-auto">
              <ObtLogo />
            </div>
            <h1 className="text-xl font-extrabold text-[#3F3E20]">
              Algo não saiu como esperado
            </h1>
            <p className="text-xs text-[#3F3E20]/75 leading-relaxed">
              {this.state.message}
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 bg-[#BE4A01] hover:bg-[#9E3B00] text-white rounded-xl text-xs font-bold shadow transition"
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
// DICIONÁRIO BILÍNGUE (PT / EN)
// ============================================================================
const TRANSLATIONS = {
  pt: {
    tagline: 'ORAL BIBLICAL TRANSLATION • BY SHEMA',
    view_landing: 'Visão Pública',
    view_lms: 'Área do Aluno',
    view_admin: 'Painel Admin',
    nav_shema: 'Base SHEMA',
    nav_app: 'App SHEMA',
    nav_modules: 'Módulos',
    nav_news: 'Notícias',
    nav_donate: 'Ofertar',
    btn_enter_platform: 'Acessar Treinamento',
    btn_login: 'Entrar / Cadastrar',
    btn_logout: 'Sair',
    btn_pending: 'Aguardando Aprovação',
    pending_badge: 'Aprovação Pendente',
    pending_title: 'Seu cadastro está em análise',
    pending_desc:
      'Recebemos sua solicitação de cadastro na plataforma OBT. Por segurança, seu acesso aos módulos, aulas e materiais será liberado assim que um Administrador aprovar sua conta.',
    pending_email_label: 'E-mail cadastrado',
    pending_base_label: 'Base JOCUM / Organização',
    pending_status_label: 'Status da conta',
    pending_status_value: 'Aguardando aprovação do Administrador',
    pending_check_btn: 'Verificar status agora',
    pending_checking: 'Verificando...',
    pending_still_waiting: 'Sua conta ainda está aguardando aprovação do Administrador.',
    pending_approved_toast: 'Seu acesso foi aprovado! Bem-vindo(a) à plataforma OBT.',
    pending_support_hint:
      'Precisa de liberação urgente para sua equipe no campo? Fale com a liderança OBT.',
    auth_signup_title: 'Solicitar Cadastro (Estudante)',
    auth_signup_desc:
      'Todo novo cadastro inicia como Estudante e precisa ser aprovado por um Administrador antes do primeiro acesso aos módulos.',
    auth_signup_btn: 'Solicitar Cadastro',
    signup_pending_toast:
      'Cadastro enviado! Sua conta ficará aguardando aprovação de um Administrador para liberar o acesso.',
    signup_confirm_email_pending_toast:
      'Cadastro criado! Confirme seu e-mail pelo link enviado e aguarde a aprovação de um Administrador para acessar os módulos.',
    hero_quote: '"Assim na terra como no céu — Até que todos ouçam."',
    hero_badge: 'Ferramenta OBT • Derivada da Base SHEMA',
    hero_title: 'OBT: Tradução Oral da Bíblia',
    hero_subtitle:
      'Plataforma de formação derivada do SHEMA para capacitar missionários e organizações da JOCUM na coleta de áudio, memorização por cordel e análise indutiva de gêneros discursivos.',
    hero_cta_demo: 'Acessar Módulos',
    hero_cta_donate: 'Apoiar o Ministério',
    stat_1: 'Módulos Ativos',
    stat_2: 'Memorização em Áudio',
    stat_3: 'App Oral Collector',
    app_card_header: 'Aplicativo SHEMA — Oral Collector',
    app_badge: 'App Oficial SHEMA',
    app_desc:
      'Ferramenta oficial do SHEMA para gravação, edição e categorização de histórias bíblicas orais diretamente no campo missionário.',
    app_btn_android: 'Baixar no Android',
    app_btn_ios: 'Baixar no iPhone',
    cordel_card_title: 'Cordel Completo em Áudio',
    cordel_card_sub: 'Ferramenta de internalização diária',
    shema_tag: 'BASE PRINCIPAL DO PROJETO',
    shema_title: 'SHEMA: A Base do OBT',
    shema_desc:
      'Baseado em Deuteronômio 6 (Shemá = Ouvir e Internalizar), o SHEMA é a comunidade e base principal da qual a plataforma OBT deriva, unindo equipes para que a Palavra de Deus seja celebrada em todas as línguas maternas.',
    obt_model_title: 'OBT (Oral Biblical Translation)',
    obt_model_desc:
      'Tradução direta da Bíblia na modalidade oral, priorizando povos não-alfabetizados ou de forte tradição oratória.',
    omt_model_title: 'OMT (Oral Multimodal Translation)',
    omt_model_desc:
      'Integração de áudio, arte visual, drama e cordel para comunicação integral em contextos culturais diversos.',
    tripe_title: 'O Tripé da Formação OBT',
    tripe_1_title: 'Metodologia Pedagógica',
    tripe_1_desc: 'Manual do Aluno focado em gêneros discursivos e registros linguísticos.',
    tripe_2_title: 'Aplicativo SHEMA (Oral Collector)',
    tripe_2_desc:
      'Aplicativo oficial do SHEMA para gravação, edição e checagem de áudios bíblicos em campo.',
    tripe_3_title: 'Cordel & Internalização',
    tripe_3_desc: 'Recurso mnemônico em poesia popular para memorização diária da equipe.',
    modules_tag: 'CURRÍCULO DE TREINAMENTO',
    modules_title: 'Módulos de Aprendizagem OBT',
    modules_desc:
      'Escolha qualquer módulo para acompanhar seu progresso de forma independente no campo.',
    modules_open_btn: 'Abrir Módulo',
    news_tag: 'NOTÍCIAS DE CAMPO',
    news_title: 'Destaques e Projetos @shema.ywam',
    news_follow: 'Seguir @shema.ywam',
    news_read_more: 'Ver publicação',
    news_empty: 'Nenhuma notícia publicada no momento.',
    donate_tag: 'APOIE O MINISTÉRIO',
    donate_title: 'Invista na Tradução Bíblica Oral',
    donate_desc:
      'Sua oferta viabiliza workshops presenciais, treinamento de tutores locais e o desenvolvimento contínuo de ferramentas como o Oral Collector do SHEMA.',
    donate_card_title: 'Fazer uma Oferta',
    donate_method: 'Forma de Contribuição',
    donate_copy_pix: 'Copiar Chave PIX',
    donate_pix_copied: 'Chave PIX copiada!',
    btn_confirm_donate: 'Registrar Oferta',
    footer_copy: '"Assim na terra como no céu."',
    footer_btn: 'Ir para os Módulos',
    lms_back: 'Voltar ao Site',
    lms_back_modules: 'Todos os Módulos',
    lms_dashboard_title: 'Meus Módulos de Formação',
    lms_dashboard_sub:
      'Selecione o módulo desejado. Cada módulo possui sua própria barra de progresso independente.',
    lms_summary_total: 'Módulos',
    lms_summary_progress: 'Em andamento',
    lms_summary_done: 'Concluídos',
    lms_module_progress: 'Progresso do Módulo',
    lms_status_not_started: 'Não iniciado',
    lms_status_in_progress: 'Em andamento',
    lms_status_completed: 'Concluído',
    lms_status_soon: 'Em breve',
    lms_lessons_count: 'aulas',
    lms_lesson_single: 'aula',
    lms_enter_module: 'Acessar Módulo',
    lms_continue_module: 'Continuar Módulo',
    lms_review_module: 'Revisar Módulo',
    lms_no_lessons: 'As aulas deste módulo serão disponibilizadas em breve pela equipe OBT.',
    lms_mark_done: 'Concluir Aula',
    lms_completed: 'Aula Concluída',
    cordel_widget_t: 'Cordel do Módulo (Áudio Diário)',
    cordel_widget_sub: 'Ouça o cordel para internalização oral do conteúdo',
    btn_play_cordel: 'Ouvir Cordel',
    btn_pause_cordel: 'Pausar',
    btn_show_lyrics: 'Ver Letra',
    btn_hide_lyrics: 'Ocultar Letra',
    tab_qa: 'Dúvidas (Q&A)',
    tab_dynamics: 'Dinâmica Prática',
    tab_materials: 'PDFs de Apoio',
    qa_form_title: 'Tem alguma dúvida sobre esta aula?',
    qa_placeholder: 'Digite sua pergunta para os instrutores OBT...',
    btn_send_comment: 'Enviar Dúvida',
    qa_empty: 'Nenhuma dúvida enviada nesta aula ainda. Seja o primeiro a perguntar!',
    dyn_title: 'Exercício Prático da Aula',
    dyn_done: 'Dinâmica Concluída',
    dyn_mark_done: 'Marcar Dinâmica como Concluída',
    materials_header: 'Materiais Complementares',
    materials_empty: 'Nenhum PDF anexado a esta aula ainda.',
    support_wsp: 'Suporte via WhatsApp',
    support_wsp_desc: 'Dúvidas sobre o aplicativo Oral Collector ou módulos no campo? Fale com a equipe.'
  },
  en: {
    tagline: 'ORAL BIBLICAL TRANSLATION • BY SHEMA',
    view_landing: 'Public View',
    view_lms: 'Student Area',
    view_admin: 'Admin Panel',
    nav_shema: 'SHEMA Base',
    nav_app: 'SHEMA App',
    nav_modules: 'Modules',
    nav_news: 'News',
    nav_donate: 'Donate',
    btn_enter_platform: 'Access Training',
    btn_login: 'Sign In / Register',
    btn_logout: 'Sign Out',
    btn_pending: 'Awaiting Approval',
    pending_badge: 'Pending Approval',
    pending_title: 'Your registration is under review',
    pending_desc:
      'We received your registration request on the OBT platform. For security, your access to modules, lessons, and resources will be unlocked once an Administrator approves your account.',
    pending_email_label: 'Registered email',
    pending_base_label: 'YWAM Base / Organization',
    pending_status_label: 'Account status',
    pending_status_value: 'Awaiting Administrator approval',
    pending_check_btn: 'Check status now',
    pending_checking: 'Checking...',
    pending_still_waiting: 'Your account is still awaiting Administrator approval.',
    pending_approved_toast: 'Your access has been approved! Welcome to the OBT platform.',
    pending_support_hint:
      'Need urgent access for your field team? Contact the OBT leadership.',
    auth_signup_title: 'Request Account (Student)',
    auth_signup_desc:
      'Every new registration starts as a Student and requires Administrator approval before accessing the modules.',
    auth_signup_btn: 'Request Registration',
    signup_pending_toast:
      'Registration submitted! Your account awaits Administrator approval before access is unlocked.',
    signup_confirm_email_pending_toast:
      'Account created! Confirm your email via the link sent and await Administrator approval to access the modules.',
    hero_quote: '"On earth as it is in heaven — Until all hear."',
    hero_badge: 'OBT Tool • Built on SHEMA',
    hero_title: 'OBT: Oral Biblical Translation',
    hero_subtitle:
      'A training platform derived from SHEMA equipping YWAM missionaries and partner organizations with audio collection, cordel memorization, and inductive discourse analysis.',
    hero_cta_demo: 'Explore Modules',
    hero_cta_donate: 'Support Ministry',
    stat_1: 'Active Modules',
    stat_2: 'Audio Memorization',
    stat_3: 'Oral Collector App',
    app_card_header: 'SHEMA App — Oral Collector',
    app_badge: 'Official SHEMA App',
    app_desc:
      'Official SHEMA tool to record, edit, and categorize oral biblical stories directly in the mission field.',
    app_btn_android: 'Get it on Android',
    app_btn_ios: 'Get it on iPhone',
    cordel_card_title: 'Complete Cordel Audio',
    cordel_card_sub: 'Daily internalization tool',
    shema_tag: 'MAIN PROJECT FOUNDATION',
    shema_title: 'SHEMA: The Foundation of OBT',
    shema_desc:
      'Based on Deuteronomy 6 (Shema = Hear and Internalize), SHEMA is the community and main foundation from which the OBT platform derives, uniting teams so God’s Word is celebrated in every mother tongue.',
    obt_model_title: 'OBT (Oral Biblical Translation)',
    obt_model_desc:
      'Direct translation of the Bible in oral modality, prioritizing non-literate peoples or strong oral cultures.',
    omt_model_title: 'OMT (Oral Multimodal Translation)',
    omt_model_desc:
      'Integration of audio, visual art, drama, and cordel for holistic communication in diverse cultural contexts.',
    tripe_title: 'The OBT Training Tripod',
    tripe_1_title: 'Pedagogical Methodology',
    tripe_1_desc: 'Student Manual focused on discourse genres and linguistic registers.',
    tripe_2_title: 'SHEMA App (Oral Collector)',
    tripe_2_desc: 'Official SHEMA mobile app for field audio recording, editing, and checking.',
    tripe_3_title: 'Cordel & Internalization',
    tripe_3_desc: 'Mnemonic resource in popular poetry for daily team memorization.',
    modules_tag: 'TRAINING CURRICULUM',
    modules_title: 'OBT Learning Modules',
    modules_desc:
      'Choose any module to track your learning progress independently in the field.',
    modules_open_btn: 'Open Module',
    news_tag: 'FIELD NEWS',
    news_title: 'Highlights & Projects @shema.ywam',
    news_follow: 'Follow @shema.ywam',
    news_read_more: 'View post',
    news_empty: 'No news published yet.',
    donate_tag: 'SUPPORT THE MINISTRY',
    donate_title: 'Invest in Oral Biblical Translation',
    donate_desc:
      'Your gift enables in-person workshops, local tutor training, and continued development of tools such as SHEMA’s Oral Collector.',
    donate_card_title: 'Make a Contribution',
    donate_method: 'Contribution Method',
    donate_copy_pix: 'Copy PIX Key',
    donate_pix_copied: 'PIX key copied!',
    btn_confirm_donate: 'Record Offering',
    footer_copy: '"On earth as it is in heaven."',
    footer_btn: 'Go to Modules',
    lms_back: 'Back to Site',
    lms_back_modules: 'All Modules',
    lms_dashboard_title: 'My Training Modules',
    lms_dashboard_sub:
      'Select a module below. Each module tracks its own independent progress bar.',
    lms_summary_total: 'Modules',
    lms_summary_progress: 'In progress',
    lms_summary_done: 'Completed',
    lms_module_progress: 'Module Progress',
    lms_status_not_started: 'Not started',
    lms_status_in_progress: 'In progress',
    lms_status_completed: 'Completed',
    lms_status_soon: 'Coming soon',
    lms_lessons_count: 'lessons',
    lms_lesson_single: 'lesson',
    lms_enter_module: 'Open Module',
    lms_continue_module: 'Continue Module',
    lms_review_module: 'Review Module',
    lms_no_lessons: 'Lessons for this module will be published soon by the OBT team.',
    lms_mark_done: 'Complete Lesson',
    lms_completed: 'Lesson Completed',
    cordel_widget_t: 'Module Cordel (Daily Audio)',
    cordel_widget_sub: 'Listen to the cordel for oral internalization',
    btn_play_cordel: 'Play Cordel',
    btn_pause_cordel: 'Pause',
    btn_show_lyrics: 'Show Lyrics',
    btn_hide_lyrics: 'Hide Lyrics',
    tab_qa: 'Questions (Q&A)',
    tab_dynamics: 'Practical Exercise',
    tab_materials: 'Support PDFs',
    qa_form_title: 'Do you have a question about this lesson?',
    qa_placeholder: 'Write your question for the OBT instructors...',
    btn_send_comment: 'Submit Question',
    qa_empty: 'No questions posted for this lesson yet. Be the first to ask!',
    dyn_title: 'Lesson Practical Exercise',
    dyn_done: 'Exercise Completed',
    dyn_mark_done: 'Mark Exercise as Completed',
    materials_header: 'Resource Materials',
    materials_empty: 'No PDF attached to this lesson yet.',
    support_wsp: 'WhatsApp Support',
    support_wsp_desc: 'Questions about the Oral Collector app or modules in the field? Contact us.'
  }
};

// ============================================================================
// DADOS INICIAIS DE FALLBACK (USADOS APENAS SE OFFLINE / DEMONSTRAÇÃO)
// ============================================================================
const INITIAL_MODULES = [
  {
    id: 'mod-1',
    order_index: 1,
    title_pt: 'Introdução ao OBT & Base SHEMA',
    title_en: 'Intro to OBT & SHEMA Base',
    description_pt: 'Origem do projeto SHEMA, conceitos de OBT/OMT e o tripé da formação oral.',
    description_en: 'Origin of SHEMA, OBT/OMT concepts, and the oral training tripod.',
    cordel_audio_url: '',
    cordel_lyrics_pt: 'Escuta bem, meu irmão,\nO Shemá nos ensinou:\nA Palavra no coração\nComo a voz que nos chamou.',
    cordel_lyrics_en: 'Listen well, dear friend,\nShema taught the way:\nLet the Word live within,\nSpoken clearly every day.',
    is_published: true
  },
  {
    id: 'mod-2',
    order_index: 2,
    title_pt: 'Cordel de Internalização',
    title_en: 'Internalization Cordel',
    description_pt: 'O cordel em áudio como ferramenta mnemônica para retenção diária no campo.',
    description_en: 'Audio cordel as a mnemonic tool for daily retention in the field.',
    cordel_audio_url: '',
    cordel_lyrics_pt: 'Em verso, rima e canção,\nA história ganha raiz;\nGuarda viva a lição\nQue a tradução oral traz feliz.',
    cordel_lyrics_en: 'In rhythm, rhyme, and song,\nThe story takes deep root;\nKeeping every truth along\nBearing living fruit.',
    is_published: true
  },
  {
    id: 'mod-3',
    order_index: 3,
    title_pt: 'Aplicativo SHEMA — Oral Collector',
    title_en: 'SHEMA App — Oral Collector',
    description_pt: 'Abas 1 a 5, gravação, edição de som e critérios de qualidade no Oral Collector.',
    description_en: 'Tabs 1 to 5, recording, sound editing, and quality criteria in Oral Collector.',
    cordel_audio_url: '',
    cordel_lyrics_pt: 'Abre o Oral Collector,\nGrava limpo sem ruído;\nCada tom tem seu valor\nPra ser bem compreendido.',
    cordel_lyrics_en: 'Open Oral Collector,\nRecord clean and clear;\nEvery tone matters more\nSo all the nations hear.',
    is_published: true
  },
  {
    id: 'mod-4',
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
    id: 'mod-5',
    order_index: 5,
    title_pt: 'Gênero Narrativo',
    title_en: 'Narrative Genre',
    description_pt: 'Narrativa histórica, subdivisões e identificação de clímax na tradição oral.',
    description_en: 'Historical narrative, subdivisions, and identifying climax in oral tradition.',
    cordel_audio_url: '',
    cordel_lyrics_pt: '',
    cordel_lyrics_en: '',
    is_published: true
  },
  {
    id: 'mod-6',
    order_index: 6,
    title_pt: 'Gênero Poético / Cantado',
    title_en: 'Poetic / Sung Genre',
    description_pt: 'Poesia sapiencial, textos cantados e tradução de metáforas e ritmos locais.',
    description_en: 'Wisdom poetry, sung texts, and local metaphor translation.',
    cordel_audio_url: '',
    cordel_lyrics_pt: '',
    cordel_lyrics_en: '',
    is_published: true
  },
  {
    id: 'mod-7',
    order_index: 7,
    title_pt: 'Gênero Instrucional / Regulatório',
    title_en: 'Instructional / Regulatory Genre',
    description_pt: 'Rituais, liturgias, procedimentos e instruções comunitárias em áudio.',
    description_en: 'Rituals, liturgy, procedures, and community instructions in audio.',
    cordel_audio_url: '',
    cordel_lyrics_pt: '',
    cordel_lyrics_en: '',
    is_published: true
  },
  {
    id: 'mod-8',
    order_index: 8,
    title_pt: 'Gênero Discurso Oral',
    title_en: 'Oral Discourse Genre',
    description_pt: 'Memória comunitária, exortação, sermão e ensino sapiencial.',
    description_en: 'Community memory, exhortation, sermon, and wisdom teaching.',
    cordel_audio_url: '',
    cordel_lyrics_pt: '',
    cordel_lyrics_en: '',
    is_published: true
  },
  {
    id: 'mod-9',
    order_index: 9,
    title_pt: 'Registros Linguísticos',
    title_en: 'Linguistic Registers',
    description_pt: 'Os 7 níveis: íntimo, informal, consultivo, formal, cerimonial, ancião e culto.',
    description_en: 'The 7 levels: intimate, casual, consultative, formal, ceremonial, elder, and worship.',
    cordel_audio_url: '',
    cordel_lyrics_pt: '',
    cordel_lyrics_en: '',
    is_published: true
  },
  {
    id: 'mod-10',
    order_index: 10,
    title_pt: 'Perguntas de Gravação',
    title_en: 'Recording Questions',
    description_pt: 'Questionários de pré-gravação e checagem exegética pós-gravação.',
    description_en: 'Pre-recording questionnaires and post-recording exegetical checking.',
    cordel_audio_url: '',
    cordel_lyrics_pt: '',
    cordel_lyrics_en: '',
    is_published: true
  }
];

const INITIAL_LESSONS = [
  {
    id: 'les-1',
    module_id: 'mod-1',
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
    is_published: true,
    materials: []
  },
  {
    id: 'les-2',
    module_id: 'mod-1',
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
    is_published: true,
    materials: []
  },
  {
    id: 'les-3',
    module_id: 'mod-3',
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
    is_published: true,
    materials: []
  }
];

const INITIAL_NEWS = [
  {
    id: 'news-1',
    order_index: 1,
    title_pt: 'Workshop OBT no campo',
    title_en: 'OBT Workshop in the field',
    summary_pt: 'Missionários locais concluindo a coleta do primeiro grupo de histórias narrativas.',
    summary_en: 'Local missionaries completing collection of the first set of narrative stories.',
    category_pt: 'Projeto Ativo',
    category_en: 'Active Project',
    badge_color: 'telha',
    image_url: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&q=80&w=600',
    external_url: SHEMA_INSTAGRAM_URL,
    is_published: true
  },
  {
    id: 'news-2',
    order_index: 2,
    title_pt: 'Uso do Cordel em Áudio',
    title_en: 'Using Audio Cordel',
    summary_pt: '“A memorização em rima facilitou a retenção exegética de toda a equipe.”',
    summary_en: '“Rhymed memorization made exegetical retention easier for the whole team.”',
    category_pt: 'Depoimento',
    category_en: 'Testimony',
    badge_color: 'azul',
    image_url: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=600',
    external_url: SHEMA_INSTAGRAM_URL,
    is_published: true
  },
  {
    id: 'news-3',
    order_index: 3,
    title_pt: 'Melhorias no App SHEMA (Oral Collector)',
    title_en: 'Updates to the SHEMA App (Oral Collector)',
    summary_pt: 'Novas ferramentas de edição rápida e filtragem de ruído para gravações de campo.',
    summary_en: 'New quick-editing tools and noise filtering for field recordings.',
    category_pt: 'Atualização',
    category_en: 'Update',
    badge_color: 'verde',
    image_url: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&q=80&w=600',
    external_url: ORAL_COLLECTOR_ANDROID_URL,
    is_published: true
  }
];

const INITIAL_QUESTIONS = [
  {
    id: 'q-1',
    lesson_id: 'les-3',
    student_name: 'Ana Maria (JOCUM)',
    question_text:
      'Qual a melhor distância do microfone ao gravar uma história oral no aplicativo Oral Collector?',
    created_at: 'Hoje',
    answers: [
      {
        id: 'a-1',
        teacher_name: 'Dr. Roberto Mendes',
        answer_text:
          'Mantenha o celular a cerca de 15 a 20 cm da boca do relator, levemente inclinado para evitar sopros.'
      }
    ]
  }
];

const INITIAL_USERS = [
  {
    id: 'u1',
    full_name: 'Lucas Silva',
    email: 'lucas@jocum.org',
    ywam_base: 'JOCUM Recife',
    role: 'student',
    is_approved: true
  },
  {
    id: 'u2',
    full_name: 'Dr. Roberto Mendes',
    email: 'roberto@shema.org',
    ywam_base: 'SHEMA Global',
    role: 'teacher',
    is_approved: true
  }
];

const EMPTY_MODULE_FORM = {
  order_index: 1,
  title_pt: '',
  title_en: '',
  description_pt: '',
  description_en: '',
  cordel_audio_url: '',
  cordel_lyrics_pt: '',
  cordel_lyrics_en: '',
  is_published: true
};

const EMPTY_LESSON_FORM = {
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
};

const EMPTY_NEWS_FORM = {
  order_index: 1,
  title_pt: '',
  title_en: '',
  summary_pt: '',
  summary_en: '',
  category_pt: 'Notícia',
  category_en: 'News',
  badge_color: 'telha',
  image_url: '',
  external_url: SHEMA_INSTAGRAM_URL,
  is_published: true
};

// ============================================================================
// APLICAÇÃO PRINCIPAL
// ============================================================================
function AppContent() {
  // Idioma & Navegação principal
  const [lang, setLang] = useState('pt');
  const [activeView, setActiveView] = useState('landing'); // 'landing' | 'pending' | 'lms' | 'admin'
  const activeViewRef = useRef(activeView);
  useEffect(() => {
    activeViewRef.current = activeView;
  }, [activeView]);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  // Sessão e Autenticação Supabase
  const [isConnectedLive, setIsConnectedLive] = useState(false);
  const [isVerifyingAuth, setIsVerifyingAuth] = useState(false);
  const [checkingApproval, setCheckingApproval] = useState(false);
  const [sessionToken, setSessionToken] = useState(() => safeStorage.get('rv_token') || '');
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = safeStorage.get('rv_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Modal de Login / Cadastro
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'signup'
  const [authLoading, setAuthLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [authForm, setAuthForm] = useState({
    full_name: '',
    ywam_base: '',
    email: '',
    password: ''
  });

  // Modal de Confirmação Seguro (substitui alert/confirm)
  const [confirmModal, setConfirmModal] = useState(null);

  // Conteúdo Dinâmico
  const [modules, setModules] = useState(INITIAL_MODULES);
  const [lessons, setLessons] = useState(INITIAL_LESSONS);
  const [newsList, setNewsList] = useState(INITIAL_NEWS);
  const [questions, setQuestions] = useState(INITIAL_QUESTIONS);
  const [completedLessons, setCompletedLessons] = useState([]);
  const [completedDynamics, setCompletedDynamics] = useState([]);

  // Estado da Área Logada (LMS por Módulo)
  const [lmsScreen, setLmsScreen] = useState('dashboard'); // 'dashboard' | 'classroom'
  const [selectedModuleId, setSelectedModuleId] = useState('');
  const [selectedLessonId, setSelectedLessonId] = useState('');
  const [lessonTab, setLessonTab] = useState('qa'); // 'qa' | 'dynamics' | 'materials'
  const [showLyrics, setShowLyrics] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isPlayingCordel, setIsPlayingCordel] = useState(false);
  const cordelAudioRef = useRef(null);
  const [newQuestionText, setNewQuestionText] = useState('');
  const [replyDrafts, setReplyDrafts] = useState({});

  // Doações / Ofertas
  const [donationAmount, setDonationAmount] = useState(100);
  const [donationCustom, setDonationCustom] = useState('');
  const [donationMethod, setDonationMethod] = useState('pix');
  const [donorName, setDonorName] = useState('');
  const [donorEmail, setDonorEmail] = useState('');
  const [donationSubmitting, setDonationSubmitting] = useState(false);

  // Painel Admin (CMS)
  const [adminTab, setAdminTab] = useState('modules'); // 'modules' | 'news' | 'users'
  const [adminSelectedModuleId, setAdminSelectedModuleId] = useState(null);
  const [adminModuleSubTab, setAdminModuleSubTab] = useState('lessons'); // 'lessons' | 'details'
  const [isCreatingModule, setIsCreatingModule] = useState(false);
  const [moduleForm, setModuleForm] = useState(EMPTY_MODULE_FORM);
  const [editingLessonId, setEditingLessonId] = useState(null);
  const [lessonForm, setLessonForm] = useState(EMPTY_LESSON_FORM);
  const [materialForm, setMaterialForm] = useState({ title: '', file_url: '' });
  const [editingNewsId, setEditingNewsId] = useState(null);
  const [newsForm, setNewsForm] = useState(EMPTY_NEWS_FORM);
  const [usersList, setUsersList] = useState(INITIAL_USERS);
  const [userSearch, setUserSearch] = useState('');
  const [userFilter, setUserFilter] = useState('all'); // 'all' | 'pending' | 'approved'

  const t = TRANSLATIONS[lang];

  // Notificação Toast com limpeza segura de timer
  const notify = useCallback((message, type = 'success') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, type });
    toastTimerRef.current = setTimeout(() => setToast(null), 4200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Carrega ou recria perfil do usuário em `public.profiles`
  const fetchOrCreateProfile = useCallback(
    async (authUser, token) => {
      const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
      const fallbackProfile = {
        id: authUser.id,
        full_name:
          authUser.user_metadata?.full_name ||
          authUser.email?.split('@')[0] ||
          'Missionário',
        email: authUser.email || '',
        ywam_base: authUser.user_metadata?.ywam_base || '',
        role: 'student',
        is_approved: false,
        preferred_language: authUser.user_metadata?.preferred_language || lang
      };

      try {
        const res = await fetch(
          `${cleanUrl}/rest/v1/profiles?id=eq.${authUser.id}&select=*`,
          { headers: buildHeaders(token) }
        );

        if (res.ok) {
          const rows = await res.json();
          if (Array.isArray(rows) && rows[0]) {
            return rows[0];
          }
        } else {
          const errBody = await res.json().catch(() => ({}));
          notify(
            `Aviso ao ler tabela profiles (${res.status}): ${errBody.message || 'verifique permissões RLS'}`,
            'error'
          );
          return fallbackProfile;
        }

        // Perfil ausente (ex.: apagado manualmente no Table Editor) — recria como 'student' pendente
        const createRes = await fetch(`${cleanUrl}/rest/v1/profiles`, {
          method: 'POST',
          headers: buildHeaders(token, {
            'Content-Type': 'application/json',
            Prefer: 'return=representation'
          }),
          body: JSON.stringify(fallbackProfile)
        });

        if (createRes.ok) {
          const created = await createRes.json();
          if (created?.[0]) return created[0];
        } else {
          const createErr = await createRes.json().catch(() => ({}));
          if (
            createErr.code === '42703' ||
            createErr.code === 'PGRST204' ||
            (createErr.message || '').includes('is_approved')
          ) {
            const { is_approved, ...legacyProfile } = fallbackProfile;
            const retryRes = await fetch(`${cleanUrl}/rest/v1/profiles`, {
              method: 'POST',
              headers: buildHeaders(token, {
                'Content-Type': 'application/json',
                Prefer: 'return=representation'
              }),
              body: JSON.stringify(legacyProfile)
            });
            if (retryRes.ok) {
              const created = await retryRes.json();
              if (created?.[0]) return created[0];
            }
          }
        }
        return fallbackProfile;
      } catch (err) {
        console.error('Erro ao ler perfil:', err);
        return fallbackProfile;
      }
    },
    [lang, notify]
  );

  // Sincronização principal com Supabase
  const fetchSupabaseData = useCallback(
    async (token = '', options = {}) => {
      const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
      const headers = buildHeaders(token);
      let activeProfile = null;

      try {
        // 1. Dados públicos: Módulos & Notícias
        const [modRes, newsRes] = await Promise.all([
          fetch(`${cleanUrl}/rest/v1/modules?select=*&order=order_index.asc`, {
            headers: buildHeaders(token)
          }),
          fetch(`${cleanUrl}/rest/v1/news?select=*&order=order_index.asc`, {
            headers: buildHeaders(token)
          })
        ]);

        if (modRes.ok) {
          const modData = await modRes.json();
          if (Array.isArray(modData) && modData.length > 0) {
            setModules(modData);
          }
          setIsConnectedLive(true);
        }

        if (newsRes.ok) {
          const newsData = await newsRes.json();
          if (Array.isArray(newsData)) {
            setNewsList(newsData);
          }
        }

        // 2. Se houver token de usuário, valida sessão e carrega perfil + dados privados
        if (token) {
          const userRes = await fetch(`${cleanUrl}/auth/v1/user`, {
            headers: buildHeaders(token)
          });

          if (userRes.ok) {
            const authUser = await userRes.json();
            if (authUser?.id) {
              activeProfile = await fetchOrCreateProfile(authUser, token);
              if (activeProfile) {
                setCurrentUser(activeProfile);
                safeStorage.set('rv_user', JSON.stringify(activeProfile));
              }
            }
          } else if (userRes.status === 401 || userRes.status === 403) {
            safeStorage.remove('rv_token');
            safeStorage.remove('rv_user');
            setSessionToken('');
            setCurrentUser(null);
            setLessons([]);
            setCompletedLessons([]);
            setCompletedDynamics([]);
            setQuestions([]);
            if (
              options.fromAuthRedirect ||
              activeViewRef.current === 'pending' ||
              activeViewRef.current === 'lms' ||
              activeViewRef.current === 'admin'
            ) {
              setActiveView('landing');
            }
            if (options.fromAuthRedirect) {
              notify(
                lang === 'pt'
                  ? 'Link expirado ou inválido. Faça login ou solicite um novo e-mail.'
                  : 'Link expired or invalid. Please sign in or request a new email.',
                'error'
              );
            }
            return null;
          }

          if (!activeProfile) {
            if (options.fromAuthRedirect) {
              setActiveView('landing');
            }
            return null;
          }

          const approvedNow = isUserApproved(activeProfile);
          const currentView = activeViewRef.current;

          // Contas pendentes não carregam aulas, progresso ou Q&A
          if (!approvedNow) {
            setLessons([]);
            setCompletedLessons([]);
            setCompletedDynamics([]);
            setQuestions([]);
            if (options.fromAuthRedirect || currentView === 'lms' || currentView === 'admin') {
              setActiveView('pending');
            }
            return activeProfile;
          }

          if (options.fromAuthRedirect || currentView === 'pending') {
            setActiveView('lms');
            setLmsScreen('dashboard');
            if (currentView === 'pending' && !options.silentToast) {
              notify(
                lang === 'pt'
                  ? 'Seu acesso foi aprovado! Bem-vindo(a) à plataforma OBT.'
                  : 'Your access has been approved! Welcome to the OBT platform.'
              );
            }
          }

          // 2.1. Aulas e Materiais PDF
          const lesRes = await fetch(
            `${cleanUrl}/rest/v1/lessons?select=*,lesson_materials(*)&order=order_index.asc`,
            { headers }
          );
          if (lesRes.ok) {
            const lesData = await lesRes.json();
            if (Array.isArray(lesData)) {
              setLessons(
                lesData.map((l) => ({
                  ...l,
                  materials: l.lesson_materials || []
                }))
              );
              setSelectedLessonId((prev) =>
                lesData.some((l) => l.id === prev) ? prev : lesData[0]?.id || ''
              );
            }
          }

          // 2.2. Progresso individual salvo no banco
          if (activeProfile?.id) {
            const progRes = await fetch(
              `${cleanUrl}/rest/v1/user_progress?user_id=eq.${activeProfile.id}&select=lesson_id,status,dynamic_completed`,
              { headers }
            );
            if (progRes.ok) {
              const progData = await progRes.json();
              if (Array.isArray(progData)) {
                setCompletedLessons(
                  progData.filter((p) => p.status === 'completed').map((p) => p.lesson_id)
                );
                setCompletedDynamics(
                  progData.filter((p) => p.dynamic_completed).map((p) => p.lesson_id)
                );
              }
            }
          }

          // 2.3. Fórum Q&A (perguntas + respostas oficiais)
          const qRes = await fetch(
            `${cleanUrl}/rest/v1/lesson_questions?select=id,lesson_id,question_text,created_at,student:profiles(full_name,ywam_base),lesson_answers(id,answer_text,created_at,teacher:profiles(full_name))&order=created_at.desc`,
            { headers }
          );
          if (qRes.ok) {
            const qData = await qRes.json();
            if (Array.isArray(qData)) {
              setQuestions(
                qData.map((q) => ({
                  id: q.id,
                  lesson_id: q.lesson_id,
                  student_name: q.student
                    ? `${q.student.full_name}${q.student.ywam_base ? ` (${q.student.ywam_base})` : ''}`
                    : 'Missionário',
                  question_text: q.question_text,
                  created_at: q.created_at
                    ? new Date(q.created_at).toLocaleDateString('pt-BR')
                    : '',
                  answers: (q.lesson_answers || []).map((a) => ({
                    id: a.id,
                    teacher_name: a.teacher?.full_name || 'Instrutor OBT',
                    answer_text: a.answer_text
                  }))
                }))
              );
            }
          }

          // 2.4. Se for Administrador, carrega todos os usuários cadastrados
          if (activeProfile?.role === 'admin') {
            const allUsersRes = await fetch(
              `${cleanUrl}/rest/v1/profiles?select=*&order=created_at.desc`,
              { headers }
            );
            if (allUsersRes.ok) {
              const allUsers = await allUsersRes.json();
              if (Array.isArray(allUsers)) {
                setUsersList(allUsers);
              }
            }
          }
        }
      } catch (err) {
        console.warn('Supabase indisponível neste ambiente, modo demonstração local:', err?.message);
        if (options.fromAuthRedirect && !activeProfile) {
          setActiveView('landing');
        }
      } finally {
        setIsVerifyingAuth(false);
      }
      return activeProfile;
    },
    [fetchOrCreateProfile, lang, notify]
  );

  // Inicialização: trata retorno de confirmação de e-mail (#access_token=...) e carrega dados
  useEffect(() => {
    let tokenToUse = safeStorage.get('rv_token') || '';
    let fromAuthRedirect = false;
    try {
      const hash = window.location.hash || '';
      if (hash.includes('access_token=')) {
        const params = new URLSearchParams(hash.replace(/^#/, ''));
        const accessToken = params.get('access_token');
        if (accessToken) {
          tokenToUse = accessToken;
          fromAuthRedirect = true;
          safeStorage.set('rv_token', accessToken);
          setSessionToken(accessToken);
          setIsVerifyingAuth(true);
          setActiveView('pending');
          try {
            window.history.replaceState(null, '', window.location.pathname + window.location.search);
          } catch {
            // Ignora em iframe sandbox
          }
        }
      } else if (hash.includes('error_description=')) {
        const params = new URLSearchParams(hash.replace(/^#/, ''));
        const errDesc = params.get('error_description');
        if (errDesc) notify(decodeURIComponent(errDesc.replace(/\+/g, ' ')), 'error');
        try {
          window.history.replaceState(null, '', window.location.pathname + window.location.search);
        } catch {
          // Ignora em iframe sandbox
        }
      }
    } catch {
      // Ignora erro de leitura de URL
    }

    fetchSupabaseData(tokenToUse, { fromAuthRedirect });
  }, [fetchSupabaseData, notify]);

  // Atualiza perfil/aprovação automaticamente ao retornar para a aba do navegador
  useEffect(() => {
    if (!sessionToken) return undefined;
    const handleFocusSync = () => {
      fetchSupabaseData(sessionToken, { silentToast: true });
    };
    window.addEventListener('focus', handleFocusSync);
    return () => window.removeEventListener('focus', handleFocusSync);
  }, [sessionToken, fetchSupabaseData]);

  // Pausa áudio do cordel ao trocar de módulo ou sair da sala de aula
  useEffect(() => {
    if (cordelAudioRef.current) {
      cordelAudioRef.current.pause();
      cordelAudioRef.current.currentTime = 0;
    }
    setIsPlayingCordel(false);
  }, [selectedModuleId, lmsScreen, activeView]);

  // --------------------------------------------------------------------------
  // AUTENTICAÇÃO (LOGIN / CADASTRO / LOGOUT / VERIFICAR APROVAÇÃO)
  // --------------------------------------------------------------------------
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthLoading(true);
    const cleanUrl = SUPABASE_URL.replace(/\/$/, '');

    try {
      if (authMode === 'signup') {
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
                preferred_language: lang
              }
            },
            data: {
              full_name: authForm.full_name.trim(),
              ywam_base: authForm.ywam_base.trim(),
              preferred_language: lang
            }
          })
        });

        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(getFriendlyAuthError(data.error_description || data.msg || data.message, lang));
        }

        if (data.access_token) {
          safeStorage.set('rv_token', data.access_token);
          setSessionToken(data.access_token);
          const profile = await fetchOrCreateProfile(data.user, data.access_token);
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
        if (!res.ok || !data.access_token) {
          throw new Error(getFriendlyAuthError(data.error_description || data.msg || data.message, lang));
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
              : `Welcome, ${profile.full_name}!`
          );
        } else {
          setActiveView('pending');
          notify(t.pending_still_waiting);
        }
        fetchSupabaseData(data.access_token, { silentToast: true });
      }
      setAuthForm({ full_name: '', ywam_base: '', email: '', password: '' });
    } catch (err) {
      notify(getFriendlyAuthError(err?.message, lang), 'error');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    safeStorage.remove('rv_token');
    safeStorage.remove('rv_user');
    setSessionToken('');
    setCurrentUser(null);
    setActiveView('landing');
    setLmsScreen('dashboard');
    setAdminSelectedModuleId(null);
    setIsCreatingModule(false);
    setUserFilter('all');
    if (isConnectedLive) {
      setLessons([]);
      setCompletedLessons([]);
      setCompletedDynamics([]);
      setQuestions([]);
    } else {
      setLessons(INITIAL_LESSONS);
      setQuestions(INITIAL_QUESTIONS);
    }
    notify(lang === 'pt' ? 'Sessão encerrada com segurança.' : 'Signed out safely.');
  };

  const handleEnterTraining = (moduleId = null) => {
    if (!currentUser) {
      setAuthMode('login');
      setShowAuthModal(true);
      notify(
        lang === 'pt'
          ? 'Faça login ou cadastre-se para acessar a sala de aula.'
          : 'Sign in or register to access the classroom.'
      );
      return;
    }

    if (!isUserApproved(currentUser)) {
      setActiveView('pending');
      notify(t.pending_still_waiting);
      return;
    }

    setActiveView('lms');
    if (moduleId) {
      const modLessons = lessons
        .filter((l) => l.module_id === moduleId && (currentUser.role === 'admin' || l.is_published))
        .sort((a, b) => (a.order_index || 0) - (b.order_index || 0));
      setSelectedModuleId(moduleId);
      setSelectedLessonId(modLessons[0]?.id || '');
      setLessonTab('qa');
      setLmsScreen('classroom');
    } else {
      setLmsScreen('dashboard');
    }
  };

  const handleCheckApprovalStatus = async () => {
    if (!sessionToken) return;
    setCheckingApproval(true);
    try {
      const profile = await fetchSupabaseData(sessionToken, { silentToast: true });
      if (isUserApproved(profile)) {
        setActiveView('lms');
        setLmsScreen('dashboard');
        notify(t.pending_approved_toast);
      } else {
        notify(t.pending_still_waiting);
      }
    } finally {
      setCheckingApproval(false);
    }
  };

  // --------------------------------------------------------------------------
  // PROGRESSO POR MÓDULO (PERSISTIDO EM `user_progress`)
  // --------------------------------------------------------------------------
  const persistProgress = async (lessonId, nextCompleted, nextDynamic) => {
    if (!sessionToken || !currentUser?.id || !isUuid(lessonId)) return;
    try {
      const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
      await fetch(`${cleanUrl}/rest/v1/user_progress`, {
        method: 'POST',
        headers: buildHeaders(sessionToken, {
          'Content-Type': 'application/json',
          Prefer: 'resolution=merge-duplicates,return=minimal'
        }),
        body: JSON.stringify({
          user_id: currentUser.id,
          lesson_id: lessonId,
          status: nextCompleted ? 'completed' : 'in_progress',
          dynamic_completed: nextDynamic
        })
      });
    } catch (err) {
      console.warn('Erro ao salvar progresso no Supabase:', err?.message);
    }
  };

  const handleToggleLessonComplete = async (lessonId) => {
    if (!lessonId) return;
    const wasDone = completedLessons.includes(lessonId);
    const nextDone = !wasDone;
    const isDynDone = completedDynamics.includes(lessonId);

    setCompletedLessons((prev) =>
      nextDone ? [...prev, lessonId] : prev.filter((id) => id !== lessonId)
    );
    await persistProgress(lessonId, nextDone, isDynDone);
    notify(
      nextDone
        ? lang === 'pt'
          ? 'Progresso atualizado! Aula marcada como concluída.'
          : 'Progress updated! Lesson marked as completed.'
        : lang === 'pt'
        ? 'Aula desmarcada.'
        : 'Lesson unmarked.'
    );
  };

  const handleToggleDynamicComplete = async (lessonId) => {
    if (!lessonId) return;
    const wasDynDone = completedDynamics.includes(lessonId);
    const nextDynDone = !wasDynDone;
    const isLesDone = completedLessons.includes(lessonId);

    setCompletedDynamics((prev) =>
      nextDynDone ? [...prev, lessonId] : prev.filter((id) => id !== lessonId)
    );
    await persistProgress(lessonId, isLesDone, nextDynDone);
    notify(
      nextDynDone
        ? lang === 'pt'
          ? 'Dinâmica prática concluída!'
          : 'Practical exercise completed!'
        : lang === 'pt'
        ? 'Dinâmica desmarcada.'
        : 'Exercise unmarked.'
    );
  };

  // --------------------------------------------------------------------------
  // PLAYER DE CORDEL
  // --------------------------------------------------------------------------
  const handleToggleCordelAudio = () => {
    const audioEl = cordelAudioRef.current;
    if (!audioEl) {
      notify(
        lang === 'pt'
          ? 'Áudio do cordel ainda não configurado pelo Administrador.'
          : 'Cordel audio has not been configured yet by the Administrator.',
        'error'
      );
      return;
    }
    if (isPlayingCordel) {
      audioEl.pause();
      setIsPlayingCordel(false);
    } else {
      audioEl
        .play()
        .then(() => setIsPlayingCordel(true))
        .catch(() =>
          notify(
            lang === 'pt'
              ? 'Não foi possível reproduzir o áudio deste cordel.'
              : 'Could not play this cordel audio.',
            'error'
          )
        );
    }
  };

  // --------------------------------------------------------------------------
  // FÓRUM Q&A (PERGUNTAS E RESPOSTAS OFICIAIS)
  // --------------------------------------------------------------------------
  const handlePostQuestion = async (e) => {
    e.preventDefault();
    const text = newQuestionText.trim();
    if (!text || !selectedLessonId || !currentUser) return;

    let insertedId = `q-${Date.now()}`;
    if (sessionToken && isUuid(selectedLessonId) && isUuid(currentUser.id)) {
      try {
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
        const rows = await res.json();
        if (rows?.[0]?.id) insertedId = rows[0].id;
      } catch (err) {
        notify(err.message, 'error');
        return;
      }
    }

    setQuestions((prev) => [
      {
        id: insertedId,
        lesson_id: selectedLessonId,
        student_name: `${currentUser.full_name}${currentUser.ywam_base ? ` (${currentUser.ywam_base})` : ''}`,
        question_text: text,
        created_at: new Date().toLocaleDateString('pt-BR'),
        answers: []
      },
      ...prev
    ]);
    setNewQuestionText('');
    notify(lang === 'pt' ? 'Dúvida enviada aos instrutores OBT!' : 'Question sent to OBT instructors!');
  };

  const handlePostAnswer = async (questionId) => {
    const answerText = (replyDrafts[questionId] || '').trim();
    if (!answerText || !currentUser) return;
    if (currentUser.role !== 'teacher' && currentUser.role !== 'admin') return;

    let insertedId = `a-${Date.now()}`;
    if (sessionToken && isUuid(questionId) && isUuid(currentUser.id)) {
      try {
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
            answer_text: answerText
          })
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.message || 'Erro ao salvar resposta.');
        }
        const rows = await res.json();
        if (rows?.[0]?.id) insertedId = rows[0].id;
      } catch (err) {
        notify(err.message, 'error');
        return;
      }
    }

    setQuestions((prev) =>
      prev.map((q) =>
        q.id === questionId
          ? {
              ...q,
              answers: [
                ...q.answers,
                {
                  id: insertedId,
                  teacher_name: currentUser.full_name,
                  answer_text: answerText
                }
              ]
            }
          : q
      )
    );
    setReplyDrafts((prev) => ({ ...prev, [questionId]: '' }));
    notify(lang === 'pt' ? 'Resposta oficial publicada!' : 'Official answer posted!');
  };

  // --------------------------------------------------------------------------
  // DOAÇÕES / OFERTAS
  // --------------------------------------------------------------------------
  const handleCopyPix = async () => {
    try {
      await navigator.clipboard.writeText(SHEMA_PIX_KEY);
      notify(t.donate_pix_copied);
    } catch {
      notify(`Chave PIX: ${SHEMA_PIX_KEY}`);
    }
  };

  const handleSubmitDonation = async (e) => {
    e.preventDefault();
    const numericAmount = Number(donationCustom) > 0 ? Number(donationCustom) : donationAmount;
    if (!numericAmount || numericAmount <= 0) {
      notify(lang === 'pt' ? 'Informe um valor válido.' : 'Please enter a valid amount.', 'error');
      return;
    }

    setDonationSubmitting(true);
    try {
      if (isConnectedLive) {
        const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
        await fetch(`${cleanUrl}/rest/v1/donations`, {
          method: 'POST',
          headers: buildHeaders(sessionToken, {
            'Content-Type': 'application/json',
            Prefer: 'return=minimal'
          }),
          body: JSON.stringify({
            donor_name: donorName.trim() || 'Apoiador Anônimo',
            donor_email: donorEmail.trim() || null,
            amount: numericAmount,
            currency: 'BRL',
            payment_method: donationMethod
          })
        }).catch(() => {});
      }
      setDonorName('');
      setDonorEmail('');
      setDonationCustom('');
      notify(
        lang === 'pt'
          ? `Muito obrigado pela sua oferta de R$ ${numericAmount.toFixed(2)}! ${
              donationMethod === 'pix'
                ? `Use a chave PIX: ${SHEMA_PIX_KEY}`
                : 'Nossa equipe enviará as instruções para contribuição global.'
            }`
          : `Thank you for your gift of R$ ${numericAmount.toFixed(2)}!`
      );
    } finally {
      setDonationSubmitting(false);
    }
  };

  // --------------------------------------------------------------------------
  // ADMIN: GESTÃO INDIVIDUAL DE MÓDULOS
  // --------------------------------------------------------------------------
  const openCreateModule = () => {
    const nextOrder =
      modules.reduce((max, m) => Math.max(max, Number(m.order_index) || 0), 0) + 1;
    setIsCreatingModule(true);
    setAdminSelectedModuleId(null);
    setAdminModuleSubTab('details');
    setModuleForm({ ...EMPTY_MODULE_FORM, order_index: nextOrder });
  };

  const openManageModule = (mod) => {
    setIsCreatingModule(false);
    setAdminSelectedModuleId(mod.id);
    setAdminModuleSubTab('lessons');
    setEditingLessonId(null);
    setLessonForm({
      ...EMPTY_LESSON_FORM,
      order_index:
        lessons
          .filter((l) => l.module_id === mod.id)
          .reduce((max, l) => Math.max(max, Number(l.order_index) || 0), 0) + 1
    });
    setModuleForm({
      order_index: mod.order_index ?? 1,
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
      notify('Informe o título do módulo em Português.', 'error');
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

    const cleanUrl = SUPABASE_URL.replace(/\/$/, '');

    if (isCreatingModule) {
      let createdRecord = { id: `mod-${Date.now()}`, ...payload };
      if (sessionToken && isConnectedLive) {
        try {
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
          const rows = await res.json();
          if (rows?.[0]) createdRecord = rows[0];
        } catch (err) {
          notify(err.message, 'error');
          return;
        }
      }
      setModules((prev) =>
        [...prev, createdRecord].sort((a, b) => (a.order_index || 0) - (b.order_index || 0))
      );
      setIsCreatingModule(false);
      setAdminSelectedModuleId(createdRecord.id);
      setAdminModuleSubTab('lessons');
      notify('Módulo criado com sucesso!');
    } else if (adminSelectedModuleId) {
      if (sessionToken && isUuid(adminSelectedModuleId)) {
        try {
          const res = await fetch(
            `${cleanUrl}/rest/v1/modules?id=eq.${adminSelectedModuleId}`,
            {
              method: 'PATCH',
              headers: buildHeaders(sessionToken, {
                'Content-Type': 'application/json',
                Prefer: 'return=minimal'
              }),
              body: JSON.stringify(payload)
            }
          );
          if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.message || 'Erro ao atualizar módulo.');
          }
        } catch (err) {
          notify(err.message, 'error');
          return;
        }
      }
      setModules((prev) =>
        prev
          .map((m) => (m.id === adminSelectedModuleId ? { ...m, ...payload } : m))
          .sort((a, b) => (a.order_index || 0) - (b.order_index || 0))
      );
      notify('Dados do módulo salvos!');
    }
  };

  const handleToggleModulePublish = async (mod) => {
    const nextPub = !mod.is_published;
    if (sessionToken && isUuid(mod.id)) {
      try {
        const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
        const res = await fetch(`${cleanUrl}/rest/v1/modules?id=eq.${mod.id}`, {
          method: 'PATCH',
          headers: buildHeaders(sessionToken, {
            'Content-Type': 'application/json',
            Prefer: 'return=minimal'
          }),
          body: JSON.stringify({ is_published: nextPub })
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.message || 'Erro ao alterar visibilidade.');
        }
      } catch (err) {
        notify(err.message, 'error');
        return;
      }
    }
    setModules((prev) =>
      prev.map((m) => (m.id === mod.id ? { ...m, is_published: nextPub } : m))
    );
    notify(nextPub ? 'Módulo publicado!' : 'Módulo ocultado.');
  };

  const handleDeleteModule = (mod) => {
    setConfirmModal({
      title: 'Excluir Módulo',
      message: `Tem certeza que deseja excluir o módulo "${mod.title_pt}" e todas as suas aulas vinculadas?`,
      confirmLabel: 'Confirmar Exclusão',
      confirmClassName: 'bg-red-600 hover:bg-red-700',
      onConfirm: async () => {
        if (sessionToken && isUuid(mod.id)) {
          try {
            const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
            const res = await fetch(`${cleanUrl}/rest/v1/modules?id=eq.${mod.id}`, {
              method: 'DELETE',
              headers: buildHeaders(sessionToken)
            });
            if (!res.ok) {
              const err = await res.json().catch(() => ({}));
              throw new Error(err.message || 'Erro ao excluir módulo.');
            }
          } catch (err) {
            notify(err.message, 'error');
            setConfirmModal(null);
            return;
          }
        }
        setModules((prev) => prev.filter((m) => m.id !== mod.id));
        setLessons((prev) => prev.filter((l) => l.module_id !== mod.id));
        if (adminSelectedModuleId === mod.id) setAdminSelectedModuleId(null);
        setConfirmModal(null);
        notify('Módulo excluído.');
      }
    });
  };

  // --------------------------------------------------------------------------
  // ADMIN: AULAS & MATERIAIS PDF DE CADA MÓDULO
  // --------------------------------------------------------------------------
  const resetLessonForm = (modId = adminSelectedModuleId) => {
    const nextOrder =
      lessons
        .filter((l) => l.module_id === modId)
        .reduce((max, l) => Math.max(max, Number(l.order_index) || 0), 0) + 1;
    setEditingLessonId(null);
    setLessonForm({ ...EMPTY_LESSON_FORM, order_index: nextOrder });
    setMaterialForm({ title: '', file_url: '' });
  };

  const startEditLesson = (lesson) => {
    setEditingLessonId(lesson.id);
    setLessonForm({
      order_index: lesson.order_index ?? 1,
      title_pt: lesson.title_pt || '',
      title_en: lesson.title_en || '',
      description_pt: lesson.description_pt || '',
      description_en: lesson.description_en || '',
      video_url: lesson.video_url || '',
      instructor_name: lesson.instructor_name || 'Equipe SHEMA / OBT',
      duration_label: lesson.duration_label || '10:00',
      dynamic_pt: lesson.dynamic_pt || '',
      dynamic_en: lesson.dynamic_en || '',
      is_published: lesson.is_published !== false
    });
    setMaterialForm({ title: '', file_url: '' });
  };

  const handleSaveLesson = async (e) => {
    e.preventDefault();
    if (!adminSelectedModuleId || !lessonForm.title_pt.trim()) {
      notify('Informe o título da aula em Português.', 'error');
      return;
    }

    const payload = {
      module_id: adminSelectedModuleId,
      order_index: Number(lessonForm.order_index) || 1,
      title_pt: lessonForm.title_pt.trim(),
      title_en: lessonForm.title_en.trim() || null,
      description_pt: lessonForm.description_pt.trim() || null,
      description_en: lessonForm.description_en.trim() || null,
      video_url: lessonForm.video_url.trim() || null,
      instructor_name: lessonForm.instructor_name.trim() || 'Equipe SHEMA / OBT',
      duration_label: lessonForm.duration_label.trim() || null,
      dynamic_pt: lessonForm.dynamic_pt.trim() || null,
      dynamic_en: lessonForm.dynamic_en.trim() || null,
      is_published: Boolean(lessonForm.is_published)
    };

    const cleanUrl = SUPABASE_URL.replace(/\/$/, '');

    if (editingLessonId) {
      if (sessionToken && isUuid(editingLessonId)) {
        try {
          const res = await fetch(
            `${cleanUrl}/rest/v1/lessons?id=eq.${editingLessonId}`,
            {
              method: 'PATCH',
              headers: buildHeaders(sessionToken, {
                'Content-Type': 'application/json',
                Prefer: 'return=minimal'
              }),
              body: JSON.stringify(payload)
            }
          );
          if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.message || 'Erro ao atualizar aula.');
          }
        } catch (err) {
          notify(err.message, 'error');
          return;
        }
      }
      setLessons((prev) =>
        prev
          .map((l) => (l.id === editingLessonId ? { ...l, ...payload } : l))
          .sort((a, b) => (a.order_index || 0) - (b.order_index || 0))
      );
      notify('Aula atualizada!');
      resetLessonForm();
    } else {
      let created = { id: `les-${Date.now()}`, ...payload, materials: [] };
      if (sessionToken && isUuid(adminSelectedModuleId)) {
        try {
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
          const rows = await res.json();
          if (rows?.[0]) created = { ...rows[0], materials: [] };
        } catch (err) {
          notify(err.message, 'error');
          return;
        }
      }
      setLessons((prev) =>
        [...prev, created].sort((a, b) => (a.order_index || 0) - (b.order_index || 0))
      );
      notify('Aula adicionada ao módulo!');
      resetLessonForm();
    }
  };

  const handleToggleLessonPublish = async (lesson) => {
    const nextPub = !lesson.is_published;
    if (sessionToken && isUuid(lesson.id)) {
      try {
        const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
        const res = await fetch(`${cleanUrl}/rest/v1/lessons?id=eq.${lesson.id}`, {
          method: 'PATCH',
          headers: buildHeaders(sessionToken, {
            'Content-Type': 'application/json',
            Prefer: 'return=minimal'
          }),
          body: JSON.stringify({ is_published: nextPub })
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.message || 'Erro ao atualizar visibilidade da aula.');
        }
      } catch (err) {
        notify(err.message, 'error');
        return;
      }
    }
    setLessons((prev) =>
      prev.map((l) => (l.id === lesson.id ? { ...l, is_published: nextPub } : l))
    );
    notify(nextPub ? 'Aula publicada!' : 'Aula ocultada.');
  };

  const handleDeleteLesson = (lesson) => {
    setConfirmModal({
      title: 'Excluir Aula',
      message: `Deseja excluir a aula "${lesson.title_pt}"?`,
      confirmLabel: 'Confirmar Exclusão',
      confirmClassName: 'bg-red-600 hover:bg-red-700',
      onConfirm: async () => {
        if (sessionToken && isUuid(lesson.id)) {
          try {
            const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
            const res = await fetch(`${cleanUrl}/rest/v1/lessons?id=eq.${lesson.id}`, {
              method: 'DELETE',
              headers: buildHeaders(sessionToken)
            });
            if (!res.ok) {
              const err = await res.json().catch(() => ({}));
              throw new Error(err.message || 'Erro ao excluir aula.');
            }
          } catch (err) {
            notify(err.message, 'error');
            setConfirmModal(null);
            return;
          }
        }
        setLessons((prev) => prev.filter((l) => l.id !== lesson.id));
        if (editingLessonId === lesson.id) resetLessonForm();
        setConfirmModal(null);
        notify('Aula excluída.');
      }
    });
  };

  const handleAddMaterial = async (lessonId) => {
    if (!materialForm.title.trim() || !materialForm.file_url.trim()) {
      notify('Preencha o nome e o link do PDF.', 'error');
      return;
    }

    const payload = {
      lesson_id: lessonId,
      title: materialForm.title.trim(),
      file_url: materialForm.file_url.trim()
    };

    let created = { id: `mat-${Date.now()}`, ...payload };
    if (sessionToken && isUuid(lessonId)) {
      try {
        const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
        const res = await fetch(`${cleanUrl}/rest/v1/lesson_materials`, {
          method: 'POST',
          headers: buildHeaders(sessionToken, {
            'Content-Type': 'application/json',
            Prefer: 'return=representation'
          }),
          body: JSON.stringify(payload)
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.message || 'Erro ao anexar PDF.');
        }
        const rows = await res.json();
        if (rows?.[0]) created = rows[0];
      } catch (err) {
        notify(err.message, 'error');
        return;
      }
    }

    setLessons((prev) =>
      prev.map((l) =>
        l.id === lessonId ? { ...l, materials: [...(l.materials || []), created] } : l
      )
    );
    setMaterialForm({ title: '', file_url: '' });
    notify('PDF anexado com sucesso!');
  };

  const handleDeleteMaterial = async (lessonId, matId) => {
    if (sessionToken && isUuid(matId)) {
      try {
        const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
        const res = await fetch(`${cleanUrl}/rest/v1/lesson_materials?id=eq.${matId}`, {
          method: 'DELETE',
          headers: buildHeaders(sessionToken)
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.message || 'Erro ao remover PDF.');
        }
      } catch (err) {
        notify(err.message, 'error');
        return;
      }
    }
    setLessons((prev) =>
      prev.map((l) =>
        l.id === lessonId
          ? { ...l, materials: (l.materials || []).filter((m) => m.id !== matId) }
          : l
      )
    );
    notify('PDF removido.');
  };

  // --------------------------------------------------------------------------
  // ADMIN: GESTÃO DE NOTÍCIAS (`public.news`)
  // --------------------------------------------------------------------------
  const resetNewsForm = () => {
    const nextOrder =
      newsList.reduce((max, n) => Math.max(max, Number(n.order_index) || 0), 0) + 1;
    setEditingNewsId(null);
    setNewsForm({ ...EMPTY_NEWS_FORM, order_index: nextOrder });
  };

  const startEditNews = (item) => {
    setEditingNewsId(item.id);
    setNewsForm({
      order_index: item.order_index ?? 1,
      title_pt: item.title_pt || '',
      title_en: item.title_en || '',
      summary_pt: item.summary_pt || '',
      summary_en: item.summary_en || '',
      category_pt: item.category_pt || 'Notícia',
      category_en: item.category_en || 'News',
      badge_color: item.badge_color || 'telha',
      image_url: item.image_url || '',
      external_url: item.external_url || SHEMA_INSTAGRAM_URL,
      is_published: item.is_published !== false
    });
  };

  const handleSaveNews = async (e) => {
    e.preventDefault();
    if (!newsForm.title_pt.trim()) {
      notify('Informe o título da notícia em Português.', 'error');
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

    const cleanUrl = SUPABASE_URL.replace(/\/$/, '');

    if (editingNewsId) {
      if (sessionToken && isUuid(editingNewsId)) {
        try {
          const res = await fetch(`${cleanUrl}/rest/v1/news?id=eq.${editingNewsId}`, {
            method: 'PATCH',
            headers: buildHeaders(sessionToken, {
              'Content-Type': 'application/json',
              Prefer: 'return=minimal'
            }),
            body: JSON.stringify(payload)
          });
          if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(
              err.code === '42P01' || (err.message || '').includes('news')
                ? 'Tabela "news" não encontrada. Execute o script supabase_update_news.sql no Supabase.'
                : err.message || 'Erro ao atualizar notícia.'
            );
          }
        } catch (err) {
          notify(err.message, 'error');
          return;
        }
      }
      setNewsList((prev) =>
        prev
          .map((n) => (n.id === editingNewsId ? { ...n, ...payload } : n))
          .sort((a, b) => (a.order_index || 0) - (b.order_index || 0))
      );
      notify('Notícia atualizada!');
      resetNewsForm();
    } else {
      let created = { id: `news-${Date.now()}`, ...payload };
      if (sessionToken && isConnectedLive) {
        try {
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
            throw new Error(
              err.code === '42P01' || (err.message || '').includes('news')
                ? 'Tabela "news" não encontrada. Execute o script supabase_update_news.sql no Supabase.'
                : err.message || 'Erro ao criar notícia.'
            );
          }
          const rows = await res.json();
          if (rows?.[0]) created = rows[0];
        } catch (err) {
          notify(err.message, 'error');
          return;
        }
      }
      setNewsList((prev) =>
        [...prev, created].sort((a, b) => (a.order_index || 0) - (b.order_index || 0))
      );
      notify('Notícia publicada!');
      resetNewsForm();
    }
  };

  const handleToggleNewsPublish = async (item) => {
    const nextPub = !item.is_published;
    if (sessionToken && isUuid(item.id)) {
      try {
        const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
        const res = await fetch(`${cleanUrl}/rest/v1/news?id=eq.${item.id}`, {
          method: 'PATCH',
          headers: buildHeaders(sessionToken, {
            'Content-Type': 'application/json',
            Prefer: 'return=minimal'
          }),
          body: JSON.stringify({ is_published: nextPub })
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.message || 'Erro ao atualizar notícia.');
        }
      } catch (err) {
        notify(err.message, 'error');
        return;
      }
    }
    setNewsList((prev) =>
      prev.map((n) => (n.id === item.id ? { ...n, is_published: nextPub } : n))
    );
    notify(nextPub ? 'Notícia publicada!' : 'Notícia ocultada.');
  };

  const handleDeleteNews = (item) => {
    setConfirmModal({
      title: 'Excluir Notícia',
      message: `Tem certeza que deseja excluir a notícia "${item.title_pt}"?`,
      confirmLabel: 'Confirmar Exclusão',
      confirmClassName: 'bg-red-600 hover:bg-red-700',
      onConfirm: async () => {
        if (sessionToken && isUuid(item.id)) {
          try {
            const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
            const res = await fetch(`${cleanUrl}/rest/v1/news?id=eq.${item.id}`, {
              method: 'DELETE',
              headers: buildHeaders(sessionToken)
            });
            if (!res.ok) {
              const err = await res.json().catch(() => ({}));
              throw new Error(err.message || 'Erro ao excluir notícia.');
            }
          } catch (err) {
            notify(err.message, 'error');
            setConfirmModal(null);
            return;
          }
        }
        setNewsList((prev) => prev.filter((n) => n.id !== item.id));
        if (editingNewsId === item.id) resetNewsForm();
        setConfirmModal(null);
        notify('Notícia excluída.');
      }
    });
  };

  // --------------------------------------------------------------------------
  // ADMIN: GESTÃO DE USUÁRIOS, CARGOS & APROVAÇÃO
  // --------------------------------------------------------------------------
  const handleUpdateUserRole = async (userId, newRole) => {
    if (currentUser?.role !== 'admin') return;
    const autoApprove = newRole === 'admin';
    const patchPayload = {
      role: newRole,
      ...(autoApprove ? { is_approved: true, approved_at: new Date().toISOString() } : {})
    };

    if (sessionToken && isUuid(userId)) {
      try {
        const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
        const res = await fetch(`${cleanUrl}/rest/v1/profiles?id=eq.${userId}`, {
          method: 'PATCH',
          headers: buildHeaders(sessionToken, {
            'Content-Type': 'application/json',
            Prefer: 'return=minimal'
          }),
          body: JSON.stringify(patchPayload)
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.message || 'Erro ao atualizar cargo do usuário.');
        }
      } catch (err) {
        notify(err.message, 'error');
        return;
      }
    }

    setUsersList((prev) =>
      prev.map((u) =>
        u.id === userId
          ? { ...u, role: newRole, ...(autoApprove ? { is_approved: true } : {}) }
          : u
      )
    );
    if (currentUser?.id === userId) {
      const updated = {
        ...currentUser,
        role: newRole,
        ...(autoApprove ? { is_approved: true } : {})
      };
      setCurrentUser(updated);
      safeStorage.set('rv_user', JSON.stringify(updated));
    }
    notify(`Nível de acesso atualizado para ${getRoleLabel(newRole, lang)}!`);
  };

  const applyUserApprovalUpdate = async (user, approve) => {
    const patchPayload = {
      is_approved: approve,
      approved_at: approve ? new Date().toISOString() : null
    };

    if (sessionToken && isUuid(user.id)) {
      try {
        const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
        const res = await fetch(`${cleanUrl}/rest/v1/profiles?id=eq.${user.id}`, {
          method: 'PATCH',
          headers: buildHeaders(sessionToken, {
            'Content-Type': 'application/json',
            Prefer: 'return=minimal'
          }),
          body: JSON.stringify(patchPayload)
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(
            err.code === '42703' ||
              err.code === 'PGRST204' ||
              (err.message || '').includes('is_approved') ||
              (err.message || '').includes('approved_at')
              ? 'Coluna "is_approved" não encontrada. Execute o script supabase_update_approval.sql no Supabase.'
              : err.message || 'Erro ao atualizar aprovação do usuário.'
          );
        }
      } catch (err) {
        notify(err.message, 'error');
        return;
      }
    }

    setUsersList((prev) =>
      prev.map((u) =>
        u.id === user.id
          ? { ...u, is_approved: approve, approved_at: patchPayload.approved_at }
          : u
      )
    );
    notify(
      approve
        ? `Acesso de ${user.full_name} aprovado com sucesso!`
        : `Acesso de ${user.full_name} revogado.`
    );
  };

  const handleToggleUserApproval = (user, approve) => {
    if (currentUser?.role !== 'admin') return;
    if (!approve && (user.role === 'admin' || user.id === currentUser.id)) {
      notify('Contas de Administrador mantêm acesso ativo.', 'error');
      return;
    }

    if (!approve) {
      setConfirmModal({
        title: 'Revogar Acesso do Usuário',
        message: `Deseja revogar o acesso de "${user.full_name}"? Ele voltará para a tela de aguardando aprovação até ser liberado novamente.`,
        confirmLabel: 'Revogar Acesso',
        confirmClassName: 'bg-amber-600 hover:bg-amber-700',
        onConfirm: async () => {
          await applyUserApprovalUpdate(user, false);
          setConfirmModal(null);
        }
      });
      return;
    }

    applyUserApprovalUpdate(user, true);
  };

  const handleRefreshUsers = async () => {
    if (!sessionToken || currentUser?.role !== 'admin') return;
    await fetchSupabaseData(sessionToken, { silentToast: true });
    notify('Lista de usuários atualizada!');
  };

  // --------------------------------------------------------------------------
  // DADOS COMPUTADOS
  // --------------------------------------------------------------------------
  const isAdmin = currentUser?.role === 'admin';
  const isTeacherOrAdmin = currentUser?.role === 'teacher' || currentUser?.role === 'admin';
  const isApproved = isUserApproved(currentUser);

  const visibleModules = useMemo(
    () =>
      modules
        .filter((m) => isAdmin || m.is_published !== false)
        .slice()
        .sort((a, b) => (a.order_index || 0) - (b.order_index || 0)),
    [modules, isAdmin]
  );

  const visibleNews = useMemo(
    () =>
      newsList
        .filter((n) => n.is_published !== false)
        .slice()
        .sort((a, b) => (a.order_index || 0) - (b.order_index || 0)),
    [newsList]
  );

  const getModuleStats = useCallback(
    (moduleId) => {
      const modLessons = lessons.filter(
        (l) => l.module_id === moduleId && (isAdmin || l.is_published !== false)
      );
      const total = modLessons.length;
      const completed = modLessons.filter((l) => completedLessons.includes(l.id)).length;
      const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
      let status = 'soon';
      if (total > 0) {
        if (completed === 0) status = 'not_started';
        else if (completed >= total) status = 'completed';
        else status = 'in_progress';
      }
      return { total, completed, percent, status };
    },
    [lessons, completedLessons, isAdmin]
  );

  const dashboardSummary = useMemo(() => {
    let inProgress = 0;
    let completed = 0;
    visibleModules.forEach((m) => {
      const st = getModuleStats(m.id);
      if (st.status === 'completed') completed += 1;
      else if (st.status === 'in_progress') inProgress += 1;
    });
    return { total: visibleModules.length, inProgress, completed };
  }, [visibleModules, getModuleStats]);

  const activeModule = useMemo(
    () => modules.find((m) => m.id === selectedModuleId) || null,
    [modules, selectedModuleId]
  );

  const activeModuleLessons = useMemo(
    () =>
      lessons
        .filter((l) => l.module_id === selectedModuleId && (isAdmin || l.is_published !== false))
        .slice()
        .sort((a, b) => (a.order_index || 0) - (b.order_index || 0)),
    [lessons, selectedModuleId, isAdmin]
  );

  const activeModuleStats = useMemo(
    () => (activeModule ? getModuleStats(activeModule.id) : { total: 0, completed: 0, percent: 0, status: 'soon' }),
    [activeModule, getModuleStats]
  );

  const currentLesson = useMemo(
    () => activeModuleLessons.find((l) => l.id === selectedLessonId) || activeModuleLessons[0] || null,
    [activeModuleLessons, selectedLessonId]
  );

  const currentLessonQuestions = useMemo(
    () => (currentLesson ? questions.filter((q) => q.lesson_id === currentLesson.id) : []),
    [questions, currentLesson]
  );

  const pendingUsersCount = useMemo(
    () => usersList.filter((u) => !isUserApproved(u)).length,
    [usersList]
  );

  const approvedUsersCount = useMemo(
    () => usersList.filter((u) => isUserApproved(u)).length,
    [usersList]
  );

  const missingApprovalColumn = useMemo(
    () =>
      isConnectedLive &&
      usersList.length > 0 &&
      usersList.some((u) => typeof u.is_approved === 'undefined'),
    [isConnectedLive, usersList]
  );

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return usersList
      .filter((u) => {
        if (userFilter === 'pending' && isUserApproved(u)) return false;
        if (userFilter === 'approved' && !isUserApproved(u)) return false;
        if (!q) return true;
        return (
          (u.full_name || '').toLowerCase().includes(q) ||
          (u.email || '').toLowerCase().includes(q) ||
          (u.ywam_base || '').toLowerCase().includes(q)
        );
      })
      .slice()
      .sort((a, b) => Number(isUserApproved(a)) - Number(isUserApproved(b)));
  }, [usersList, userSearch, userFilter]);

  const adminActiveModule = useMemo(
    () => modules.find((m) => m.id === adminSelectedModuleId) || null,
    [modules, adminSelectedModuleId]
  );

  const adminActiveModuleLessons = useMemo(
    () =>
      lessons
        .filter((l) => l.module_id === adminSelectedModuleId)
        .slice()
        .sort((a, b) => (a.order_index || 0) - (b.order_index || 0)),
    [lessons, adminSelectedModuleId]
  );

  const editingLessonObj = useMemo(
    () => lessons.find((l) => l.id === editingLessonId) || null,
    [lessons, editingLessonId]
  );

  const getBadgeClasses = (color) => {
    if (color === 'azul') return 'bg-[#89AAA3] text-[#3F3E20]';
    if (color === 'verde') return 'bg-[#777D45] text-white';
    return 'bg-[#BE4A01] text-white';
  };

  // ============================================================================
  // RENDERIZAÇÃO
  // ============================================================================
  return (
    <div
      className="min-h-screen flex flex-col bg-[#F6F5EB] text-[#0A0703] overflow-x-hidden selection:bg-[#BE4A01] selection:text-white"
      style={{ fontFamily: "'Montserrat', sans-serif" }}
    >
      {/* BARRA SUPERIOR DE CONTROLE — EXCLUSIVA PARA ADMINISTRADORES */}
      {isAdmin && (
        <div className="bg-[#3F3E20] text-[#F6F5EB] text-xs py-2 px-4 sticky top-0 z-50 shadow-md flex flex-wrap justify-between items-center gap-2 border-b border-[#C5C29F]/40">
          <div className="flex items-center space-x-2">
            <span
              className={`inline-block w-2.5 h-2.5 rounded-full ${
                isConnectedLive ? 'bg-emerald-400' : 'bg-[#BE4A01] animate-pulse'
              }`}
            />
            <span className="font-bold uppercase tracking-wider text-[#C5C29F]">
              OBT Online
            </span>
            <span className="hidden md:inline text-[#F6F5EB]/70">
              | Modo Administrador
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="bg-[#0A0703]/40 p-1 rounded-lg flex text-[11px] sm:text-xs border border-[#C5C29F]/20">
              <button
                onClick={() => setActiveView('landing')}
                className={`px-3 py-1 rounded-md font-semibold flex items-center space-x-1 transition ${
                  activeView === 'landing'
                    ? 'bg-[#BE4A01] text-white shadow'
                    : 'text-[#C5C29F] hover:text-white'
                }`}
              >
                <Globe className="w-3.5 h-3.5" />
                <span>{t.view_landing}</span>
              </button>
              <button
                onClick={() => {
                  setActiveView('lms');
                  setLmsScreen('dashboard');
                }}
                className={`px-3 py-1 rounded-md font-semibold flex items-center space-x-1 transition ${
                  activeView === 'lms'
                    ? 'bg-[#BE4A01] text-white shadow'
                    : 'text-[#C5C29F] hover:text-white'
                }`}
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span>{t.view_lms}</span>
              </button>
              <button
                onClick={() => setActiveView('admin')}
                className={`px-3 py-1 rounded-md font-semibold flex items-center space-x-1 transition ${
                  activeView === 'admin'
                    ? 'bg-[#BE4A01] text-white shadow'
                    : 'text-[#C5C29F] hover:text-white'
                }`}
              >
                <Shield className="w-3.5 h-3.5" />
                <span>{t.view_admin}</span>
                {pendingUsersCount > 0 && (
                  <span className="ml-1 px-1.5 py-0.2 rounded-full bg-amber-400 text-[#3F3E20] text-[10px] font-extrabold">
                    {pendingUsersCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TELA DE CARREGAMENTO AO VALIDAR LINK DE CONFIRMAÇÃO */}
      {isVerifyingAuth && !currentUser && (
        <div className="flex-1 flex flex-col items-center justify-center p-6 bg-[#F6F5EB] min-h-[70vh]">
          <div className="max-w-sm w-full bg-white border border-[#C5C29F] rounded-2xl shadow-xl p-8 text-center space-y-4">
            <div className="w-16 h-16 mx-auto">
              <ObtLogo />
            </div>
            <h2 className="text-base font-extrabold text-[#3F3E20]">
              {lang === 'pt' ? 'Validando confirmação...' : 'Validating confirmation...'}
            </h2>
            <div className="flex items-center justify-center space-x-2 text-xs text-[#3F3E20]/70">
              <SyncRefreshIcon className="w-4 h-4 animate-spin text-[#BE4A01]" />
              <span>{lang === 'pt' ? 'Aguarde um instante' : 'Please wait a moment'}</span>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* VISÃO 1: LANDING PAGE PÚBLICA (INSTITUCIONAL OBT BY SHEMA)        */}
      {/* ================================================================= */}
      {!isVerifyingAuth && activeView === 'landing' && (
        <div className="flex-1 flex flex-col">
          {/* Header Institucional */}
          <header
            className={`border-b border-[#C5C29F]/50 bg-[#F6F5EB]/95 backdrop-blur sticky z-40 ${
              isAdmin ? 'top-[49px]' : 'top-0'
            }`}
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex justify-between items-center gap-3">
              {/* Marca OBT by SHEMA */}
              <a
                href="#topo"
                className="flex items-center space-x-3 shrink-0 group"
              >
                <div className="w-11 h-11 rounded-xl shadow-sm overflow-hidden transition group-hover:scale-105">
                  <ObtLogo />
                </div>
                <div>
                  <div className="flex items-center space-x-1.5">
                    <span
                      className="text-xl font-extrabold tracking-tight text-[#3F3E20] leading-none"
                      style={{ fontFamily: "'Montserrat Alternates', sans-serif" }}
                    >
                      OBT
                    </span>
                    <span className="bg-[#89AAA3] text-[#3F3E20] text-[9px] font-extrabold px-2 py-0.5 rounded-full">
                      by SHEMA
                    </span>
                  </div>
                  <span className="text-[9px] font-bold tracking-widest text-[#BE4A01] uppercase block mt-1">
                    {t.tagline}
                  </span>
                </div>
              </a>

              {/* Navegação Desktop */}
              <nav className="hidden lg:flex items-center space-x-6 text-xs font-bold uppercase tracking-wider text-[#3F3E20]/90">
                <a href="#sobre-shema" className="hover:text-[#BE4A01] transition">
                  {t.nav_shema}
                </a>
                <a href="#app-shema" className="hover:text-[#BE4A01] transition">
                  {t.nav_app}
                </a>
                <a href="#trilha" className="hover:text-[#BE4A01] transition">
                  {t.nav_modules}
                </a>
                <a href="#noticias" className="hover:text-[#BE4A01] transition">
                  {t.nav_news}
                </a>
                <a
                  href="#ofertar"
                  className="hover:text-[#9E3B00] text-[#BE4A01] transition flex items-center"
                >
                  <Heart className="w-3.5 h-3.5 mr-1 fill-[#BE4A01]" />
                  <span>{t.nav_donate}</span>
                </a>
              </nav>

              {/* Seletor de Idioma + CTA */}
              <div className="flex items-center space-x-2 sm:space-x-3">
                <div className="flex items-center bg-[#3F3E20]/10 rounded-lg p-1 border border-[#C5C29F]/60">
                  <button
                    onClick={() => setLang('pt')}
                    className={`px-2 py-0.5 rounded text-xs font-extrabold transition ${
                      lang === 'pt'
                        ? 'bg-[#3F3E20] text-[#F6F5EB]'
                        : 'text-[#3F3E20] hover:bg-[#C5C29F]/40'
                    }`}
                  >
                    PT
                  </button>
                  <button
                    onClick={() => setLang('en')}
                    className={`px-2 py-0.5 rounded text-xs font-extrabold transition ${
                      lang === 'en'
                        ? 'bg-[#3F3E20] text-[#F6F5EB]'
                        : 'text-[#3F3E20] hover:bg-[#C5C29F]/40'
                    }`}
                  >
                    EN
                  </button>
                </div>

                {currentUser ? (
                  isApproved ? (
                    <button
                      onClick={() => handleEnterTraining()}
                      className="bg-[#BE4A01] hover:bg-[#9E3B00] text-white px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition shadow-md flex items-center space-x-2"
                    >
                      <span className="hidden sm:inline">{t.btn_enter_platform}</span>
                      <span className="sm:hidden">Módulos</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      onClick={() => setActiveView('pending')}
                      className="bg-amber-600 hover:bg-amber-700 text-white px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition shadow-md flex items-center space-x-2"
                    >
                      <PendingClockIcon className="w-4 h-4" />
                      <span className="hidden sm:inline">{t.btn_pending}</span>
                    </button>
                  )
                ) : (
                  <button
                    onClick={() => {
                      setAuthMode('login');
                      setShowAuthModal(true);
                    }}
                    className="bg-[#BE4A01] hover:bg-[#9E3B00] text-white px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition shadow-md flex items-center space-x-2"
                  >
                    <span>{t.btn_login}</span>
                    <ArrowRight className="w-4 h-4 hidden sm:inline" />
                  </button>
                )}

                <button
                  onClick={() => setMobileMenuOpen((v) => !v)}
                  className="lg:hidden p-2 rounded-lg border border-[#C5C29F] text-[#3F3E20] hover:bg-[#C5C29F]/20"
                  aria-label="Menu"
                >
                  {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Menu Mobile */}
            {mobileMenuOpen && (
              <div className="lg:hidden bg-white border-t border-[#C5C29F]/40 px-4 py-3 flex flex-col space-y-2 text-xs font-bold uppercase tracking-wider text-[#3F3E20]">
                <a href="#sobre-shema" onClick={() => setMobileMenuOpen(false)} className="py-2">
                  {t.nav_shema}
                </a>
                <a href="#app-shema" onClick={() => setMobileMenuOpen(false)} className="py-2">
                  {t.nav_app}
                </a>
                <a href="#trilha" onClick={() => setMobileMenuOpen(false)} className="py-2">
                  {t.nav_modules}
                </a>
                <a href="#noticias" onClick={() => setMobileMenuOpen(false)} className="py-2">
                  {t.nav_news}
                </a>
                <a
                  href="#ofertar"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2 text-[#BE4A01]"
                >
                  {t.nav_donate}
                </a>
              </div>
            )}
          </header>

          {/* Hero Section */}
          <section
            id="topo"
            className="relative py-14 lg:py-24 bg-gradient-to-b from-[#F6F5EB] via-[#F6F5EB] to-[#C5C29F]/30"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid lg:grid-cols-12 gap-12 items-center">
                <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
                  <p
                    className="italic text-xl sm:text-2xl text-[#BE4A01] font-semibold"
                    style={{ fontFamily: "'Playfair Display', serif" }}
                  >
                    {t.hero_quote}
                  </p>

                  <div className="inline-flex items-center space-x-2 bg-[#C5C29F]/40 border border-[#C5C29F] text-[#3F3E20] px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider">
                    <Mic className="w-4 h-4 text-[#BE4A01]" />
                    <span>{t.hero_badge}</span>
                  </div>

                  <h1
                    className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#3F3E20] leading-[1.18]"
                    style={{ fontFamily: "'Montserrat Alternates', sans-serif" }}
                  >
                    {t.hero_title}
                  </h1>

                  <p
                    className="text-sm sm:text-base text-[#3F3E20]/80 max-w-2xl mx-auto lg:mx-0 leading-relaxed"
                    style={{ fontFamily: "'Merriweather', serif" }}
                  >
                    {t.hero_subtitle}
                  </p>

                  <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
                    <button
                      onClick={() => handleEnterTraining()}
                      className="bg-[#BE4A01] hover:bg-[#9E3B00] text-white px-7 py-3.5 rounded-xl font-bold shadow-lg hover:shadow-xl transition flex items-center justify-center space-x-2.5 text-sm sm:text-base"
                    >
                      <PlayCircle className="w-5 h-5" />
                      <span>{t.hero_cta_demo}</span>
                    </button>
                    <a
                      href="#ofertar"
                      className="bg-white hover:bg-[#C5C29F]/30 border border-[#C5C29F] text-[#3F3E20] px-7 py-3.5 rounded-xl font-bold transition flex items-center justify-center space-x-2 text-sm sm:text-base shadow-sm"
                    >
                      <Heart className="w-4 h-4 text-[#BE4A01]" />
                      <span>{t.hero_cta_donate}</span>
                    </a>
                  </div>

                  <div className="pt-6 grid grid-cols-3 gap-4 border-t border-[#C5C29F]/60 text-center lg:text-left">
                    <div>
                      <p
                        className="text-2xl font-extrabold text-[#BE4A01]"
                        style={{ fontFamily: "'Montserrat Alternates', sans-serif" }}
                      >
                        {visibleModules.length}
                      </p>
                      <p className="text-[11px] sm:text-xs font-bold text-[#3F3E20]/70 mt-0.5">
                        {t.stat_1}
                      </p>
                    </div>
                    <div>
                      <p
                        className="text-2xl font-extrabold text-[#777D45]"
                        style={{ fontFamily: "'Montserrat Alternates', sans-serif" }}
                      >
                        Cordel
                      </p>
                      <p className="text-[11px] sm:text-xs font-bold text-[#3F3E20]/70 mt-0.5">
                        {t.stat_2}
                      </p>
                    </div>
                    <div>
                      <p
                        className="text-2xl font-extrabold text-[#3F3E20]"
                        style={{ fontFamily: "'Montserrat Alternates', sans-serif" }}
                      >
                        SHEMA
                      </p>
                      <p className="text-[11px] sm:text-xs font-bold text-[#3F3E20]/70 mt-0.5">
                        {t.stat_3}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Card do Aplicativo Oficial SHEMA — Oral Collector */}
                <div id="app-shema" className="lg:col-span-5">
                  <div className="bg-white p-6 rounded-2xl shadow-xl border border-[#C5C29F]/70 space-y-4">
                    <div className="flex items-center justify-between gap-2 border-b border-[#C5C29F]/40 pb-3">
                      <div className="flex items-center space-x-2">
                        <span className="w-3 h-3 rounded-full bg-[#BE4A01]" />
                        <span className="font-bold text-xs text-[#3F3E20] uppercase tracking-wider">
                          {t.app_card_header}
                        </span>
                      </div>
                      <span className="bg-[#89AAA3]/30 text-[#3F3E20] text-[10px] font-extrabold px-2 py-0.5 rounded-full">
                        {t.app_badge}
                      </span>
                    </div>

                    <div className="p-4 bg-[#F6F5EB] rounded-xl border border-[#C5C29F]/50 space-y-3">
                      <div className="flex items-center justify-between text-xs font-bold text-[#3F3E20]">
                        <span className="flex items-center space-x-1.5">
                          <Smartphone className="w-4 h-4 text-[#BE4A01]" />
                          <span>Oral Collector</span>
                        </span>
                        <span className="text-[#777D45] font-mono text-[11px]">
                          Android & iOS
                        </span>
                      </div>
                      <p
                        className="text-xs text-[#3F3E20]/80 leading-relaxed"
                        style={{ fontFamily: "'Merriweather', serif" }}
                      >
                        {t.app_desc}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                        <a
                          href={ORAL_COLLECTOR_ANDROID_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-[#3F3E20] hover:bg-[#0A0703] text-[#F6F5EB] px-3 py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center space-x-1.5 shadow-sm"
                        >
                          <Smartphone className="w-3.5 h-3.5 text-[#89AAA3]" />
                          <span>{t.app_btn_android}</span>
                          <ExternalLink className="w-3 h-3 opacity-70" />
                        </a>
                        <a
                          href={ORAL_COLLECTOR_IOS_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-[#BE4A01] hover:bg-[#9E3B00] text-white px-3 py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center space-x-1.5 shadow-sm"
                        >
                          <Smartphone className="w-3.5 h-3.5" />
                          <span>{t.app_btn_ios}</span>
                          <ExternalLink className="w-3 h-3 opacity-80" />
                        </a>
                      </div>
                    </div>

                    <div className="p-4 bg-[#3F3E20] text-[#F6F5EB] rounded-xl flex items-center justify-between gap-3">
                      <div className="flex items-center space-x-3">
                        <Music className="w-6 h-6 text-[#C5C29F] shrink-0" />
                        <div>
                          <h5 className="text-xs font-bold">{t.cordel_card_title}</h5>
                          <p className="text-[10px] text-[#C5C29F]">{t.cordel_card_sub}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleEnterTraining()}
                        className="bg-[#BE4A01] hover:bg-[#9E3B00] text-white p-2.5 rounded-lg transition shadow"
                        aria-label="Ouvir Cordel"
                      >
                        <Play className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Seção 1: Sobre a Base SHEMA */}
          <section id="sobre-shema" className="py-20 bg-[#F6F5EB]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid lg:grid-cols-2 gap-12 items-center">
                <div className="space-y-5">
                  <span className="text-xs font-bold uppercase tracking-widest text-[#BE4A01] block">
                    {t.shema_tag}
                  </span>
                  <h2
                    className="text-3xl sm:text-4xl font-extrabold text-[#3F3E20]"
                    style={{ fontFamily: "'Montserrat Alternates', sans-serif" }}
                  >
                    {t.shema_title}
                  </h2>
                  <p
                    className="text-sm sm:text-base text-[#3F3E20]/80 leading-relaxed"
                    style={{ fontFamily: "'Merriweather', serif" }}
                  >
                    {t.shema_desc}
                  </p>

                  <div className="space-y-3 pt-2">
                    <div className="p-4 bg-white rounded-xl border border-[#C5C29F]/60 shadow-sm">
                      <h4 className="font-bold text-[#3F3E20] text-sm flex items-center">
                        <Mic className="w-4 h-4 mr-2 text-[#BE4A01]" />
                        <span>{t.obt_model_title}</span>
                      </h4>
                      <p
                        className="text-xs text-[#3F3E20]/75 mt-1 leading-relaxed"
                        style={{ fontFamily: "'Merriweather', serif" }}
                      >
                        {t.obt_model_desc}
                      </p>
                    </div>

                    <div className="p-4 bg-white rounded-xl border border-[#C5C29F]/60 shadow-sm">
                      <h4 className="font-bold text-[#3F3E20] text-sm flex items-center">
                        <Layers className="w-4 h-4 mr-2 text-[#777D45]" />
                        <span>{t.omt_model_title}</span>
                      </h4>
                      <p
                        className="text-xs text-[#3F3E20]/75 mt-1 leading-relaxed"
                        style={{ fontFamily: "'Merriweather', serif" }}
                      >
                        {t.omt_model_desc}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Tripé da Formação */}
                <div className="bg-[#3F3E20] text-[#F6F5EB] p-7 sm:p-8 rounded-2xl shadow-xl space-y-6">
                  <h3
                    className="text-xl font-bold text-[#C5C29F] border-b border-[#C5C29F]/30 pb-3"
                    style={{ fontFamily: "'Montserrat Alternates', sans-serif" }}
                  >
                    {t.tripe_title}
                  </h3>

                  <div className="space-y-5">
                    <div className="flex items-start space-x-3.5">
                      <span className="w-7 h-7 rounded-full bg-[#BE4A01] text-white text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                        1
                      </span>
                      <div>
                        <h5 className="font-bold text-sm">{t.tripe_1_title}</h5>
                        <p
                          className="text-xs text-[#C5C29F]/90 mt-1 leading-relaxed"
                          style={{ fontFamily: "'Merriweather', serif" }}
                        >
                          {t.tripe_1_desc}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start space-x-3.5">
                      <span className="w-7 h-7 rounded-full bg-[#89AAA3] text-[#3F3E20] text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                        2
                      </span>
                      <div className="space-y-2">
                        <h5 className="font-bold text-sm">{t.tripe_2_title}</h5>
                        <p
                          className="text-xs text-[#C5C29F]/90 leading-relaxed"
                          style={{ fontFamily: "'Merriweather', serif" }}
                        >
                          {t.tripe_2_desc}
                        </p>
                        <div className="flex flex-wrap gap-2 pt-1">
                          <a
                            href={ORAL_COLLECTOR_ANDROID_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center space-x-1.5 text-[11px] font-bold bg-[#F6F5EB]/10 hover:bg-[#F6F5EB]/20 border border-[#C5C29F]/40 text-[#F6F5EB] px-3 py-1.5 rounded-lg transition"
                          >
                            <Smartphone className="w-3.5 h-3.5 text-[#89AAA3]" />
                            <span>Android (Google Play)</span>
                          </a>
                          <a
                            href={ORAL_COLLECTOR_IOS_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center space-x-1.5 text-[11px] font-bold bg-[#F6F5EB]/10 hover:bg-[#F6F5EB]/20 border border-[#C5C29F]/40 text-[#F6F5EB] px-3 py-1.5 rounded-lg transition"
                          >
                            <Smartphone className="w-3.5 h-3.5 text-[#BE4A01]" />
                            <span>iPhone (App Store)</span>
                          </a>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-start space-x-3.5">
                      <span className="w-7 h-7 rounded-full bg-[#777D45] text-white text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                        3
                      </span>
                      <div>
                        <h5 className="font-bold text-sm">{t.tripe_3_title}</h5>
                        <p
                          className="text-xs text-[#C5C29F]/90 mt-1 leading-relaxed"
                          style={{ fontFamily: "'Merriweather', serif" }}
                        >
                          {t.tripe_3_desc}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Seção 2: Módulos de Aprendizagem */}
          <section
            id="trilha"
            className="py-20 bg-[#C5C29F]/20 border-t border-[#C5C29F]/40"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center max-w-3xl mx-auto mb-12">
                <span className="text-xs font-bold uppercase tracking-widest text-[#BE4A01] block mb-2">
                  {t.modules_tag}
                </span>
                <h2
                  className="text-3xl sm:text-4xl font-extrabold text-[#3F3E20]"
                  style={{ fontFamily: "'Montserrat Alternates', sans-serif" }}
                >
                  {t.modules_title}
                </h2>
                <p
                  className="text-[#3F3E20]/80 mt-3 text-sm sm:text-base"
                  style={{ fontFamily: "'Merriweather', serif" }}
                >
                  {t.modules_desc}
                </p>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {visibleModules.map((mod) => (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => handleEnterTraining(mod.id)}
                    className="text-left bg-white p-6 rounded-2xl border border-[#C5C29F]/70 shadow-sm hover:shadow-md hover:border-[#BE4A01] transition flex flex-col justify-between gap-4 group"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-[#BE4A01] uppercase tracking-wider">
                          {lang === 'pt' ? `Módulo ${mod.order_index}` : `Module ${mod.order_index}`}
                        </span>
                        {mod.is_published === false && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                            Rascunho
                          </span>
                        )}
                      </div>
                      <h4
                        className="font-bold text-[#3F3E20] text-base group-hover:text-[#BE4A01] transition"
                        style={{ fontFamily: "'Montserrat Alternates', sans-serif" }}
                      >
                        {lang === 'en' && mod.title_en ? mod.title_en : mod.title_pt}
                      </h4>
                      <p
                        className="text-xs text-[#3F3E20]/75 leading-relaxed"
                        style={{ fontFamily: "'Merriweather', serif" }}
                      >
                        {lang === 'en' && mod.description_en
                          ? mod.description_en
                          : mod.description_pt || ''}
                      </p>
                    </div>
                    <div className="pt-2 border-t border-[#C5C29F]/30 flex items-center justify-between text-xs font-bold text-[#3F3E20] group-hover:text-[#BE4A01]">
                      <span>{t.modules_open_btn}</span>
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Seção 3: Notícias (Gerenciável pelo Painel Admin) */}
          <section id="noticias" className="py-20 bg-[#F6F5EB]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-12">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-[#BE4A01] block">
                    {t.news_tag}
                  </span>
                  <h2
                    className="text-3xl font-extrabold text-[#3F3E20]"
                    style={{ fontFamily: "'Montserrat Alternates', sans-serif" }}
                  >
                    {t.news_title}
                  </h2>
                </div>
                <a
                  href={SHEMA_INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-2 text-xs font-bold text-[#BE4A01] bg-white border border-[#C5C29F] hover:border-[#BE4A01] px-4 py-2.5 rounded-xl transition shadow-sm"
                >
                  <InstagramIcon className="w-4 h-4" />
                  <span>{t.news_follow}</span>
                </a>
              </div>

              {visibleNews.length === 0 ? (
                <div className="bg-white border border-[#C5C29F]/60 rounded-2xl p-10 text-center text-xs text-[#3F3E20]/70">
                  {t.news_empty}
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {visibleNews.map((item) => {
                    const cardTitle =
                      lang === 'en' && item.title_en ? item.title_en : item.title_pt;
                    const cardSummary =
                      lang === 'en' && item.summary_en ? item.summary_en : item.summary_pt;
                    const cardCategory =
                      lang === 'en' && item.category_en ? item.category_en : item.category_pt;

                    return (
                      <article
                        key={item.id}
                        className="bg-white rounded-2xl border border-[#C5C29F]/60 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col"
                      >
                        <div className="h-48 bg-[#3F3E20] relative overflow-hidden">
                          {item.image_url ? (
                            <img
                              src={item.image_url}
                              alt={cardTitle}
                              className="w-full h-full object-cover opacity-85"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-[#C5C29F]">
                              <Newspaper className="w-10 h-10 opacity-70" />
                            </div>
                          )}
                          <span
                            className={`absolute top-3 right-3 text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full shadow ${getBadgeClasses(
                              item.badge_color
                            )}`}
                          >
                            {cardCategory}
                          </span>
                        </div>
                        <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                          <div className="space-y-2">
                            <h4
                              className="font-bold text-sm text-[#3F3E20]"
                              style={{ fontFamily: "'Montserrat Alternates', sans-serif" }}
                            >
                              {cardTitle}
                            </h4>
                            {cardSummary && (
                              <p
                                className="text-xs text-[#3F3E20]/75 leading-relaxed line-clamp-3"
                                style={{ fontFamily: "'Merriweather', serif" }}
                              >
                                {cardSummary}
                              </p>
                            )}
                          </div>
                          {item.external_url && (
                            <a
                              href={item.external_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center space-x-1 text-xs font-bold text-[#BE4A01] hover:underline pt-2 border-t border-[#C5C29F]/30"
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

          {/* Seção 4: Ofertar / Apoiar */}
          <section id="ofertar" className="py-20 bg-[#3F3E20] text-[#F6F5EB]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid lg:grid-cols-12 gap-12 items-center">
                <div className="lg:col-span-6 space-y-4">
                  <span className="text-xs font-bold uppercase tracking-widest text-[#C5C29F] block">
                    {t.donate_tag}
                  </span>
                  <h2
                    className="text-3xl sm:text-4xl font-extrabold text-white"
                    style={{ fontFamily: "'Montserrat Alternates', sans-serif" }}
                  >
                    {t.donate_title}
                  </h2>
                  <p
                    className="text-[#C5C29F]/90 text-sm leading-relaxed"
                    style={{ fontFamily: "'Merriweather', serif" }}
                  >
                    {t.donate_desc}
                  </p>
                  <div className="pt-2 space-y-2 text-xs text-[#C5C29F]">
                    <p className="flex items-center">
                      <Check className="w-4 h-4 mr-2 text-[#BE4A01]" />
                      Transparência total com relatórios de impacto missionário.
                    </p>
                    <p className="flex items-center">
                      <Check className="w-4 h-4 mr-2 text-[#BE4A01]" />
                      Suporte direto a obreiros da JOCUM no campo.
                    </p>
                  </div>
                </div>

                <div className="lg:col-span-6">
                  <form
                    onSubmit={handleSubmitDonation}
                    className="bg-white text-[#3F3E20] p-6 sm:p-8 rounded-2xl shadow-2xl border border-[#C5C29F]/60 space-y-5"
                  >
                    <h3
                      className="text-xl font-bold border-b border-[#C5C29F]/40 pb-3"
                      style={{ fontFamily: "'Montserrat Alternates', sans-serif" }}
                    >
                      {t.donate_card_title}
                    </h3>

                    <div className="grid grid-cols-3 gap-3">
                      {[50, 100, 250].map((val) => {
                        const selected = !donationCustom && donationAmount === val;
                        return (
                          <button
                            key={val}
                            type="button"
                            onClick={() => {
                              setDonationAmount(val);
                              setDonationCustom('');
                            }}
                            className={`border-2 p-3 rounded-xl font-bold text-sm transition ${
                              selected
                                ? 'border-[#BE4A01] bg-[#BE4A01]/10 text-[#BE4A01]'
                                : 'border-[#C5C29F] hover:border-[#BE4A01]'
                            }`}
                          >
                            R$ {val}
                          </button>
                        );
                      })}
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={donorName}
                        onChange={(e) => setDonorName(e.target.value)}
                        placeholder={lang === 'pt' ? 'Seu nome (opcional)' : 'Your name (optional)'}
                        className="p-3 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB] focus:outline-none focus:border-[#BE4A01]"
                      />
                      <input
                        type="number"
                        min="1"
                        step="0.01"
                        value={donationCustom}
                        onChange={(e) => setDonationCustom(e.target.value)}
                        placeholder={lang === 'pt' ? 'Outro valor (R$)' : 'Custom amount (R$)'}
                        className="p-3 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB] focus:outline-none focus:border-[#BE4A01]"
                      />
                    </div>

                    <div className="space-y-2.5">
                      <label className="block text-xs font-bold">{t.donate_method}</label>
                      <div className="grid grid-cols-2 gap-3 text-xs font-bold">
                        <button
                          type="button"
                          onClick={() => setDonationMethod('pix')}
                          className={`p-3 rounded-xl border flex items-center justify-center space-x-2 transition ${
                            donationMethod === 'pix'
                              ? 'border-[#BE4A01] bg-[#BE4A01]/10 text-[#BE4A01]'
                              : 'border-[#C5C29F] bg-[#F6F5EB]'
                          }`}
                        >
                          <QrCode className="w-4 h-4" />
                          <span>PIX</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setDonationMethod('card')}
                          className={`p-3 rounded-xl border flex items-center justify-center space-x-2 transition ${
                            donationMethod === 'card'
                              ? 'border-[#BE4A01] bg-[#BE4A01]/10 text-[#BE4A01]'
                              : 'border-[#C5C29F] bg-[#F6F5EB]'
                          }`}
                        >
                          <CreditCard className="w-4 h-4" />
                          <span>Cartão / Global</span>
                        </button>
                      </div>

                      {donationMethod === 'pix' && (
                        <div className="p-3 rounded-xl bg-[#F6F5EB] border border-[#C5C29F]/60 flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="font-mono font-bold text-[#3F3E20]">
                            {SHEMA_PIX_KEY}
                          </span>
                          <button
                            type="button"
                            onClick={handleCopyPix}
                            className="inline-flex items-center space-x-1 text-[#BE4A01] font-bold hover:underline"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            <span>{t.donate_copy_pix}</span>
                          </button>
                        </div>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={donationSubmitting}
                      className="w-full py-3.5 bg-[#BE4A01] hover:bg-[#9E3B00] text-white rounded-xl text-xs font-bold uppercase tracking-wider transition shadow-md disabled:opacity-60"
                    >
                      {donationSubmitting ? 'Registrando...' : t.btn_confirm_donate}
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </section>

          {/* Rodapé */}
          <footer className="bg-[#0A0703] text-[#F6F5EB] py-12 border-t border-[#C5C29F]/20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-6 text-center sm:text-left">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 shrink-0">
                  <ObtLogo />
                </div>
                <div>
                  <div className="flex items-center space-x-2 justify-center sm:justify-start">
                    <span
                      className="text-lg font-extrabold text-white"
                      style={{ fontFamily: "'Montserrat Alternates', sans-serif" }}
                    >
                      OBT
                    </span>
                    <span className="text-xs text-[#C5C29F]">| by SHEMA</span>
                  </div>
                  <p
                    className="italic text-[#C5C29F]/80 text-xs mt-0.5"
                    style={{ fontFamily: "'Playfair Display', serif" }}
                  >
                    {t.footer_copy}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-4">
                <a
                  href={SHEMA_INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-1.5 text-xs font-bold text-[#C5C29F] hover:text-white transition"
                >
                  <InstagramIcon className="w-4 h-4" />
                  <span>@shema.ywam</span>
                </a>
                <button
                  onClick={() => handleEnterTraining()}
                  className="bg-[#BE4A01] hover:bg-[#9E3B00] text-white text-xs px-5 py-2.5 rounded-xl font-bold shadow transition"
                >
                  {t.footer_btn}
                </button>
              </div>
            </div>
          </footer>
        </div>
      )}

      {/* ================================================================= */}
      {/* VISÃO 1B: AGUARDANDO APROVAÇÃO DO ADMINISTRADOR                   */}
      {/* ================================================================= */}
      {!isVerifyingAuth && activeView === 'pending' && !currentUser && (
        <div className="flex-1 flex flex-col items-center justify-center p-6 bg-[#F6F5EB] min-h-[60vh]">
          <div className="max-w-sm w-full bg-white border border-[#C5C29F] rounded-2xl shadow-lg p-8 text-center space-y-4">
            <div className="w-12 h-12 mx-auto">
              <ObtLogo />
            </div>
            <div className="flex items-center justify-center space-x-2 text-[#3F3E20] text-xs font-bold">
              <SyncRefreshIcon className="w-4 h-4 animate-spin text-[#BE4A01]" />
              <span>{lang === 'pt' ? 'Validando seu acesso...' : 'Validating your access...'}</span>
            </div>
          </div>
        </div>
      )}

      {!isVerifyingAuth && activeView === 'pending' && currentUser && (
        <div className="flex-1 flex flex-col bg-[#F6F5EB]">
          <header className="bg-white border-b border-[#C5C29F]/60 px-4 lg:px-8 py-3 flex flex-wrap justify-between items-center gap-4 shadow-sm">
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setActiveView('landing')}
                className="text-[#3F3E20] hover:text-[#BE4A01] text-xs font-bold flex items-center bg-[#C5C29F]/20 px-3 py-1.5 rounded-lg border border-[#C5C29F]/40 transition"
              >
                <ArrowLeft className="w-4 h-4 mr-1" />
                <span>{t.lms_back}</span>
              </button>
              <div className="flex items-center space-x-2.5">
                <div className="w-9 h-9 shrink-0">
                  <ObtLogo />
                </div>
                <div>
                  <h2 className="font-bold text-sm text-[#3F3E20] leading-tight">
                    OBT — Oral Biblical Translation
                  </h2>
                  <span className="text-[10px] font-bold text-[#BE4A01] uppercase tracking-wider block">
                    {t.tagline}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <div className="flex items-center bg-[#3F3E20]/10 rounded-lg p-1 border border-[#C5C29F]/60">
                <button
                  onClick={() => setLang('pt')}
                  className={`px-2 py-0.5 rounded text-xs font-extrabold transition ${
                    lang === 'pt' ? 'bg-[#3F3E20] text-[#F6F5EB]' : 'text-[#3F3E20]'
                  }`}
                >
                  PT
                </button>
                <button
                  onClick={() => setLang('en')}
                  className={`px-2 py-0.5 rounded text-xs font-extrabold transition ${
                    lang === 'en' ? 'bg-[#3F3E20] text-[#F6F5EB]' : 'text-[#3F3E20]'
                  }`}
                >
                  EN
                </button>
              </div>
              <button
                onClick={handleLogout}
                className="inline-flex items-center space-x-1.5 text-xs font-bold text-[#3F3E20]/80 hover:text-[#BE4A01] px-3 py-1.5 rounded-lg border border-[#C5C29F]/60 bg-[#F6F5EB] transition"
              >
                <LogOut className="w-4 h-4" />
                <span>{t.btn_logout}</span>
              </button>
            </div>
          </header>

          <main className="flex-1 flex items-center justify-center p-6">
            <div className="max-w-lg w-full bg-white border border-[#C5C29F] rounded-2xl shadow-xl p-8 space-y-6 text-center">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-100 border border-amber-300 text-amber-700 flex items-center justify-center">
                <PendingClockIcon className="w-8 h-8" />
              </div>

              <div className="space-y-2">
                <span className="inline-block px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-amber-100 text-amber-800 border border-amber-300">
                  {t.pending_badge}
                </span>
                <h1
                  className="text-2xl font-extrabold text-[#3F3E20]"
                  style={{ fontFamily: "'Montserrat Alternates', sans-serif" }}
                >
                  {t.pending_title}
                </h1>
                <p
                  className="text-xs sm:text-sm text-[#3F3E20]/80 leading-relaxed"
                  style={{ fontFamily: "'Merriweather', serif" }}
                >
                  {t.pending_desc}
                </p>
              </div>

              <div className="bg-[#F6F5EB] border border-[#C5C29F]/60 rounded-xl p-4 text-left space-y-2 text-xs">
                <div className="flex justify-between gap-2">
                  <span className="font-bold text-[#3F3E20]/70">{t.pending_email_label}:</span>
                  <span className="font-bold text-[#3F3E20] truncate">{currentUser.email}</span>
                </div>
                {currentUser.ywam_base && (
                  <div className="flex justify-between gap-2">
                    <span className="font-bold text-[#3F3E20]/70">{t.pending_base_label}:</span>
                    <span className="font-bold text-[#3F3E20]">{currentUser.ywam_base}</span>
                  </div>
                )}
                <div className="flex justify-between gap-2 pt-1 border-t border-[#C5C29F]/40">
                  <span className="font-bold text-[#3F3E20]/70">{t.pending_status_label}:</span>
                  <span className="font-bold text-amber-800">{t.pending_status_value}</span>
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
                  onClick={() => setActiveView('landing')}
                  className="px-5 py-3 rounded-xl border border-[#C5C29F] bg-white hover:bg-[#F6F5EB] text-[#3F3E20] text-xs font-bold transition"
                >
                  {t.lms_back}
                </button>
              </div>

              <p className="text-[11px] text-[#3F3E20]/60">{t.pending_support_hint}</p>
            </div>
          </main>
        </div>
      )}

      {/* ================================================================= */}
      {/* VISÃO 2A: DASHBOARD DO ALUNO (MÓDULOS SEPARADOS)                  */}
      {/* ================================================================= */}
      {!isVerifyingAuth && activeView === 'lms' && currentUser && isApproved && lmsScreen === 'dashboard' && (
        <div className="flex-1 flex flex-col bg-[#F6F5EB]">
          <header
            className={`bg-white border-b border-[#C5C29F]/60 px-4 lg:px-8 py-3 flex flex-wrap justify-between items-center gap-4 sticky z-40 shadow-sm ${
              isAdmin ? 'top-[49px]' : 'top-0'
            }`}
          >
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setActiveView('landing')}
                className="text-[#3F3E20] hover:text-[#BE4A01] text-xs font-bold flex items-center bg-[#C5C29F]/20 px-3 py-1.5 rounded-lg border border-[#C5C29F]/40 transition"
              >
                <ArrowLeft className="w-4 h-4 mr-1" />
                <span>{t.lms_back}</span>
              </button>
              <div className="flex items-center space-x-2.5">
                <div className="w-9 h-9 shrink-0">
                  <ObtLogo />
                </div>
                <div>
                  <h2 className="font-bold text-sm text-[#3F3E20] leading-tight">
                    OBT — {t.lms_dashboard_title}
                  </h2>
                  <span className="text-[10px] font-bold text-[#BE4A01] uppercase tracking-wider block">
                    by SHEMA
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center bg-[#3F3E20]/10 rounded-lg p-1 border border-[#C5C29F]/60">
                <button
                  onClick={() => setLang('pt')}
                  className={`px-2 py-0.5 rounded text-xs font-extrabold transition ${
                    lang === 'pt' ? 'bg-[#3F3E20] text-[#F6F5EB]' : 'text-[#3F3E20]'
                  }`}
                >
                  PT
                </button>
                <button
                  onClick={() => setLang('en')}
                  className={`px-2 py-0.5 rounded text-xs font-extrabold transition ${
                    lang === 'en' ? 'bg-[#3F3E20] text-[#F6F5EB]' : 'text-[#3F3E20]'
                  }`}
                >
                  EN
                </button>
              </div>

              <div className="flex items-center space-x-2.5 border-l border-[#C5C29F]/60 pl-3">
                <div className="w-9 h-9 rounded-full bg-[#3F3E20] text-[#F6F5EB] font-bold text-xs flex items-center justify-center shadow">
                  {getInitials(currentUser.full_name)}
                </div>
                <div className="text-left text-xs">
                  <p className="font-bold text-[#3F3E20] leading-tight">{currentUser.full_name}</p>
                  <p className="text-[10px] font-bold uppercase text-[#777D45]">
                    {getRoleLabel(currentUser.role, lang)}
                  </p>
                </div>
                <button
                  onClick={handleLogout}
                  className="p-2 rounded-lg text-[#3F3E20]/70 hover:text-[#BE4A01] hover:bg-[#F6F5EB] transition"
                  title={t.btn_logout}
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>
          </header>

          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full space-y-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
              <div>
                <h1
                  className="text-2xl sm:text-3xl font-extrabold text-[#3F3E20]"
                  style={{ fontFamily: "'Montserrat Alternates', sans-serif" }}
                >
                  {t.lms_dashboard_title}
                </h1>
                <p
                  className="text-xs sm:text-sm text-[#3F3E20]/75 mt-1"
                  style={{ fontFamily: "'Merriweather', serif" }}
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

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {visibleModules.map((mod) => {
                const stats = getModuleStats(mod.id);
                const statusBadge =
                  stats.status === 'completed'
                    ? { label: t.lms_status_completed, cls: 'bg-[#777D45]/20 text-[#3F3E20] border-[#777D45]/40' }
                    : stats.status === 'in_progress'
                    ? { label: t.lms_status_in_progress, cls: 'bg-[#BE4A01]/10 text-[#BE4A01] border-[#BE4A01]/30' }
                    : stats.status === 'not_started'
                    ? { label: t.lms_status_not_started, cls: 'bg-[#89AAA3]/25 text-[#3F3E20] border-[#89AAA3]/40' }
                    : { label: t.lms_status_soon, cls: 'bg-[#C5C29F]/30 text-[#3F3E20]/70 border-[#C5C29F]/60' };

                return (
                  <div
                    key={mod.id}
                    className="bg-white border border-[#C5C29F]/70 rounded-2xl p-6 shadow-sm hover:shadow-md transition flex flex-col justify-between gap-5"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold uppercase tracking-wider text-[#BE4A01]">
                          {lang === 'pt' ? `Módulo ${mod.order_index}` : `Module ${mod.order_index}`}
                        </span>
                        <span
                          className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border ${statusBadge.cls}`}
                        >
                          {statusBadge.label}
                        </span>
                      </div>

                      <h3
                        className="text-base font-bold text-[#3F3E20] leading-snug"
                        style={{ fontFamily: "'Montserrat Alternates', sans-serif" }}
                      >
                        {lang === 'en' && mod.title_en ? mod.title_en : mod.title_pt}
                      </h3>

                      <p
                        className="text-xs text-[#3F3E20]/75 leading-relaxed"
                        style={{ fontFamily: "'Merriweather', serif" }}
                      >
                        {lang === 'en' && mod.description_en
                          ? mod.description_en
                          : mod.description_pt || ''}
                      </p>
                    </div>

                    <div className="space-y-3 pt-3 border-t border-[#C5C29F]/40">
                      <div className="space-y-1.5">
                        <div className="flex justify-between text-[11px] font-bold text-[#3F3E20]">
                          <span>
                            {t.lms_module_progress} ({stats.completed}/{stats.total}{' '}
                            {stats.total === 1 ? t.lms_lesson_single : t.lms_lessons_count})
                          </span>
                          <span className={stats.status === 'completed' ? 'text-[#777D45]' : 'text-[#BE4A01]'}>
                            {stats.percent}%
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-[#C5C29F]/30 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              stats.status === 'completed' ? 'bg-[#777D45]' : 'bg-[#BE4A01]'
                            }`}
                            style={{ width: `${stats.percent}%` }}
                          />
                        </div>
                      </div>

                      <button
                        onClick={() => handleEnterTraining(mod.id)}
                        className="w-full py-2.5 rounded-xl bg-[#3F3E20] hover:bg-[#BE4A01] text-[#F6F5EB] text-xs font-bold transition flex items-center justify-center space-x-2 shadow-sm"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>
                          {stats.status === 'completed'
                            ? t.lms_review_module
                            : stats.status === 'in_progress'
                            ? t.lms_continue_module
                            : t.lms_enter_module}
                        </span>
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
      {/* VISÃO 2B: SALA DE AULA DO MÓDULO SELECIONADO                      */}
      {/* ================================================================= */}
      {!isVerifyingAuth && activeView === 'lms' && currentUser && isApproved && lmsScreen === 'classroom' && (
        <div className="flex-1 flex flex-col bg-[#F6F5EB]">
          <header
            className={`bg-white border-b border-[#C5C29F]/60 px-4 lg:px-8 py-3 flex flex-wrap justify-between items-center gap-4 sticky z-40 shadow-sm ${
              isAdmin ? 'top-[49px]' : 'top-0'
            }`}
          >
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setLmsScreen('dashboard')}
                className="text-[#3F3E20] hover:text-[#BE4A01] text-xs font-bold flex items-center bg-[#C5C29F]/20 px-3 py-1.5 rounded-lg border border-[#C5C29F]/40 transition"
              >
                <ArrowLeft className="w-4 h-4 mr-1" />
                <span>{t.lms_back_modules}</span>
              </button>
              <div className="h-5 w-px bg-[#C5C29F]/60 hidden sm:block" />
              <div>
                <h2 className="font-bold text-sm text-[#3F3E20] flex items-center">
                  <BookOpen className="w-4 h-4 mr-1.5 text-[#BE4A01]" />
                  <span>
                    {activeModule
                      ? `${lang === 'pt' ? 'Módulo' : 'Module'} ${activeModule.order_index}: ${
                          lang === 'en' && activeModule.title_en
                            ? activeModule.title_en
                            : activeModule.title_pt
                        }`
                      : 'OBT'}
                  </span>
                </h2>
                {currentLesson && (
                  <p className="text-[11px] text-[#3F3E20]/70">
                    {lang === 'en' && currentLesson.title_en
                      ? currentLesson.title_en
                      : currentLesson.title_pt}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <div className="hidden sm:block text-right">
                <div className="flex justify-between text-[11px] font-bold text-[#3F3E20] mb-1 gap-4">
                  <span>{t.lms_module_progress}</span>
                  <span className="text-[#BE4A01]">{activeModuleStats.percent}%</span>
                </div>
                <div className="w-36 bg-[#C5C29F]/30 rounded-full h-2 overflow-hidden">
                  <div
                    className={`h-2 rounded-full transition-all duration-300 ${
                      activeModuleStats.status === 'completed' ? 'bg-[#777D45]' : 'bg-[#BE4A01]'
                    }`}
                    style={{ width: `${activeModuleStats.percent}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center bg-[#3F3E20]/10 rounded-lg p-1 border border-[#C5C29F]/60">
                <button
                  onClick={() => setLang('pt')}
                  className={`px-2 py-0.5 rounded text-xs font-extrabold transition ${
                    lang === 'pt' ? 'bg-[#3F3E20] text-[#F6F5EB]' : 'text-[#3F3E20]'
                  }`}
                >
                  PT
                </button>
                <button
                  onClick={() => setLang('en')}
                  className={`px-2 py-0.5 rounded text-xs font-extrabold transition ${
                    lang === 'en' ? 'bg-[#3F3E20] text-[#F6F5EB]' : 'text-[#3F3E20]'
                  }`}
                >
                  EN
                </button>
              </div>
            </div>
          </header>

          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full grid lg:grid-cols-12 gap-8">
            {/* Coluna Principal (8 cols) */}
            <div className="lg:col-span-8 space-y-6">
              {/* Widget Cordel do Módulo */}
              {activeModule && (
                <div className="bg-[#3F3E20] text-[#F6F5EB] p-5 rounded-2xl border border-[#C5C29F]/40 shadow-md space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-[#BE4A01] rounded-xl flex items-center justify-center text-white shrink-0">
                        <Music className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-bold text-xs text-[#C5C29F] uppercase tracking-wider">
                          {t.cordel_widget_t}
                        </h4>
                        <p className="text-xs text-white/90">{t.cordel_widget_sub}</p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {(activeModule.cordel_lyrics_pt || activeModule.cordel_lyrics_en) && (
                        <button
                          onClick={() => setShowLyrics((v) => !v)}
                          className="bg-[#F6F5EB]/10 hover:bg-[#F6F5EB]/20 border border-[#C5C29F]/40 text-[#F6F5EB] px-3 py-2 rounded-xl text-xs font-bold transition"
                        >
                          {showLyrics ? t.btn_hide_lyrics : t.btn_show_lyrics}
                        </button>
                      )}
                      {activeModule.cordel_audio_url && (
                        <button
                          onClick={handleToggleCordelAudio}
                          className="bg-[#C5C29F] hover:bg-white text-[#3F3E20] px-4 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-1.5"
                        >
                          {isPlayingCordel ? (
                            <Pause className="w-3.5 h-3.5" />
                          ) : (
                            <Play className="w-3.5 h-3.5" />
                          )}
                          <span>{isPlayingCordel ? t.btn_pause_cordel : t.btn_play_cordel}</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {activeModule.cordel_audio_url && (
                    <audio
                      ref={cordelAudioRef}
                      src={activeModule.cordel_audio_url}
                      onEnded={() => setIsPlayingCordel(false)}
                      controls
                      className="w-full h-9 rounded-lg"
                    />
                  )}

                  {showLyrics && (
                    <div
                      className="p-4 rounded-xl bg-[#0A0703]/40 border border-[#C5C29F]/30 text-xs text-[#F6F5EB]/90 whitespace-pre-line leading-relaxed"
                      style={{ fontFamily: "'Merriweather', serif" }}
                    >
                      {lang === 'en' && activeModule.cordel_lyrics_en
                        ? activeModule.cordel_lyrics_en
                        : activeModule.cordel_lyrics_pt}
                    </div>
                  )}
                </div>
              )}

              {/* Player de Vídeo & Conteúdo da Aula */}
              {!currentLesson ? (
                <div className="bg-white border border-[#C5C29F]/60 rounded-2xl p-10 text-center space-y-3 shadow-sm">
                  <BookOpen className="w-10 h-10 text-[#C5C29F] mx-auto" />
                  <p className="text-sm font-bold text-[#3F3E20]">{t.lms_no_lessons}</p>
                  <button
                    onClick={() => setLmsScreen('dashboard')}
                    className="px-4 py-2 bg-[#3F3E20] text-[#F6F5EB] rounded-xl text-xs font-bold"
                  >
                    {t.lms_back_modules}
                  </button>
                </div>
              ) : (
                <>
                  {/* Player */}
                  {(() => {
                    const videoSource = getEmbedVideoSource(currentLesson.video_url);
                    return (
                      <div className="bg-[#3F3E20] rounded-2xl overflow-hidden shadow-xl border border-[#3F3E20]/30">
                        <div className="aspect-video relative flex items-center justify-center bg-black/70">
                          {videoSource.type === 'iframe' ? (
                            <iframe
                              src={videoSource.src}
                              title={currentLesson.title_pt}
                              className="w-full h-full border-0"
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                              allowFullScreen
                            />
                          ) : videoSource.type === 'video' ? (
                            <video
                              src={videoSource.src}
                              controls
                              className="w-full h-full"
                              onPlay={(e) => {
                                e.currentTarget.playbackRate = playbackRate;
                              }}
                            />
                          ) : (
                            <div className="text-center p-8 space-y-3 text-[#F6F5EB]">
                              <div className="w-16 h-16 mx-auto rounded-full bg-[#BE4A01] flex items-center justify-center shadow-lg">
                                <Play className="w-7 h-7 ml-1" />
                              </div>
                              <p className="text-sm font-bold">
                                {lang === 'en' && currentLesson.title_en
                                  ? currentLesson.title_en
                                  : currentLesson.title_pt}
                              </p>
                              <p className="text-xs text-[#C5C29F]">
                                {lang === 'pt'
                                  ? 'Link do vídeo ainda não adicionado pelo Administrador.'
                                  : 'Video link has not been added yet by the Administrator.'}
                              </p>
                            </div>
                          )}
                        </div>
                        {videoSource.type === 'video' && (
                          <div className="px-4 py-2 flex items-center justify-end space-x-2 text-[11px] text-[#C5C29F] bg-[#0A0703]/60">
                            <span>Velocidade:</span>
                            {[1, 1.25, 1.5, 2].map((sp) => (
                              <button
                                key={sp}
                                onClick={() => setPlaybackRate(sp)}
                                className={`px-2 py-0.5 rounded font-bold ${
                                  playbackRate === sp
                                    ? 'bg-[#BE4A01] text-white'
                                    : 'hover:text-white'
                                }`}
                              >
                                {sp}x
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* Barra de Ação da Aula */}
                  <div className="bg-white p-5 rounded-2xl border border-[#C5C29F]/60 flex flex-wrap justify-between items-center gap-4 shadow-sm">
                    <div className="space-y-1">
                      <h3 className="font-bold text-[#3F3E20] text-sm sm:text-base">
                        {lang === 'en' && currentLesson.title_en
                          ? currentLesson.title_en
                          : currentLesson.title_pt}
                      </h3>
                      <p className="text-xs text-[#3F3E20]/70">
                        {currentLesson.instructor_name || 'Equipe SHEMA / OBT'}
                        {currentLesson.duration_label ? ` • ${currentLesson.duration_label}` : ''}
                      </p>
                    </div>

                    <button
                      onClick={() => handleToggleLessonComplete(currentLesson.id)}
                      className={`px-5 py-2.5 rounded-xl text-xs font-bold transition flex items-center space-x-2 shadow ${
                        completedLessons.includes(currentLesson.id)
                          ? 'bg-[#777D45] hover:bg-[#616738] text-white'
                          : 'bg-[#BE4A01] hover:bg-[#9E3B00] text-white'
                      }`}
                    >
                      <CheckCircle className="w-4 h-4" />
                      <span>
                        {completedLessons.includes(currentLesson.id)
                          ? t.lms_completed
                          : t.lms_mark_done}
                      </span>
                    </button>
                  </div>

                  {/* Descrição */}
                  {(currentLesson.description_pt || currentLesson.description_en) && (
                    <div className="bg-white p-5 rounded-2xl border border-[#C5C29F]/60 shadow-sm">
                      <p
                        className="text-xs sm:text-sm text-[#3F3E20]/85 leading-relaxed"
                        style={{ fontFamily: "'Merriweather', serif" }}
                      >
                        {lang === 'en' && currentLesson.description_en
                          ? currentLesson.description_en
                          : currentLesson.description_pt}
                      </p>
                    </div>
                  )}

                  {/* Abas: Q&A | Dinâmica Prática | PDFs */}
                  <div className="bg-white rounded-2xl border border-[#C5C29F]/60 overflow-hidden shadow-sm">
                    <div className="flex flex-wrap border-b border-[#C5C29F]/40 bg-[#F6F5EB]">
                      <button
                        onClick={() => setLessonTab('qa')}
                        className={`px-5 py-3.5 text-xs font-bold border-b-2 flex items-center space-x-2 transition ${
                          lessonTab === 'qa'
                            ? 'border-[#BE4A01] text-[#BE4A01]'
                            : 'border-transparent text-[#3F3E20]/70 hover:text-[#3F3E20]'
                        }`}
                      >
                        <MessageSquare className="w-4 h-4" />
                        <span>
                          {t.tab_qa} ({currentLessonQuestions.length})
                        </span>
                      </button>
                      <button
                        onClick={() => setLessonTab('dynamics')}
                        className={`px-5 py-3.5 text-xs font-bold border-b-2 flex items-center space-x-2 transition ${
                          lessonTab === 'dynamics'
                            ? 'border-[#BE4A01] text-[#BE4A01]'
                            : 'border-transparent text-[#3F3E20]/70 hover:text-[#3F3E20]'
                        }`}
                      >
                        <CheckSquare className="w-4 h-4" />
                        <span>{t.tab_dynamics}</span>
                      </button>
                      <button
                        onClick={() => setLessonTab('materials')}
                        className={`px-5 py-3.5 text-xs font-bold border-b-2 flex items-center space-x-2 transition ${
                          lessonTab === 'materials'
                            ? 'border-[#BE4A01] text-[#BE4A01]'
                            : 'border-transparent text-[#3F3E20]/70 hover:text-[#3F3E20]'
                        }`}
                      >
                        <FileText className="w-4 h-4" />
                        <span>
                          {t.tab_materials} ({(currentLesson.materials || []).length})
                        </span>
                      </button>
                    </div>

                    {/* Aba Q&A */}
                    {lessonTab === 'qa' && (
                      <div className="p-5 sm:p-6 space-y-6">
                        <form
                          onSubmit={handlePostQuestion}
                          className="bg-[#F6F5EB] p-4 rounded-xl border border-[#C5C29F]/60 space-y-3"
                        >
                          <label className="block text-xs font-bold text-[#3F3E20]">
                            {t.qa_form_title}
                          </label>
                          <textarea
                            rows={3}
                            value={newQuestionText}
                            onChange={(e) => setNewQuestionText(e.target.value)}
                            placeholder={t.qa_placeholder}
                            className="w-full text-xs p-3 rounded-xl border border-[#C5C29F]/70 focus:outline-none focus:border-[#BE4A01] bg-white"
                            style={{ fontFamily: "'Merriweather', serif" }}
                          />
                          <div className="flex justify-end">
                            <button
                              type="submit"
                              className="bg-[#BE4A01] hover:bg-[#9E3B00] text-white px-4 py-2 rounded-lg text-xs font-bold transition flex items-center space-x-1.5 shadow"
                            >
                              <Send className="w-3.5 h-3.5" />
                              <span>{t.btn_send_comment}</span>
                            </button>
                          </div>
                        </form>

                        {currentLessonQuestions.length === 0 ? (
                          <p className="text-xs text-[#3F3E20]/60 text-center py-4">{t.qa_empty}</p>
                        ) : (
                          <div className="space-y-4">
                            {currentLessonQuestions.map((q) => (
                              <div
                                key={q.id}
                                className="border border-[#C5C29F]/60 rounded-xl p-4 bg-white space-y-3"
                              >
                                <div className="flex items-center space-x-3">
                                  <div className="w-8 h-8 rounded-full bg-[#C5C29F]/40 font-bold text-xs flex items-center justify-center text-[#3F3E20]">
                                    {getInitials(q.student_name)}
                                  </div>
                                  <div>
                                    <h4 className="text-xs font-bold text-[#3F3E20]">
                                      {q.student_name}
                                    </h4>
                                    <p className="text-[10px] text-[#3F3E20]/50">{q.created_at}</p>
                                  </div>
                                </div>
                                <p
                                  className="text-xs text-[#3F3E20]/90 pl-11 leading-relaxed"
                                  style={{ fontFamily: "'Merriweather', serif" }}
                                >
                                  {q.question_text}
                                </p>

                                {q.answers.map((ans) => (
                                  <div
                                    key={ans.id}
                                    className="ml-4 sm:ml-8 mt-2 p-4 bg-[#F6F5EB] rounded-xl border-l-4 border-[#BE4A01] space-y-2"
                                  >
                                    <div className="flex items-center space-x-2">
                                      <div className="w-7 h-7 rounded-full bg-[#BE4A01] text-white font-bold text-[10px] flex items-center justify-center">
                                        {getInitials(ans.teacher_name)}
                                      </div>
                                      <h5 className="text-xs font-bold text-[#3F3E20] flex flex-wrap items-center gap-2">
                                        <span>{ans.teacher_name}</span>
                                        <span className="bg-[#BE4A01] text-white text-[9px] font-extrabold px-2 py-0.5 rounded uppercase tracking-wider">
                                          Professor OBT
                                        </span>
                                      </h5>
                                    </div>
                                    <p
                                      className="text-xs text-[#3F3E20]/90 pl-9 leading-relaxed"
                                      style={{ fontFamily: "'Merriweather', serif" }}
                                    >
                                      {ans.answer_text}
                                    </p>
                                  </div>
                                ))}

                                {isTeacherOrAdmin && (
                                  <div className="ml-4 sm:ml-8 pt-2 flex flex-col sm:flex-row gap-2">
                                    <input
                                      type="text"
                                      value={replyDrafts[q.id] || ''}
                                      onChange={(e) =>
                                        setReplyDrafts((prev) => ({
                                          ...prev,
                                          [q.id]: e.target.value
                                        }))
                                      }
                                      placeholder="Responder oficialmente como Professor OBT..."
                                      className="flex-1 text-xs px-3 py-2 rounded-lg border border-[#C5C29F] bg-[#F6F5EB] focus:outline-none focus:border-[#BE4A01]"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => handlePostAnswer(q.id)}
                                      className="px-4 py-2 rounded-lg bg-[#3F3E20] hover:bg-[#BE4A01] text-white text-xs font-bold transition"
                                    >
                                      Responder
                                    </button>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Aba Dinâmica Prática */}
                    {lessonTab === 'dynamics' && (
                      <div className="p-5 sm:p-6 space-y-4">
                        <h4 className="font-bold text-xs text-[#3F3E20] uppercase tracking-wider">
                          {t.dyn_title}
                        </h4>
                        <div className="p-4 bg-[#F6F5EB] rounded-xl border border-[#C5C29F]/60 space-y-4">
                          <p
                            className="text-xs sm:text-sm text-[#3F3E20]/85 leading-relaxed"
                            style={{ fontFamily: "'Merriweather', serif" }}
                          >
                            {lang === 'en' && currentLesson.dynamic_en
                              ? currentLesson.dynamic_en
                              : currentLesson.dynamic_pt ||
                                'Aplique o conteúdo estudado utilizando o aplicativo SHEMA (Oral Collector) em um exercício breve com sua equipe.'}
                          </p>
                          <button
                            onClick={() => handleToggleDynamicComplete(currentLesson.id)}
                            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center space-x-2 ${
                              completedDynamics.includes(currentLesson.id)
                                ? 'bg-[#777D45] text-white'
                                : 'bg-[#3F3E20] hover:bg-[#BE4A01] text-white'
                            }`}
                          >
                            <CheckCircle className="w-4 h-4" />
                            <span>
                              {completedDynamics.includes(currentLesson.id)
                                ? t.dyn_done
                                : t.dyn_mark_done}
                            </span>
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Aba Materiais PDF */}
                    {lessonTab === 'materials' && (
                      <div className="p-5 sm:p-6 space-y-3">
                        <h4 className="font-bold text-xs text-[#3F3E20] uppercase tracking-wider">
                          {t.materials_header}
                        </h4>
                        {(currentLesson.materials || []).length === 0 ? (
                          <p className="text-xs text-[#3F3E20]/60 py-3">{t.materials_empty}</p>
                        ) : (
                          (currentLesson.materials || []).map((mat) => (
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
                                className="inline-flex items-center space-x-1 text-xs font-bold text-[#BE4A01] hover:underline shrink-0"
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
                </>
              )}
            </div>

            {/* Sidebar: Aulas do Módulo + Suporte (4 cols) */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-white rounded-2xl border border-[#C5C29F]/60 p-5 shadow-sm space-y-4">
                <div className="flex justify-between items-center border-b border-[#C5C29F]/40 pb-3">
                  <h3 className="text-sm font-bold text-[#3F3E20]">
                    {lang === 'pt' ? 'Aulas deste Módulo' : 'Module Lessons'}
                  </h3>
                  <span className="text-[10px] bg-[#C5C29F]/30 px-2 py-0.5 rounded font-bold text-[#3F3E20]">
                    {activeModuleStats.completed}/{activeModuleStats.total}
                  </span>
                </div>

                {activeModuleLessons.length === 0 ? (
                  <p className="text-xs text-[#3F3E20]/60 py-2">{t.lms_no_lessons}</p>
                ) : (
                  <div className="space-y-2 max-h-[450px] overflow-y-auto pr-1">
                    {activeModuleLessons.map((les) => {
                      const isCurrent = currentLesson?.id === les.id;
                      const isDone = completedLessons.includes(les.id);
                      return (
                        <button
                          key={les.id}
                          onClick={() => {
                            setSelectedLessonId(les.id);
                            setLessonTab('qa');
                          }}
                          className={`w-full text-left p-3 rounded-xl border flex items-center justify-between gap-2 transition ${
                            isCurrent
                              ? 'border-[#BE4A01] bg-[#BE4A01]/5'
                              : 'border-[#C5C29F]/50 bg-[#F6F5EB] hover:border-[#3F3E20]'
                          }`}
                        >
                          <div className="min-w-0">
                            <p
                              className={`text-xs font-bold truncate ${
                                isCurrent ? 'text-[#BE4A01]' : 'text-[#3F3E20]'
                              }`}
                            >
                              {les.order_index}.{' '}
                              {lang === 'en' && les.title_en ? les.title_en : les.title_pt}
                            </p>
                            {les.duration_label && (
                              <span className="text-[10px] text-[#3F3E20]/60">
                                {les.duration_label}
                              </span>
                            )}
                          </div>
                          {isDone ? (
                            <CheckCircle className="w-4 h-4 text-[#777D45] shrink-0" />
                          ) : isCurrent ? (
                            <PlayCircle className="w-4 h-4 text-[#BE4A01] shrink-0" />
                          ) : (
                            <Play className="w-3.5 h-3.5 text-[#3F3E20]/40 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="bg-[#3F3E20] rounded-2xl p-5 text-[#F6F5EB] space-y-3 shadow-md">
                <div className="flex items-center space-x-2 text-[#C5C29F]">
                  <MessageCircle className="w-5 h-5" />
                  <h4 className="font-bold text-xs uppercase tracking-wider">{t.support_wsp}</h4>
                </div>
                <p
                  className="text-xs text-[#C5C29F]/90 leading-relaxed"
                  style={{ fontFamily: "'Merriweather', serif" }}
                >
                  {t.support_wsp_desc}
                </p>
                <a
                  href={WHATSAPP_SUPPORT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 bg-[#BE4A01] hover:bg-[#9E3B00] text-white font-bold rounded-xl text-xs transition flex items-center justify-center space-x-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Conversar no WhatsApp</span>
                </a>
              </div>
            </div>
          </main>
        </div>
      )}

      {/* ================================================================= */}
      {/* VISÃO 3: PAINEL ADMINISTRATIVO (CMS DE MÓDULOS, NOTÍCIAS, USERS)  */}
      {/* ================================================================= */}
      {!isVerifyingAuth && activeView === 'admin' && isAdmin && (
        <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-[#C5C29F]/70 shadow-sm flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#BE4A01] flex items-center space-x-1">
                <Shield className="w-3.5 h-3.5" />
                <span>Painel de Gestão OBT (by SHEMA)</span>
              </span>
              <h1
                className="text-2xl font-extrabold text-[#3F3E20] mt-1"
                style={{ fontFamily: "'Montserrat Alternates', sans-serif" }}
              >
                Administração da Plataforma
              </h1>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setAdminTab('modules')}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center space-x-2 transition ${
                  adminTab === 'modules'
                    ? 'bg-[#BE4A01] text-white shadow'
                    : 'bg-[#F6F5EB] text-[#3F3E20] border border-[#C5C29F]'
                }`}
              >
                <BookOpen className="w-4 h-4" />
                <span>Gerenciar Módulos</span>
              </button>

              <button
                onClick={() => setAdminTab('news')}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center space-x-2 transition ${
                  adminTab === 'news'
                    ? 'bg-[#BE4A01] text-white shadow'
                    : 'bg-[#F6F5EB] text-[#3F3E20] border border-[#C5C29F]'
                }`}
              >
                <Newspaper className="w-4 h-4" />
                <span>Notícias</span>
              </button>

              <button
                onClick={() => setAdminTab('users')}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center space-x-2 transition ${
                  adminTab === 'users'
                    ? 'bg-[#BE4A01] text-white shadow'
                    : 'bg-[#F6F5EB] text-[#3F3E20] border border-[#C5C29F]'
                }`}
              >
                <Users className="w-4 h-4" />
                <span>Gestão de Usuários</span>
                {pendingUsersCount > 0 && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                      adminTab === 'users'
                        ? 'bg-white text-[#BE4A01]'
                        : 'bg-amber-500 text-white'
                    }`}
                  >
                    {pendingUsersCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* ABA 1: GERENCIAR MÓDULOS POR SEPARADO */}
          {adminTab === 'modules' && (
            <div className="space-y-6">
              {!adminSelectedModuleId && !isCreatingModule ? (
                <div className="bg-white p-6 rounded-2xl border border-[#C5C29F]/70 shadow-md space-y-6">
                  <div className="flex flex-wrap justify-between items-center gap-3 border-b border-[#C5C29F]/40 pb-4">
                    <div>
                      <h3 className="font-bold text-base text-[#3F3E20]">
                        Módulos Cadastrados ({modules.length})
                      </h3>
                      <p className="text-xs text-[#3F3E20]/70">
                        Clique em <strong>Gerenciar Módulo</strong> para editar aulas, PDFs, cordel e textos de cada módulo separadamente.
                      </p>
                    </div>
                    <button
                      onClick={openCreateModule}
                      className="px-4 py-2.5 bg-[#BE4A01] hover:bg-[#9E3B00] text-white rounded-xl text-xs font-bold flex items-center space-x-2 shadow transition"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Novo Módulo</span>
                    </button>
                  </div>

                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {modules
                      .slice()
                      .sort((a, b) => (a.order_index || 0) - (b.order_index || 0))
                      .map((mod) => {
                        const modCount = lessons.filter((l) => l.module_id === mod.id).length;
                        return (
                          <div
                            key={mod.id}
                            className="border border-[#C5C29F]/70 rounded-2xl p-5 bg-[#F6F5EB] space-y-3 flex flex-col justify-between"
                          >
                            <div className="space-y-1.5">
                              <div className="flex justify-between items-center gap-2">
                                <span className="text-[11px] font-extrabold text-[#BE4A01] uppercase">
                                  Módulo {mod.order_index}
                                </span>
                                <span
                                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                    mod.is_published !== false
                                      ? 'bg-[#777D45]/20 text-[#3F3E20]'
                                      : 'bg-amber-100 text-amber-800'
                                  }`}
                                >
                                  {mod.is_published !== false ? 'Publicado' : 'Oculto'}
                                </span>
                              </div>
                              <h4 className="font-bold text-sm text-[#3F3E20]">{mod.title_pt}</h4>
                              <p className="text-[11px] text-[#3F3E20]/70">
                                {modCount} {modCount === 1 ? 'aula cadastrada' : 'aulas cadastradas'}
                              </p>
                            </div>

                            <div className="flex flex-wrap gap-2 pt-2 border-t border-[#C5C29F]/40">
                              <button
                                onClick={() => openManageModule(mod)}
                                className="flex-1 px-3 py-2 rounded-xl bg-[#3F3E20] hover:bg-[#BE4A01] text-white text-xs font-bold transition flex items-center justify-center space-x-1"
                              >
                                <Settings className="w-3.5 h-3.5" />
                                <span>Gerenciar Módulo</span>
                              </button>
                              <button
                                onClick={() => handleToggleModulePublish(mod)}
                                className="p-2 rounded-xl border border-[#C5C29F] bg-white hover:bg-[#C5C29F]/20 text-[#3F3E20]"
                                title={mod.is_published !== false ? 'Ocultar' : 'Publicar'}
                              >
                                {mod.is_published !== false ? (
                                  <Eye className="w-4 h-4" />
                                ) : (
                                  <EyeOff className="w-4 h-4" />
                                )}
                              </button>
                              <button
                                onClick={() => handleDeleteModule(mod)}
                                className="p-2 rounded-xl border border-red-200 bg-white hover:bg-red-50 text-red-600"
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
              ) : (
                <div className="bg-white p-6 rounded-2xl border border-[#C5C29F]/70 shadow-md space-y-6">
                  <div className="flex flex-wrap justify-between items-center gap-3 border-b border-[#C5C29F]/40 pb-4">
                    <div className="flex items-center space-x-3">
                      <button
                        onClick={() => {
                          setAdminSelectedModuleId(null);
                          setIsCreatingModule(false);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#F6F5EB] border border-[#C5C29F] text-xs font-bold text-[#3F3E20] hover:text-[#BE4A01] flex items-center space-x-1"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Todos os Módulos</span>
                      </button>
                      <h3 className="font-bold text-base text-[#3F3E20]">
                        {isCreatingModule
                          ? 'Criar Novo Módulo'
                          : `Gerenciando: Módulo ${adminActiveModule?.order_index} — ${adminActiveModule?.title_pt}`}
                      </h3>
                    </div>

                    {!isCreatingModule && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => setAdminModuleSubTab('lessons')}
                          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                            adminModuleSubTab === 'lessons'
                              ? 'bg-[#3F3E20] text-[#F6F5EB]'
                              : 'bg-[#F6F5EB] text-[#3F3E20] border border-[#C5C29F]'
                          }`}
                        >
                          Aulas & PDFs ({adminActiveModuleLessons.length})
                        </button>
                        <button
                          onClick={() => setAdminModuleSubTab('details')}
                          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                            adminModuleSubTab === 'details'
                              ? 'bg-[#3F3E20] text-[#F6F5EB]'
                              : 'bg-[#F6F5EB] text-[#3F3E20] border border-[#C5C29F]'
                          }`}
                        >
                          Dados do Módulo & Cordel
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Formulário: Dados do Módulo & Cordel */}
                  {(isCreatingModule || adminModuleSubTab === 'details') && (
                    <form onSubmit={handleSaveModule} className="space-y-4">
                      <div className="grid sm:grid-cols-12 gap-4">
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-bold text-[#3F3E20] mb-1">Ordem</label>
                          <input
                            type="number"
                            min="1"
                            value={moduleForm.order_index}
                            onChange={(e) =>
                              setModuleForm((prev) => ({ ...prev, order_index: e.target.value }))
                            }
                            className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                          />
                        </div>
                        <div className="sm:col-span-5">
                          <label className="block text-xs font-bold text-[#3F3E20] mb-1">
                            Título (PT) *
                          </label>
                          <input
                            type="text"
                            required
                            value={moduleForm.title_pt}
                            onChange={(e) =>
                              setModuleForm((prev) => ({ ...prev, title_pt: e.target.value }))
                            }
                            className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                          />
                        </div>
                        <div className="sm:col-span-5">
                          <label className="block text-xs font-bold text-[#3F3E20] mb-1">
                            Título (EN)
                          </label>
                          <input
                            type="text"
                            value={moduleForm.title_en}
                            onChange={(e) =>
                              setModuleForm((prev) => ({ ...prev, title_en: e.target.value }))
                            }
                            className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                          />
                        </div>
                      </div>

                      <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-[#3F3E20] mb-1">
                            Descrição (PT)
                          </label>
                          <textarea
                            rows={2}
                            value={moduleForm.description_pt}
                            onChange={(e) =>
                              setModuleForm((prev) => ({ ...prev, description_pt: e.target.value }))
                            }
                            className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-[#3F3E20] mb-1">
                            Descrição (EN)
                          </label>
                          <textarea
                            rows={2}
                            value={moduleForm.description_en}
                            onChange={(e) =>
                              setModuleForm((prev) => ({ ...prev, description_en: e.target.value }))
                            }
                            className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#3F3E20] mb-1">
                          URL do Áudio do Cordel (MP3 / Supabase Storage)
                        </label>
                        <input
                          type="url"
                          value={moduleForm.cordel_audio_url}
                          onChange={(e) =>
                            setModuleForm((prev) => ({ ...prev, cordel_audio_url: e.target.value }))
                          }
                          placeholder="https://.../cordel-modulo.mp3"
                          className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                        />
                      </div>

                      <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-[#3F3E20] mb-1">
                            Letra do Cordel (PT)
                          </label>
                          <textarea
                            rows={4}
                            value={moduleForm.cordel_lyrics_pt}
                            onChange={(e) =>
                              setModuleForm((prev) => ({ ...prev, cordel_lyrics_pt: e.target.value }))
                            }
                            className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-[#3F3E20] mb-1">
                            Letra do Cordel (EN)
                          </label>
                          <textarea
                            rows={4}
                            value={moduleForm.cordel_lyrics_en}
                            onChange={(e) =>
                              setModuleForm((prev) => ({ ...prev, cordel_lyrics_en: e.target.value }))
                            }
                            className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                          />
                        </div>
                      </div>

                      <label className="inline-flex items-center space-x-2 text-xs font-bold text-[#3F3E20]">
                        <input
                          type="checkbox"
                          checked={moduleForm.is_published}
                          onChange={(e) =>
                            setModuleForm((prev) => ({ ...prev, is_published: e.target.checked }))
                          }
                        />
                        <span>Módulo publicado e visível para estudantes</span>
                      </label>

                      <div className="flex justify-end">
                        <button
                          type="submit"
                          className="px-6 py-2.5 bg-[#BE4A01] hover:bg-[#9E3B00] text-white rounded-xl text-xs font-bold flex items-center space-x-2 shadow"
                        >
                          <Save className="w-4 h-4" />
                          <span>{isCreatingModule ? 'Criar Módulo' : 'Salvar Alterações'}</span>
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Gestão de Aulas e PDFs deste Módulo */}
                  {!isCreatingModule && adminModuleSubTab === 'lessons' && (
                    <div className="grid lg:grid-cols-12 gap-6">
                      <div className="lg:col-span-5 space-y-3">
                        <div className="flex justify-between items-center">
                          <h4 className="font-bold text-sm text-[#3F3E20]">
                            Aulas ({adminActiveModuleLessons.length})
                          </h4>
                          <button
                            onClick={() => resetLessonForm()}
                            className="text-xs font-bold text-[#BE4A01] flex items-center space-x-1 hover:underline"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Nova Aula</span>
                          </button>
                        </div>

                        {adminActiveModuleLessons.length === 0 ? (
                          <div className="p-6 rounded-xl bg-[#F6F5EB] border border-[#C5C29F]/60 text-xs text-[#3F3E20]/70 text-center">
                            Nenhuma aula neste módulo ainda. Use o formulário ao lado para adicionar.
                          </div>
                        ) : (
                          <div className="space-y-2.5">
                            {adminActiveModuleLessons.map((les) => (
                              <div
                                key={les.id}
                                className={`p-4 rounded-xl border space-y-2 transition ${
                                  editingLessonId === les.id
                                    ? 'border-[#BE4A01] bg-[#BE4A01]/5'
                                    : 'border-[#C5C29F]/60 bg-[#F6F5EB]'
                                }`}
                              >
                                <div className="flex justify-between items-start gap-2">
                                  <div>
                                    <p className="text-xs font-bold text-[#3F3E20]">
                                      {les.order_index}. {les.title_pt}
                                    </p>
                                    <p className="text-[10px] text-[#3F3E20]/60">
                                      {(les.materials || []).length} PDFs •{' '}
                                      {les.is_published !== false ? 'Publicada' : 'Oculta'}
                                    </p>
                                  </div>
                                  <div className="flex items-center space-x-1 shrink-0">
                                    <button
                                      onClick={() => startEditLesson(les)}
                                      className="p-1.5 rounded-lg bg-white border border-[#C5C29F] text-[#3F3E20] hover:text-[#BE4A01]"
                                      title="Editar aula e PDFs"
                                    >
                                      <Pencil className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      onClick={() => handleToggleLessonPublish(les)}
                                      className="p-1.5 rounded-lg bg-white border border-[#C5C29F] text-[#3F3E20]"
                                      title="Publicar/Ocultar"
                                    >
                                      {les.is_published !== false ? (
                                        <Eye className="w-3.5 h-3.5" />
                                      ) : (
                                        <EyeOff className="w-3.5 h-3.5" />
                                      )}
                                    </button>
                                    <button
                                      onClick={() => handleDeleteLesson(les)}
                                      className="p-1.5 rounded-lg bg-white border border-red-200 text-red-600"
                                      title="Excluir aula"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="lg:col-span-7 space-y-5">
                        <form
                          onSubmit={handleSaveLesson}
                          className="p-5 rounded-2xl bg-[#F6F5EB] border border-[#C5C29F]/70 space-y-4"
                        >
                          <div className="flex justify-between items-center">
                            <h4 className="font-bold text-sm text-[#3F3E20]">
                              {editingLessonId ? 'Editar Aula' : 'Adicionar Nova Aula'}
                            </h4>
                            {editingLessonId && (
                              <button
                                type="button"
                                onClick={() => resetLessonForm()}
                                className="text-xs font-bold text-[#3F3E20]/70 hover:text-[#BE4A01]"
                              >
                                Cancelar edição
                              </button>
                            )}
                          </div>

                          <div className="grid sm:grid-cols-12 gap-3">
                            <div className="sm:col-span-2">
                              <label className="block text-[11px] font-bold mb-1">Ordem</label>
                              <input
                                type="number"
                                min="1"
                                value={lessonForm.order_index}
                                onChange={(e) =>
                                  setLessonForm((p) => ({ ...p, order_index: e.target.value }))
                                }
                                className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-white"
                              />
                            </div>
                            <div className="sm:col-span-5">
                              <label className="block text-[11px] font-bold mb-1">
                                Título (PT) *
                              </label>
                              <input
                                type="text"
                                required
                                value={lessonForm.title_pt}
                                onChange={(e) =>
                                  setLessonForm((p) => ({ ...p, title_pt: e.target.value }))
                                }
                                className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-white"
                              />
                            </div>
                            <div className="sm:col-span-5">
                              <label className="block text-[11px] font-bold mb-1">
                                Título (EN)
                              </label>
                              <input
                                type="text"
                                value={lessonForm.title_en}
                                onChange={(e) =>
                                  setLessonForm((p) => ({ ...p, title_en: e.target.value }))
                                }
                                className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-white"
                              />
                            </div>
                          </div>

                          <div className="grid sm:grid-cols-3 gap-3">
                            <div className="sm:col-span-2">
                              <label className="block text-[11px] font-bold mb-1">
                                URL do Vídeo (YouTube, Vimeo ou MP4)
                              </label>
                              <input
                                type="url"
                                value={lessonForm.video_url}
                                onChange={(e) =>
                                  setLessonForm((p) => ({ ...p, video_url: e.target.value }))
                                }
                                placeholder="https://www.youtube.com/watch?v=..."
                                className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-white"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-bold mb-1">Duração</label>
                              <input
                                type="text"
                                value={lessonForm.duration_label}
                                onChange={(e) =>
                                  setLessonForm((p) => ({ ...p, duration_label: e.target.value }))
                                }
                                placeholder="12:30"
                                className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-white"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold mb-1">
                              Instrutor / Professor
                            </label>
                            <input
                              type="text"
                              value={lessonForm.instructor_name}
                              onChange={(e) =>
                                setLessonForm((p) => ({ ...p, instructor_name: e.target.value }))
                              }
                              className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-white"
                            />
                          </div>

                          <div className="grid sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-[11px] font-bold mb-1">
                                Dinâmica Prática (PT)
                              </label>
                              <textarea
                                rows={2}
                                value={lessonForm.dynamic_pt}
                                onChange={(e) =>
                                  setLessonForm((p) => ({ ...p, dynamic_pt: e.target.value }))
                                }
                                className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-white"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-bold mb-1">
                                Dinâmica Prática (EN)
                              </label>
                              <textarea
                                rows={2}
                                value={lessonForm.dynamic_en}
                                onChange={(e) =>
                                  setLessonForm((p) => ({ ...p, dynamic_en: e.target.value }))
                                }
                                className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-white"
                              />
                            </div>
                          </div>

                          <label className="inline-flex items-center space-x-2 text-xs font-bold text-[#3F3E20]">
                            <input
                              type="checkbox"
                              checked={lessonForm.is_published}
                              onChange={(e) =>
                                setLessonForm((p) => ({ ...p, is_published: e.target.checked }))
                              }
                            />
                            <span>Aula publicada</span>
                          </label>

                          <button
                            type="submit"
                            className="w-full py-2.5 bg-[#BE4A01] hover:bg-[#9E3B00] text-white rounded-xl text-xs font-bold flex items-center justify-center space-x-2 shadow"
                          >
                            <Save className="w-4 h-4" />
                            <span>{editingLessonId ? 'Salvar Aula' : 'Adicionar Aula'}</span>
                          </button>
                        </form>

                        {/* PDFs de apoio da aula em edição */}
                        {editingLessonObj && (
                          <div className="p-5 rounded-2xl bg-white border border-[#C5C29F]/70 space-y-3">
                            <h4 className="font-bold text-sm text-[#3F3E20]">
                              PDFs de Apoio — {editingLessonObj.title_pt}
                            </h4>
                            {(editingLessonObj.materials || []).map((mat) => (
                              <div
                                key={mat.id}
                                className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#F6F5EB] border border-[#C5C29F]/50 text-xs"
                              >
                                <span className="font-bold truncate">{mat.title}</span>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteMaterial(editingLessonObj.id, mat.id)}
                                  className="text-red-600 hover:bg-red-50 p-1.5 rounded-lg"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ))}

                            <div className="grid sm:grid-cols-12 gap-2 pt-2">
                              <input
                                type="text"
                                value={materialForm.title}
                                onChange={(e) =>
                                  setMaterialForm((p) => ({ ...p, title: e.target.value }))
                                }
                                placeholder="Nome do PDF"
                                className="sm:col-span-5 p-2 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                              />
                              <input
                                type="url"
                                value={materialForm.file_url}
                                onChange={(e) =>
                                  setMaterialForm((p) => ({ ...p, file_url: e.target.value }))
                                }
                                placeholder="URL do PDF"
                                className="sm:col-span-5 p-2 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                              />
                              <button
                                type="button"
                                onClick={() => handleAddMaterial(editingLessonObj.id)}
                                className="sm:col-span-2 p-2 rounded-xl bg-[#3F3E20] hover:bg-[#BE4A01] text-white text-xs font-bold"
                              >
                                Anexar
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ABA 2: GERENCIAR NOTÍCIAS */}
          {adminTab === 'news' && (
            <div className="grid lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-[#C5C29F]/70 shadow-md space-y-4">
                <div className="flex justify-between items-center border-b border-[#C5C29F]/40 pb-3">
                  <h3 className="font-bold text-base text-[#3F3E20]">
                    {editingNewsId ? 'Editar Notícia' : 'Nova Notícia'}
                  </h3>
                  {editingNewsId && (
                    <button
                      type="button"
                      onClick={resetNewsForm}
                      className="text-xs font-bold text-[#3F3E20]/70 hover:text-[#BE4A01]"
                    >
                      Cancelar
                    </button>
                  )}
                </div>

                <form onSubmit={handleSaveNews} className="space-y-3">
                  <div className="grid grid-cols-3 gap-3">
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
                    <div className="col-span-2">
                      <label className="block text-[11px] font-bold mb-1">Cor do Selo</label>
                      <select
                        value={newsForm.badge_color}
                        onChange={(e) =>
                          setNewsForm((p) => ({ ...p, badge_color: e.target.value }))
                        }
                        className="w-full p-2.5 text-xs font-bold rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                      >
                        <option value="telha">Telha (Projeto Ativo)</option>
                        <option value="azul">Azul Shemá (Depoimento)</option>
                        <option value="verde">Verde Claro (Atualização)</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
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

                  <div>
                    <label className="block text-[11px] font-bold mb-1">Título (PT) *</label>
                    <input
                      type="text"
                      required
                      value={newsForm.title_pt}
                      onChange={(e) => setNewsForm((p) => ({ ...p, title_pt: e.target.value }))}
                      className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold mb-1">Título (EN)</label>
                    <input
                      type="text"
                      value={newsForm.title_en}
                      onChange={(e) => setNewsForm((p) => ({ ...p, title_en: e.target.value }))}
                      className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold mb-1">Resumo (PT)</label>
                    <textarea
                      rows={2}
                      value={newsForm.summary_pt}
                      onChange={(e) => setNewsForm((p) => ({ ...p, summary_pt: e.target.value }))}
                      className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold mb-1">Resumo (EN)</label>
                    <textarea
                      rows={2}
                      value={newsForm.summary_en}
                      onChange={(e) => setNewsForm((p) => ({ ...p, summary_en: e.target.value }))}
                      className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold mb-1">URL da Imagem</label>
                    <input
                      type="url"
                      value={newsForm.image_url}
                      onChange={(e) => setNewsForm((p) => ({ ...p, image_url: e.target.value }))}
                      placeholder="https://..."
                      className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold mb-1">
                      Link Externo (ex.: @shema.ywam)
                    </label>
                    <input
                      type="url"
                      value={newsForm.external_url}
                      onChange={(e) =>
                        setNewsForm((p) => ({ ...p, external_url: e.target.value }))
                      }
                      placeholder={SHEMA_INSTAGRAM_URL}
                      className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                    />
                  </div>

                  <label className="inline-flex items-center space-x-2 text-xs font-bold text-[#3F3E20]">
                    <input
                      type="checkbox"
                      checked={newsForm.is_published}
                      onChange={(e) =>
                        setNewsForm((p) => ({ ...p, is_published: e.target.checked }))
                      }
                    />
                    <span>Publicada na página inicial</span>
                  </label>

                  <button
                    type="submit"
                    className="w-full py-3 bg-[#BE4A01] hover:bg-[#9E3B00] text-white rounded-xl text-xs font-bold flex items-center justify-center space-x-2 shadow"
                  >
                    <Save className="w-4 h-4" />
                    <span>{editingNewsId ? 'Atualizar Notícia' : 'Publicar Notícia'}</span>
                  </button>
                </form>
              </div>

              <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-[#C5C29F]/70 shadow-md space-y-4">
                <h3 className="font-bold text-base text-[#3F3E20] border-b border-[#C5C29F]/40 pb-3">
                  Notícias Cadastradas ({newsList.length})
                </h3>
                {newsList.length === 0 ? (
                  <p className="text-xs text-[#3F3E20]/60 py-6 text-center">
                    Nenhuma notícia cadastrada.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {newsList
                      .slice()
                      .sort((a, b) => (a.order_index || 0) - (b.order_index || 0))
                      .map((item) => (
                        <div
                          key={item.id}
                          className="p-4 rounded-2xl border border-[#C5C29F]/60 bg-[#F6F5EB] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                        >
                          <div className="space-y-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${getBadgeClasses(
                                  item.badge_color
                                )}`}
                              >
                                {item.category_pt}
                              </span>
                              <span className="text-[10px] font-bold text-[#3F3E20]/60">
                                Ordem {item.order_index} •{' '}
                                {item.is_published !== false ? 'Publicada' : 'Oculta'}
                              </span>
                            </div>
                            <h4 className="font-bold text-sm text-[#3F3E20] truncate">
                              {item.title_pt}
                            </h4>
                            {item.summary_pt && (
                              <p className="text-xs text-[#3F3E20]/70 line-clamp-2">
                                {item.summary_pt}
                              </p>
                            )}
                          </div>

                          <div className="flex items-center space-x-1.5 shrink-0">
                            <button
                              onClick={() => startEditNews(item)}
                              className="p-2 rounded-xl bg-white border border-[#C5C29F] text-[#3F3E20] hover:text-[#BE4A01]"
                              title="Editar"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleToggleNewsPublish(item)}
                              className="p-2 rounded-xl bg-white border border-[#C5C29F] text-[#3F3E20]"
                              title="Publicar/Ocultar"
                            >
                              {item.is_published !== false ? (
                                <Eye className="w-4 h-4" />
                              ) : (
                                <EyeOff className="w-4 h-4" />
                              )}
                            </button>
                            <button
                              onClick={() => handleDeleteNews(item)}
                              className="p-2 rounded-xl bg-white border border-red-200 text-red-600"
                              title="Excluir"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ABA 3: GESTÃO DE USUÁRIOS & APROVAÇÃO */}
          {adminTab === 'users' && (
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#C5C29F]/70 shadow-md space-y-6">
              {missingApprovalColumn && (
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs flex items-start space-x-3">
                  <ApprovalAlertIcon className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <p>
                    Para ativar a aprovação de cadastros no banco de dados, execute o script{' '}
                    <strong>supabase_update_approval.sql</strong> no <strong>SQL Editor</strong> do
                    seu Supabase.
                  </p>
                </div>
              )}

              <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 border-b border-[#C5C29F]/40 pb-4">
                <div>
                  <h3 className="font-bold text-base text-[#3F3E20]">
                    Usuários Cadastrados na Plataforma
                  </h3>
                  <p className="text-xs text-[#3F3E20]/70">
                    Todo novo cadastro inicia como <strong>Estudante (Aguardando)</strong>. Aprove
                    o acesso e defina o perfil abaixo.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
                  <div className="relative flex-1 sm:flex-initial sm:w-64">
                    <Search className="w-4 h-4 text-[#3F3E20]/50 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      placeholder="Buscar nome, e-mail ou base..."
                      className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB] focus:outline-none focus:border-[#BE4A01]"
                    />
                  </div>
                  <button
                    onClick={handleRefreshUsers}
                    className="p-2 rounded-xl border border-[#C5C29F] bg-[#F6F5EB] hover:bg-[#C5C29F]/30 text-[#3F3E20] transition"
                    title="Atualizar lista de usuários"
                  >
                    <SyncRefreshIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setUserFilter('all')}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition ${
                    userFilter === 'all'
                      ? 'bg-[#3F3E20] text-[#F6F5EB] border-[#3F3E20]'
                      : 'bg-[#F6F5EB] text-[#3F3E20] border-[#C5C29F] hover:border-[#3F3E20]'
                  }`}
                >
                  Todos ({usersList.length})
                </button>
                <button
                  onClick={() => setUserFilter('pending')}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition flex items-center space-x-1.5 ${
                    userFilter === 'pending'
                      ? 'bg-amber-600 text-white border-amber-600'
                      : pendingUsersCount > 0
                      ? 'bg-amber-100 text-amber-900 border-amber-300 hover:bg-amber-200'
                      : 'bg-[#F6F5EB] text-[#3F3E20]/70 border-[#C5C29F]'
                  }`}
                >
                  <PendingClockIcon className="w-3.5 h-3.5" />
                  <span>Aguardando Aprovação ({pendingUsersCount})</span>
                </button>
                <button
                  onClick={() => setUserFilter('approved')}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition flex items-center space-x-1.5 ${
                    userFilter === 'approved'
                      ? 'bg-[#777D45] text-white border-[#777D45]'
                      : 'bg-[#F6F5EB] text-[#3F3E20] border-[#C5C29F] hover:border-[#777D45]'
                  }`}
                >
                  <CheckCircle className="w-3.5 h-3.5" />
                  <span>Aprovados ({approvedUsersCount})</span>
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#C5C29F]/50 text-[11px] uppercase tracking-wider text-[#3F3E20]/70">
                      <th className="py-3 px-3">Missionário / Usuário</th>
                      <th className="py-3 px-3">Base JOCUM</th>
                      <th className="py-3 px-3">Status</th>
                      <th className="py-3 px-3">Perfil</th>
                      <th className="py-3 px-3">Nível de Acesso</th>
                      <th className="py-3 px-3 text-right">Aprovação</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#C5C29F]/30 text-xs">
                    {filteredUsers.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-[#3F3E20]/60">
                          {userFilter === 'pending'
                            ? 'Nenhum cadastro aguardando aprovação no momento.'
                            : 'Nenhum usuário encontrado para o filtro selecionado.'}
                        </td>
                      </tr>
                    ) : (
                      filteredUsers.map((user) => {
                        const approved = isUserApproved(user);
                        const isProtectedAdmin =
                          user.role === 'admin' || user.id === currentUser?.id;
                        return (
                          <tr
                            key={user.id}
                            className={`transition ${
                              approved ? 'hover:bg-[#F6F5EB]/70' : 'bg-amber-50/70 hover:bg-amber-50'
                            }`}
                          >
                            <td className="py-3.5 px-3">
                              <p className="font-bold text-[#3F3E20]">{user.full_name}</p>
                              <p className="text-[11px] text-[#3F3E20]/60">{user.email}</p>
                            </td>
                            <td className="py-3.5 px-3 text-[#3F3E20]/80">
                              {user.ywam_base || '—'}
                            </td>
                            <td className="py-3.5 px-3">
                              {approved ? (
                                <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase bg-[#777D45]/20 text-[#3F3E20] border border-[#777D45]/40">
                                  <CheckCircle className="w-3 h-3 text-[#777D45]" />
                                  <span>Aprovado</span>
                                </span>
                              ) : (
                                <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase bg-amber-100 text-amber-800 border border-amber-300">
                                  <PendingClockIcon className="w-3 h-3" />
                                  <span>Aguardando</span>
                                </span>
                              )}
                            </td>
                            <td className="py-3.5 px-3">
                              <span
                                className={`inline-block px-2.5 py-1 rounded-md text-[10px] font-extrabold uppercase ${
                                  user.role === 'admin'
                                    ? 'bg-[#3F3E20] text-[#F6F5EB]'
                                    : user.role === 'teacher'
                                    ? 'bg-[#BE4A01] text-white'
                                    : 'bg-[#89AAA3]/30 text-[#3F3E20]'
                                }`}
                              >
                                {getRoleLabel(user.role, lang)}
                              </span>
                            </td>
                            <td className="py-3.5 px-3">
                              <select
                                value={user.role}
                                onChange={(e) => handleUpdateUserRole(user.id, e.target.value)}
                                className="p-2 text-xs font-bold rounded-xl border border-[#C5C29F] bg-white text-[#3F3E20] focus:outline-none focus:border-[#BE4A01]"
                              >
                                <option value="student">Estudante</option>
                                <option value="teacher">Professor OBT</option>
                                <option value="admin">Administrador</option>
                              </select>
                            </td>
                            <td className="py-3.5 px-3 text-right whitespace-nowrap">
                              {!approved ? (
                                <button
                                  onClick={() => handleToggleUserApproval(user, true)}
                                  className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-[#777D45] hover:bg-[#616738] text-white text-xs font-bold shadow-sm transition"
                                >
                                  <UserCheck className="w-3.5 h-3.5" />
                                  <span>Aprovar</span>
                                </button>
                              ) : isProtectedAdmin ? (
                                <span className="text-[11px] font-semibold text-[#3F3E20]/50">
                                  Sempre ativo
                                </span>
                              ) : (
                                <button
                                  onClick={() => handleToggleUserApproval(user, false)}
                                  className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl border border-amber-300 bg-white hover:bg-amber-50 text-amber-800 text-xs font-bold transition"
                                >
                                  <UserX className="w-3.5 h-3.5" />
                                  <span>Revogar</span>
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ================================================================= */}
      {/* MODAL DE AUTENTICAÇÃO (LOGIN / CADASTRO)                          */}
      {/* ================================================================= */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl border border-[#C5C29F] shadow-2xl p-6 sm:p-8 space-y-5 relative">
            <button
              onClick={() => setShowAuthModal(false)}
              className="absolute top-4 right-4 p-2 rounded-lg text-[#3F3E20]/60 hover:text-[#BE4A01] hover:bg-[#F6F5EB]"
              aria-label="Fechar"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3">
              <div className="w-11 h-11 shrink-0">
                <ObtLogo />
              </div>
              <div className="space-y-0.5">
                <h3 className="font-extrabold text-lg text-[#3F3E20]">
                  {authMode === 'login' ? 'Acessar Plataforma OBT' : t.auth_signup_title}
                </h3>
                <p className="text-[11px] text-[#3F3E20]/70">
                  {authMode === 'login'
                    ? 'Entre com seu e-mail e senha para continuar seus módulos.'
                    : t.auth_signup_desc}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 p-1 rounded-xl bg-[#F6F5EB] border border-[#C5C29F]/60 text-xs font-bold">
              <button
                type="button"
                onClick={() => setAuthMode('login')}
                className={`py-2 rounded-lg transition ${
                  authMode === 'login'
                    ? 'bg-[#3F3E20] text-[#F6F5EB] shadow'
                    : 'text-[#3F3E20]/70 hover:text-[#3F3E20]'
                }`}
              >
                Entrar
              </button>
              <button
                type="button"
                onClick={() => setAuthMode('signup')}
                className={`py-2 rounded-lg transition ${
                  authMode === 'signup'
                    ? 'bg-[#3F3E20] text-[#F6F5EB] shadow'
                    : 'text-[#3F3E20]/70 hover:text-[#3F3E20]'
                }`}
              >
                Solicitar Cadastro
              </button>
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
                    onChange={(e) => setAuthForm((p) => ({ ...p, email: e.target.value }))}
                    placeholder="voce@exemplo.org"
                    className="w-full pl-9 pr-3 py-3 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB] focus:outline-none focus:border-[#BE4A01]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#3F3E20] mb-1">Senha</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={authForm.password}
                    onChange={(e) => setAuthForm((p) => ({ ...p, password: e.target.value }))}
                    placeholder="Mínimo 6 caracteres"
                    className="w-full pl-3 pr-10 py-3 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB] focus:outline-none focus:border-[#BE4A01]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-3 text-[#3F3E20]/50 hover:text-[#3F3E20]"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3.5 bg-[#BE4A01] hover:bg-[#9E3B00] text-white rounded-xl text-xs font-bold uppercase tracking-wider shadow-md transition disabled:opacity-60"
              >
                {authLoading
                  ? 'Aguarde...'
                  : authMode === 'login'
                  ? 'Entrar na Plataforma'
                  : t.auth_signup_btn}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* MODAL DE CONFIRMAÇÃO SEGURO                                       */}
      {/* ================================================================= */}
      {confirmModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl border border-[#C5C29F] shadow-2xl p-6 space-y-5">
            <div className="space-y-2">
              <h3 className="text-lg font-extrabold text-[#3F3E20]">{confirmModal.title}</h3>
              <p className="text-xs text-[#3F3E20]/80 leading-relaxed">
                {confirmModal.message}
              </p>
            </div>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setConfirmModal(null)}
                className="px-4 py-2 rounded-xl border border-[#C5C29F] bg-[#F6F5EB] text-xs font-bold text-[#3F3E20]"
              >
                Cancelar
              </button>
              <button
                onClick={confirmModal.onConfirm}
                className={`px-4 py-2 rounded-xl text-white text-xs font-bold ${
                  confirmModal.confirmClassName || 'bg-red-600 hover:bg-red-700'
                }`}
              >
                {confirmModal.confirmLabel || 'Confirmar Exclusão'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TOAST NOTIFICATION                                                */}
      {/* ================================================================= */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 max-w-sm px-5 py-3.5 rounded-xl shadow-2xl border flex items-center space-x-3 text-xs font-bold transition-all ${
            toast.type === 'error'
              ? 'bg-red-700 text-white border-red-400'
              : 'bg-[#3F3E20] text-[#F6F5EB] border-[#C5C29F]/40'
          }`}
        >
          <Sparkles className="w-4 h-4 text-[#BE4A01] shrink-0" />
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}
