import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Globe,
  LayoutDashboard,
  BookOpen,
  Play,
  Pause,
  Music,
  Download,
  MessageSquare,
  CheckSquare,
  FileText,
  Heart,
  Send,
  CheckCircle,
  ArrowRight,
  ArrowLeft,
  Mic,
  Layers,
  QrCode,
  CreditCard,
  MessageCircle,
  Plus,
  ShieldCheck,
  Volume2,
  X,
  Check,
  Users,
  LogOut,
  Search,
  Trash2,
  Pencil,
  Eye,
  EyeOff,
  Award,
  Save,
  FolderOpen,
  ChevronRight,
  ExternalLink,
  Clock,
  AlertTriangle,
  RefreshCw,
  Copy,
  Newspaper,
  Smartphone
} from 'lucide-react';

// ============================================================================
// 1. CONFIGURAÇÃO SUPABASE (CREDENCIAIS FIXAS DO PROJETO)
// ============================================================================
const SUPABASE_URL = 'https://buccswnrmghajttvwtro.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_hBC-cj5NFsF3CikfkTSqZA_ENFedRgs';

// Links oficiais do SHEMA (Instagram e Aplicativo Oral Collector)
const SHEMA_INSTAGRAM_HANDLE = '@shema.ywam';
const SHEMA_INSTAGRAM_URL = 'https://www.instagram.com/shema.ywam/';
const SHEMA_APP_ANDROID_URL = 'https://play.google.com/store/apps/details?id=com.shema.oralCollector';
const SHEMA_APP_IOS_URL = 'https://apps.apple.com/es/app/oral-collector/id6759813650';

// Utilitários de validação e segurança (evitam falhas em iframes/previews isolados)
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const isUuid = (val) => typeof val === 'string' && UUID_REGEX.test(val);

const isSafeHttpUrl = (raw) => {
  if (typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  return trimmed.startsWith('https://') || trimmed.startsWith('http://');
};

const extractYouTubeId = (rawValue) => {
  const value = (rawValue || '').trim();
  if (!value) return '';
  try {
    if (value.includes('v=')) return value.split('v=')[1].split('&')[0];
    if (value.includes('youtu.be/')) return value.split('youtu.be/')[1].split('?')[0];
    if (value.includes('embed/')) return value.split('embed/')[1].split('?')[0];
  } catch {
    return value;
  }
  return value;
};

// Armazenamento local protegido por try/catch (evita SecurityError no Preview)
const safeStorage = {
  get: (key) => {
    try {
      return typeof window !== 'undefined' && window.localStorage ? window.localStorage.getItem(key) : null;
    } catch {
      return null;
    }
  },
  set: (key, value) => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(key, value);
      }
    } catch {
      // Ignora erro de quota ou sandbox
    }
  },
  remove: (key) => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem(key);
      }
    } catch {
      // Ignora erro de sandbox
    }
  }
};

// Monta cabeçalhos HTTP compatíveis tanto com chaves JWT antigas (eyJ...) quanto publishable (sb_publishable_...)
const buildHeaders = (token, extra = {}) => {
  const headers = {
    apikey: SUPABASE_ANON_KEY,
    ...extra
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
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

const getFriendlyAuthError = (message, lang = 'pt') => {
  const lower = (message || '').toLowerCase();
  if (lower.includes('rate limit')) {
    return lang === 'pt'
      ? 'Limite temporário de envio de e-mails atingido no Supabase. Aguarde alguns minutos ou confirme o usuário manualmente em Authentication > Users.'
      : 'Temporary email rate limit reached on Supabase. Wait a few minutes or confirm the user in Authentication > Users.';
  }
  if (lower.includes('invalid login credentials')) {
    return lang === 'pt' ? 'E-mail ou senha incorretos.' : 'Invalid email or password.';
  }
  if (lower.includes('email not confirmed')) {
    return lang === 'pt'
      ? 'Confirme seu e-mail pelo link enviado antes de entrar (ou solicite aprovação ao Administrador).'
      : 'Please confirm your email via the link sent before signing in.';
  }
  if (lower.includes('already registered')) {
    return lang === 'pt' ? 'Este e-mail já está cadastrado. Tente fazer login.' : 'This email is already registered. Try signing in.';
  }
  return message || (lang === 'pt' ? 'Não foi possível concluir a autenticação.' : 'Could not complete authentication.');
};

// ============================================================================
// 2. ÍCONES SVG PRÓPRIOS (evita erro de remoção de ícones de marca no lucide-react v1+)
// ============================================================================
// Logo Oficial OBT (Oral Biblical Translation — derivada do SHEMA)
const ObtLogo = () => (
  <svg viewBox="0 0 100 100" className="w-full h-full" role="img" aria-label="Logo OBT">
    <rect x="0" y="0" width="100" height="100" rx="22" fill="#3F3E20" />
    <rect x="3" y="3" width="94" height="94" rx="19" fill="none" stroke="#C5C29F" strokeWidth="1" strokeOpacity="0.28" />
    <g transform="translate(0, -3)">
      {/* Página da Escritura aberta */}
      <path d="M 15,29 C 26,23 38,24 46,30 L 46,74 C 38,68 26,67 15,73 Z" fill="#F6F5EB" />
      <path d="M 22,41 L 39,41" stroke="#3F3E20" strokeWidth="3" strokeLinecap="round" />
      <path d="M 22,51 L 39,51" stroke="#3F3E20" strokeWidth="3" strokeLinecap="round" />
      <path d="M 22,61 L 34,61" stroke="#3F3E20" strokeWidth="3" strokeLinecap="round" />
      {/* Centelha oral e ondas sonoras */}
      <circle cx="51" cy="50" r="4.5" fill="#BE4A01" />
      <path d="M 57.6,39.4 A 15,15 0 0,1 57.6,60.6" fill="none" stroke="#F6F5EB" strokeWidth="5" strokeLinecap="round" />
      <path d="M 65.1,31.3 A 26,26 0 0,1 65.1,68.7" fill="none" stroke="#89AAA3" strokeWidth="5" strokeLinecap="round" />
      <path d="M 72.2,23.0 A 37,37 0 0,1 72.2,77.0" fill="none" stroke="#C5C29F" strokeWidth="4.5" strokeLinecap="round" />
      {/* Arco de sustentação representando a base SHEMA */}
      <path d="M 20,83 Q 50,91 80,83" fill="none" stroke="#BE4A01" strokeWidth="4.2" strokeLinecap="round" />
    </g>
  </svg>
);

const InstagramIcon = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>
);

const PlayStoreIcon = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M3.609 1.814 13.792 12 3.61 22.186a.996.996 0 0 1-.61-.92V2.734a1 1 0 0 1 .609-.92Zm10.89 10.893 2.302 2.302-10.937 6.333 8.635-8.635Zm3.199-3.198 2.807 1.626a1 1 0 0 1 0 1.73l-2.808 1.626L15.206 12l2.492-2.491ZM5.864 2.658 16.802 8.99l-2.303 2.303-8.635-8.635Z" />
  </svg>
);

const AppleStoreIcon = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.96 6.32c.68-.83 1.14-1.98 1.01-3.14-.98.04-2.17.65-2.87 1.48-.62.72-1.17 1.89-1.02 3.03 1.1.09 2.2-.55 2.88-1.37Z" />
  </svg>
);

// ============================================================================
// 3. ERROR BOUNDARY (protege contra telas em branco em caso de erro de renderização)
// ============================================================================
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'Erro inesperado ao renderizar a plataforma.'
    };
  }

  componentDidCatch(error, info) {
    console.error('OBT UI Error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F6F5EB] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#C5C29F] rounded-2xl shadow-xl p-8 text-center space-y-4">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[#BE4A01]/10 text-[#BE4A01] flex items-center justify-center">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <h1 className="text-lg font-extrabold text-[#3F3E20]">Ops! Algo interrompeu a tela</h1>
            <p className="text-xs text-[#3F3E20]/80 leading-relaxed">{this.state.errorMessage}</p>
            <button
              onClick={() => {
                this.setState({ hasError: false, errorMessage: '' });
                try {
                  window.location.reload();
                } catch {
                  // Ignora em ambientes restritos
                }
              }}
              className="inline-flex items-center space-x-2 bg-[#BE4A01] hover:bg-[#9E3B00] text-white px-5 py-2.5 rounded-xl text-xs font-bold transition"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Recarregar Plataforma</span>
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// ============================================================================
// 4. DICIONÁRIO BILÍNGUE COMPLETO (PT / EN)
// ============================================================================
const TRANSLATIONS = {
  pt: {
    view_landing: 'Visão Pública',
    view_lms: 'Área do Aluno',
    view_admin: 'Painel Admin',
    tagline: 'ORAL BIBLICAL TRANSLATION • BY SHEMA',
    nav_shema: 'Base SHEMA',
    nav_trilha: 'Módulos',
    nav_news: 'Notícias',
    nav_donate: 'Ofertar',
    btn_enter_platform: 'Acessar Treinamento',
    btn_login: 'Entrar / Cadastrar',
    btn_logout: 'Sair',
    hero_quote: '"Assim na terra como no céu — Até que todos ouçam."',
    hero_badge: 'OBT • Treinamento Online & Coleta de Áudios Bíblicos',
    hero_title: 'OBT: Tradução Oral da Bíblia',
    hero_subtitle:
      'Ferramenta própria da OBT, derivada do SHEMA (base principal do projeto), capacitando missionários e organizações da JOCUM ao redor do mundo na coleta de áudio, cordéis de memorização e análise indutiva de gêneros discursivos.',
    hero_cta_demo: 'Iniciar Trilha do Aluno',
    hero_cta_donate: 'Apoiar o Ministério',
    stat_1: 'Módulos Sequenciais',
    stat_2: 'Memorização em Áudio',
    stat_3: 'Abas 1 a 5 de Coleta',
    app_card_title: 'Aplicativo SHEMA — Oral Collector',
    app_badge: 'Ferramenta SHEMA',
    app_desc:
      'O módulo 3 ensina passo a passo como usar o aplicativo Oral Collector do SHEMA para registrar histórias bíblicas orais, tratar a qualidade de som e categorizar taxonomias de campo.',
    app_download_android: 'Android (Google Play)',
    app_download_ios: 'iPhone (App Store)',
    cordel_card_title: 'Cordel Completo em Áudio',
    cordel_card_sub: 'Ferramenta de internalização diária',
    shema_tag: 'BASE PRINCIPAL DO PROJETO',
    shema_title: 'SHEMA: a base da OBT',
    shema_desc:
      'A OBT é uma ferramenta derivada do SHEMA — nossa base principal. Baseado em Deuteronômio 6 (Shemá = Ouvir e Internalizar), o SHEMA é a comunidade solidária de jocumeiros dedicada a ver a Palavra de Deus celebrada em todas as línguas maternas.',
    obt_model_title: 'OBT (Oral Biblical Translation)',
    obt_model_desc: 'Tradução direta da Bíblia na modalidade oral, priorizando povos não-alfabetizados ou de forte tradição oratória.',
    omt_model_title: 'OMT (Oral Multimodal Translation)',
    omt_model_desc: 'Integração de áudio, arte visual, drama e cordel para comunicação integral em contextos culturais diversos.',
    tripe_title: 'O Tripé da Metodologia OBT',
    tripe_1_title: 'Metodologia Pedagógica',
    tripe_1_desc: 'Manual do Aluno focado em gêneros discursivos e registros linguísticos.',
    tripe_2_title: 'Ferramenta Tecnológica (SHEMA)',
    tripe_2_desc: 'Aplicativo Oral Collector do SHEMA para gravação, edição e checagem de áudios em campo.',
    tripe_3_title: 'Cordel & Internalização',
    tripe_3_desc: 'Recurso mnemônico em poesia popular para memorização diária da equipe.',
    trilha_tag: 'CURRÍCULO OBT',
    trilha_title: 'Trilha de Aprendizagem OBT',
    trilha_desc: 'Estrutura pedagógica sequencial para capacitação autônoma de missionários em campo.',
    insta_tag: 'NOTÍCIAS DE CAMPO',
    insta_title: 'Projetos Ativos no Instagram @shema.ywam',
    news_empty: 'Em breve novas notícias de campo serão publicadas aqui.',
    news_read_more: 'Ver publicação',
    donate_tag: 'APOIE O MINISTÉRIO',
    donate_title: 'Invista na Tradução Bíblica Oral',
    donate_desc:
      'Sua oferta sustenta a OBT e sua base SHEMA, viabilizando workshops presenciais, treinamento de tutores locais e novas ferramentas tecnológicas de coleta de áudio.',
    donate_card_title: 'Fazer uma Oferta',
    donate_method: 'Forma de Contribuição',
    btn_confirm_donate: 'Confirmar Oferta',
    footer_copy: '"Assim na terra como no céu."',
    footer_btn: 'Ir para o Treinamento',
    lms_back: 'Voltar ao Site',
    lms_course_title: 'OBT — Portal do Aluno',
    lms_modules_title: 'Escolha um Módulo para Estudar',
    lms_modules_subtitle:
      'Cada módulo possui seu próprio progresso de aprendizagem, cordel de internalização, aulas e dinâmicas práticas.',
    lms_back_modules: 'Todos os Módulos',
    lms_module_progress: 'Progresso do Módulo',
    lms_open_module: 'Iniciar Módulo',
    lms_continue_module: 'Continuar Módulo',
    lms_review_module: 'Revisar Módulo',
    lms_coming_soon: 'Em breve',
    lms_status_completed: 'Concluído',
    lms_status_in_progress: 'Em andamento',
    lms_status_not_started: 'Não iniciado',
    lms_lessons_in_module: 'Aulas deste Módulo',
    lms_no_lessons: 'As aulas deste módulo ainda estão sendo preparadas pela equipe OBT.',
    lms_no_questions: 'Nenhuma dúvida enviada nesta aula ainda. Seja o primeiro a perguntar!',
    lms_completed_badge: 'Aula Concluída',
    btn_complete_lesson: 'Concluir Aula',
    cordel_widget_t: 'Cordel do Módulo (Áudio Diário)',
    cordel_widget_sub: 'Ouça o cordel para internalização do conteúdo deste módulo',
    btn_play_cordel: 'Ouvir Cordel',
    btn_lyrics: 'Ver Letra',
    btn_download_audio: 'Baixar Áudio MP3 (Offline)',
    tab_qa: 'Dúvidas (Q&A)',
    tab_dynamics: 'Dinâmica Prática',
    tab_materials: 'PDFs de Apoio',
    qa_form_title: 'Dúvida sobre esta aula ou sobre a coleta de áudio?',
    btn_send_comment: 'Enviar Dúvida',
    dyn_title: 'Exercício Prático da Aula',
    materials_header: 'Materiais Complementares',
    support_wsp: 'Suporte via WhatsApp',
    support_wsp_desc: 'Dúvidas no uso do aplicativo ou cronogramas no campo? Fale diretamente com a equipe.'
  },
  en: {
    view_landing: 'Public View',
    view_lms: 'Student Portal',
    view_admin: 'Admin Panel',
    tagline: 'ORAL BIBLICAL TRANSLATION • BY SHEMA',
    nav_shema: 'SHEMA Base',
    nav_trilha: 'Modules',
    nav_news: 'News',
    nav_donate: 'Donate',
    btn_enter_platform: 'Access Training',
    btn_login: 'Sign In / Register',
    btn_logout: 'Sign Out',
    hero_quote: '"On earth as it is in heaven — Until all hear."',
    hero_badge: 'OBT • Online Training & Biblical Audio Collection',
    hero_title: 'OBT: Oral Biblical Translation',
    hero_subtitle:
      'Dedicated OBT platform derived from SHEMA (our core foundation), equipping YWAM missionaries and organizations worldwide in audio collection, cordel memorization, and inductive discourse analysis.',
    hero_cta_demo: 'Start Student Track',
    hero_cta_donate: 'Support Ministry',
    stat_1: 'Sequential Modules',
    stat_2: 'Audio Memorization',
    stat_3: 'Collection Tabs 1-5',
    app_card_title: 'SHEMA App — Oral Collector',
    app_badge: 'SHEMA Tool',
    app_desc:
      'Module 3 teaches step-by-step how to use SHEMA’s Oral Collector app to record oral biblical stories, manage sound quality, and classify field taxonomies.',
    app_download_android: 'Android (Google Play)',
    app_download_ios: 'iPhone (App Store)',
    cordel_card_title: 'Complete Cordel Audio',
    cordel_card_sub: 'Daily internalization tool',
    shema_tag: 'PROJECT CORE FOUNDATION',
    shema_title: 'SHEMA: the foundation of OBT',
    shema_desc:
      "OBT is a platform derived from SHEMA — our core foundation. Based on Deuteronomy 6 (Shema = Hear and Internalize), SHEMA is a supportive community of YWAM workers dedicated to seeing God's Word celebrated in all mother tongues.",
    obt_model_title: 'OBT (Oral Biblical Translation)',
    obt_model_desc: 'Direct translation of the Bible in oral modality, prioritizing non-literate peoples or oral traditions.',
    omt_model_title: 'OMT (Oral Multimodal Translation)',
    omt_model_desc: 'Integration of audio, visual art, drama, and cordel for holistic communication in diverse cultural contexts.',
    tripe_title: 'The OBT Methodology Tripod',
    tripe_1_title: 'Pedagogical Methodology',
    tripe_1_desc: 'Student Manual focused on discourse genres and linguistic registers.',
    tripe_2_title: 'Technological Tool (SHEMA)',
    tripe_2_desc: 'SHEMA’s Oral Collector app for field audio recording, editing, and checking.',
    tripe_3_title: 'Cordel & Internalization',
    tripe_3_desc: 'Mnemonic resource in popular poetry for daily team memorization.',
    trilha_tag: 'OBT CURRICULUM',
    trilha_title: 'OBT Learning Track',
    trilha_desc: 'Sequential pedagogical structure for autonomous field missionary training.',
    insta_tag: 'FIELD NEWS',
    insta_title: 'Active Projects on Instagram @shema.ywam',
    news_empty: 'More field news will be published here soon.',
    news_read_more: 'View post',
    donate_tag: 'SUPPORT THE MINISTRY',
    donate_title: 'Invest in Oral Biblical Translation',
    donate_desc:
      'Your gift sustains OBT and its SHEMA foundation, enabling in-person workshops, local tutor training, and new audio collection tools.',
    donate_card_title: 'Make a Contribution',
    donate_method: 'Contribution Method',
    btn_confirm_donate: 'Confirm Offering',
    footer_copy: '"On earth as it is in heaven."',
    footer_btn: 'Go to Training',
    lms_back: 'Back to Site',
    lms_course_title: 'OBT — Student Portal',
    lms_modules_title: 'Choose a Module to Study',
    lms_modules_subtitle:
      'Each module tracks its own learning progress, internalization cordel, video lessons, and practical exercises.',
    lms_back_modules: 'All Modules',
    lms_module_progress: 'Module Progress',
    lms_open_module: 'Start Module',
    lms_continue_module: 'Continue Module',
    lms_review_module: 'Review Module',
    lms_coming_soon: 'Coming soon',
    lms_status_completed: 'Completed',
    lms_status_in_progress: 'In progress',
    lms_status_not_started: 'Not started',
    lms_lessons_in_module: 'Lessons in this Module',
    lms_no_lessons: 'Lessons for this module are still being prepared by the OBT team.',
    lms_no_questions: 'No questions submitted for this lesson yet. Be the first to ask!',
    lms_completed_badge: 'Lesson Completed',
    btn_complete_lesson: 'Complete Lesson',
    cordel_widget_t: 'Module Cordel (Daily Audio)',
    cordel_widget_sub: 'Listen to the cordel to internalize this module',
    btn_play_cordel: 'Play Cordel',
    btn_lyrics: 'View Lyrics',
    btn_download_audio: 'Download MP3 Audio (Offline)',
    tab_qa: 'Questions (Q&A)',
    tab_dynamics: 'Practical Exercise',
    tab_materials: 'Support PDFs',
    qa_form_title: 'Question regarding this lesson or audio collection?',
    btn_send_comment: 'Submit Question',
    dyn_title: 'Lesson Practical Exercise',
    materials_header: 'Resource Materials',
    support_wsp: 'WhatsApp Support',
    support_wsp_desc: 'Questions using the app or field schedules? Speak directly with our team.'
  }
};

// ============================================================================
// 5. DADOS INICIAIS (fallback caso esteja offline ou antes de popular aulas)
// ============================================================================
const INITIAL_MODULES = [
  {
    id: 'm1',
    order_index: 1,
    title_pt: 'Introdução ao Ready Vessels',
    title_en: 'Introduction to Ready Vessels',
    description_pt: 'Apresentação do programa, sua origem, conceitos de OBT e OMT e o Tripé do Ready Vessels.',
    description_en: 'Program overview, origin, OBT and OMT concepts, and the Ready Vessels Tripod.',
    cordel_audio_url: '',
    cordel_lyrics_pt: 'Ouvir e internalizar, é esse o nosso chamar;\nCom Ready Vessels na mão, levamos a revelação.',
    cordel_lyrics_en: 'To hear and internalize, that is our sacred call;\nWith Ready Vessels ready, God’s Word reaches all.',
    is_published: true
  },
  {
    id: 'm2',
    order_index: 2,
    title_pt: 'Cordel de Internalização',
    title_en: 'Internalization Cordel',
    description_pt: 'O cordel como ferramenta de apoio ao processo de aprendizagem, internalização e escuta diária.',
    description_en: 'Cordel as a support tool for learning, internalization, and daily listening.',
    cordel_audio_url: '',
    cordel_lyrics_pt: 'Na rima do coração, guardamos cada lição;\nPois quem escuta cantando, jamais esquece a missão.',
    cordel_lyrics_en: 'In rhyme within the heart, each lesson finds its place;\nWhat is heard in melody remains through every space.',
    is_published: true
  },
  {
    id: 'm3',
    order_index: 3,
    title_pt: 'Aplicativo Ready Vessels',
    title_en: 'Ready Vessels Application',
    description_pt: 'Orientação prática sobre as abas 1 a 5 do aplicativo, gravação, edição e qualidade de som.',
    description_en: 'Practical guidance on app tabs 1 to 5, recording, audio editing, and sound quality.',
    cordel_audio_url: '',
    cordel_lyrics_pt: 'Da aba um até a cinco, grave com atenção;\nCuide do som bem limpo para a tradução.',
    cordel_lyrics_en: 'From tab one through tab five, record with careful ear;\nKeep every audio clean so every word is clear.',
    is_published: true
  },
  {
    id: 'm4',
    order_index: 4,
    title_pt: 'Gêneros Discursivos e Registros',
    title_en: 'Discourse Genres and Registers',
    description_pt: 'Importância, definições e taxonomias dos gêneros discursivos e níveis de registro.',
    description_en: 'Importance, definitions, and taxonomies of discourse genres and register levels.',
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
    description_pt: 'Estudo indutivo da Narrativa Histórica e aplicação prática de coleta oral.',
    description_en: 'Inductive study of Historical Narrative and practical oral collection.',
    cordel_audio_url: '',
    cordel_lyrics_pt: '',
    cordel_lyrics_en: '',
    is_published: true
  },
  {
    id: 'm6',
    order_index: 6,
    title_pt: 'Gênero Poético / Cantado',
    title_en: 'Poetic / Sung Genre',
    description_pt: 'Poesia sapiencial, textos cantados, ritmos culturais e metáforas orais.',
    description_en: 'Wisdom poetry, sung texts, cultural rhythms, and oral metaphors.',
    cordel_audio_url: '',
    cordel_lyrics_pt: '',
    cordel_lyrics_en: '',
    is_published: true
  },
  {
    id: 'm7',
    order_index: 7,
    title_pt: 'Gênero Instrucional / Regulatório',
    title_en: 'Instructional / Regulatory Genre',
    description_pt: 'Ritual, liturgia, procedimentos e instruções na tradução oral.',
    description_en: 'Ritual, liturgy, procedures, and instructions in oral translation.',
    cordel_audio_url: '',
    cordel_lyrics_pt: '',
    cordel_lyrics_en: '',
    is_published: true
  },
  {
    id: 'm8',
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
    id: 'm9',
    order_index: 9,
    title_pt: 'Registros Linguísticos',
    title_en: 'Linguistic Registers',
    description_pt: 'Níveis Íntimo, Informal, Consultivo, Formal, Cerimonial, Ancião/Autoridade e Religioso.',
    description_en: 'Intimate, Informal, Consultative, Formal, Ceremonial, Elder/Authority, and Religious levels.',
    cordel_audio_url: '',
    cordel_lyrics_pt: '',
    cordel_lyrics_en: '',
    is_published: true
  },
  {
    id: 'm10',
    order_index: 10,
    title_pt: 'Perguntas de Gravação',
    title_en: 'Recording Questions',
    description_pt: 'Perguntas de gênero pré-gravação e perguntas de checagem exegética pós-gravação.',
    description_en: 'Pre-recording genre questions and post-recording exegetical checking questions.',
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
    title_pt: 'Aula 01: O que é o Ready Vessels e o Tripé SHEMA',
    title_en: 'Lesson 01: What is Ready Vessels and the SHEMA Tripod',
    summary_pt: 'Visão geral da origem do programa, diferença entre OBT e OMT e os três pilares metodológicos.',
    summary_en: 'Overview of program origin, difference between OBT and OMT, and the three pillars.',
    bunny_video_id: '',
    offline_audio_mp3_url: '',
    practical_dynamic_pt: 'Reúna sua equipe e identifique dois povos ou comunidades locais de tradição oral prioritária.',
    practical_dynamic_en: 'Gather your team and identify two local communities with strong oral traditions.',
    is_published: true,
    materials: [
      { id: 'mat1', title_pt: 'Manual-Aluno-Ready-Vessels.pdf', title_en: 'Student-Manual-RV.pdf', file_url: '#' }
    ]
  },
  {
    id: 'l2',
    module_id: 'm3',
    order_index: 1,
    title_pt: 'Aula 01: Abas 1 a 5 e Qualidade de Áudio no Campo',
    title_en: 'Lesson 01: Tabs 1 to 5 and Field Audio Quality',
    summary_pt: 'Passo a passo de gravação limpa, posicionamento do microfone e corte de ruído no aplicativo.',
    summary_en: 'Step-by-step clean recording, microphone distance, and noise trimming in the app.',
    bunny_video_id: '',
    offline_audio_mp3_url: '',
    practical_dynamic_pt: 'Grave uma narrativa curta de 1 minuto mantendo distância de 15 a 20 cm do microfone e revise a clareza.',
    practical_dynamic_en: 'Record a 1-minute narrative keeping 15-20 cm mic distance and review clarity.',
    is_published: true,
    materials: [
      { id: 'mat2', title_pt: 'Guia-Qualidade-Audio-RV.pdf', title_en: 'Audio-Quality-Guide-RV.pdf', file_url: '#' }
    ]
  }
];

const INITIAL_QUESTIONS = [
  {
    id: 'q1',
    lesson_id: 'l2',
    student_name: 'Ana Maria (JOCUM)',
    question_text: 'Qual a melhor distância do celular ao gravar o relato oral na Aba 2 do aplicativo?',
    created_at: 'Há 2 horas',
    answers: [
      {
        id: 'a1',
        teacher_name: 'Dr. Roberto Mendes',
        answer_text: 'Mantenha o aparelho entre 15 e 20 cm da boca do relator, levemente inclinado para evitar ruídos de sopro.'
      }
    ]
  }
];

const INITIAL_USERS = [
  { id: 'u1', full_name: 'Lucas Silva', email: 'lucas@jocum.org', ywam_base: 'JOCUM Recife', role: 'student' },
  { id: 'u2', full_name: 'Dr. Roberto Mendes', email: 'roberto@shema.org', ywam_base: 'SHEMA Global', role: 'teacher' }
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
    image_url: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&q=80&w=600',
    external_url: SHEMA_INSTAGRAM_URL,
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
    image_url: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=600',
    external_url: SHEMA_INSTAGRAM_URL,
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
    image_url: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&q=80&w=600',
    external_url: SHEMA_APP_ANDROID_URL,
    is_published: true
  }
];

const getNewsBadgeClass = (color) => {
  if (color === 'azul') return 'bg-[#89AAA3] text-[#3F3E20]';
  if (color === 'verde') return 'bg-[#777D45] text-white';
  return 'bg-[#BE4A01] text-white';
};

// ============================================================================
// 6. COMPONENTE PRINCIPAL DE CONTEÚDO
// ============================================================================
function AppContent() {
  // Idioma & Navegação principal
  const [lang, setLang] = useState('pt');
  const [activeView, setActiveView] = useState('landing'); // 'landing' | 'lms' | 'admin'
  const [toast, setToast] = useState(null);

  // Sessão e Autenticação Supabase
  const [isConnectedLive, setIsConnectedLive] = useState(false);
  const [isVerifyingAuth, setIsVerifyingAuth] = useState(false);
  const [sessionToken, setSessionToken] = useState(() => safeStorage.get('rv_token') || '');
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = safeStorage.get('rv_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'signup'
  const [authLoading, setAuthLoading] = useState(false);
  const [authForm, setAuthForm] = useState({
    full_name: '',
    email: '',
    password: '',
    ywam_base: ''
  });

  // Painel Admin (Módulos, Aulas, PDFs, Notícias e Usuários)
  const [adminTab, setAdminTab] = useState('modules'); // 'modules' | 'news' | 'users'
  const [adminSelectedModuleId, setAdminSelectedModuleId] = useState(null);
  const [adminModuleSubTab, setAdminModuleSubTab] = useState('lessons'); // 'lessons' | 'info'
  const [isCreatingModule, setIsCreatingModule] = useState(false);
  const [moduleForm, setModuleForm] = useState({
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
  const [showLessonForm, setShowLessonForm] = useState(false);
  const [editingLessonId, setEditingLessonId] = useState(null);
  const [newLessonForm, setNewLessonForm] = useState({
    module_id: 'm1',
    order_index: 1,
    title_pt: '',
    title_en: '',
    summary_pt: '',
    summary_en: '',
    bunny_video_id: '',
    offline_audio_mp3_url: '',
    practical_dynamic_pt: '',
    practical_dynamic_en: '',
    is_published: true
  });
  const [materialsLessonId, setMaterialsLessonId] = useState(null);
  const [materialForm, setMaterialForm] = useState({ title_pt: '', title_en: '', file_url: '' });
  const [confirmModal, setConfirmModal] = useState(null);
  const [savingAdmin, setSavingAdmin] = useState(false);
  const [usersList, setUsersList] = useState(INITIAL_USERS);
  const [userSearch, setUserSearch] = useState('');

  // Notícias gerenciáveis (Landing Page & Painel Admin)
  const [newsList, setNewsList] = useState(INITIAL_NEWS);
  const [showNewsForm, setShowNewsForm] = useState(false);
  const [editingNewsId, setEditingNewsId] = useState(null);
  const [newsForm, setNewsForm] = useState({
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

  // LMS (Módulos, Aulas, Progresso por Módulo, Cordel, Q&A)
  const [lmsScreen, setLmsScreen] = useState('dashboard'); // 'dashboard' | 'classroom'
  const [modules, setModules] = useState(INITIAL_MODULES);
  const [lessons, setLessons] = useState(INITIAL_LESSONS);
  const [selectedModuleId, setSelectedModuleId] = useState('m1');
  const [selectedLessonId, setSelectedLessonId] = useState('l1');
  const [completedLessons, setCompletedLessons] = useState([]);
  const [completedDynamics, setCompletedDynamics] = useState([]);
  const [lessonTab, setLessonTab] = useState('qa'); // 'qa' | 'dynamics' | 'materials'
  const [isPlayingCordel, setIsPlayingCordel] = useState(false);
  const [showCordelLyrics, setShowCordelLyrics] = useState(false);
  const [questions, setQuestions] = useState(INITIAL_QUESTIONS);
  const [newQuestionText, setNewQuestionText] = useState('');
  const [replyTexts, setReplyTexts] = useState({});

  // Ofertas / Doações
  const [donationAmount, setDonationAmount] = useState(100);
  const [donationMethod, setDonationMethod] = useState('PIX');
  const [donationName, setDonationName] = useState('');
  const [donationEmail, setDonationEmail] = useState('');
  const [donationStatus, setDonationStatus] = useState(null);

  const t = TRANSLATIONS[lang] || TRANSLATIONS.pt;

  const notify = useCallback((message, type = 'success') => {
    setToast({ message, type });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(timer);
  }, [toast]);

  // Carrega fontes oficiais SHEMA de forma segura (sem quebrar se já estiverem carregadas)
  useEffect(() => {
    try {
      const id = 'shema-google-fonts';
      if (!document.getElementById(id)) {
        const link = document.createElement('link');
        link.id = id;
        link.rel = 'stylesheet';
        link.href =
          'https://fonts.googleapis.com/css2?family=Merriweather:ital,wght@0,300;0,400;0,700;1,400&family=Montserrat+Alternates:wght@600;700;800&family=Montserrat:wght@400;500;600;700;800&family=Playfair+Display:ital,wght@0,600;1,600&display=swap';
        document.head.appendChild(link);
      }
    } catch {
      // Ignora caso o ambiente bloqueie manipulação do head
    }
  }, []);

  // Reseta estado do player de cordel ao mudar de módulo
  useEffect(() => {
    setIsPlayingCordel(false);
    setShowCordelLyrics(false);
  }, [selectedModuleId]);

  // --------------------------------------------------------------------------
  // SINCRONIZAÇÃO DE PERFIL & DADOS COM SUPABASE
  // --------------------------------------------------------------------------
  const fetchOrCreateProfile = useCallback(
    async (authUser, token) => {
      if (!authUser?.id || !token) return null;
      const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
      const headers = buildHeaders(token, { 'Content-Type': 'application/json' });

      const fallbackProfile = {
        id: authUser.id,
        full_name: authUser.user_metadata?.full_name || authUser.email?.split('@')[0] || 'Missionário',
        email: authUser.email || '',
        ywam_base: authUser.user_metadata?.ywam_base || '',
        role: 'student',
        preferred_language: authUser.user_metadata?.preferred_language || lang
      };

      try {
        const profRes = await fetch(`${cleanUrl}/rest/v1/profiles?id=eq.${authUser.id}&select=*`, { headers });
        if (!profRes.ok) {
          const errBody = await profRes.json().catch(() => ({}));
          if (profRes.status === 403) {
            notify(
              `Aviso ao ler tabela profiles (403): ${errBody.message || 'permission denied'}. Execute supabase_fix_permissions.sql no Supabase.`,
              'error'
            );
          }
          return fallbackProfile;
        }

        const rows = await profRes.json();
        if (Array.isArray(rows) && rows.length > 0) {
          return rows[0];
        }

        // Perfil ausente (ex.: apagado manualmente no Table Editor) — recria com role 'student'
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
        }
        return fallbackProfile;
      } catch (err) {
        console.error('Erro ao ler perfil:', err);
        return fallbackProfile;
      }
    },
    [lang, notify]
  );

  const fetchSupabaseData = useCallback(
    async (token = '') => {
      const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
      const headers = buildHeaders(token);

      try {
        // 1. Módulos (públicos para visitantes; rascunhos também retornam para Admin autenticado)
        const modRes = await fetch(`${cleanUrl}/rest/v1/modules?select=*&order=order_index.asc`, { headers });
        if (modRes.ok) {
          const modData = await modRes.json();
          if (Array.isArray(modData) && modData.length > 0) {
            setModules(modData);
            setSelectedModuleId((prev) => (modData.some((m) => m.id === prev) ? prev : modData[0].id));
            setNewLessonForm((prev) =>
              modData.some((m) => m.id === prev.module_id) ? prev : { ...prev, module_id: modData[0].id }
            );
          }
          setIsConnectedLive(true);
        }

        // 1.1. Notícias públicas (rascunhos também retornam para Admin autenticado)
        try {
          const newsRes = await fetch(
            `${cleanUrl}/rest/v1/news?select=*&order=order_index.asc,created_at.desc`,
            { headers }
          );
          if (newsRes.ok) {
            const newsData = await newsRes.json();
            if (Array.isArray(newsData)) {
              setNewsList(newsData);
            }
          }
        } catch {
          // Mantém notícias iniciais enquanto a tabela public.news não estiver criada
        }

        // 2. Se houver usuário logado, valida sessão, sincroniza cargo (role), aulas, progresso e Q&A
        if (token) {
          const userRes = await fetch(`${cleanUrl}/auth/v1/user`, { headers });
          if (userRes.status === 401 || userRes.status === 403) {
            safeStorage.remove('rv_token');
            safeStorage.remove('rv_user');
            setSessionToken('');
            setCurrentUser(null);
            setActiveView('landing');
            setLmsScreen('dashboard');
            return;
          }

          let activeProfile = null;
          if (userRes.ok) {
            const authUser = await userRes.json();
            if (authUser?.id) {
              activeProfile = await fetchOrCreateProfile(authUser, token);
              if (activeProfile) {
                setCurrentUser(activeProfile);
                safeStorage.set('rv_user', JSON.stringify(activeProfile));
              }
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
              setSelectedLessonId((prev) => (lesData.some((l) => l.id === prev) ? prev : lesData[0]?.id || ''));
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
                setCompletedLessons(progData.filter((p) => p.status === 'completed').map((p) => p.lesson_id));
                setCompletedDynamics(progData.filter((p) => p.dynamic_completed).map((p) => p.lesson_id));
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
                  created_at: q.created_at ? new Date(q.created_at).toLocaleDateString('pt-BR') : '',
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
            const allUsersRes = await fetch(`${cleanUrl}/rest/v1/profiles?select=*&order=created_at.desc`, {
              headers
            });
            if (allUsersRes.ok) {
              const allUsers = await allUsersRes.json();
              if (Array.isArray(allUsers)) {
                setUsersList(allUsers);
              }
            }
          }
        }
      } catch (err) {
        console.warn('Supabase indisponível neste ambiente, operando em modo demonstração local:', err?.message);
      } finally {
        setIsVerifyingAuth(false);
      }
    },
    [fetchOrCreateProfile]
  );

  // Inicialização: trata retorno de confirmação de e-mail (#access_token=...) e carrega dados
  useEffect(() => {
    let tokenToUse = safeStorage.get('rv_token') || '';
    try {
      const hash = window.location.hash || '';
      if (hash.includes('access_token=')) {
        const params = new URLSearchParams(hash.replace(/^#/, ''));
        const accessToken = params.get('access_token');
        if (accessToken) {
          tokenToUse = accessToken;
          safeStorage.set('rv_token', accessToken);
          setSessionToken(accessToken);
          setIsVerifyingAuth(true);
          setActiveView('lms');
          setLmsScreen('dashboard');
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

    fetchSupabaseData(tokenToUse);
  }, [fetchSupabaseData, notify]);

  // Atualiza automaticamente o perfil/permissão ao voltar para a aba do navegador
  useEffect(() => {
    const handleFocus = () => {
      if (sessionToken) {
        fetchSupabaseData(sessionToken);
      }
    };
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [sessionToken, fetchSupabaseData]);

  // --------------------------------------------------------------------------
  // AUTENTICAÇÃO (LOGIN / CADASTRO / LOGOUT)
  // --------------------------------------------------------------------------
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthLoading(true);
    const cleanUrl = SUPABASE_URL.replace(/\/$/, '');

    try {
      if (authMode === 'signup') {
        let redirectTo = '';
        try {
          redirectTo = window.location.origin;
        } catch {
          redirectTo = '';
        }

        const res = await fetch(
          `${cleanUrl}/auth/v1/signup${redirectTo ? `?redirect_to=${encodeURIComponent(redirectTo)}` : ''}`,
          {
            method: 'POST',
            headers: buildHeaders('', { 'Content-Type': 'application/json' }),
            body: JSON.stringify({
              email: authForm.email.trim(),
              password: authForm.password,
              data: {
                full_name: authForm.full_name.trim(),
                ywam_base: authForm.ywam_base.trim(),
                preferred_language: lang
              }
            })
          }
        );

        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(getFriendlyAuthError(data.msg || data.error_description || data.message, lang));
        }

        if (data.access_token) {
          safeStorage.set('rv_token', data.access_token);
          setSessionToken(data.access_token);
          const profile = await fetchOrCreateProfile(data.user, data.access_token);
          setCurrentUser(profile);
          safeStorage.set('rv_user', JSON.stringify(profile));
          setShowAuthModal(false);
          setActiveView('lms');
          setLmsScreen('dashboard');
          fetchSupabaseData(data.access_token);
          notify(lang === 'pt' ? 'Conta criada! Você entrou como Estudante.' : 'Account created! Signed in as Student.');
        } else {
          setShowAuthModal(false);
          notify(
            lang === 'pt'
              ? 'Cadastro criado! Verifique seu e-mail para confirmar a conta e depois faça login.'
              : 'Account created! Please check your email to confirm and then sign in.'
          );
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
        setActiveView('lms');
        setLmsScreen('dashboard');
        fetchSupabaseData(data.access_token);
        notify(lang === 'pt' ? `Bem-vindo(a), ${profile.full_name}!` : `Welcome, ${profile.full_name}!`);
      }
    } catch (err) {
      notify(err.message, 'error');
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
    if (isConnectedLive) {
      setCompletedLessons([]);
      setCompletedDynamics([]);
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

    setActiveView('lms');
    if (moduleId) {
      setSelectedModuleId(moduleId);
      const firstLesson = lessons
        .filter((l) => l.module_id === moduleId && (currentUser.role === 'admin' || l.is_published !== false))
        .sort((a, b) => (a.order_index || 0) - (b.order_index || 0))[0];
      setSelectedLessonId(firstLesson ? firstLesson.id : '');
      setLessonTab('qa');
      setLmsScreen('classroom');
    } else {
      setLmsScreen('dashboard');
    }
  };

  // --------------------------------------------------------------------------
  // PROGRESSO POR MÓDULO (PERSISTIDO EM `user_progress`)
  // --------------------------------------------------------------------------
  const syncProgressToSupabase = async (lessonId, isCompleted, isDynamicDone) => {
    if (!sessionToken || !isUuid(lessonId) || !isUuid(currentUser?.id)) return true;
    try {
      const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
      const res = await fetch(`${cleanUrl}/rest/v1/user_progress?on_conflict=user_id,lesson_id`, {
        method: 'POST',
        headers: buildHeaders(sessionToken, {
          'Content-Type': 'application/json',
          Prefer: 'resolution=merge-duplicates,return=minimal'
        }),
        body: JSON.stringify({
          user_id: currentUser.id,
          lesson_id: lessonId,
          status: isCompleted ? 'completed' : 'unlocked',
          dynamic_completed: isDynamicDone,
          completed_at: isCompleted ? new Date().toISOString() : null,
          updated_at: new Date().toISOString()
        })
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || 'Erro ao salvar progresso no banco.');
      }
      return true;
    } catch (err) {
      notify(err.message, 'error');
      return false;
    }
  };

  const handleToggleLessonComplete = async (lessonId) => {
    if (!lessonId) return;
    const nextCompleted = !completedLessons.includes(lessonId);
    const isDynamicDone = completedDynamics.includes(lessonId);
    const ok = await syncProgressToSupabase(lessonId, nextCompleted, isDynamicDone);
    if (!ok) return;

    setCompletedLessons((prev) =>
      nextCompleted ? [...prev, lessonId] : prev.filter((id) => id !== lessonId)
    );
    notify(
      nextCompleted
        ? lang === 'pt'
          ? 'Aula concluída! Progresso deste módulo atualizado.'
          : 'Lesson completed! Module progress updated.'
        : lang === 'pt'
        ? 'Aula desmarcada como concluída.'
        : 'Lesson unmarked.'
    );
  };

  const handleToggleDynamicComplete = async (lessonId) => {
    if (!lessonId) return;
    const nextDynamic = !completedDynamics.includes(lessonId);
    const isCompleted = completedLessons.includes(lessonId);
    const ok = await syncProgressToSupabase(lessonId, isCompleted, nextDynamic);
    if (!ok) return;

    setCompletedDynamics((prev) =>
      nextDynamic ? [...prev, lessonId] : prev.filter((id) => id !== lessonId)
    );
    notify(
      nextDynamic
        ? lang === 'pt'
          ? 'Dinâmica prática salva no seu progresso!'
          : 'Practical exercise saved!'
        : lang === 'pt'
        ? 'Dinâmica desmarcada.'
        : 'Practical exercise unmarked.'
    );
  };

  // --------------------------------------------------------------------------
  // FÓRUM Q&A POR AULA
  // --------------------------------------------------------------------------
  const handlePostQuestion = async () => {
    const activeLessonId = currentLesson?.id;
    if (!newQuestionText.trim() || !currentUser || !activeLessonId) return;

    const tempQuestion = {
      id: `q-${Date.now()}`,
      lesson_id: activeLessonId,
      student_name: `${currentUser.full_name}${currentUser.ywam_base ? ` (${currentUser.ywam_base})` : ''}`,
      question_text: newQuestionText.trim(),
      created_at: lang === 'pt' ? 'Agora mesmo' : 'Just now',
      answers: []
    };

    if (sessionToken && isUuid(activeLessonId) && isUuid(currentUser.id)) {
      try {
        const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
        const res = await fetch(`${cleanUrl}/rest/v1/lesson_questions`, {
          method: 'POST',
          headers: buildHeaders(sessionToken, {
            'Content-Type': 'application/json',
            Prefer: 'return=representation'
          }),
          body: JSON.stringify({
            lesson_id: activeLessonId,
            student_id: currentUser.id,
            question_text: newQuestionText.trim()
          })
        });
        if (res.ok) {
          const data = await res.json();
          if (data?.[0]?.id) tempQuestion.id = data[0].id;
        }
      } catch (err) {
        console.error(err);
      }
    }

    setQuestions((prev) => [tempQuestion, ...prev]);
    setNewQuestionText('');
    notify(lang === 'pt' ? 'Dúvida enviada aos Instrutores OBT!' : 'Question sent to OBT Instructors!');
  };

  const handlePostAnswer = async (questionId) => {
    const answerText = (replyTexts[questionId] || '').trim();
    if (!answerText || !currentUser) return;
    if (currentUser.role !== 'teacher' && currentUser.role !== 'admin') return;

    const newAnswer = {
      id: `a-${Date.now()}`,
      teacher_name: currentUser.full_name,
      answer_text: answerText
    };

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
          throw new Error(err.message || 'Erro ao enviar resposta.');
        }
        const data = await res.json();
        if (data?.[0]?.id) newAnswer.id = data[0].id;
      } catch (err) {
        notify(err.message, 'error');
        return;
      }
    }

    setQuestions((prev) =>
      prev.map((q) => (q.id === questionId ? { ...q, answers: [...q.answers, newAnswer] } : q))
    );
    setReplyTexts((prev) => ({ ...prev, [questionId]: '' }));
    notify('Resposta oficial publicada!');
  };

  // --------------------------------------------------------------------------
  // GESTÃO ADMIN: MÓDULOS, AULAS, PDFs E USUÁRIOS
  // --------------------------------------------------------------------------
  const openAdminModule = (mod, subTab = 'lessons') => {
    setIsCreatingModule(false);
    setAdminSelectedModuleId(mod.id);
    setAdminModuleSubTab(subTab);
    setShowLessonForm(false);
    setEditingLessonId(null);
    setMaterialsLessonId(null);
    setModuleForm({
      order_index: mod.order_index,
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

  const openCreateModule = () => {
    const maxOrder = modules.reduce((max, m) => Math.max(max, Number(m.order_index) || 0), 0);
    setAdminSelectedModuleId(null);
    setIsCreatingModule(true);
    setShowLessonForm(false);
    setEditingLessonId(null);
    setModuleForm({
      order_index: maxOrder + 1,
      title_pt: '',
      title_en: '',
      description_pt: '',
      description_en: '',
      cordel_audio_url: '',
      cordel_lyrics_pt: '',
      cordel_lyrics_en: '',
      is_published: true
    });
  };

  const handleSaveModule = async (e) => {
    e.preventDefault();
    if (!moduleForm.title_pt.trim() || currentUser?.role !== 'admin') return;
    setSavingAdmin(true);

    const payload = {
      order_index: Number(moduleForm.order_index),
      title_pt: moduleForm.title_pt.trim(),
      title_en: moduleForm.title_en.trim() || moduleForm.title_pt.trim(),
      description_pt: moduleForm.description_pt.trim(),
      description_en: moduleForm.description_en.trim() || moduleForm.description_pt.trim(),
      cordel_audio_url: moduleForm.cordel_audio_url.trim(),
      cordel_lyrics_pt: moduleForm.cordel_lyrics_pt,
      cordel_lyrics_en: moduleForm.cordel_lyrics_en,
      is_published: Boolean(moduleForm.is_published)
    };

    try {
      if (isCreatingModule) {
        let createdModule = { id: `m-${Date.now()}`, ...payload };
        if (sessionToken && isUuid(currentUser.id)) {
          const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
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
            throw new Error(
              err.code === '23505'
                ? 'Já existe um módulo com este número de ordem.'
                : err.message || 'Erro ao criar o módulo no Supabase.'
            );
          }
          const data = await res.json();
          if (data?.[0]) createdModule = data[0];
        }

        setModules((prev) => [...prev, createdModule].sort((a, b) => a.order_index - b.order_index));
        openAdminModule(createdModule, 'lessons');
        notify('Novo módulo criado com sucesso!');
      } else if (adminSelectedModuleId) {
        if (sessionToken && isUuid(adminSelectedModuleId)) {
          const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
          const res = await fetch(`${cleanUrl}/rest/v1/modules?id=eq.${adminSelectedModuleId}`, {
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
              err.code === '23505'
                ? 'Já existe outro módulo com este número de ordem.'
                : err.message || 'Erro ao atualizar o módulo.'
            );
          }
        }

        setModules((prev) =>
          prev
            .map((m) => (m.id === adminSelectedModuleId ? { ...m, ...payload } : m))
            .sort((a, b) => a.order_index - b.order_index)
        );
        notify('Dados do módulo atualizados!');
      }
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSavingAdmin(false);
    }
  };

  const handleToggleModulePublish = async (mod) => {
    if (currentUser?.role !== 'admin') return;
    const nextPublished = mod.is_published === false;

    if (sessionToken && isUuid(mod.id)) {
      try {
        const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
        const res = await fetch(`${cleanUrl}/rest/v1/modules?id=eq.${mod.id}`, {
          method: 'PATCH',
          headers: buildHeaders(sessionToken, {
            'Content-Type': 'application/json',
            Prefer: 'return=minimal'
          }),
          body: JSON.stringify({ is_published: nextPublished })
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.message || 'Erro ao alterar visibilidade do módulo.');
        }
      } catch (err) {
        notify(err.message, 'error');
        return;
      }
    }

    setModules((prev) => prev.map((m) => (m.id === mod.id ? { ...m, is_published: nextPublished } : m)));
    if (adminSelectedModuleId === mod.id) {
      setModuleForm((prev) => ({ ...prev, is_published: nextPublished }));
    }
    notify(nextPublished ? 'Módulo publicado para os alunos!' : 'Módulo movido para rascunho.');
  };

  const handleDeleteModule = (mod) => {
    setConfirmModal({
      title: `Excluir Módulo ${String(mod.order_index).padStart(2, '0')}`,
      message: `Deseja realmente excluir "${mod.title_pt}" e todas as aulas vinculadas? Esta ação não pode ser desfeita.`,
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

        const remaining = modules.filter((m) => m.id !== mod.id);
        setModules(remaining);
        setLessons((prev) => prev.filter((l) => l.module_id !== mod.id));
        if (adminSelectedModuleId === mod.id) setAdminSelectedModuleId(null);
        if (selectedModuleId === mod.id && remaining[0]) setSelectedModuleId(remaining[0].id);
        setConfirmModal(null);
        notify('Módulo excluído com sucesso.');
      }
    });
  };

  const openCreateLessonInModule = (modId) => {
    const modLessons = lessons.filter((l) => l.module_id === modId);
    const maxOrder = modLessons.reduce((max, l) => Math.max(max, Number(l.order_index) || 0), 0);
    setEditingLessonId(null);
    setNewLessonForm({
      module_id: modId,
      order_index: maxOrder + 1,
      title_pt: '',
      title_en: '',
      summary_pt: '',
      summary_en: '',
      bunny_video_id: '',
      offline_audio_mp3_url: '',
      practical_dynamic_pt: '',
      practical_dynamic_en: '',
      is_published: true
    });
    setShowLessonForm(true);
  };

  const openEditLesson = (lesson) => {
    setEditingLessonId(lesson.id);
    setNewLessonForm({
      module_id: lesson.module_id,
      order_index: lesson.order_index || 1,
      title_pt: lesson.title_pt || '',
      title_en: lesson.title_en || '',
      summary_pt: lesson.summary_pt || '',
      summary_en: lesson.summary_en || '',
      bunny_video_id: lesson.bunny_video_id || '',
      offline_audio_mp3_url: lesson.offline_audio_mp3_url || '',
      practical_dynamic_pt: lesson.practical_dynamic_pt || '',
      practical_dynamic_en: lesson.practical_dynamic_en || '',
      is_published: lesson.is_published !== false
    });
    setShowLessonForm(true);
  };

  const handleSaveLesson = async (e) => {
    e.preventDefault();
    if (!newLessonForm.title_pt.trim() || currentUser?.role !== 'admin') return;
    setSavingAdmin(true);

    const targetModuleId = adminSelectedModuleId || newLessonForm.module_id;
    const payload = {
      module_id: targetModuleId,
      order_index: Number(newLessonForm.order_index),
      title_pt: newLessonForm.title_pt.trim(),
      title_en: newLessonForm.title_en.trim() || newLessonForm.title_pt.trim(),
      summary_pt: newLessonForm.summary_pt.trim(),
      summary_en: newLessonForm.summary_en.trim() || newLessonForm.summary_pt.trim(),
      bunny_video_id: extractYouTubeId(newLessonForm.bunny_video_id),
      offline_audio_mp3_url: newLessonForm.offline_audio_mp3_url.trim(),
      practical_dynamic_pt: newLessonForm.practical_dynamic_pt.trim(),
      practical_dynamic_en: newLessonForm.practical_dynamic_en.trim() || newLessonForm.practical_dynamic_pt.trim(),
      is_published: Boolean(newLessonForm.is_published)
    };

    try {
      if (editingLessonId) {
        if (sessionToken && isUuid(editingLessonId)) {
          const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
          const res = await fetch(`${cleanUrl}/rest/v1/lessons?id=eq.${editingLessonId}`, {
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
              err.code === '23505'
                ? 'Já existe outra aula com este número de ordem neste módulo.'
                : err.message || 'Erro ao atualizar a aula.'
            );
          }
        }

        setLessons((prev) =>
          prev
            .map((l) => (l.id === editingLessonId ? { ...l, ...payload } : l))
            .sort((a, b) => a.order_index - b.order_index)
        );
        notify('Aula atualizada com sucesso!');
      } else {
        let createdLesson = { id: `l-${Date.now()}`, ...payload, materials: [] };
        if (sessionToken && isUuid(targetModuleId)) {
          const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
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
            throw new Error(
              err.code === '23505'
                ? 'Já existe uma aula com este número de ordem neste módulo.'
                : err.message || 'Erro ao publicar a aula.'
            );
          }
          const data = await res.json();
          if (data?.[0]) createdLesson = { ...data[0], materials: [] };
        }

        setLessons((prev) => [...prev, createdLesson].sort((a, b) => a.order_index - b.order_index));
        notify('Nova aula publicada neste módulo!');
      }

      setShowLessonForm(false);
      setEditingLessonId(null);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSavingAdmin(false);
    }
  };

  const handleToggleLessonPublish = async (lesson) => {
    if (currentUser?.role !== 'admin') return;
    const nextPublished = lesson.is_published === false;

    if (sessionToken && isUuid(lesson.id)) {
      try {
        const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
        const res = await fetch(`${cleanUrl}/rest/v1/lessons?id=eq.${lesson.id}`, {
          method: 'PATCH',
          headers: buildHeaders(sessionToken, {
            'Content-Type': 'application/json',
            Prefer: 'return=minimal'
          }),
          body: JSON.stringify({ is_published: nextPublished })
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.message || 'Erro ao alterar visibilidade da aula.');
        }
      } catch (err) {
        notify(err.message, 'error');
        return;
      }
    }

    setLessons((prev) => prev.map((l) => (l.id === lesson.id ? { ...l, is_published: nextPublished } : l)));
    notify(nextPublished ? 'Aula publicada!' : 'Aula ocultada (rascunho).');
  };

  const handleDeleteLesson = (lesson) => {
    setConfirmModal({
      title: 'Excluir Aula',
      message: `Deseja excluir a aula "${lesson.title_pt}"? O progresso e as dúvidas desta aula serão removidos.`,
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
        setCompletedLessons((prev) => prev.filter((id) => id !== lesson.id));
        setCompletedDynamics((prev) => prev.filter((id) => id !== lesson.id));
        if (selectedLessonId === lesson.id) setSelectedLessonId('');
        setConfirmModal(null);
        notify('Aula excluída com sucesso.');
      }
    });
  };

  const handleAddMaterial = async (e, lessonId) => {
    e.preventDefault();
    if (!materialForm.title_pt.trim() || !materialForm.file_url.trim()) return;

    const payload = {
      lesson_id: lessonId,
      title_pt: materialForm.title_pt.trim(),
      title_en: materialForm.title_en.trim() || materialForm.title_pt.trim(),
      file_url: materialForm.file_url.trim(),
      file_type: 'PDF'
    };

    let createdMat = { id: `mat-${Date.now()}`, ...payload };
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
          throw new Error(err.message || 'Erro ao adicionar material PDF.');
        }
        const data = await res.json();
        if (data?.[0]) createdMat = data[0];
      } catch (err) {
        notify(err.message, 'error');
        return;
      }
    }

    setLessons((prev) =>
      prev.map((l) => (l.id === lessonId ? { ...l, materials: [...(l.materials || []), createdMat] } : l))
    );
    setMaterialForm({ title_pt: '', title_en: '', file_url: '' });
    notify('Material PDF adicionado à aula!');
  };

  const handleDeleteMaterial = async (lessonId, materialId) => {
    if (sessionToken && isUuid(materialId)) {
      try {
        const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
        const res = await fetch(`${cleanUrl}/rest/v1/lesson_materials?id=eq.${materialId}`, {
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
        l.id === lessonId ? { ...l, materials: (l.materials || []).filter((m) => m.id !== materialId) } : l
      )
    );
    notify('Material PDF removido.');
  };

  const handleUpdateUserRole = async (userId, newRole) => {
    if (currentUser?.role !== 'admin') return;

    if (sessionToken && isUuid(userId)) {
      try {
        const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
        const res = await fetch(`${cleanUrl}/rest/v1/profiles?id=eq.${userId}`, {
          method: 'PATCH',
          headers: buildHeaders(sessionToken, {
            'Content-Type': 'application/json',
            Prefer: 'return=minimal'
          }),
          body: JSON.stringify({ role: newRole, updated_at: new Date().toISOString() })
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

    setUsersList((prev) => prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u)));
    if (currentUser?.id === userId) {
      const updated = { ...currentUser, role: newRole };
      setCurrentUser(updated);
      safeStorage.set('rv_user', JSON.stringify(updated));
    }
    notify(`Nível de acesso atualizado para ${getRoleLabel(newRole, lang)}!`);
  };

  // --------------------------------------------------------------------------
  // GESTÃO ADMIN: NOTÍCIAS (TABELA `public.news`)
  // --------------------------------------------------------------------------
  const openCreateNews = () => {
    const maxOrder = newsList.reduce((max, n) => Math.max(max, Number(n.order_index) || 0), 0);
    setEditingNewsId(null);
    setNewsForm({
      order_index: maxOrder + 1,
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
    setEditingNewsId(item.id);
    setNewsForm({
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
    if (!newsForm.title_pt.trim() || currentUser?.role !== 'admin') return;
    setSavingAdmin(true);

    const payload = {
      order_index: Number(newsForm.order_index) || 1,
      title_pt: newsForm.title_pt.trim(),
      title_en: newsForm.title_en.trim() || newsForm.title_pt.trim(),
      summary_pt: newsForm.summary_pt.trim(),
      summary_en: newsForm.summary_en.trim() || newsForm.summary_pt.trim(),
      category_pt: newsForm.category_pt.trim() || 'Notícia',
      category_en: newsForm.category_en.trim() || newsForm.category_pt.trim() || 'News',
      badge_color: newsForm.badge_color || 'telha',
      image_url: newsForm.image_url.trim(),
      external_url: newsForm.external_url.trim(),
      is_published: Boolean(newsForm.is_published)
    };

    try {
      if (editingNewsId) {
        if (sessionToken && isUuid(editingNewsId)) {
          const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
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
              res.status === 404 || err.code === 'PGRST205'
                ? 'Tabela "news" não encontrada no Supabase. Execute o script supabase_update_news.sql.'
                : err.message || 'Erro ao atualizar a notícia.'
            );
          }
        }

        setNewsList((prev) =>
          prev
            .map((n) => (n.id === editingNewsId ? { ...n, ...payload } : n))
            .sort((a, b) => (Number(a.order_index) || 0) - (Number(b.order_index) || 0))
        );
        notify('Notícia atualizada com sucesso!');
      } else {
        let createdItem = { id: `n-${Date.now()}`, ...payload };
        if (sessionToken && isUuid(currentUser.id)) {
          const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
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
              res.status === 404 || err.code === 'PGRST205'
                ? 'Tabela "news" não encontrada no Supabase. Execute o script supabase_update_news.sql.'
                : err.message || 'Erro ao publicar a notícia.'
            );
          }
          const data = await res.json();
          if (data?.[0]) createdItem = data[0];
        }

        setNewsList((prev) =>
          [...prev, createdItem].sort((a, b) => (Number(a.order_index) || 0) - (Number(b.order_index) || 0))
        );
        notify('Nova notícia publicada!');
      }

      setShowNewsForm(false);
      setEditingNewsId(null);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSavingAdmin(false);
    }
  };

  const handleToggleNewsPublish = async (item) => {
    if (currentUser?.role !== 'admin') return;
    const nextPublished = item.is_published === false;

    if (sessionToken && isUuid(item.id)) {
      try {
        const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
        const res = await fetch(`${cleanUrl}/rest/v1/news?id=eq.${item.id}`, {
          method: 'PATCH',
          headers: buildHeaders(sessionToken, {
            'Content-Type': 'application/json',
            Prefer: 'return=minimal'
          }),
          body: JSON.stringify({ is_published: nextPublished })
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(
            res.status === 404 || err.code === 'PGRST205'
              ? 'Execute o script supabase_update_news.sql no Supabase para salvar alterações.'
              : err.message || 'Erro ao alterar visibilidade da notícia.'
          );
        }
      } catch (err) {
        notify(err.message, 'error');
        return;
      }
    }

    setNewsList((prev) => prev.map((n) => (n.id === item.id ? { ...n, is_published: nextPublished } : n)));
    notify(nextPublished ? 'Notícia publicada na página inicial!' : 'Notícia movida para rascunho.');
  };

  const handleDeleteNews = (item) => {
    setConfirmModal({
      title: 'Excluir Notícia',
      message: `Deseja realmente excluir "${item.title_pt}"? Esta ação não pode ser desfeita.`,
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
        if (editingNewsId === item.id) {
          setShowNewsForm(false);
          setEditingNewsId(null);
        }
        setConfirmModal(null);
        notify('Notícia excluída com sucesso.');
      }
    });
  };

  // --------------------------------------------------------------------------
  // OFERTAS / DOAÇÕES (sem alert())
  // --------------------------------------------------------------------------
  const handleConfirmDonation = async (e) => {
    e.preventDefault();
    const numericAmount = Number(donationAmount);
    if (!numericAmount || numericAmount <= 0) {
      notify(lang === 'pt' ? 'Informe um valor válido.' : 'Enter a valid amount.', 'error');
      return;
    }

    try {
      const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
      await fetch(`${cleanUrl}/rest/v1/donations`, {
        method: 'POST',
        headers: buildHeaders(sessionToken, {
          'Content-Type': 'application/json',
          Prefer: 'return=minimal'
        }),
        body: JSON.stringify({
          donor_name: donationName.trim() || null,
          donor_email: donationEmail.trim() || null,
          amount: numericAmount,
          currency: 'BRL',
          payment_method: donationMethod,
          status: 'pending'
        })
      });
    } catch {
      // Exibe confirmação local mesmo se o ambiente estiver offline
    }

    setDonationStatus({
      amount: numericAmount,
      method: donationMethod,
      pixKey: 'ofertas@shemaywam.org'
    });
    notify(lang === 'pt' ? 'Intenção de oferta registrada! Muito obrigado.' : 'Offering intent recorded! Thank you.');
  };

  const handleCopyPix = async (text) => {
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        notify('Chave PIX copiada!');
      } else {
        notify(`Chave PIX: ${text}`);
      }
    } catch {
      notify(`Chave PIX: ${text}`);
    }
  };

  // --------------------------------------------------------------------------
  // CÁLCULOS DERIVADOS (MEMOIZADOS)
  // --------------------------------------------------------------------------
  const isAdmin = currentUser?.role === 'admin';

  const visibleModules = useMemo(
    () => (isAdmin ? modules : modules.filter((m) => m.is_published !== false)),
    [modules, isAdmin]
  );

  const visibleLessons = useMemo(
    () => (isAdmin ? lessons : lessons.filter((l) => l.is_published !== false)),
    [lessons, isAdmin]
  );

  const visibleNews = useMemo(
    () =>
      (isAdmin ? newsList : newsList.filter((n) => n.is_published !== false))
        .slice()
        .sort((a, b) => (Number(a.order_index) || 0) - (Number(b.order_index) || 0)),
    [newsList, isAdmin]
  );

  const getModuleStats = useCallback(
    (moduleId) => {
      const modLessons = visibleLessons.filter((l) => l.module_id === moduleId);
      const total = modLessons.length;
      const completed = modLessons.filter((l) => completedLessons.includes(l.id)).length;
      const dynamicsCompleted = modLessons.filter((l) => completedDynamics.includes(l.id)).length;
      const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
      let status = 'not_started';
      if (total === 0) status = 'empty';
      else if (completed === total) status = 'completed';
      else if (completed > 0) status = 'in_progress';
      return { total, completed, dynamicsCompleted, percent, status };
    },
    [visibleLessons, completedLessons, completedDynamics]
  );

  const currentModule = useMemo(
    () => visibleModules.find((m) => m.id === selectedModuleId) || visibleModules[0] || null,
    [visibleModules, selectedModuleId]
  );

  const moduleLessons = useMemo(
    () =>
      visibleLessons
        .filter((l) => l.module_id === currentModule?.id)
        .sort((a, b) => (a.order_index || 0) - (b.order_index || 0)),
    [visibleLessons, currentModule]
  );

  const currentLesson = useMemo(
    () => moduleLessons.find((l) => l.id === selectedLessonId) || moduleLessons[0] || null,
    [moduleLessons, selectedLessonId]
  );

  const currentModuleStats = useMemo(
    () => getModuleStats(currentModule?.id),
    [getModuleStats, currentModule]
  );

  const currentLessonQuestions = useMemo(
    () => (currentLesson ? questions.filter((q) => q.lesson_id === currentLesson.id) : []),
    [questions, currentLesson]
  );

  const adminSelectedModule = useMemo(
    () => modules.find((m) => m.id === adminSelectedModuleId) || null,
    [modules, adminSelectedModuleId]
  );

  const adminSelectedModuleLessons = useMemo(
    () =>
      lessons
        .filter((l) => l.module_id === adminSelectedModuleId)
        .sort((a, b) => (a.order_index || 0) - (b.order_index || 0)),
    [lessons, adminSelectedModuleId]
  );

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return usersList;
    return usersList.filter(
      (u) =>
        (u.full_name || '').toLowerCase().includes(q) ||
        (u.email || '').toLowerCase().includes(q) ||
        (u.ywam_base || '').toLowerCase().includes(q)
    );
  }, [usersList, userSearch]);

  const currentVideoId = extractYouTubeId(currentLesson?.bunny_video_id);

  // Tela de carregamento durante verificação do link de confirmação de e-mail
  if (isVerifyingAuth) {
    return (
      <div className="min-h-screen bg-[#F6F5EB] flex items-center justify-center p-6">
        <div className="bg-white border border-[#C5C29F] rounded-2xl p-8 max-w-sm w-full text-center space-y-4 shadow-lg">
          <div className="w-14 h-14 mx-auto drop-shadow-sm">
            <ObtLogo />
          </div>
          <h2 className="font-bold text-[#3F3E20] text-sm">Validando seu acesso...</h2>
          <p className="text-xs text-[#3F3E20]/70">
            Estamos confirmando sua conta e carregando os módulos da OBT.
          </p>
          <div className="w-8 h-8 mx-auto border-4 border-[#C5C29F]/40 border-t-[#BE4A01] rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen bg-[#F6F5EB] text-[#0A0703] flex flex-col selection:bg-[#BE4A01] selection:text-white"
      style={{ fontFamily: "'Montserrat', sans-serif" }}
    >
      {/* ================================================================= */}
      {/* BARRA SUPERIOR — EXCLUSIVA PARA ADMINISTRADORES LOGADOS           */}
      {/* ================================================================= */}
      {isAdmin && (
        <div className="bg-[#3F3E20] text-[#F6F5EB] text-xs py-2 px-4 sticky top-0 z-50 shadow-md flex flex-wrap justify-between items-center border-b border-[#C5C29F]/40 gap-2">
          <div className="flex items-center space-x-2">
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-400" />
            <span className="font-extrabold uppercase tracking-wider text-[#C5C29F]">
              Modo Administrador — OBT (by SHEMA)
            </span>
          </div>

          <div className="flex items-center bg-black/30 p-1 rounded-lg border border-[#C5C29F]/20 space-x-1">
            <button
              onClick={() => setActiveView('landing')}
              className={`px-3 py-1 rounded-md font-semibold transition flex items-center space-x-1 ${
                activeView === 'landing' ? 'bg-[#BE4A01] text-white shadow' : 'text-[#C5C29F] hover:text-white'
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
              className={`px-3 py-1 rounded-md font-semibold transition flex items-center space-x-1 ${
                activeView === 'lms' ? 'bg-[#BE4A01] text-white shadow' : 'text-[#C5C29F] hover:text-white'
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>{t.view_lms}</span>
            </button>
            <button
              onClick={() => setActiveView('admin')}
              className={`px-3 py-1 rounded-md font-semibold transition flex items-center space-x-1 ${
                activeView === 'admin' ? 'bg-[#BE4A01] text-white shadow' : 'text-[#C5C29F] hover:text-white'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{t.view_admin}</span>
            </button>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* VISÃO 1: LANDING PAGE PÚBLICA                                     */}
      {/* ================================================================= */}
      {activeView === 'landing' && (
        <div className="flex-1 flex flex-col">
          {/* Header Institucional */}
          <header
            className={`border-b border-[#C5C29F]/40 bg-[#F6F5EB]/95 backdrop-blur sticky z-40 ${
              isAdmin ? 'top-[45px]' : 'top-0'
            }`}
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex justify-between items-center gap-4">
              <div className="flex items-center space-x-3">
                <div className="w-11 h-11 shrink-0 drop-shadow-sm">
                  <ObtLogo />
                </div>
                <div>
                  <div className="flex items-center space-x-1.5">
                    <span
                      className="text-2xl font-extrabold tracking-wide text-[#3F3E20] leading-none"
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
              </div>

              <nav className="hidden lg:flex space-x-7 text-xs font-bold uppercase tracking-wider text-[#3F3E20]/90">
                <a href="#sobre-shema" className="hover:text-[#BE4A01] transition">
                  {t.nav_shema}
                </a>
                <a href="#trilha" className="hover:text-[#BE4A01] transition">
                  {t.nav_trilha}
                </a>
                <a href="#instagram" className="hover:text-[#BE4A01] transition">
                  {t.nav_news}
                </a>
                <a href="#ofertar" className="hover:text-[#BE4A01] transition text-[#BE4A01] flex items-center">
                  <Heart className="w-3.5 h-3.5 mr-1 fill-[#BE4A01]" />
                  {t.nav_donate}
                </a>
              </nav>

              <div className="flex items-center space-x-2 sm:space-x-3">
                <div className="flex items-center bg-[#3F3E20]/10 rounded-lg p-1 border border-[#C5C29F]/60">
                  <button
                    onClick={() => setLang('pt')}
                    className={`px-2 py-0.5 rounded text-xs font-extrabold transition ${
                      lang === 'pt' ? 'bg-[#3F3E20] text-[#F6F5EB]' : 'text-[#3F3E20] hover:bg-[#C5C29F]/40'
                    }`}
                  >
                    PT
                  </button>
                  <button
                    onClick={() => setLang('en')}
                    className={`px-2 py-0.5 rounded text-xs font-extrabold transition ${
                      lang === 'en' ? 'bg-[#3F3E20] text-[#F6F5EB]' : 'text-[#3F3E20] hover:bg-[#C5C29F]/40'
                    }`}
                  >
                    EN
                  </button>
                </div>

                {currentUser ? (
                  <button
                    onClick={() => handleEnterTraining()}
                    className="bg-[#BE4A01] hover:bg-[#9E3B00] text-white px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition shadow-md flex items-center space-x-2"
                  >
                    <span>{t.btn_enter_platform}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      setAuthMode('login');
                      setShowAuthModal(true);
                    }}
                    className="bg-[#BE4A01] hover:bg-[#9E3B00] text-white px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition shadow-md flex items-center space-x-2"
                  >
                    <span>{t.btn_login}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </header>

          {/* Hero Section */}
          <section className="relative py-16 lg:py-24 bg-gradient-to-b from-[#F6F5EB] via-[#F6F5EB] to-[#C5C29F]/25">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
                <p
                  className="italic text-2xl sm:text-3xl text-[#BE4A01] font-semibold"
                  style={{ fontFamily: "'Playfair Display', serif" }}
                >
                  {t.hero_quote}
                </p>

                <div className="inline-flex items-center space-x-2 bg-[#C5C29F]/40 border border-[#C5C29F] text-[#3F3E20] px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider">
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
                  className="text-base sm:text-lg text-[#3F3E20]/80 max-w-2xl mx-auto lg:mx-0 leading-relaxed"
                  style={{ fontFamily: "'Merriweather', serif" }}
                >
                  {t.hero_subtitle}
                </p>

                <div className="pt-3 flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                  <button
                    onClick={() => handleEnterTraining()}
                    className="bg-[#BE4A01] hover:bg-[#9E3B00] text-white px-8 py-4 rounded-xl font-bold shadow-lg transition flex items-center justify-center space-x-2 text-sm sm:text-base"
                  >
                    <Play className="w-5 h-5" />
                    <span>{t.hero_cta_demo}</span>
                  </button>
                  <a
                    href="#ofertar"
                    className="bg-white hover:bg-[#C5C29F]/30 border border-[#C5C29F] text-[#3F3E20] px-8 py-4 rounded-xl font-bold transition flex items-center justify-center space-x-2 text-sm sm:text-base shadow-sm"
                  >
                    <Heart className="w-4 h-4 text-[#BE4A01]" />
                    <span>{t.hero_cta_donate}</span>
                  </a>
                </div>

                <div className="pt-6 grid grid-cols-3 gap-4 border-t border-[#C5C29F]/50 text-center lg:text-left">
                  <div>
                    <p className="text-2xl font-extrabold text-[#BE4A01]">{visibleModules.length}</p>
                    <p className="text-xs font-bold text-[#3F3E20]/70 mt-0.5">{t.stat_1}</p>
                  </div>
                  <div>
                    <p className="text-2xl font-extrabold text-[#777D45]">Cordel</p>
                    <p className="text-xs font-bold text-[#3F3E20]/70 mt-0.5">{t.stat_2}</p>
                  </div>
                  <div>
                    <p className="text-2xl font-extrabold text-[#3F3E20]">App SHEMA</p>
                    <p className="text-xs font-bold text-[#3F3E20]/70 mt-0.5">{t.stat_3}</p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="bg-white p-6 rounded-2xl shadow-xl border border-[#C5C29F]/60 space-y-4">
                  <div className="flex items-center justify-between border-b border-[#C5C29F]/40 pb-3 gap-2">
                    <div className="flex items-center space-x-2">
                      <Smartphone className="w-4 h-4 text-[#BE4A01] shrink-0" />
                      <span className="font-bold text-xs text-[#3F3E20] uppercase tracking-wider">
                        {t.app_card_title}
                      </span>
                    </div>
                    <span className="bg-[#777D45]/20 text-[#3F3E20] text-[10px] font-bold px-2 py-0.5 rounded shrink-0">
                      {t.app_badge}
                    </span>
                  </div>

                  <div className="p-4 bg-[#F6F5EB] rounded-xl border border-[#C5C29F]/40 space-y-3">
                    <div className="flex items-center justify-between text-xs font-bold text-[#3F3E20]">
                      <span>Abas 1 a 5: Gravação & Edição</span>
                      <span className="text-[#BE4A01] font-mono">Oral Collector</span>
                    </div>
                    <p
                      className="text-xs text-[#3F3E20]/80 leading-relaxed"
                      style={{ fontFamily: "'Merriweather', serif" }}
                    >
                      {t.app_desc}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                      <a
                        href={SHEMA_APP_ANDROID_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-[#3F3E20] hover:bg-[#BE4A01] text-[#F6F5EB] px-3 py-2.5 rounded-xl text-[11px] font-bold transition flex items-center justify-center space-x-2 shadow-sm"
                      >
                        <PlayStoreIcon className="w-4 h-4 shrink-0" />
                        <span>{t.app_download_android}</span>
                      </a>
                      <a
                        href={SHEMA_APP_IOS_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-white hover:bg-[#3F3E20] text-[#3F3E20] hover:text-[#F6F5EB] border border-[#3F3E20]/40 px-3 py-2.5 rounded-xl text-[11px] font-bold transition flex items-center justify-center space-x-2 shadow-sm"
                      >
                        <AppleStoreIcon className="w-4 h-4 shrink-0" />
                        <span>{t.app_download_ios}</span>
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
                      className="bg-[#BE4A01] hover:bg-[#9E3B00] text-white p-2.5 rounded-lg transition"
                      aria-label={t.btn_play_cordel}
                    >
                      <Play className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Sobre o SHEMA e Tripé */}
          <section id="sobre-shema" className="py-20 bg-[#F6F5EB]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-[#BE4A01] block mb-2">
                  {t.shema_tag}
                </span>
                <h2
                  className="text-3xl sm:text-4xl font-extrabold text-[#3F3E20] mb-4"
                  style={{ fontFamily: "'Montserrat Alternates', sans-serif" }}
                >
                  {t.shema_title}
                </h2>
                <p
                  className="text-[#3F3E20]/80 text-sm sm:text-base leading-relaxed mb-6"
                  style={{ fontFamily: "'Merriweather', serif" }}
                >
                  {t.shema_desc}
                </p>

                <div className="space-y-4">
                  <div className="p-4 bg-white rounded-xl border border-[#C5C29F]/60">
                    <h4 className="font-bold text-[#3F3E20] text-sm flex items-center">
                      <Mic className="w-4 h-4 mr-2 text-[#BE4A01]" />
                      {t.obt_model_title}
                    </h4>
                    <p
                      className="text-xs text-[#3F3E20]/75 mt-1"
                      style={{ fontFamily: "'Merriweather', serif" }}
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
                      style={{ fontFamily: "'Merriweather', serif" }}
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
                      <h5 className="font-bold text-sm">{t.tripe_1_title}</h5>
                      <p className="text-xs text-[#C5C29F]/85 mt-1">{t.tripe_1_desc}</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <span className="w-6 h-6 rounded-full bg-[#89AAA3] text-[#3F3E20] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      2
                    </span>
                    <div className="space-y-2">
                      <div>
                        <h5 className="font-bold text-sm">{t.tripe_2_title}</h5>
                        <p className="text-xs text-[#C5C29F]/85 mt-1">{t.tripe_2_desc}</p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <a
                          href={SHEMA_APP_ANDROID_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center space-x-1.5 bg-[#BE4A01] hover:bg-[#9E3B00] text-white px-3 py-1.5 rounded-lg text-[11px] font-bold transition"
                        >
                          <PlayStoreIcon className="w-3.5 h-3.5" />
                          <span>{t.app_download_android}</span>
                        </a>
                        <a
                          href={SHEMA_APP_IOS_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center space-x-1.5 bg-white/10 hover:bg-white/20 text-[#F6F5EB] border border-[#C5C29F]/40 px-3 py-1.5 rounded-lg text-[11px] font-bold transition"
                        >
                          <AppleStoreIcon className="w-3.5 h-3.5" />
                          <span>{t.app_download_ios}</span>
                        </a>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <span className="w-6 h-6 rounded-full bg-[#777D45] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      3
                    </span>
                    <div>
                      <h5 className="font-bold text-sm">{t.tripe_3_title}</h5>
                      <p className="text-xs text-[#C5C29F]/85 mt-1">{t.tripe_3_desc}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Vitrine dos Módulos */}
          <section id="trilha" className="py-20 bg-[#C5C29F]/20 border-t border-[#C5C29F]/40">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center max-w-3xl mx-auto mb-12">
                <span className="text-xs font-bold uppercase tracking-widest text-[#BE4A01] block mb-2">
                  {t.trilha_tag}
                </span>
                <h2
                  className="text-3xl sm:text-4xl font-extrabold text-[#3F3E20]"
                  style={{ fontFamily: "'Montserrat Alternates', sans-serif" }}
                >
                  {t.trilha_title}
                </h2>
                <p className="text-[#3F3E20]/80 mt-3 text-sm" style={{ fontFamily: "'Merriweather', serif" }}>
                  {t.trilha_desc}
                </p>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {visibleModules.map((mod) => (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => handleEnterTraining(mod.id)}
                    className="text-left bg-white p-5 rounded-xl border border-[#C5C29F]/60 hover:border-[#BE4A01] shadow-sm hover:shadow-md transition flex flex-col justify-between gap-3"
                  >
                    <div>
                      <span className="text-[11px] font-extrabold text-[#BE4A01] uppercase tracking-wider">
                        {lang === 'pt'
                          ? `Módulo ${String(mod.order_index).padStart(2, '0')}`
                          : `Module ${String(mod.order_index).padStart(2, '0')}`}
                      </span>
                      <h4 className="font-bold text-[#3F3E20] text-sm mt-1 leading-snug">
                        {lang === 'pt' ? mod.title_pt : mod.title_en}
                      </h4>
                      <p
                        className="text-[11px] text-[#3F3E20]/70 mt-2 line-clamp-3 leading-relaxed"
                        style={{ fontFamily: "'Merriweather', serif" }}
                      >
                        {lang === 'pt' ? mod.description_pt : mod.description_en}
                      </p>
                    </div>
                    <span className="text-[11px] font-bold text-[#BE4A01] inline-flex items-center space-x-1 pt-2 border-t border-[#C5C29F]/30">
                      <span>{lang === 'pt' ? 'Abrir módulo' : 'Open module'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Feed Instagram SHEMA / Notícias Gerenciáveis */}
          <section id="instagram" className="py-20 bg-[#F6F5EB]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col sm:flex-row justify-between items-center mb-10 gap-3">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-[#BE4A01] block">
                    {t.insta_tag}
                  </span>
                  <h2
                    className="text-2xl sm:text-3xl font-extrabold text-[#3F3E20]"
                    style={{ fontFamily: "'Montserrat Alternates', sans-serif" }}
                  >
                    {t.insta_title}
                  </h2>
                </div>
                <a
                  href={SHEMA_INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-bold text-[#BE4A01] hover:underline flex items-center space-x-1.5"
                >
                  <InstagramIcon className="w-4 h-4" />
                  <span>{SHEMA_INSTAGRAM_HANDLE}</span>
                </a>
              </div>

              {visibleNews.length === 0 ? (
                <div className="bg-white rounded-2xl border border-dashed border-[#C5C29F] p-10 text-center">
                  <Newspaper className="w-8 h-8 mx-auto text-[#C5C29F] mb-2" />
                  <p className="text-xs text-[#3F3E20]/70" style={{ fontFamily: "'Merriweather', serif" }}>
                    {t.news_empty}
                  </p>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {visibleNews.map((item) => {
                    const hasImage = isSafeHttpUrl(item.image_url);
                    const hasLink = isSafeHttpUrl(item.external_url);
                    return (
                      <article
                        key={item.id}
                        className="bg-white rounded-2xl border border-[#C5C29F]/60 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col justify-between"
                      >
                        <div>
                          <div className="h-44 bg-[#3F3E20] relative overflow-hidden flex items-center justify-center">
                            {hasImage ? (
                              <img
                                src={item.image_url}
                                alt={lang === 'pt' ? item.title_pt : item.title_en}
                                className="w-full h-full object-cover opacity-85"
                                onError={(e) => {
                                  e.currentTarget.style.display = 'none';
                                }}
                              />
                            ) : (
                              <Newspaper className="w-10 h-10 text-[#C5C29F]/50" />
                            )}
                            {item.is_published === false && (
                              <span className="absolute top-3 left-3 bg-amber-100 text-amber-800 border border-amber-300 text-[10px] font-bold px-2 py-0.5 rounded">
                                Rascunho
                              </span>
                            )}
                            <span
                              className={`absolute top-3 right-3 text-[10px] font-bold px-2.5 py-0.5 rounded ${getNewsBadgeClass(
                                item.badge_color
                              )}`}
                            >
                              {lang === 'pt' ? item.category_pt : item.category_en || item.category_pt}
                            </span>
                          </div>
                          <div className="p-5 space-y-2">
                            <h4 className="font-bold text-sm text-[#3F3E20]">
                              {lang === 'pt' ? item.title_pt : item.title_en || item.title_pt}
                            </h4>
                            <p
                              className="text-xs text-[#3F3E20]/70 leading-relaxed"
                              style={{ fontFamily: "'Merriweather', serif" }}
                            >
                              {lang === 'pt' ? item.summary_pt : item.summary_en || item.summary_pt}
                            </p>
                          </div>
                        </div>
                        {hasLink && (
                          <div className="px-5 pb-4">
                            <a
                              href={item.external_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center space-x-1 text-xs font-bold text-[#BE4A01] hover:underline"
                            >
                              <span>{t.news_read_more}</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </section>

          {/* Ofertas / Doações */}
          <section id="ofertar" className="py-20 bg-[#3F3E20] text-[#F6F5EB]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-12 items-center">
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
                <p className="text-[#C5C29F]/90 text-sm leading-relaxed" style={{ fontFamily: "'Merriweather', serif" }}>
                  {t.donate_desc}
                </p>
              </div>

              <div className="lg:col-span-6">
                <div className="bg-white text-[#3F3E20] p-8 rounded-2xl shadow-2xl border border-[#C5C29F]/60 space-y-5">
                  <h3 className="text-xl font-bold border-b border-[#C5C29F]/40 pb-3">{t.donate_card_title}</h3>

                  {donationStatus ? (
                    <div className="bg-[#F6F5EB] border border-[#777D45]/50 rounded-xl p-5 space-y-3">
                      <div className="flex items-center space-x-2 text-[#777D45] font-bold text-sm">
                        <CheckCircle className="w-5 h-5" />
                        <span>Oferta de R$ {donationStatus.amount.toFixed(2)} registrada!</span>
                      </div>
                      {donationStatus.method === 'PIX' ? (
                        <div className="space-y-2 text-xs">
                          <p className="text-[#3F3E20]/80">Use a chave PIX abaixo para concluir sua contribuição:</p>
                          <div className="flex items-center justify-between bg-white border border-[#C5C29F] rounded-lg px-3 py-2">
                            <span className="font-mono font-bold text-[#3F3E20]">{donationStatus.pixKey}</span>
                            <button
                              type="button"
                              onClick={() => handleCopyPix(donationStatus.pixKey)}
                              className="text-[#BE4A01] font-bold inline-flex items-center space-x-1"
                            >
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copiar</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p className="text-xs text-[#3F3E20]/80">
                          Nossa equipe entrará em contato pelo e-mail informado com o link internacional seguro.
                        </p>
                      )}
                      <button
                        type="button"
                        onClick={() => setDonationStatus(null)}
                        className="text-xs font-bold text-[#BE4A01] hover:underline"
                      >
                        Registrar outra oferta
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleConfirmDonation} className="space-y-4">
                      <div className="grid grid-cols-3 gap-3">
                        {[50, 100, 250].map((val) => (
                          <button
                            key={val}
                            type="button"
                            onClick={() => setDonationAmount(val)}
                            className={`border-2 p-3 rounded-xl font-bold text-sm transition ${
                              Number(donationAmount) === val
                                ? 'border-[#BE4A01] bg-[#BE4A01]/10 text-[#BE4A01]'
                                : 'border-[#C5C29F] text-[#3F3E20] hover:border-[#BE4A01]'
                            }`}
                          >
                            R$ {val}
                          </button>
                        ))}
                      </div>

                      <div className="grid sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          value={donationName}
                          onChange={(e) => setDonationName(e.target.value)}
                          placeholder="Seu nome (opcional)"
                          className="p-3 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                        />
                        <input
                          type="email"
                          value={donationEmail}
                          onChange={(e) => setDonationEmail(e.target.value)}
                          placeholder="Seu e-mail (opcional)"
                          className="p-3 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="block text-xs font-bold text-[#3F3E20]">{t.donate_method}</label>
                        <div className="grid grid-cols-2 gap-3 text-xs font-bold">
                          <button
                            type="button"
                            onClick={() => setDonationMethod('PIX')}
                            className={`p-3 border-2 rounded-xl flex items-center justify-center space-x-2 ${
                              donationMethod === 'PIX'
                                ? 'border-[#BE4A01] bg-[#BE4A01]/10 text-[#BE4A01]'
                                : 'border-[#C5C29F] bg-[#F6F5EB]'
                            }`}
                          >
                            <QrCode className="w-4 h-4" />
                            <span>Chave PIX</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setDonationMethod('CARD')}
                            className={`p-3 border-2 rounded-xl flex items-center justify-center space-x-2 ${
                              donationMethod === 'CARD'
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
                        className="w-full py-3.5 bg-[#BE4A01] hover:bg-[#9E3B00] text-white rounded-xl text-xs font-bold uppercase tracking-wider transition shadow-md"
                      >
                        {t.btn_confirm_donate}
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* Footer */}
          <footer className="bg-[#0A0703] text-[#F6F5EB] py-10 border-t border-[#C5C29F]/20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-center sm:text-left">
              <div className="flex items-center space-x-3 justify-center sm:justify-start">
                <div className="w-10 h-10 shrink-0 rounded-xl border border-[#C5C29F]/30 overflow-hidden">
                  <ObtLogo />
                </div>
                <div>
                  <p className="font-bold text-lg text-white leading-tight">
                    OBT <span className="text-xs font-semibold text-[#C5C29F]">• Derivada do SHEMA</span>
                  </p>
                  <p
                    className="italic text-[#C5C29F]/80 text-sm"
                    style={{ fontFamily: "'Playfair Display', serif" }}
                  >
                    {t.footer_copy}
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <a
                  href={SHEMA_INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#C5C29F] hover:text-white transition"
                  aria-label="Instagram SHEMA"
                >
                  <InstagramIcon className="w-5 h-5" />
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
      {/* VISÃO 2A: DASHBOARD DO ALUNO (MÓDULOS SEPARADOS)                  */}
      {/* ================================================================= */}
      {activeView === 'lms' && currentUser && lmsScreen === 'dashboard' && (
        <div className="flex-1 flex flex-col">
          <header
            className={`bg-white border-b border-[#C5C29F]/60 px-4 lg:px-8 py-3 flex flex-wrap justify-between items-center gap-4 sticky z-40 shadow-sm ${
              isAdmin ? 'top-[45px]' : 'top-0'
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
                    {t.lms_course_title}
                  </h2>
                  <span className="text-[10px] font-bold text-[#BE4A01] uppercase tracking-wider block">
                    {t.tagline}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="flex items-center bg-[#3F3E20]/10 rounded-lg p-1 border border-[#C5C29F]/60">
                <button
                  onClick={() => setLang('pt')}
                  className={`px-2 py-0.5 rounded text-xs font-extrabold transition ${
                    lang === 'pt' ? 'bg-[#3F3E20] text-[#F6F5EB]' : 'text-[#3F3E20] hover:bg-[#C5C29F]/40'
                  }`}
                >
                  PT
                </button>
                <button
                  onClick={() => setLang('en')}
                  className={`px-2 py-0.5 rounded text-xs font-extrabold transition ${
                    lang === 'en' ? 'bg-[#3F3E20] text-[#F6F5EB]' : 'text-[#3F3E20] hover:bg-[#C5C29F]/40'
                  }`}
                >
                  EN
                </button>
              </div>

              <div className="flex items-center space-x-2 border-l border-[#C5C29F]/60 pl-4">
                <div className="w-8 h-8 rounded-full bg-[#3F3E20] text-[#F6F5EB] font-bold text-xs flex items-center justify-center">
                  {(currentUser.full_name || 'OB').slice(0, 2).toUpperCase()}
                </div>
                <div className="text-xs">
                  <p className="font-bold text-[#3F3E20]">{currentUser.full_name}</p>
                  <p className="text-[10px] font-bold text-[#777D45] uppercase">
                    {getRoleLabel(currentUser.role, lang)}
                  </p>
                </div>
                <button
                  onClick={handleLogout}
                  className="ml-2 p-2 rounded-lg text-[#3F3E20]/70 hover:text-[#BE4A01] hover:bg-[#C5C29F]/20 transition"
                  title={t.btn_logout}
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>
          </header>

          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 w-full space-y-8">
            <div className="bg-white rounded-2xl border border-[#C5C29F]/60 p-6 sm:p-8 shadow-sm flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
              <div className="space-y-1.5 max-w-2xl">
                <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#BE4A01]">
                  {lang === 'pt' ? 'Trilha Modular • OBT (by SHEMA)' : 'Modular Track • OBT (by SHEMA)'}
                </span>
                <h1
                  className="text-2xl sm:text-3xl font-extrabold text-[#3F3E20]"
                  style={{ fontFamily: "'Montserrat Alternates', sans-serif" }}
                >
                  {t.lms_modules_title}
                </h1>
                <p
                  className="text-xs sm:text-sm text-[#3F3E20]/75 leading-relaxed"
                  style={{ fontFamily: "'Merriweather', serif" }}
                >
                  {t.lms_modules_subtitle}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3 w-full lg:w-auto shrink-0">
                <div className="bg-[#F6F5EB] border border-[#C5C29F]/50 rounded-xl px-4 py-3 text-center">
                  <p className="text-xl font-extrabold text-[#3F3E20]">{visibleModules.length}</p>
                  <p className="text-[10px] font-bold uppercase text-[#3F3E20]/70">
                    {lang === 'pt' ? 'Módulos' : 'Modules'}
                  </p>
                </div>
                <div className="bg-[#BE4A01]/10 border border-[#BE4A01]/30 rounded-xl px-4 py-3 text-center">
                  <p className="text-xl font-extrabold text-[#BE4A01]">
                    {visibleModules.filter((m) => getModuleStats(m.id).status === 'in_progress').length}
                  </p>
                  <p className="text-[10px] font-bold uppercase text-[#BE4A01]">
                    {t.lms_status_in_progress}
                  </p>
                </div>
                <div className="bg-[#777D45]/15 border border-[#777D45]/40 rounded-xl px-4 py-3 text-center">
                  <p className="text-xl font-extrabold text-[#777D45]">
                    {visibleModules.filter((m) => getModuleStats(m.id).status === 'completed').length}
                  </p>
                  <p className="text-[10px] font-bold uppercase text-[#3F3E20]">
                    {t.lms_status_completed}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {visibleModules.map((mod) => {
                const stats = getModuleStats(mod.id);
                const statusStyles = {
                  completed: { bg: 'bg-[#777D45]/15 text-[#3F3E20] border-[#777D45]/40', label: t.lms_status_completed },
                  in_progress: { bg: 'bg-[#BE4A01]/15 text-[#BE4A01] border-[#BE4A01]/40', label: t.lms_status_in_progress },
                  not_started: { bg: 'bg-[#89AAA3]/20 text-[#3F3E20] border-[#89AAA3]/40', label: t.lms_status_not_started },
                  empty: { bg: 'bg-[#C5C29F]/30 text-[#3F3E20]/70 border-[#C5C29F]/50', label: t.lms_coming_soon }
                }[stats.status];

                const ctaLabel =
                  stats.status === 'completed'
                    ? t.lms_review_module
                    : stats.status === 'in_progress'
                    ? t.lms_continue_module
                    : t.lms_open_module;

                return (
                  <div
                    key={mod.id}
                    className={`bg-white rounded-2xl border shadow-sm hover:shadow-lg transition flex flex-col justify-between overflow-hidden ${
                      stats.status === 'completed' ? 'border-[#777D45]/60' : 'border-[#C5C29F]/70 hover:border-[#BE4A01]'
                    }`}
                  >
                    <div className="p-6 space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold uppercase tracking-wider text-[#BE4A01]">
                          {lang === 'pt'
                            ? `Módulo ${String(mod.order_index).padStart(2, '0')}`
                            : `Module ${String(mod.order_index).padStart(2, '0')}`}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {mod.is_published === false && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300">
                              Rascunho
                            </span>
                          )}
                          <span className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border ${statusStyles.bg}`}>
                            {statusStyles.label}
                          </span>
                        </div>
                      </div>

                      <div>
                        <h3 className="font-bold text-base text-[#3F3E20] leading-snug">
                          {lang === 'pt' ? mod.title_pt : mod.title_en}
                        </h3>
                        <p
                          className="text-xs text-[#3F3E20]/75 mt-2 line-clamp-3 leading-relaxed"
                          style={{ fontFamily: "'Merriweather', serif" }}
                        >
                          {lang === 'pt' ? mod.description_pt : mod.description_en}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-[#3F3E20]/70">
                        <span className="inline-flex items-center bg-[#F6F5EB] px-2.5 py-1 rounded-lg border border-[#C5C29F]/40">
                          <Play className="w-3 h-3 mr-1 text-[#BE4A01]" />
                          {stats.total}{' '}
                          {stats.total === 1
                            ? lang === 'pt'
                              ? 'aula'
                              : 'lesson'
                            : lang === 'pt'
                            ? 'aulas'
                            : 'lessons'}
                        </span>
                        {(mod.cordel_audio_url || mod.cordel_lyrics_pt || mod.cordel_lyrics_en) && (
                          <span className="inline-flex items-center bg-[#F6F5EB] px-2.5 py-1 rounded-lg border border-[#C5C29F]/40">
                            <Music className="w-3 h-3 mr-1 text-[#777D45]" />
                            Cordel
                          </span>
                        )}
                      </div>

                      <div className="space-y-1.5 pt-2">
                        <div className="flex justify-between text-[11px] font-bold">
                          <span className="text-[#3F3E20]/80">{t.lms_module_progress}</span>
                          <span className={stats.status === 'completed' ? 'text-[#777D45]' : 'text-[#BE4A01]'}>
                            {stats.total > 0 ? `${stats.percent}% (${stats.completed}/${stats.total})` : '0%'}
                          </span>
                        </div>
                        <div className="w-full h-2.5 bg-[#C5C29F]/30 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              stats.status === 'completed' ? 'bg-[#777D45]' : 'bg-[#BE4A01]'
                            }`}
                            style={{ width: `${stats.percent}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="px-6 py-4 bg-[#F6F5EB] border-t border-[#C5C29F]/40">
                      <button
                        onClick={() => {
                          setSelectedModuleId(mod.id);
                          const firstLesson = visibleLessons
                            .filter((l) => l.module_id === mod.id)
                            .sort((a, b) => (a.order_index || 0) - (b.order_index || 0))[0];
                          setSelectedLessonId(firstLesson ? firstLesson.id : '');
                          setLessonTab('qa');
                          setLmsScreen('classroom');
                        }}
                        className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center space-x-2 transition ${
                          stats.status === 'completed'
                            ? 'bg-[#777D45] hover:bg-[#616738] text-white'
                            : 'bg-[#BE4A01] hover:bg-[#9E3B00] text-white'
                        }`}
                      >
                        {stats.status === 'completed' ? (
                          <Award className="w-4 h-4" />
                        ) : (
                          <FolderOpen className="w-4 h-4" />
                        )}
                        <span>{ctaLabel}</span>
                        <ChevronRight className="w-4 h-4" />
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
      {activeView === 'lms' && currentUser && lmsScreen === 'classroom' && (
        <div className="flex-1 flex flex-col">
          <header className="bg-white border-b border-[#C5C29F]/60 px-4 lg:px-8 py-3 flex flex-wrap justify-between items-center gap-4">
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setLmsScreen('dashboard')}
                className="text-[#3F3E20] hover:text-[#BE4A01] text-xs font-bold flex items-center bg-[#C5C29F]/20 px-3 py-1.5 rounded-lg border border-[#C5C29F]/40"
              >
                <ArrowLeft className="w-4 h-4 mr-1" />
                <span>{t.lms_back_modules}</span>
              </button>
              <div>
                <h2 className="font-bold text-sm text-[#3F3E20] flex items-center">
                  <BookOpen className="w-4 h-4 mr-1.5 text-[#BE4A01]" />
                  <span>
                    {currentModule
                      ? lang === 'pt'
                        ? `Módulo ${currentModule.order_index}: ${currentModule.title_pt}`
                        : `Module ${currentModule.order_index}: ${currentModule.title_en}`
                      : ''}
                  </span>
                </h2>
                <p className="text-[11px] text-[#3F3E20]/70">
                  {currentLesson
                    ? lang === 'pt'
                      ? currentLesson.title_pt
                      : currentLesson.title_en
                    : t.lms_coming_soon}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="flex items-center bg-[#3F3E20]/10 rounded-lg p-1 border border-[#C5C29F]/60">
                <button
                  onClick={() => setLang('pt')}
                  className={`px-2 py-0.5 rounded text-xs font-extrabold transition ${
                    lang === 'pt' ? 'bg-[#3F3E20] text-[#F6F5EB]' : 'text-[#3F3E20] hover:bg-[#C5C29F]/40'
                  }`}
                >
                  PT
                </button>
                <button
                  onClick={() => setLang('en')}
                  className={`px-2 py-0.5 rounded text-xs font-extrabold transition ${
                    lang === 'en' ? 'bg-[#3F3E20] text-[#F6F5EB]' : 'text-[#3F3E20] hover:bg-[#C5C29F]/40'
                  }`}
                >
                  EN
                </button>
              </div>

              <div className="hidden sm:block text-right">
                <div className="flex justify-between text-[11px] font-bold text-[#3F3E20] mb-1">
                  <span>{t.lms_module_progress}</span>
                  <span
                    className={`ml-2 ${
                      currentModuleStats.status === 'completed' ? 'text-[#777D45]' : 'text-[#BE4A01]'
                    }`}
                  >
                    {currentModuleStats.percent}% ({currentModuleStats.completed}/{currentModuleStats.total})
                  </span>
                </div>
                <div className="w-40 bg-[#C5C29F]/30 rounded-full h-2 overflow-hidden">
                  <div
                    className={`h-2 rounded-full transition-all duration-300 ${
                      currentModuleStats.status === 'completed' ? 'bg-[#777D45]' : 'bg-[#BE4A01]'
                    }`}
                    style={{ width: `${currentModuleStats.percent}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center space-x-2 border-l border-[#C5C29F]/60 pl-4">
                <div className="w-8 h-8 rounded-full bg-[#3F3E20] text-[#F6F5EB] font-bold text-xs flex items-center justify-center">
                  {(currentUser.full_name || 'RV').slice(0, 2).toUpperCase()}
                </div>
                <div className="text-xs">
                  <p className="font-bold text-[#3F3E20]">{currentUser.full_name}</p>
                  <p className="text-[10px] font-bold text-[#777D45] uppercase">
                    {getRoleLabel(currentUser.role, lang)}
                  </p>
                </div>
                <button
                  onClick={handleLogout}
                  className="ml-2 p-2 rounded-lg text-[#3F3E20]/70 hover:text-[#BE4A01] hover:bg-[#C5C29F]/20 transition"
                  title={t.btn_logout}
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>
          </header>

          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full grid lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-6">
              {/* Widget Cordel em Áudio */}
              <div className="bg-[#3F3E20] text-[#F6F5EB] p-4 rounded-2xl border border-[#C5C29F]/40 shadow-md space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-[#BE4A01] rounded-xl flex items-center justify-center text-white">
                      <Music className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-xs text-[#C5C29F] uppercase tracking-wider">
                        {t.cordel_widget_t}
                      </h4>
                      <p className="text-xs text-white/90">{t.cordel_widget_sub}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setShowCordelLyrics((prev) => !prev)}
                      className="bg-white/10 hover:bg-white/20 text-[#C5C29F] px-3 py-2 rounded-xl text-xs font-bold transition"
                    >
                      {t.btn_lyrics}
                    </button>
                    {!isSafeHttpUrl(currentModule?.cordel_audio_url) && (
                      <button
                        onClick={() => {
                          setIsPlayingCordel((prev) => !prev);
                          notify(
                            !isPlayingCordel
                              ? `Áudio do Cordel do Módulo ${currentModule?.order_index || ''} ainda não enviado no Painel Admin.`
                              : 'Cordel pausado.'
                          );
                        }}
                        className="bg-[#C5C29F] hover:bg-white text-[#3F3E20] px-4 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-1.5"
                      >
                        {isPlayingCordel ? <Pause className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                        <span>{t.btn_play_cordel}</span>
                      </button>
                    )}
                  </div>
                </div>

                {isSafeHttpUrl(currentModule?.cordel_audio_url) && (
                  <audio controls className="w-full h-9 rounded-lg" src={currentModule.cordel_audio_url}>
                    Seu navegador não suporta reprodução de áudio.
                  </audio>
                )}

                {showCordelLyrics && (
                  <div
                    className="p-4 bg-[#0A0703]/40 rounded-xl text-xs text-[#F6F5EB] whitespace-pre-line leading-relaxed border border-[#C5C29F]/20"
                    style={{ fontFamily: "'Merriweather', serif" }}
                  >
                    {(lang === 'pt' ? currentModule?.cordel_lyrics_pt : currentModule?.cordel_lyrics_en) ||
                      'Letra do cordel deste módulo em preparação.'}
                  </div>
                )}
              </div>

              {currentLesson ? (
                <>
                  {/* Player de Vídeo */}
                  <div className="bg-[#0A0703] rounded-2xl overflow-hidden shadow-xl border border-[#C5C29F]/60">
                    {currentVideoId ? (
                      <div className="aspect-video w-full">
                        <iframe
                          className="w-full h-full"
                          src={`https://www.youtube-nocookie.com/embed/${currentVideoId}?rel=0`}
                          title={currentLesson.title_pt || 'Aula OBT'}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      </div>
                    ) : (
                      <div className="aspect-video w-full flex flex-col items-center justify-center p-8 text-center text-[#F6F5EB] space-y-3 bg-gradient-to-br from-[#3F3E20] to-[#0A0703]">
                        <div className="w-16 h-16 rounded-full bg-[#BE4A01]/20 border border-[#BE4A01] flex items-center justify-center text-[#BE4A01]">
                          <Play className="w-7 h-7 ml-0.5" />
                        </div>
                        <h4 className="font-bold text-sm">Vídeo-aula em preparação</h4>
                        <p className="text-xs text-[#C5C29F] max-w-sm">
                          O administrador pode vincular o link do YouTube Não Listado diretamente no Painel Admin → Gerenciar Módulos.
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Ações da Aula */}
                  <div className="bg-white p-5 rounded-2xl border border-[#C5C29F]/60 flex flex-wrap justify-between items-center gap-4 shadow-sm">
                    <div className="max-w-xl">
                      <h3 className="font-bold text-[#3F3E20] text-base">
                        {lang === 'pt' ? currentLesson.title_pt : currentLesson.title_en}
                      </h3>
                      <p className="text-xs text-[#3F3E20]/75 mt-1" style={{ fontFamily: "'Merriweather', serif" }}>
                        {lang === 'pt' ? currentLesson.summary_pt : currentLesson.summary_en}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {isSafeHttpUrl(currentLesson.offline_audio_mp3_url) ? (
                        <a
                          href={currentLesson.offline_audio_mp3_url}
                          target="_blank"
                          rel="noreferrer"
                          className="bg-[#C5C29F]/30 hover:bg-[#C5C29F]/60 text-[#3F3E20] px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center space-x-2"
                        >
                          <Download className="w-4 h-4 text-[#BE4A01]" />
                          <span>{t.btn_download_audio}</span>
                        </a>
                      ) : (
                        <button
                          onClick={() =>
                            notify(
                              lang === 'pt'
                                ? 'Link de áudio MP3 ainda não cadastrado para esta aula.'
                                : 'Offline MP3 link not configured for this lesson yet.'
                            )
                          }
                          className="bg-[#C5C29F]/30 hover:bg-[#C5C29F]/60 text-[#3F3E20] px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center space-x-2"
                        >
                          <Download className="w-4 h-4 text-[#BE4A01]" />
                          <span>{t.btn_download_audio}</span>
                        </button>
                      )}

                      <button
                        onClick={() => handleToggleLessonComplete(currentLesson.id)}
                        className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center space-x-2 ${
                          completedLessons.includes(currentLesson.id)
                            ? 'bg-[#777D45] hover:bg-[#616738] text-white'
                            : 'bg-[#BE4A01] hover:bg-[#9E3B00] text-white'
                        }`}
                      >
                        <CheckCircle className="w-4 h-4" />
                        <span>
                          {completedLessons.includes(currentLesson.id)
                            ? t.lms_completed_badge
                            : t.btn_complete_lesson}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Abas Q&A | Dinâmica | PDFs */}
                  <div className="bg-white rounded-2xl border border-[#C5C29F]/60 overflow-hidden shadow-sm">
                    <div className="flex border-b border-[#C5C29F]/40 bg-[#F6F5EB] overflow-x-auto">
                      <button
                        onClick={() => setLessonTab('qa')}
                        className={`px-5 py-3.5 text-xs font-bold border-b-2 flex items-center space-x-2 whitespace-nowrap transition ${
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
                        className={`px-5 py-3.5 text-xs font-bold border-b-2 flex items-center space-x-2 whitespace-nowrap transition ${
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
                        className={`px-5 py-3.5 text-xs font-bold border-b-2 flex items-center space-x-2 whitespace-nowrap transition ${
                          lessonTab === 'materials'
                            ? 'border-[#BE4A01] text-[#BE4A01]'
                            : 'border-transparent text-[#3F3E20]/70 hover:text-[#3F3E20]'
                        }`}
                      >
                        <FileText className="w-4 h-4" />
                        <span>{t.tab_materials}</span>
                      </button>
                    </div>

                    {lessonTab === 'qa' && (
                      <div className="p-6 space-y-6">
                        <div className="bg-[#F6F5EB] p-4 rounded-xl border border-[#C5C29F]/60 space-y-3">
                          <label className="block text-xs font-bold text-[#3F3E20]">{t.qa_form_title}</label>
                          <textarea
                            rows={3}
                            value={newQuestionText}
                            onChange={(e) => setNewQuestionText(e.target.value)}
                            className="w-full text-xs p-3 rounded-xl border border-[#C5C29F] bg-white focus:outline-none focus:border-[#BE4A01]"
                            placeholder={lang === 'pt' ? 'Escreva sua dúvida aqui...' : 'Type your question here...'}
                            style={{ fontFamily: "'Merriweather', serif" }}
                          />
                          <div className="flex justify-between items-center">
                            <span className="text-[11px] text-[#3F3E20]/60 font-semibold">{currentUser.full_name}</span>
                            <button
                              onClick={handlePostQuestion}
                              className="bg-[#BE4A01] hover:bg-[#9E3B00] text-white px-4 py-2 rounded-lg text-xs font-bold flex items-center space-x-1.5 transition"
                            >
                              <Send className="w-3.5 h-3.5" />
                              <span>{t.btn_send_comment}</span>
                            </button>
                          </div>
                        </div>

                        <div className="space-y-4">
                          {currentLessonQuestions.length === 0 ? (
                            <p
                              className="text-xs text-[#3F3E20]/60 text-center py-4"
                              style={{ fontFamily: "'Merriweather', serif" }}
                            >
                              {t.lms_no_questions}
                            </p>
                          ) : (
                            currentLessonQuestions.map((q) => (
                              <div key={q.id} className="border border-[#C5C29F]/60 rounded-xl p-4 bg-white space-y-3">
                                <div className="flex justify-between items-center">
                                  <span className="text-xs font-bold text-[#3F3E20]">{q.student_name}</span>
                                  <span className="text-[10px] text-[#3F3E20]/50">{q.created_at}</span>
                                </div>
                                <p
                                  className="text-xs text-[#3F3E20]/90 leading-relaxed"
                                  style={{ fontFamily: "'Merriweather', serif" }}
                                >
                                  {q.question_text}
                                </p>

                                {(q.answers || []).map((ans) => (
                                  <div
                                    key={ans.id}
                                    className="ml-6 p-4 bg-[#F6F5EB] rounded-xl border-l-4 border-[#BE4A01] space-y-1.5"
                                  >
                                    <div className="flex flex-wrap items-center gap-2">
                                      <span className="text-xs font-bold text-[#3F3E20]">{ans.teacher_name}</span>
                                      <span className="bg-[#BE4A01] text-white text-[9px] font-extrabold px-2 py-0.5 rounded uppercase">
                                        Professor / Instrutor OBT
                                      </span>
                                    </div>
                                    <p
                                      className="text-xs text-[#3F3E20]/90 leading-relaxed"
                                      style={{ fontFamily: "'Merriweather', serif" }}
                                    >
                                      {ans.answer_text}
                                    </p>
                                  </div>
                                ))}

                                {(currentUser.role === 'teacher' || currentUser.role === 'admin') && (
                                  <div className="ml-6 pt-2 flex space-x-2">
                                    <input
                                      type="text"
                                      value={replyTexts[q.id] || ''}
                                      onChange={(e) => setReplyTexts({ ...replyTexts, [q.id]: e.target.value })}
                                      placeholder="Responder oficialmente como Instrutor OBT..."
                                      className="flex-1 text-xs p-2.5 rounded-lg border border-[#BE4A01]/50 bg-[#F6F5EB]"
                                    />
                                    <button
                                      onClick={() => handlePostAnswer(q.id)}
                                      className="bg-[#BE4A01] text-white px-3 py-2 rounded-lg text-xs font-bold"
                                    >
                                      Responder
                                    </button>
                                  </div>
                                )}
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    )}

                    {lessonTab === 'dynamics' && (
                      <div className="p-6 space-y-4">
                        <h4 className="font-bold text-xs text-[#3F3E20] uppercase tracking-wider">{t.dyn_title}</h4>
                        <div className="p-5 bg-[#F6F5EB] rounded-xl border border-[#C5C29F]/60 space-y-4">
                          <p
                            className="text-xs text-[#3F3E20]/90 leading-relaxed"
                            style={{ fontFamily: "'Merriweather', serif" }}
                          >
                            {(lang === 'pt'
                              ? currentLesson.practical_dynamic_pt
                              : currentLesson.practical_dynamic_en) ||
                              (lang === 'pt'
                                ? 'Nenhuma dinâmica cadastrada para esta aula.'
                                : 'No practical exercise registered for this lesson.')}
                          </p>
                          <button
                            onClick={() => handleToggleDynamicComplete(currentLesson.id)}
                            className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center space-x-2 transition ${
                              completedDynamics.includes(currentLesson.id)
                                ? 'bg-[#777D45] text-white'
                                : 'bg-[#3F3E20] text-white hover:bg-[#3F3E20]/90'
                            }`}
                          >
                            <Check className="w-4 h-4" />
                            <span>
                              {completedDynamics.includes(currentLesson.id)
                                ? 'Dinâmica Concluída'
                                : 'Marcar Dinâmica como Concluída'}
                            </span>
                          </button>
                        </div>
                      </div>
                    )}

                    {lessonTab === 'materials' && (
                      <div className="p-6 space-y-3">
                        <h4 className="font-bold text-xs text-[#3F3E20] uppercase tracking-wider">
                          {t.materials_header}
                        </h4>
                        {(currentLesson.materials || []).length === 0 ? (
                          <p className="text-xs text-[#3F3E20]/60 py-4 text-center">
                            {lang === 'pt'
                              ? 'Nenhum PDF anexado a esta aula ainda.'
                              : 'No PDF materials attached to this lesson yet.'}
                          </p>
                        ) : (
                          currentLesson.materials.map((mat) => (
                            <div
                              key={mat.id}
                              className="p-3.5 bg-[#F6F5EB] rounded-xl border border-[#C5C29F]/60 flex justify-between items-center"
                            >
                              <span className="text-xs font-bold text-[#3F3E20]">
                                {lang === 'pt' ? mat.title_pt : mat.title_en}
                              </span>
                              {isSafeHttpUrl(mat.file_url) ? (
                                <a
                                  href={mat.file_url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-xs text-[#BE4A01] font-bold hover:underline flex items-center space-x-1"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                  <span>PDF</span>
                                </a>
                              ) : (
                                <button
                                  onClick={() => notify(`Arquivo de exemplo: ${mat.title_pt}`)}
                                  className="text-xs text-[#BE4A01] font-bold hover:underline flex items-center space-x-1"
                                >
                                  <Download className="w-3.5 h-3.5" />
                                  <span>PDF</span>
                                </button>
                              )}
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="bg-white rounded-2xl border border-[#C5C29F]/60 p-10 text-center space-y-4 shadow-sm">
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-[#F6F5EB] border border-[#C5C29F]/50 flex items-center justify-center text-[#BE4A01]">
                    <Clock className="w-7 h-7" />
                  </div>
                  <h3 className="font-bold text-base text-[#3F3E20]">{t.lms_coming_soon}</h3>
                  <p
                    className="text-xs text-[#3F3E20]/75 max-w-md mx-auto"
                    style={{ fontFamily: "'Merriweather', serif" }}
                  >
                    {t.lms_no_lessons}
                  </p>
                  <button
                    onClick={() => setLmsScreen('dashboard')}
                    className="bg-[#3F3E20] text-[#F6F5EB] px-5 py-2.5 rounded-xl text-xs font-bold hover:bg-[#3F3E20]/90 transition"
                  >
                    {t.lms_back_modules}
                  </button>
                </div>
              )}
            </div>

            {/* Coluna Direita */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-white rounded-2xl border border-[#C5C29F]/60 p-5 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#BE4A01]">
                    {t.lms_module_progress}
                  </span>
                  <span
                    className={`text-sm font-extrabold ${
                      currentModuleStats.status === 'completed' ? 'text-[#777D45]' : 'text-[#3F3E20]'
                    }`}
                  >
                    {currentModuleStats.percent}%
                  </span>
                </div>
                <div className="w-full h-2.5 bg-[#C5C29F]/30 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      currentModuleStats.status === 'completed' ? 'bg-[#777D45]' : 'bg-[#BE4A01]'
                    }`}
                    style={{ width: `${currentModuleStats.percent}%` }}
                  />
                </div>
                <div className="flex justify-between text-[11px] text-[#3F3E20]/75 font-semibold">
                  <span>
                    {currentModuleStats.completed}/{currentModuleStats.total}{' '}
                    {lang === 'pt' ? 'aulas concluídas' : 'lessons completed'}
                  </span>
                  <span>
                    {currentModuleStats.dynamicsCompleted}/{currentModuleStats.total}{' '}
                    {lang === 'pt' ? 'dinâmicas' : 'exercises'}
                  </span>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-[#C5C29F]/60 p-5 shadow-sm space-y-4">
                <div className="flex justify-between items-center border-b border-[#C5C29F]/40 pb-3">
                  <h3 className="text-sm font-bold text-[#3F3E20]">{t.lms_lessons_in_module}</h3>
                  <span className="text-[10px] bg-[#C5C29F]/30 px-2 py-0.5 rounded font-bold text-[#3F3E20]">
                    {moduleLessons.length}
                  </span>
                </div>

                {moduleLessons.length === 0 ? (
                  <p className="text-xs text-[#3F3E20]/60 text-center py-4">{t.lms_coming_soon}</p>
                ) : (
                  <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                    {moduleLessons.map((lesson) => {
                      const isSelected = lesson.id === currentLesson?.id;
                      const isDone = completedLessons.includes(lesson.id);
                      return (
                        <button
                          key={lesson.id}
                          onClick={() => {
                            setSelectedLessonId(lesson.id);
                            setLessonTab('qa');
                          }}
                          className={`w-full text-left p-3 rounded-xl border transition flex items-center justify-between gap-2 ${
                            isSelected
                              ? 'border-2 border-[#BE4A01] bg-[#BE4A01]/5 font-bold text-[#BE4A01]'
                              : isDone
                              ? 'border-[#777D45]/40 bg-[#777D45]/10 text-[#3F3E20] hover:border-[#777D45]'
                              : 'border-[#C5C29F]/40 bg-[#F6F5EB] text-[#3F3E20] hover:border-[#BE4A01]/50'
                          }`}
                        >
                          <span className="text-xs leading-snug">
                            {String(lesson.order_index).padStart(2, '0')}.{' '}
                            {lang === 'pt' ? lesson.title_pt : lesson.title_en}
                          </span>
                          {isDone ? (
                            <CheckCircle className="w-4 h-4 text-[#777D45] shrink-0" />
                          ) : isSelected ? (
                            <Play className="w-4 h-4 text-[#BE4A01] shrink-0" />
                          ) : (
                            <ChevronRight className="w-4 h-4 text-[#3F3E20]/40 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}

                <button
                  onClick={() => setLmsScreen('dashboard')}
                  className="w-full py-2.5 text-xs font-bold text-[#3F3E20] bg-[#F6F5EB] hover:bg-[#C5C29F]/30 border border-[#C5C29F]/60 rounded-xl transition flex items-center justify-center space-x-1.5"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{t.lms_back_modules}</span>
                </button>
              </div>

              <div className="bg-[#3F3E20] rounded-2xl p-5 text-[#F6F5EB] space-y-3">
                <div className="flex items-center space-x-2 text-[#C5C29F]">
                  <MessageCircle className="w-5 h-5" />
                  <h4 className="font-bold text-xs uppercase tracking-wider">{t.support_wsp}</h4>
                </div>
                <p className="text-xs text-[#C5C29F]/90 leading-relaxed" style={{ fontFamily: "'Merriweather', serif" }}>
                  {t.support_wsp_desc}
                </p>
                <a
                  href="https://wa.me/5500000000000"
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-2.5 bg-[#BE4A01] hover:bg-[#9E3B00] text-white font-bold rounded-xl text-xs transition flex items-center justify-center space-x-2"
                >
                  <span>WhatsApp OBT</span>
                </a>
              </div>
            </div>
          </main>
        </div>
      )}

      {/* ================================================================= */}
      {/* VISÃO 3: PAINEL ADMIN (GESTÃO POR MÓDULO & USUÁRIOS)              */}
      {/* ================================================================= */}
      {activeView === 'admin' && isAdmin && (
        <div className="max-w-6xl mx-auto px-4 py-10 w-full space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-[#C5C29F]/70 shadow-sm flex flex-wrap justify-between items-center gap-4">
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#BE4A01]">
                Administração OBT • Base SHEMA
              </span>
              <h2 className="text-xl font-extrabold text-[#3F3E20]">Painel de Controle & Permissões</h2>
              <p className="text-xs text-[#3F3E20]/70 mt-1">
                Gerencie módulos (dados, cordel, aulas e PDFs), notícias da página inicial e níveis de acesso dos usuários.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setAdminTab('modules')}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center space-x-2 transition ${
                  adminTab === 'modules'
                    ? 'bg-[#BE4A01] text-white shadow'
                    : 'bg-[#F6F5EB] text-[#3F3E20] border border-[#C5C29F]'
                }`}
              >
                <FolderOpen className="w-4 h-4" />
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
                <span>Notícias ({newsList.length})</span>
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
              </button>
            </div>
          </div>

          {adminTab === 'modules' && (
            <>
              {!adminSelectedModule && !isCreatingModule && (
                <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#C5C29F]/70 shadow-md space-y-6">
                  <div className="flex flex-wrap justify-between items-center gap-4 border-b border-[#C5C29F]/40 pb-4">
                    <div>
                      <h3 className="font-bold text-base text-[#3F3E20]">
                        Módulos da Plataforma ({modules.length})
                      </h3>
                      <p className="text-xs text-[#3F3E20]/70">
                        Selecione um módulo abaixo para editar suas informações, cordel, aulas e PDFs de apoio.
                      </p>
                    </div>
                    <button
                      onClick={openCreateModule}
                      className="bg-[#BE4A01] hover:bg-[#9E3B00] text-white px-4 py-2.5 rounded-xl text-xs font-bold flex items-center space-x-2 shadow transition"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Novo Módulo</span>
                    </button>
                  </div>

                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {modules.map((mod) => {
                      const modLessonCount = lessons.filter((l) => l.module_id === mod.id).length;
                      const published = mod.is_published !== false;
                      return (
                        <div
                          key={mod.id}
                          className="p-5 rounded-2xl border border-[#C5C29F]/60 bg-[#F6F5EB] hover:border-[#BE4A01] transition flex flex-col justify-between gap-4"
                        >
                          <div className="space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] font-extrabold text-[#BE4A01] uppercase tracking-wider">
                                Módulo {String(mod.order_index).padStart(2, '0')}
                              </span>
                              <span
                                className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase ${
                                  published
                                    ? 'bg-[#777D45]/20 text-[#3F3E20]'
                                    : 'bg-amber-100 text-amber-800 border border-amber-300'
                                }`}
                              >
                                {published ? 'Publicado' : 'Rascunho'}
                              </span>
                            </div>
                            <h4 className="font-bold text-sm text-[#3F3E20]">{mod.title_pt}</h4>
                            <p className="text-[11px] text-[#3F3E20]/70 line-clamp-2">{mod.description_pt}</p>
                            <div className="flex items-center gap-2 text-[11px] font-semibold text-[#3F3E20]/75 pt-1">
                              <span>
                                {modLessonCount} {modLessonCount === 1 ? 'aula' : 'aulas'}
                              </span>
                              <span>•</span>
                              <span>{mod.cordel_audio_url ? 'Cordel c/ áudio' : 'Sem áudio cordel'}</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 pt-2 border-t border-[#C5C29F]/40">
                            <button
                              onClick={() => openAdminModule(mod, 'lessons')}
                              className="flex-1 py-2 px-3 bg-[#3F3E20] hover:bg-[#BE4A01] text-white rounded-xl text-xs font-bold transition flex items-center justify-center space-x-1.5"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              <span>Gerenciar</span>
                            </button>
                            <button
                              onClick={() => handleToggleModulePublish(mod)}
                              className="p-2 rounded-xl border border-[#C5C29F] bg-white hover:bg-[#C5C29F]/30 text-[#3F3E20]"
                              title={published ? 'Ocultar módulo' : 'Publicar módulo'}
                            >
                              {published ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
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
              )}

              {isCreatingModule && (
                <form
                  onSubmit={handleSaveModule}
                  className="bg-white p-6 sm:p-8 rounded-2xl border border-[#C5C29F]/70 shadow-md space-y-5"
                >
                  <div className="flex justify-between items-center border-b border-[#C5C29F]/40 pb-4">
                    <div>
                      <h3 className="font-bold text-base text-[#3F3E20]">Criar Novo Módulo</h3>
                      <p className="text-xs text-[#3F3E20]/70">
                        Após salvar, você poderá adicionar aulas, vídeos e PDFs diretamente dentro deste módulo.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsCreatingModule(false)}
                      className="text-xs font-bold text-[#3F3E20] px-3 py-2 rounded-xl border border-[#C5C29F] hover:bg-[#F6F5EB]"
                    >
                      Cancelar
                    </button>
                  </div>

                  <div className="grid sm:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[#3F3E20] mb-1">Ordem *</label>
                      <input
                        type="number"
                        min={1}
                        required
                        value={moduleForm.order_index}
                        onChange={(e) => setModuleForm({ ...moduleForm, order_index: e.target.value })}
                        className="w-full p-3 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                      />
                    </div>
                    <div className="sm:col-span-3 flex items-end pb-2">
                      <label className="flex items-center space-x-2 text-xs font-bold text-[#3F3E20] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={moduleForm.is_published}
                          onChange={(e) => setModuleForm({ ...moduleForm, is_published: e.target.checked })}
                          className="w-4 h-4 accent-[#BE4A01]"
                        />
                        <span>Módulo publicado (visível para estudantes)</span>
                      </label>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[#3F3E20] mb-1">Título (Português) *</label>
                      <input
                        type="text"
                        required
                        value={moduleForm.title_pt}
                        onChange={(e) => setModuleForm({ ...moduleForm, title_pt: e.target.value })}
                        className="w-full p-3 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#3F3E20] mb-1">Título (Inglês)</label>
                      <input
                        type="text"
                        value={moduleForm.title_en}
                        onChange={(e) => setModuleForm({ ...moduleForm, title_en: e.target.value })}
                        className="w-full p-3 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[#3F3E20] mb-1">Descrição (PT)</label>
                      <textarea
                        rows={2}
                        value={moduleForm.description_pt}
                        onChange={(e) => setModuleForm({ ...moduleForm, description_pt: e.target.value })}
                        className="w-full p-3 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#3F3E20] mb-1">Descrição (EN)</label>
                      <textarea
                        rows={2}
                        value={moduleForm.description_en}
                        onChange={(e) => setModuleForm({ ...moduleForm, description_en: e.target.value })}
                        className="w-full p-3 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#3F3E20] mb-1">
                      URL do Áudio do Cordel (MP3 / Supabase Storage)
                    </label>
                    <input
                      type="text"
                      value={moduleForm.cordel_audio_url}
                      onChange={(e) => setModuleForm({ ...moduleForm, cordel_audio_url: e.target.value })}
                      placeholder="https://...supabase.co/storage/v1/object/public/..."
                      className="w-full p-3 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                    />
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[#3F3E20] mb-1">Letra do Cordel (PT)</label>
                      <textarea
                        rows={3}
                        value={moduleForm.cordel_lyrics_pt}
                        onChange={(e) => setModuleForm({ ...moduleForm, cordel_lyrics_pt: e.target.value })}
                        className="w-full p-3 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#3F3E20] mb-1">Letra do Cordel (EN)</label>
                      <textarea
                        rows={3}
                        value={moduleForm.cordel_lyrics_en}
                        onChange={(e) => setModuleForm({ ...moduleForm, cordel_lyrics_en: e.target.value })}
                        className="w-full p-3 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={savingAdmin}
                    className="w-full py-3.5 bg-[#BE4A01] hover:bg-[#9E3B00] text-white rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center space-x-2 shadow-md transition"
                  >
                    <Save className="w-4 h-4" />
                    <span>{savingAdmin ? 'Salvando...' : 'Criar Módulo'}</span>
                  </button>
                </form>
              )}

              {adminSelectedModule && (
                <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#C5C29F]/70 shadow-md space-y-6">
                  <div className="flex flex-wrap justify-between items-center gap-4 border-b border-[#C5C29F]/40 pb-4">
                    <div className="space-y-1">
                      <button
                        onClick={() => {
                          setAdminSelectedModuleId(null);
                          setShowLessonForm(false);
                          setEditingLessonId(null);
                          setMaterialsLessonId(null);
                        }}
                        className="text-xs font-bold text-[#BE4A01] hover:underline flex items-center space-x-1"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Voltar para todos os Módulos</span>
                      </button>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-extrabold text-lg text-[#3F3E20]">
                          Módulo {String(adminSelectedModule.order_index).padStart(2, '0')} —{' '}
                          {adminSelectedModule.title_pt}
                        </h3>
                        <span
                          className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase ${
                            adminSelectedModule.is_published !== false
                              ? 'bg-[#777D45]/20 text-[#3F3E20]'
                              : 'bg-amber-100 text-amber-800 border border-amber-300'
                          }`}
                        >
                          {adminSelectedModule.is_published !== false ? 'Publicado' : 'Rascunho'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleToggleModulePublish(adminSelectedModule)}
                        className="px-3 py-2 rounded-xl border border-[#C5C29F] bg-[#F6F5EB] hover:bg-[#C5C29F]/30 text-[#3F3E20] text-xs font-bold flex items-center space-x-1.5"
                      >
                        {adminSelectedModule.is_published !== false ? (
                          <>
                            <EyeOff className="w-3.5 h-3.5" />
                            <span>Ocultar</span>
                          </>
                        ) : (
                          <>
                            <Eye className="w-3.5 h-3.5" />
                            <span>Publicar</span>
                          </>
                        )}
                      </button>
                      <button
                        onClick={() => handleDeleteModule(adminSelectedModule)}
                        className="px-3 py-2 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold flex items-center space-x-1.5"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Excluir Módulo</span>
                      </button>
                    </div>
                  </div>

                  <div className="flex border-b border-[#C5C29F]/40">
                    <button
                      onClick={() => setAdminModuleSubTab('lessons')}
                      className={`px-5 py-3 text-xs font-bold border-b-2 transition flex items-center space-x-2 ${
                        adminModuleSubTab === 'lessons'
                          ? 'border-[#BE4A01] text-[#BE4A01]'
                          : 'border-transparent text-[#3F3E20]/70 hover:text-[#3F3E20]'
                      }`}
                    >
                      <Play className="w-4 h-4" />
                      <span>Aulas deste Módulo ({adminSelectedModuleLessons.length})</span>
                    </button>
                    <button
                      onClick={() => setAdminModuleSubTab('info')}
                      className={`px-5 py-3 text-xs font-bold border-b-2 transition flex items-center space-x-2 ${
                        adminModuleSubTab === 'info'
                          ? 'border-[#BE4A01] text-[#BE4A01]'
                          : 'border-transparent text-[#3F3E20]/70 hover:text-[#3F3E20]'
                      }`}
                    >
                      <Music className="w-4 h-4" />
                      <span>Dados do Módulo & Cordel</span>
                    </button>
                  </div>

                  {adminModuleSubTab === 'lessons' && (
                    <div className="space-y-5">
                      <div className="flex flex-wrap justify-between items-center gap-3">
                        <p className="text-xs text-[#3F3E20]/75">
                          Adicione, edite ou organize as aulas pertencentes exclusivamente ao{' '}
                          <strong>Módulo {adminSelectedModule.order_index}</strong>.
                        </p>
                        <button
                          onClick={() => openCreateLessonInModule(adminSelectedModule.id)}
                          className="bg-[#BE4A01] hover:bg-[#9E3B00] text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center space-x-1.5 shadow transition"
                        >
                          <Plus className="w-4 h-4" />
                          <span>Nova Aula neste Módulo</span>
                        </button>
                      </div>

                      {showLessonForm && (
                        <form
                          onSubmit={handleSaveLesson}
                          className="p-6 rounded-2xl border-2 border-[#BE4A01]/40 bg-[#F6F5EB] space-y-4"
                        >
                          <div className="flex justify-between items-center border-b border-[#C5C29F]/50 pb-2">
                            <h4 className="font-bold text-sm text-[#3F3E20]">
                              {editingLessonId ? 'Editar Aula' : 'Nova Aula neste Módulo'}
                            </h4>
                            <button
                              type="button"
                              onClick={() => {
                                setShowLessonForm(false);
                                setEditingLessonId(null);
                              }}
                              className="text-[#3F3E20]/60 hover:text-[#3F3E20]"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="grid sm:grid-cols-4 gap-4">
                            <div>
                              <label className="block text-xs font-bold text-[#3F3E20] mb-1">Ordem da Aula</label>
                              <input
                                type="number"
                                min={1}
                                required
                                value={newLessonForm.order_index}
                                onChange={(e) => setNewLessonForm({ ...newLessonForm, order_index: e.target.value })}
                                className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-white"
                              />
                            </div>
                            <div className="sm:col-span-3 flex items-end pb-2">
                              <label className="flex items-center space-x-2 text-xs font-bold text-[#3F3E20] cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={newLessonForm.is_published}
                                  onChange={(e) =>
                                    setNewLessonForm({ ...newLessonForm, is_published: e.target.checked })
                                  }
                                  className="w-4 h-4 accent-[#BE4A01]"
                                />
                                <span>Aula publicada (visível para estudantes)</span>
                              </label>
                            </div>
                          </div>

                          <div className="grid sm:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-xs font-bold text-[#3F3E20] mb-1">
                                Título da Aula (PT) *
                              </label>
                              <input
                                type="text"
                                required
                                value={newLessonForm.title_pt}
                                onChange={(e) => setNewLessonForm({ ...newLessonForm, title_pt: e.target.value })}
                                className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-white"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-bold text-[#3F3E20] mb-1">
                                Título da Aula (EN)
                              </label>
                              <input
                                type="text"
                                value={newLessonForm.title_en}
                                onChange={(e) => setNewLessonForm({ ...newLessonForm, title_en: e.target.value })}
                                className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-white"
                              />
                            </div>
                          </div>

                          <div className="grid sm:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-xs font-bold text-[#3F3E20] mb-1">
                                Link ou ID do Vídeo (YouTube Não Listado)
                              </label>
                              <input
                                type="text"
                                value={newLessonForm.bunny_video_id}
                                onChange={(e) =>
                                  setNewLessonForm({ ...newLessonForm, bunny_video_id: e.target.value })
                                }
                                placeholder="Ex: https://youtu.be/SeuCodigoAqui"
                                className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-white"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-bold text-[#3F3E20] mb-1">
                                URL Áudio MP3 Offline
                              </label>
                              <input
                                type="text"
                                value={newLessonForm.offline_audio_mp3_url}
                                onChange={(e) =>
                                  setNewLessonForm({ ...newLessonForm, offline_audio_mp3_url: e.target.value })
                                }
                                placeholder="https://..."
                                className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-white"
                              />
                            </div>
                          </div>

                          <div className="grid sm:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-xs font-bold text-[#3F3E20] mb-1">Resumo (PT)</label>
                              <textarea
                                rows={2}
                                value={newLessonForm.summary_pt}
                                onChange={(e) => setNewLessonForm({ ...newLessonForm, summary_pt: e.target.value })}
                                className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-white"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-bold text-[#3F3E20] mb-1">Resumo (EN)</label>
                              <textarea
                                rows={2}
                                value={newLessonForm.summary_en}
                                onChange={(e) => setNewLessonForm({ ...newLessonForm, summary_en: e.target.value })}
                                className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-white"
                              />
                            </div>
                          </div>

                          <div className="grid sm:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-xs font-bold text-[#3F3E20] mb-1">
                                Dinâmica Prática (PT)
                              </label>
                              <textarea
                                rows={2}
                                value={newLessonForm.practical_dynamic_pt}
                                onChange={(e) =>
                                  setNewLessonForm({ ...newLessonForm, practical_dynamic_pt: e.target.value })
                                }
                                className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-white"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-bold text-[#3F3E20] mb-1">
                                Dinâmica Prática (EN)
                              </label>
                              <textarea
                                rows={2}
                                value={newLessonForm.practical_dynamic_en}
                                onChange={(e) =>
                                  setNewLessonForm({ ...newLessonForm, practical_dynamic_en: e.target.value })
                                }
                                className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-white"
                              />
                            </div>
                          </div>

                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setShowLessonForm(false);
                                setEditingLessonId(null);
                              }}
                              className="px-4 py-2.5 rounded-xl border border-[#C5C29F] bg-white text-xs font-bold text-[#3F3E20]"
                            >
                              Cancelar
                            </button>
                            <button
                              type="submit"
                              disabled={savingAdmin}
                              className="px-5 py-2.5 bg-[#BE4A01] hover:bg-[#9E3B00] text-white rounded-xl text-xs font-bold flex items-center space-x-2"
                            >
                              <Save className="w-4 h-4" />
                              <span>
                                {savingAdmin ? 'Salvando...' : editingLessonId ? 'Salvar Aula' : 'Publicar Aula'}
                              </span>
                            </button>
                          </div>
                        </form>
                      )}

                      {adminSelectedModuleLessons.length === 0 ? (
                        <div className="p-8 rounded-2xl border border-dashed border-[#C5C29F] text-center space-y-2 bg-[#F6F5EB]">
                          <p className="text-xs font-bold text-[#3F3E20]">
                            Nenhuma aula cadastrada neste módulo ainda.
                          </p>
                          <p className="text-[11px] text-[#3F3E20]/70">
                            Clique em &quot;Nova Aula neste Módulo&quot; acima para adicionar o primeiro conteúdo.
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {adminSelectedModuleLessons.map((lesson) => {
                            const matCount = (lesson.materials || []).length;
                            const published = lesson.is_published !== false;
                            return (
                              <div
                                key={lesson.id}
                                className="rounded-xl border border-[#C5C29F]/60 bg-[#F6F5EB] overflow-hidden"
                              >
                                <div className="p-4 flex flex-wrap justify-between items-center gap-3">
                                  <div className="space-y-1 max-w-xl">
                                    <div className="flex items-center gap-2 flex-wrap">
                                      <span className="text-[10px] font-extrabold text-[#BE4A01] uppercase">
                                        Aula {String(lesson.order_index).padStart(2, '0')}
                                      </span>
                                      <span
                                        className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full uppercase ${
                                          published
                                            ? 'bg-[#777D45]/20 text-[#3F3E20]'
                                            : 'bg-amber-100 text-amber-800 border border-amber-300'
                                        }`}
                                      >
                                        {published ? 'Publicada' : 'Rascunho'}
                                      </span>
                                      <span className="text-[10px] text-[#3F3E20]/60 font-semibold">
                                        • {matCount} PDF{matCount === 1 ? '' : 's'}
                                      </span>
                                    </div>
                                    <h5 className="font-bold text-sm text-[#3F3E20]">{lesson.title_pt}</h5>
                                  </div>

                                  <div className="flex items-center gap-1.5">
                                    <button
                                      onClick={() =>
                                        setMaterialsLessonId(materialsLessonId === lesson.id ? null : lesson.id)
                                      }
                                      className={`px-3 py-1.5 rounded-lg text-xs font-bold border flex items-center space-x-1 transition ${
                                        materialsLessonId === lesson.id
                                          ? 'bg-[#3F3E20] text-white border-[#3F3E20]'
                                          : 'bg-white text-[#3F3E20] border-[#C5C29F] hover:bg-[#C5C29F]/20'
                                      }`}
                                    >
                                      <FileText className="w-3.5 h-3.5" />
                                      <span>PDFs ({matCount})</span>
                                    </button>
                                    <button
                                      onClick={() => openEditLesson(lesson)}
                                      className="p-2 rounded-lg border border-[#C5C29F] bg-white hover:bg-[#C5C29F]/20 text-[#3F3E20]"
                                      title="Editar aula"
                                    >
                                      <Pencil className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      onClick={() => handleToggleLessonPublish(lesson)}
                                      className="p-2 rounded-lg border border-[#C5C29F] bg-white hover:bg-[#C5C29F]/20 text-[#3F3E20]"
                                      title={published ? 'Ocultar aula' : 'Publicar aula'}
                                    >
                                      {published ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                                    </button>
                                    <button
                                      onClick={() => handleDeleteLesson(lesson)}
                                      className="p-2 rounded-lg border border-red-200 bg-white hover:bg-red-50 text-red-600"
                                      title="Excluir aula"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>

                                {materialsLessonId === lesson.id && (
                                  <div className="p-4 bg-white border-t border-[#C5C29F]/40 space-y-3">
                                    <h6 className="text-[11px] font-extrabold uppercase tracking-wider text-[#3F3E20]">
                                      Materiais PDF desta Aula
                                    </h6>
                                    {(lesson.materials || []).length === 0 ? (
                                      <p className="text-xs text-[#3F3E20]/60">Nenhum PDF anexado ainda.</p>
                                    ) : (
                                      <div className="space-y-2">
                                        {lesson.materials.map((mat) => (
                                          <div
                                            key={mat.id}
                                            className="p-2.5 rounded-lg bg-[#F6F5EB] border border-[#C5C29F]/40 flex justify-between items-center text-xs"
                                          >
                                            <span className="font-bold text-[#3F3E20] truncate pr-2">
                                              {mat.title_pt}
                                            </span>
                                            <button
                                              onClick={() => handleDeleteMaterial(lesson.id, mat.id)}
                                              className="text-red-600 hover:underline font-bold text-[11px] shrink-0"
                                            >
                                              Remover
                                            </button>
                                          </div>
                                        ))}
                                      </div>
                                    )}

                                    <form
                                      onSubmit={(e) => handleAddMaterial(e, lesson.id)}
                                      className="grid sm:grid-cols-3 gap-2 pt-2 border-t border-[#C5C29F]/30"
                                    >
                                      <input
                                        type="text"
                                        required
                                        value={materialForm.title_pt}
                                        onChange={(e) =>
                                          setMaterialForm({ ...materialForm, title_pt: e.target.value })
                                        }
                                        placeholder="Nome do PDF (PT)"
                                        className="p-2 text-xs rounded-lg border border-[#C5C29F] bg-[#F6F5EB]"
                                      />
                                      <input
                                        type="text"
                                        required
                                        value={materialForm.file_url}
                                        onChange={(e) =>
                                          setMaterialForm({ ...materialForm, file_url: e.target.value })
                                        }
                                        placeholder="URL do arquivo PDF"
                                        className="p-2 text-xs rounded-lg border border-[#C5C29F] bg-[#F6F5EB]"
                                      />
                                      <button
                                        type="submit"
                                        className="bg-[#3F3E20] hover:bg-[#BE4A01] text-white rounded-lg text-xs font-bold py-2 transition"
                                      >
                                        + Anexar PDF
                                      </button>
                                    </form>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}

                  {adminModuleSubTab === 'info' && (
                    <form onSubmit={handleSaveModule} className="space-y-4">
                      <div className="grid sm:grid-cols-4 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-[#3F3E20] mb-1">Ordem *</label>
                          <input
                            type="number"
                            min={1}
                            required
                            value={moduleForm.order_index}
                            onChange={(e) => setModuleForm({ ...moduleForm, order_index: e.target.value })}
                            className="w-full p-3 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                          />
                        </div>
                        <div className="sm:col-span-3 flex items-end pb-2">
                          <label className="flex items-center space-x-2 text-xs font-bold text-[#3F3E20] cursor-pointer">
                            <input
                              type="checkbox"
                              checked={moduleForm.is_published}
                              onChange={(e) => setModuleForm({ ...moduleForm, is_published: e.target.checked })}
                              className="w-4 h-4 accent-[#BE4A01]"
                            />
                            <span>Módulo publicado (visível para estudantes)</span>
                          </label>
                        </div>
                      </div>

                      <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-[#3F3E20] mb-1">Título (PT) *</label>
                          <input
                            type="text"
                            required
                            value={moduleForm.title_pt}
                            onChange={(e) => setModuleForm({ ...moduleForm, title_pt: e.target.value })}
                            className="w-full p-3 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-[#3F3E20] mb-1">Título (EN)</label>
                          <input
                            type="text"
                            value={moduleForm.title_en}
                            onChange={(e) => setModuleForm({ ...moduleForm, title_en: e.target.value })}
                            className="w-full p-3 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                          />
                        </div>
                      </div>

                      <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-[#3F3E20] mb-1">Descrição (PT)</label>
                          <textarea
                            rows={2}
                            value={moduleForm.description_pt}
                            onChange={(e) => setModuleForm({ ...moduleForm, description_pt: e.target.value })}
                            className="w-full p-3 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-[#3F3E20] mb-1">Descrição (EN)</label>
                          <textarea
                            rows={2}
                            value={moduleForm.description_en}
                            onChange={(e) => setModuleForm({ ...moduleForm, description_en: e.target.value })}
                            className="w-full p-3 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#3F3E20] mb-1">
                          URL do Áudio do Cordel (MP3 / Supabase Storage)
                        </label>
                        <input
                          type="text"
                          value={moduleForm.cordel_audio_url}
                          onChange={(e) => setModuleForm({ ...moduleForm, cordel_audio_url: e.target.value })}
                          placeholder="https://...supabase.co/storage/v1/object/public/..."
                          className="w-full p-3 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                        />
                      </div>

                      <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-[#3F3E20] mb-1">Letra do Cordel (PT)</label>
                          <textarea
                            rows={4}
                            value={moduleForm.cordel_lyrics_pt}
                            onChange={(e) => setModuleForm({ ...moduleForm, cordel_lyrics_pt: e.target.value })}
                            className="w-full p-3 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-[#3F3E20] mb-1">Letra do Cordel (EN)</label>
                          <textarea
                            rows={4}
                            value={moduleForm.cordel_lyrics_en}
                            onChange={(e) => setModuleForm({ ...moduleForm, cordel_lyrics_en: e.target.value })}
                            className="w-full p-3 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={savingAdmin}
                        className="w-full py-3.5 bg-[#BE4A01] hover:bg-[#9E3B00] text-white rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center space-x-2 shadow-md transition"
                      >
                        <Save className="w-4 h-4" />
                        <span>{savingAdmin ? 'Salvando...' : 'Salvar Alterações do Módulo'}</span>
                      </button>
                    </form>
                  )}
                </div>
              )}
            </>
          )}

          {adminTab === 'news' && (
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#C5C29F]/70 shadow-md space-y-6">
              <div className="flex flex-wrap justify-between items-center gap-4 border-b border-[#C5C29F]/40 pb-4">
                <div>
                  <h3 className="font-bold text-base text-[#3F3E20]">
                    Gerenciar Notícias & Projetos Ativos ({newsList.length})
                  </h3>
                  <p className="text-xs text-[#3F3E20]/70">
                    Os itens publicados aparecem automaticamente na seção <strong>Notícias</strong> da página inicial (Instagram {SHEMA_INSTAGRAM_HANDLE}).
                  </p>
                </div>
                <button
                  onClick={openCreateNews}
                  className="bg-[#BE4A01] hover:bg-[#9E3B00] text-white px-4 py-2.5 rounded-xl text-xs font-bold flex items-center space-x-2 shadow transition"
                >
                  <Plus className="w-4 h-4" />
                  <span>Nova Notícia</span>
                </button>
              </div>

              {showNewsForm && (
                <form
                  onSubmit={handleSaveNews}
                  className="p-6 rounded-2xl border-2 border-[#BE4A01]/40 bg-[#F6F5EB] space-y-4"
                >
                  <div className="flex justify-between items-center border-b border-[#C5C29F]/50 pb-2">
                    <h4 className="font-bold text-sm text-[#3F3E20]">
                      {editingNewsId ? 'Editar Notícia' : 'Publicar Nova Notícia'}
                    </h4>
                    <button
                      type="button"
                      onClick={() => {
                        setShowNewsForm(false);
                        setEditingNewsId(null);
                      }}
                      className="text-[#3F3E20]/60 hover:text-[#3F3E20]"
                      aria-label="Fechar formulário"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid sm:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[#3F3E20] mb-1">Ordem</label>
                      <input
                        type="number"
                        min={1}
                        required
                        value={newsForm.order_index}
                        onChange={(e) => setNewsForm({ ...newsForm, order_index: e.target.value })}
                        className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#3F3E20] mb-1">Cor do Selo</label>
                      <select
                        value={newsForm.badge_color}
                        onChange={(e) => setNewsForm({ ...newsForm, badge_color: e.target.value })}
                        className="w-full p-2.5 text-xs font-bold rounded-xl border border-[#C5C29F] bg-white text-[#3F3E20]"
                      >
                        <option value="telha">Telha (Projeto)</option>
                        <option value="azul">Azul Shemá (Depoimento)</option>
                        <option value="verde">Verde Claro (Atualização)</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2 flex items-end pb-2">
                      <label className="flex items-center space-x-2 text-xs font-bold text-[#3F3E20] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={newsForm.is_published}
                          onChange={(e) => setNewsForm({ ...newsForm, is_published: e.target.checked })}
                          className="w-4 h-4 accent-[#BE4A01]"
                        />
                        <span>Notícia publicada (visível na página inicial)</span>
                      </label>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[#3F3E20] mb-1">Título (PT) *</label>
                      <input
                        type="text"
                        required
                        value={newsForm.title_pt}
                        onChange={(e) => setNewsForm({ ...newsForm, title_pt: e.target.value })}
                        placeholder="Ex: Workshop OBT no campo"
                        className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#3F3E20] mb-1">Título (EN)</label>
                      <input
                        type="text"
                        value={newsForm.title_en}
                        onChange={(e) => setNewsForm({ ...newsForm, title_en: e.target.value })}
                        placeholder="Ex: OBT Workshop in the field"
                        className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-white"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[#3F3E20] mb-1">Selo / Categoria (PT)</label>
                      <input
                        type="text"
                        value={newsForm.category_pt}
                        onChange={(e) => setNewsForm({ ...newsForm, category_pt: e.target.value })}
                        placeholder="Ex: Projeto Ativo"
                        className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#3F3E20] mb-1">Selo / Categoria (EN)</label>
                      <input
                        type="text"
                        value={newsForm.category_en}
                        onChange={(e) => setNewsForm({ ...newsForm, category_en: e.target.value })}
                        placeholder="Ex: Active Project"
                        className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-white"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[#3F3E20] mb-1">Resumo (PT)</label>
                      <textarea
                        rows={3}
                        value={newsForm.summary_pt}
                        onChange={(e) => setNewsForm({ ...newsForm, summary_pt: e.target.value })}
                        className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#3F3E20] mb-1">Resumo (EN)</label>
                      <textarea
                        rows={3}
                        value={newsForm.summary_en}
                        onChange={(e) => setNewsForm({ ...newsForm, summary_en: e.target.value })}
                        className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-white"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[#3F3E20] mb-1">
                        URL da Imagem (Capa)
                      </label>
                      <input
                        type="text"
                        value={newsForm.image_url}
                        onChange={(e) => setNewsForm({ ...newsForm, image_url: e.target.value })}
                        placeholder="https://..."
                        className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#3F3E20] mb-1">
                        Link Externo (ex.: post do Instagram)
                      </label>
                      <input
                        type="text"
                        value={newsForm.external_url}
                        onChange={(e) => setNewsForm({ ...newsForm, external_url: e.target.value })}
                        placeholder={SHEMA_INSTAGRAM_URL}
                        className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-white"
                      />
                    </div>
                  </div>

                  {isSafeHttpUrl(newsForm.image_url) && (
                    <div className="h-32 w-full sm:w-56 rounded-xl overflow-hidden border border-[#C5C29F] bg-[#3F3E20]">
                      <img
                        src={newsForm.image_url}
                        alt="Pré-visualização"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    </div>
                  )}

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setShowNewsForm(false);
                        setEditingNewsId(null);
                      }}
                      className="px-4 py-2.5 rounded-xl border border-[#C5C29F] bg-white text-xs font-bold text-[#3F3E20]"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={savingAdmin}
                      className="px-5 py-2.5 bg-[#BE4A01] hover:bg-[#9E3B00] text-white rounded-xl text-xs font-bold flex items-center space-x-2"
                    >
                      <Save className="w-4 h-4" />
                      <span>
                        {savingAdmin ? 'Salvando...' : editingNewsId ? 'Salvar Notícia' : 'Publicar Notícia'}
                      </span>
                    </button>
                  </div>
                </form>
              )}

              {newsList.length === 0 ? (
                <div className="p-8 rounded-2xl border border-dashed border-[#C5C29F] text-center bg-[#F6F5EB] space-y-1">
                  <p className="text-xs font-bold text-[#3F3E20]">Nenhuma notícia cadastrada ainda.</p>
                  <p className="text-[11px] text-[#3F3E20]/70">
                    Clique em &quot;Nova Notícia&quot; acima para publicar o primeiro destaque na página inicial.
                  </p>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {newsList
                    .slice()
                    .sort((a, b) => (Number(a.order_index) || 0) - (Number(b.order_index) || 0))
                    .map((item) => {
                      const published = item.is_published !== false;
                      return (
                        <div
                          key={item.id}
                          className="rounded-2xl border border-[#C5C29F]/60 bg-[#F6F5EB] overflow-hidden flex flex-col justify-between"
                        >
                          <div>
                            <div className="h-32 bg-[#3F3E20] relative overflow-hidden flex items-center justify-center">
                              {isSafeHttpUrl(item.image_url) ? (
                                <img
                                  src={item.image_url}
                                  alt={item.title_pt}
                                  className="w-full h-full object-cover opacity-80"
                                  onError={(e) => {
                                    e.currentTarget.style.display = 'none';
                                  }}
                                />
                              ) : (
                                <Newspaper className="w-8 h-8 text-[#C5C29F]/50" />
                              )}
                              <span
                                className={`absolute top-2.5 right-2.5 text-[10px] font-bold px-2 py-0.5 rounded ${getNewsBadgeClass(
                                  item.badge_color
                                )}`}
                              >
                                {item.category_pt}
                              </span>
                              <span
                                className={`absolute top-2.5 left-2.5 text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase ${
                                  published
                                    ? 'bg-emerald-100 text-emerald-900'
                                    : 'bg-amber-100 text-amber-800 border border-amber-300'
                                }`}
                              >
                                {published ? 'Publicada' : 'Rascunho'}
                              </span>
                            </div>
                            <div className="p-4 space-y-1.5">
                              <span className="text-[10px] font-extrabold text-[#BE4A01] uppercase">
                                Ordem #{item.order_index || 1}
                              </span>
                              <h4 className="font-bold text-sm text-[#3F3E20]">{item.title_pt}</h4>
                              <p className="text-[11px] text-[#3F3E20]/70 line-clamp-2">{item.summary_pt}</p>
                            </div>
                          </div>

                          <div className="px-4 pb-4 pt-2 border-t border-[#C5C29F]/40 flex items-center gap-2">
                            <button
                              onClick={() => openEditNews(item)}
                              className="flex-1 py-2 px-3 bg-[#3F3E20] hover:bg-[#BE4A01] text-white rounded-xl text-xs font-bold transition flex items-center justify-center space-x-1.5"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              <span>Editar</span>
                            </button>
                            <button
                              onClick={() => handleToggleNewsPublish(item)}
                              className="p-2 rounded-xl border border-[#C5C29F] bg-white hover:bg-[#C5C29F]/30 text-[#3F3E20]"
                              title={published ? 'Ocultar notícia' : 'Publicar notícia'}
                            >
                              {published ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                            </button>
                            <button
                              onClick={() => handleDeleteNews(item)}
                              className="p-2 rounded-xl border border-red-200 bg-white hover:bg-red-50 text-red-600"
                              title="Excluir notícia"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                </div>
              )}
            </div>
          )}

          {adminTab === 'users' && (
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#C5C29F]/70 shadow-md space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-[#C5C29F]/40 pb-4">
                <div>
                  <h3 className="font-bold text-base text-[#3F3E20]">Usuários Cadastrados na Plataforma</h3>
                  <p className="text-xs text-[#3F3E20]/70">
                    Todo novo cadastro inicia como <strong>Estudante</strong>. Altere o perfil abaixo para promover a{' '}
                    <strong>Professor OBT</strong> ou <strong>Administrador</strong>.
                  </p>
                </div>
                <div className="relative w-full sm:w-64">
                  <Search className="w-4 h-4 text-[#3F3E20]/50 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Buscar nome, e-mail ou base..."
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB] focus:outline-none focus:border-[#BE4A01]"
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#C5C29F]/50 text-[11px] uppercase tracking-wider text-[#3F3E20]/70">
                      <th className="py-3 px-3">Missionário / Usuário</th>
                      <th className="py-3 px-3">Base JOCUM</th>
                      <th className="py-3 px-3">Perfil Atual</th>
                      <th className="py-3 px-3 text-right">Definir Nível de Acesso</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#C5C29F]/30 text-xs">
                    {filteredUsers.map((user) => (
                      <tr key={user.id} className="hover:bg-[#F6F5EB]/70 transition">
                        <td className="py-3.5 px-3">
                          <p className="font-bold text-[#3F3E20]">{user.full_name}</p>
                          <p className="text-[11px] text-[#3F3E20]/60">{user.email}</p>
                        </td>
                        <td className="py-3.5 px-3 text-[#3F3E20]/80">{user.ywam_base || '—'}</td>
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
                        <td className="py-3.5 px-3 text-right">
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
                      </tr>
                    ))}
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
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 sm:p-8 border border-[#C5C29F] shadow-2xl space-y-5 relative">
            <button
              type="button"
              onClick={() => setShowAuthModal(false)}
              className="absolute top-4 right-4 text-[#3F3E20]/60 hover:text-[#3F3E20]"
              aria-label="Fechar"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <h3 className="font-extrabold text-lg text-[#3F3E20]">
                {authMode === 'login' ? 'Acessar Plataforma OBT' : 'Criar Conta (Estudante)'}
              </h3>
              <p className="text-xs text-[#3F3E20]/70">
                {authMode === 'login'
                  ? 'Entre com seu e-mail e senha para continuar seus módulos.'
                  : 'Todo novo cadastro inicia automaticamente com perfil de Estudante.'}
              </p>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-3.5">
              {authMode === 'signup' && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-[#3F3E20] mb-1">Nome Completo *</label>
                    <input
                      type="text"
                      required
                      value={authForm.full_name}
                      onChange={(e) => setAuthForm({ ...authForm, full_name: e.target.value })}
                      placeholder="Seu nome completo"
                      className="w-full p-3 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#3F3E20] mb-1">Base JOCUM / Organização</label>
                    <input
                      type="text"
                      value={authForm.ywam_base}
                      onChange={(e) => setAuthForm({ ...authForm, ywam_base: e.target.value })}
                      placeholder="Ex: JOCUM Curitiba"
                      className="w-full p-3 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-bold text-[#3F3E20] mb-1">E-mail *</label>
                <input
                  type="email"
                  required
                  value={authForm.email}
                  onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                  placeholder="seu@email.com"
                  className="w-full p-3 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#3F3E20] mb-1">Senha *</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={authForm.password}
                  onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                  placeholder="Mínimo 6 caracteres"
                  className="w-full p-3 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                />
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3.5 bg-[#BE4A01] hover:bg-[#9E3B00] text-white rounded-xl text-xs font-bold uppercase tracking-wider shadow-md transition"
              >
                {authLoading
                  ? 'Aguarde...'
                  : authMode === 'login'
                  ? 'Entrar na Plataforma'
                  : 'Cadastrar como Estudante'}
              </button>
            </form>

            <div className="text-center pt-1">
              <button
                type="button"
                onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')}
                className="text-xs font-bold text-[#BE4A01] hover:underline"
              >
                {authMode === 'login'
                  ? 'Ainda não tem conta? Cadastre-se aqui'
                  : 'Já possui conta? Voltar para o login'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* MODAL DE CONFIRMAÇÃO SEGURO (substitui window.confirm)            */}
      {/* ================================================================= */}
      {confirmModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 space-y-4 border border-[#C5C29F] shadow-2xl">
            <h3 className="font-bold text-base text-[#3F3E20]">{confirmModal.title}</h3>
            <p className="text-xs text-[#3F3E20]/80 leading-relaxed" style={{ fontFamily: "'Merriweather', serif" }}>
              {confirmModal.message}
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setConfirmModal(null)}
                className="px-4 py-2 rounded-xl border border-[#C5C29F] text-xs font-bold text-[#3F3E20] hover:bg-[#F6F5EB]"
              >
                Cancelar
              </button>
              <button
                onClick={confirmModal.onConfirm}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold"
              >
                Confirmar Exclusão
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* NOTIFICAÇÃO TOAST                                                 */}
      {/* ================================================================= */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 max-w-sm px-5 py-3.5 rounded-xl shadow-2xl z-50 flex items-center space-x-3 border text-xs font-bold ${
            toast.type === 'error'
              ? 'bg-[#3F3E20] text-[#F6F5EB] border-[#BE4A01]'
              : 'bg-[#3F3E20] text-[#F6F5EB] border-[#C5C29F]/40'
          }`}
        >
          {toast.type === 'error' ? (
            <AlertTriangle className="w-4 h-4 text-[#BE4A01] shrink-0" />
          ) : (
            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
          )}
          <span>{toast.message}</span>
          <button onClick={() => setToast(null)} className="text-[#C5C29F] hover:text-white ml-1" aria-label="Fechar">
            <X className="w-3.5 h-3.5" />
          </button>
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
