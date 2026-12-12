import React, { useState, useEffect, useMemo } from 'react';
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
  Instagram,
  QrCode,
  CreditCard,
  MessageCircle,
  Plus,
  ShieldCheck,
  ChevronDown,
  Volume2,
  X,
  Check,
  Users,
  LogOut,
  Search
} from 'lucide-react';

// ============================================================================
// CREDENCIAIS DO SUPABASE CONFIGURADAS (Project Settings > API)
// ============================================================================
const SUPABASE_URL = 'https://buccswnrmghajttvwtro.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_hBC-cj5NFsF3CikfkTSqZA_ENFedRgs';
// ============================================================================

const getEnvVar = (key) => {
  try {
    if (typeof process !== 'undefined' && process.env && process.env[key]) {
      return process.env[key];
    }
  } catch {
    // Ignora caso process não exista no navegador
  }
  try {
    const metaEnv = new Function('return import.meta.env')();
    if (metaEnv && metaEnv[key]) {
      return metaEnv[key];
    }
  } catch {
    // Ignora em ambientes de compilação que não usam ES Modules nativos
  }
  return '';
};

const ENV_URL = getEnvVar('VITE_SUPABASE_URL');
const ENV_KEY = getEnvVar('VITE_SUPABASE_ANON_KEY');

const DEFAULT_SB_URL =
  SUPABASE_URL && SUPABASE_URL !== 'COLE_SUA_PROJECT_URL_AQUI' && SUPABASE_URL.startsWith('http')
    ? SUPABASE_URL.trim()
    : ENV_URL.trim();

const DEFAULT_SB_KEY =
  SUPABASE_ANON_KEY && SUPABASE_ANON_KEY !== 'COLE_SUA_ANON_PUBLIC_KEY_AQUI'
    ? SUPABASE_ANON_KEY.trim()
    : ENV_KEY.trim();

/**
 * ============================================================================
 * READY VESSELS ONLINE (SHEMA) — APLICAÇÃO WEB COMPLETA (LANDING + LMS + CMS)
 * ============================================================================
 * Arquitetura:
 * - Identidade Visual: Paleta Oficial SHEMÁ (#F6F5EB, #BE4A01, #3F3E20, #777D45, #89AAA3, #C5C29F, #0A0703)
 * - Tipografia: Montserrat, Montserrat Alternates, Merriweather, Playfair Display
 * - Backend: Integração direta via REST/Auth API com o banco PostgreSQL no Supabase
 * - Mídia: Suporte a YouTube "Não Listado" para aulas e Supabase Storage para Cordel/PDFs
 */

// ----------------------------------------------------------------------------
// 1. DICIONÁRIO BILÍNGUE (PORTUGUÊS / INGLÊS)
// ----------------------------------------------------------------------------
const TRANSLATIONS = {
  pt: {
    view_landing: 'Visão Pública',
    view_lms: 'Área do Aluno (LMS)',
    view_admin: 'Painel Admin (CMS)',
    tagline: 'ORAL BIBLICAL TRANSLATION WORKSHOP',
    nav_shema: 'Sobre o SHEMA',
    nav_trilha: '10 Módulos',
    nav_news: 'Notícias',
    nav_faq: 'FAQ',
    nav_donate: 'Ofertar',
    btn_login: 'Entrar / Cadastrar',
    btn_enter_platform: 'Acessar Treinamento',
    hero_quote: '"Assim na terra como no céu — Até que todos ouçam."',
    hero_badge: 'Treinamento Online & Coleta de Áudios Bíblicos',
    hero_title: 'Workshop Ready Vessels: Tradução Oral da Bíblia',
    hero_subtitle:
      'Capacitando missionários e organizações da JOCUM ao redor do mundo a utilizarem ferramentas de coleta de áudio, cordéis de memorização e análise indutiva de gêneros discursivos.',
    hero_cta_demo: 'Iniciar Trilha do Aluno',
    hero_cta_donate: 'Apoiar o Ministério',
    stat_1: 'Módulos Sequenciais',
    stat_2: 'Memorização em Áudio',
    stat_3: 'Abas 1 a 5 de Coleta',
    shema_tag: 'COMUNIDADE & VISÃO',
    shema_title: 'O que é o SHEMA?',
    shema_desc:
      'Baseado em Deuteronômio 6 (Shemá = Ouvir e Internalizar), o SHEMA é uma comunidade solidária de jocumeiros dedicados a ver a Palavra de Deus celebrada em todas as línguas maternas.',
    obt_model_title: 'OBT (Oral Biblical Translation)',
    obt_model_desc:
      'Tradução direta da Bíblia na modalidade oral, priorizando povos não-alfabetizados ou de forte tradição oratória.',
    omt_model_title: 'OMT (Oral Multimodal Translation)',
    omt_model_desc:
      'Integração de áudio, arte visual, drama e cordel para comunicação integral em contextos culturais diversos.',
    tripe_title: 'O Tripé do Ready Vessels',
    tripe_1_title: 'Metodologia Pedagógica',
    tripe_1_desc: 'Manual do Aluno focado em gêneros discursivos e registros linguísticos.',
    tripe_2_title: 'Ferramenta Tecnológica',
    tripe_2_desc: 'Aplicativo próprio para gravação, edição e checagem de áudios em campo.',
    tripe_3_title: 'Cordel & Internalização',
    tripe_3_desc: 'Recurso mnemônico em poesia popular para memorização diária da equipe.',
    trilha_tag: 'CURRÍCULO DO WORKSHOP',
    trilha_title: 'Trilha de Aprendizagem Ready Vessels',
    trilha_desc: 'Estrutura pedagógica sequencial de 10 módulos para capacitação autônoma de missionários em campo.',
    insta_tag: 'NOTÍCIAS DE CAMPO',
    insta_title: 'Projetos Ativos & Comunidade @shemaywam',
    donate_tag: 'APOIE O MINISTÉRIO',
    donate_title: 'Invista na Tradução Bíblica Oral',
    donate_desc:
      'Sua oferta viabiliza workshops presenciais, treinamento de tutores locais e o desenvolvimento de ferramentas tecnológicas de coleta de áudio.',
    donate_card_title: 'Registrar Oferta ao Ministério',
    donate_method: 'Forma de Contribuição',
    btn_confirm_donate: 'Confirmar Intenção de Oferta',
    faq_tag: 'PERGUNTAS FREQUENTES',
    faq_title: 'Dúvidas sobre o Treinamento',
    lms_back: 'Voltar ao Site',
    lms_course_title: 'Ready Vessels Online — Trilha do Aluno',
    lms_progress: 'Progresso na Trilha',
    cordel_widget_t: 'Cordel de Internalização do Módulo (Áudio Diário)',
    cordel_widget_sub: 'Ouça o cordel antes de iniciar as aulas para internalizar os conceitos',
    btn_play_cordel: 'Ouvir Cordel',
    btn_lyrics: 'Ver Letra',
    btn_download_audio: 'Baixar Áudio MP3 (Offline)',
    btn_complete_lesson: 'Concluir Aula',
    tab_qa: 'Dúvidas (Q&A)',
    tab_dynamics: 'Dinâmica Prática',
    tab_materials: 'PDFs de Apoio',
    qa_form_title: 'Tem alguma dúvida sobre o conteúdo ou aplicação em campo?',
    btn_send_comment: 'Enviar Dúvida',
    dyn_title: 'Dinâmica Prática da Aula',
    materials_header: 'Materiais Complementares (PDF)',
    trilha_playlist_t: 'Trilha dos 10 Módulos',
    support_wsp: 'Suporte via WhatsApp',
    support_wsp_desc: 'Dúvidas no uso do aplicativo ou cronogramas no campo? Fale diretamente com a equipe.',
    btn_logout: 'Sair'
  },
  en: {
    view_landing: 'Public View',
    view_lms: 'Student LMS',
    view_admin: 'Admin CMS',
    tagline: 'ORAL BIBLICAL TRANSLATION WORKSHOP',
    nav_shema: 'About SHEMA',
    nav_trilha: '10 Modules',
    nav_news: 'News',
    nav_faq: 'FAQ',
    nav_donate: 'Donate',
    btn_login: 'Sign In / Register',
    btn_enter_platform: 'Access Training',
    hero_quote: '"On earth as it is in heaven — Until all hear."',
    hero_badge: 'Online Training & Biblical Audio Collection',
    hero_title: 'Ready Vessels Workshop: Oral Biblical Translation',
    hero_subtitle:
      'Equipping YWAM missionaries and organizations worldwide with audio collection tools, cordel memorization, and inductive discourse analysis.',
    hero_cta_demo: 'Start Student Track',
    hero_cta_donate: 'Support Ministry',
    stat_1: 'Sequential Modules',
    stat_2: 'Audio Memorization',
    stat_3: 'Collection Tabs 1-5',
    shema_tag: 'COMMUNITY & VISION',
    shema_title: 'What is SHEMA?',
    shema_desc:
      "Based on Deuteronomy 6 (Shema = Hear and Internalize), SHEMA is a supportive community of YWAM workers dedicated to seeing God's Word celebrated in all mother tongues.",
    obt_model_title: 'OBT (Oral Biblical Translation)',
    obt_model_desc:
      'Direct translation of the Bible in oral modality, prioritizing non-literate peoples or strong oral traditions.',
    omt_model_title: 'OMT (Oral Multimodal Translation)',
    omt_model_desc:
      'Integration of audio, visual art, drama, and cordel for holistic communication in diverse cultural contexts.',
    tripe_title: 'The Ready Vessels Tripod',
    tripe_1_title: 'Pedagogical Methodology',
    tripe_1_desc: 'Student Manual focused on discourse genres and linguistic registers.',
    tripe_2_title: 'Technological Tool',
    tripe_2_desc: 'Dedicated app for field audio recording, editing, and checking.',
    tripe_3_title: 'Cordel & Internalization',
    tripe_3_desc: 'Mnemonic resource in popular poetry for daily team memorization.',
    trilha_tag: 'WORKSHOP CURRICULUM',
    trilha_title: 'Ready Vessels Learning Track',
    trilha_desc: 'Sequential 10-module pedagogical structure for autonomous field missionary training.',
    insta_tag: 'FIELD NEWS',
    insta_title: 'Active Projects & Community @shemaywam',
    donate_tag: 'SUPPORT THE MINISTRY',
    donate_title: 'Invest in Oral Biblical Translation',
    donate_desc:
      'Your gift enables in-person workshops, local tutor training, and technological development of audio collection tools.',
    donate_card_title: 'Register Ministry Offering',
    donate_method: 'Contribution Method',
    btn_confirm_donate: 'Confirm Offering',
    faq_tag: 'FREQUENTLY ASKED QUESTIONS',
    faq_title: 'Questions About the Training',
    lms_back: 'Back to Site',
    lms_course_title: 'Ready Vessels Online — Student Track',
    lms_progress: 'Track Progress',
    cordel_widget_t: 'Module Internalization Cordel (Daily Audio)',
    cordel_widget_sub: 'Listen to the cordel before starting lessons to internalize key concepts',
    btn_play_cordel: 'Play Cordel',
    btn_lyrics: 'Read Lyrics',
    btn_download_audio: 'Download MP3 Audio (Offline)',
    btn_complete_lesson: 'Complete Lesson',
    tab_qa: 'Questions (Q&A)',
    tab_dynamics: 'Practical Exercise',
    tab_materials: 'Support PDFs',
    qa_form_title: 'Have a question about the lesson or field application?',
    btn_send_comment: 'Submit Question',
    dyn_title: 'Lesson Practical Exercise',
    materials_header: 'Support Materials (PDF)',
    trilha_playlist_t: '10-Module Track',
    support_wsp: 'WhatsApp Support',
    support_wsp_desc: 'Questions using the app or field schedules? Speak directly with our team.',
    btn_logout: 'Sign Out'
  }
};

// ----------------------------------------------------------------------------
// 2. DADOS INICIAIS DE FALLBACK (USADOS ANTES DE CONECTAR AS CHAVES DO SUPABASE)
// ----------------------------------------------------------------------------
const INITIAL_USERS = [
  {
    id: 'u-1',
    full_name: 'Ana Maria Souza',
    email: 'ana.maria@jocum.org.br',
    ywam_base: 'JOCUM Manaus',
    role: 'student'
  },
  {
    id: 'u-2',
    full_name: 'Dr. Roberto Mendes',
    email: 'roberto.rv@shemaywam.com',
    ywam_base: 'Equipe Ready Vessels',
    role: 'teacher'
  }
];

const INITIAL_MODULES = [
  {
    id: 'm1',
    order_index: 1,
    title_pt: 'Introdução ao Ready Vessels',
    title_en: 'Introduction to Ready Vessels',
    description_pt: 'Apresentação do programa, sua origem, conceitos de OBT e OMT e o Tripé do Ready Vessels.',
    description_en: 'Program overview, origin, OBT and OMT concepts, and the Ready Vessels Tripod.',
    cordel_audio_url: '',
    cordel_lyrics_pt: 'Ouça com atenção a história que vamos contar,\nDo Ready Vessels na terra para os povos alcançar.\nCom oralidade viva e a Palavra no coração,\nLevaremos o Evangelho a toda língua e nação!',
    cordel_lyrics_en: 'Listen closely to the story we are about to tell,\nOf Ready Vessels on earth so all peoples may hear well.\nWith living orality and the Word in every heart,\nTo every tongue and nation we will do our part!'
  },
  {
    id: 'm2',
    order_index: 2,
    title_pt: 'Cordel de Internalização',
    title_en: 'Internalization Cordel',
    description_pt: 'O cordel como ferramenta de apoio ao processo de aprendizagem, internalização e escuta diária.',
    description_en: 'Cordel as a support tool for learning, internalization, and daily listening.',
    cordel_audio_url: '',
    cordel_lyrics_pt: 'O cordel é ferramenta de memória e tradição,\nAjuda o tradutor a guardar cada lição.',
    cordel_lyrics_en: 'Cordel is a tool of memory and tradition,\nHelping the translator keep every lesson in vision.'
  },
  {
    id: 'm3',
    order_index: 3,
    title_pt: 'Aplicativo Ready Vessels',
    title_en: 'Ready Vessels Application',
    description_pt: 'Orientação prática sobre as abas 1 a 5 do aplicativo, gravação, edição e qualidade de som.',
    description_en: 'Practical guidance on app tabs 1 to 5, recording, audio editing, and sound quality.',
    cordel_audio_url: '',
    cordel_lyrics_pt: 'Abas um até a cinco vamos juntos explorar,\nGravando com qualidade para o povo escutar.',
    cordel_lyrics_en: 'Tabs one through five together we will explore,\nRecording with clarity for people to hear and adore.'
  },
  {
    id: 'm4',
    order_index: 4,
    title_pt: 'Gêneros Discursivos e Registros',
    title_en: 'Discourse Genres and Registers',
    description_pt: 'Importância, definições e taxonomias dos gêneros discursivos e níveis de registro.',
    description_en: 'Importance, definitions, and taxonomies of discourse genres and register levels.',
    cordel_audio_url: '',
    cordel_lyrics_pt: 'Cada texto tem seu jeito, seu gênero e tom,\nIdentificar o registro deixa o áudio muito bom.',
    cordel_lyrics_en: 'Every text has its style, its genre and tone,\nIdentifying the register makes the meaning known.'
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
    cordel_lyrics_en: ''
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
    cordel_lyrics_en: ''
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
    cordel_lyrics_en: ''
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
    cordel_lyrics_en: ''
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
    cordel_lyrics_en: ''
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
    cordel_lyrics_en: ''
  }
];

const INITIAL_LESSONS = [
  {
    id: 'l1',
    module_id: 'm1',
    order_index: 1,
    title_pt: 'Aula 01: O que é o Ready Vessels e o Tripé do Workshop',
    title_en: 'Lesson 01: What is Ready Vessels & The Workshop Tripod',
    summary_pt: 'Visão histórica do surgimento do Ready Vessels dentro da comunidade SHEMA/JOCUM e as diferenças práticas entre OBT e OMT.',
    summary_en: 'Historical overview of Ready Vessels within the SHEMA/YWAM community and practical differences between OBT and OMT.',
    bunny_video_id: 'dQw4w9WgXcQ',
    offline_audio_mp3_url: '#offline-mp3-aula-01',
    practical_dynamic_pt:
      'Reúna-se com sua equipe local ou parceiro de estudo e identifique 3 histórias bíblicas que melhor comunicam a cosmovisão da comunidade onde vocês servem. Anote se elas pertencem ao modelo OBT puro ou OMT.',
    practical_dynamic_en:
      'Meet with your local team or study partner and identify 3 biblical stories that best communicate the worldview of the community you serve. Note whether they fit pure OBT or OMT.',
    materials: [
      { id: 'mat1', title_pt: 'Manual-do-Aluno-Ready-Vessels-Cap1.pdf', title_en: 'Ready-Vessels-Student-Manual-Ch1.pdf', file_url: '#' },
      { id: 'mat2', title_pt: 'Cronograma-Estudo-10-Modulos.pdf', title_en: '10-Modules-Study-Schedule.pdf', file_url: '#' }
    ]
  },
  {
    id: 'l2',
    module_id: 'm3',
    order_index: 1,
    title_pt: 'Aula 01: Abas 1 a 5 do Aplicativo e Qualidade Sonora',
    title_en: 'Lesson 01: App Tabs 1 to 5 and Sound Quality',
    summary_pt: 'Demonstração completa das abas de gravação, corte, marcação de versículos e posicionamento de microfone no campo.',
    summary_en: 'Complete walkthrough of recording, trimming, verse-marking tabs, and microphone placement in the field.',
    bunny_video_id: 'dQw4w9WgXcQ',
    offline_audio_mp3_url: '#offline-mp3-aula-03',
    practical_dynamic_pt:
      'Abra a Aba 2 do aplicativo Ready Vessels, grave uma narrativa oral de 60 segundos mantendo 15cm de distância do microfone e aplique o filtro de redução de ruído.',
    practical_dynamic_en:
      'Open Tab 2 of the Ready Vessels app, record a 60-second oral narrative keeping 15cm from the microphone, and apply the noise reduction filter.',
    materials: [
      { id: 'mat3', title_pt: 'Guia-Rapido-Abas-1-a-5-App-RV.pdf', title_en: 'Quick-Guide-Tabs-1-to-5-RV-App.pdf', file_url: '#' }
    ]
  }
];

const INITIAL_QUESTIONS = [
  {
    id: 'q1',
    lesson_id: 'l1',
    student_name: 'Ana Maria (Base JOCUM Manaus)',
    question_text:
      'Em comunidades onde já existe uma tradução escrita antiga, mas ninguém lê no dia a dia, devemos iniciar pelo modelo OBT ou OMT?',
    created_at: 'Há 2 horas',
    answers: [
      {
        id: 'a1',
        teacher_name: 'Dr. Roberto Mendes',
        role: 'teacher',
        answer_text:
          'Excelente pergunta, Ana! Quando a cultura é primariamente oral, recomendamos iniciar pelo OBT puro para garantir naturalidade discursiva na língua materna, incorporando elementos multimodais (OMT) na etapa de engajamento comunitário.',
        created_at: 'Há 1 hora'
      }
    ]
  }
];

const FAQ_ITEMS = [
  {
    q_pt: 'Quem pode participar do treinamento Ready Vessels Online?',
    a_pt: 'Missionários da JOCUM e obreiros de organizações parceiras com no mínimo 18 anos envolvidos ou interessados em projetos de Tradução Bíblica Oral (OBT/OMT).',
    q_en: 'Who can participate in the Ready Vessels Online training?',
    a_en: 'YWAM missionaries and workers from partner organizations aged 18+ involved or interested in Oral Biblical Translation (OBT/OMT) projects.'
  },
  {
    q_pt: 'Consigo estudar em locais com internet fraca ou intermitente?',
    a_pt: 'Sim! Todas as aulas contam com versão leve em áudio MP3 e PDFs de apoio que podem ser baixados para estudo offline no campo missionário.',
    q_en: 'Can I study in locations with weak or intermittent internet?',
    a_en: 'Yes! All lessons include lightweight MP3 audio versions and support PDFs that can be downloaded for offline study on the mission field.'
  },
  {
    q_pt: 'Como funciona a caixa de Perguntas e Respostas (Q&A)?',
    a_pt: 'Em cada aula você pode enviar suas dúvidas técnicas ou exegéticas. Somente instrutores certificados do Ready Vessels têm permissão para responder oficialmente.',
    q_en: 'How does the Questions & Answers (Q&A) box work?',
    a_en: 'In each lesson you can submit technical or exegetical questions. Only certified Ready Vessels instructors have permission to provide official answers.'
  }
];

// ----------------------------------------------------------------------------
// 3. COMPONENTE PRINCIPAL
// ----------------------------------------------------------------------------
export default function App() {
  // Carrega fontes oficiais do Manual SHEMÁ no cabeçalho do documento
  useEffect(() => {
    const linkId = 'shema-google-fonts';
    if (!document.getElementById(linkId)) {
      const link = document.createElement('link');
      link.id = linkId;
      link.rel = 'stylesheet';
      link.href =
        'https://fonts.googleapis.com/css2?family=Merriweather:ital,wght@0,300;0,400;0,700;1,400&family=Montserrat+Alternates:wght@600;700;800&family=Montserrat:wght@400;500;600;700;800&family=Playfair+Display:ital,wght@0,600;0,700;1,600&display=swap';
      document.head.appendChild(link);
    }
  }, []);

  // Estados Globais da Interface
  const [lang, setLang] = useState('pt');
  const [activeView, setActiveView] = useState('landing'); // 'landing' | 'lms' | 'admin'
  const [toast, setToast] = useState(null);

  // Credenciais do Supabase configuradas diretamente no código
  const sbUrl = DEFAULT_SB_URL;
  const sbKey = DEFAULT_SB_KEY;
  const [isConnectedLive, setIsConnectedLive] = useState(false);

  // Estados de Autenticação & Perfil (Primeiro acesso sempre inicia deslogado -> cadastro como 'student')
  const [sessionToken, setSessionToken] = useState(() => {
    try {
      return localStorage.getItem('rv_token') || '';
    } catch {
      return '';
    }
  });
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('rv_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'signup'
  const [authForm, setAuthForm] = useState({ full_name: '', email: '', password: '', ywam_base: '' });
  const [authLoading, setAuthLoading] = useState(false);

  // Estados do Painel Admin (Gestão de Usuários & CMS)
  const [adminTab, setAdminTab] = useState('users'); // 'users' | 'lessons'
  const [usersList, setUsersList] = useState(INITIAL_USERS);
  const [userSearch, setUserSearch] = useState('');

  // Estados Pedagógicos (Módulos, Aulas, Progresso, Q&A)
  const [modules, setModules] = useState(INITIAL_MODULES);
  const [lessons, setLessons] = useState(INITIAL_LESSONS);
  const [selectedModuleId, setSelectedModuleId] = useState('m1');
  const [selectedLessonId, setSelectedLessonId] = useState('l1');
  const [completedLessons, setCompletedLessons] = useState(['l1']);
  const [completedDynamics, setCompletedDynamics] = useState([]);
  const [lessonTab, setLessonTab] = useState('qa'); // 'qa' | 'dynamics' | 'materials'

  // Estados do Cordel em Áudio
  const [isPlayingCordel, setIsPlayingCordel] = useState(false);
  const [showCordelLyrics, setShowCordelLyrics] = useState(false);

  // Estados do Fórum Q&A
  const [questions, setQuestions] = useState(INITIAL_QUESTIONS);
  const [newQuestionText, setNewQuestionText] = useState('');
  const [replyTexts, setReplyTexts] = useState({});

  // Estados de Ofertas/Doações
  const [offerAmount, setOfferAmount] = useState(100);
  const [offerMethod, setOfferMethod] = useState('PIX');
  const [donorName, setDonorName] = useState('');
  const [openFaqIdx, setOpenFaqIdx] = useState(0);

  // Estados do Painel Admin (CMS para criar novas aulas no Supabase)
  const [newLessonForm, setNewLessonForm] = useState({
    module_id: 'm1',
    order_index: 2,
    title_pt: '',
    title_en: '',
    summary_pt: '',
    summary_en: '',
    bunny_video_id: '',
    offline_audio_mp3_url: '',
    practical_dynamic_pt: '',
    practical_dynamic_en: ''
  });

  const t = TRANSLATIONS[lang];

  // Função auxiliar de notificação visual (substitui alert())
  const notify = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  // Helper para formatar o rótulo do nível de acesso
  const getRoleLabel = (role) => {
    if (role === 'admin') return lang === 'pt' ? 'Administrador' : 'Administrator';
    if (role === 'teacher') return lang === 'pt' ? 'Professor RV' : 'RV Teacher';
    return lang === 'pt' ? 'Estudante' : 'Student';
  };

  // Encerrar sessão (Logout)
  const handleLogout = () => {
    localStorage.removeItem('rv_token');
    localStorage.removeItem('rv_user');
    setSessionToken('');
    setCurrentUser(null);
    setActiveView('landing');
    notify(lang === 'pt' ? 'Sessão encerrada com segurança.' : 'Signed out safely.');
  };

  // Proteção de acesso ao clicar em "Acessar Treinamento"
  const handleEnterTraining = (moduleId = null) => {
    if (moduleId) {
      setSelectedModuleId(moduleId);
    }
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
  };

  // --------------------------------------------------------------------------
  // 4. INTEGRAÇÃO COM O BANCO DE DADOS SUPABASE (REST & AUTH)
  // --------------------------------------------------------------------------
  const fetchSupabaseData = async (url, key, token) => {
    if (!url || !key) return;
    const cleanUrl = url.replace(/\/$/, '');
    const headers = {
      apikey: key,
      Authorization: `Bearer ${token || key}`,
      'Content-Type': 'application/json'
    };

    try {
      // 1. Buscar Módulos públicos (Vitrine dos 10 Módulos)
      const modRes = await fetch(`${cleanUrl}/rest/v1/modules?select=*&order=order_index.asc`, { headers });
      if (modRes.ok) {
        const modData = await modRes.json();
        if (modData && modData.length > 0) {
          setModules(modData);
          setSelectedModuleId((prev) => (prev === 'm1' ? modData[0].id : prev));
          setNewLessonForm((prev) => (prev.module_id === 'm1' ? { ...prev, module_id: modData[0].id } : prev));
        }
        setIsConnectedLive(true);
      }

      // 2. Buscar Aulas e sincronizar o perfil atualizado do usuário logado
      if (token) {
        const userRes = await fetch(`${cleanUrl}/auth/v1/user`, { headers });
        if (userRes.status === 401 || userRes.status === 403) {
          localStorage.removeItem('rv_token');
          localStorage.removeItem('rv_user');
          setSessionToken('');
          setCurrentUser(null);
          setActiveView('landing');
          return;
        }
        if (userRes.ok) {
          const authUser = await userRes.json();
          if (authUser?.id) {
            const fallbackUser = {
              id: authUser.id,
              full_name: authUser.user_metadata?.full_name || authUser.email.split('@')[0],
              email: authUser.email,
              ywam_base: authUser.user_metadata?.ywam_base || '',
              role: 'student',
              preferred_language: lang
            };

            const profRes = await fetch(`${cleanUrl}/rest/v1/profiles?id=eq.${authUser.id}&select=*`, { headers });
            if (profRes.ok) {
              const profData = await profRes.json();
              if (profData?.[0]) {
                setCurrentUser(profData[0]);
                localStorage.setItem('rv_user', JSON.stringify(profData[0]));
              } else {
                // Auto-recupera o registro na tabela profiles caso tenha sido removido manualmente
                const createRes = await fetch(`${cleanUrl}/rest/v1/profiles`, {
                  method: 'POST',
                  headers: { ...headers, Prefer: 'return=representation' },
                  body: JSON.stringify(fallbackUser)
                });
                if (createRes.ok) {
                  const created = await createRes.json();
                  const resolved = created?.[0] || fallbackUser;
                  setCurrentUser(resolved);
                  localStorage.setItem('rv_user', JSON.stringify(resolved));
                } else {
                  setCurrentUser(fallbackUser);
                  localStorage.setItem('rv_user', JSON.stringify(fallbackUser));
                }
              }
            } else {
              const errDetail = await profRes.json().catch(() => ({}));
              console.error('Erro Supabase profiles:', profRes.status, errDetail);
              setCurrentUser(fallbackUser);
              localStorage.setItem('rv_user', JSON.stringify(fallbackUser));
              notify(
                `Aviso ao ler tabela profiles (${profRes.status}): ${errDetail.message || 'verifique permissões RLS'}`,
                'error'
              );
            }
          }
        }

        const lesRes = await fetch(
          `${cleanUrl}/rest/v1/lessons?select=*,lesson_materials(*)&order=order_index.asc`,
          { headers }
        );
        if (lesRes.ok) {
          const lesData = await lesRes.json();
          if (lesData && lesData.length > 0) {
            setLessons(
              lesData.map((l) => ({
                ...l,
                materials: l.lesson_materials || []
              }))
            );
            setSelectedLessonId(lesData[0].id);
          }
        }

        // 3. Buscar Perguntas e Respostas do Q&A
        const qaRes = await fetch(
          `${cleanUrl}/rest/v1/lesson_questions?select=*,profiles(full_name,ywam_base),lesson_answers(*,profiles(full_name,role))&order=created_at.desc`,
          { headers }
        );
        if (qaRes.ok) {
          const qaData = await qaRes.json();
          if (qaData && qaData.length > 0) {
            setQuestions(
              qaData.map((q) => ({
                id: q.id,
                lesson_id: q.lesson_id,
                student_name: q.profiles
                  ? `${q.profiles.full_name} (${q.profiles.ywam_base || 'JOCUM'})`
                  : 'Missionário JOCUM',
                question_text: q.question_text,
                created_at: new Date(q.created_at).toLocaleDateString(),
                answers: (q.lesson_answers || []).map((a) => ({
                  id: a.id,
                  teacher_name: a.profiles ? a.profiles.full_name : 'Instrutor RV',
                  role: a.profiles ? a.profiles.role : 'teacher',
                  answer_text: a.answer_text,
                  created_at: new Date(a.created_at).toLocaleDateString()
                }))
              }))
            );
          }
        }
      }
    } catch (err) {
      console.error('Erro ao sincronizar com Supabase:', err);
    }
  };

  // Captura o retorno do link de confirmação de e-mail do Supabase (#access_token ou #error)
  useEffect(() => {
    const hash = window.location.hash;
    if (!hash || hash.length < 2) return;

    const params = new URLSearchParams(hash.substring(1));
    const accessToken = params.get('access_token');
    const errorDesc = params.get('error_description');

    if (accessToken) {
      localStorage.setItem('rv_token', accessToken);
      setSessionToken(accessToken);
      setActiveView('lms');
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
      notify(
        lang === 'pt'
          ? 'E-mail confirmado com sucesso! Bem-vindo ao Ready Vessels.'
          : 'Email confirmed successfully! Welcome to Ready Vessels.'
      );
    } else if (errorDesc) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
      notify(decodeURIComponent(errorDesc.replace(/\+/g, ' ')), 'error');
    }
  }, []);

  useEffect(() => {
    if (sbUrl && sbKey) {
      if (currentUser?.id?.startsWith('demo-')) {
        localStorage.removeItem('rv_user');
        localStorage.removeItem('rv_token');
        setCurrentUser(null);
        setSessionToken('');
      }
      fetchSupabaseData(sbUrl, sbKey, sessionToken);

      // Re-sincroniza o nível de acesso (role) sempre que você voltar para a aba do site
      const handleWindowFocus = () => {
        if (sessionToken) {
          fetchSupabaseData(sbUrl, sbKey, sessionToken);
        }
      };
      window.addEventListener('focus', handleWindowFocus);
      return () => window.removeEventListener('focus', handleWindowFocus);
    }
  }, [sbUrl, sbKey, sessionToken]);

  // Buscar lista completa de usuários quando um Administrador abre o Painel Admin
  const fetchUsersList = async () => {
    if (!sbUrl || !sbKey || !sessionToken || currentUser?.role !== 'admin') return;
    try {
      const cleanUrl = sbUrl.replace(/\/$/, '');
      const res = await fetch(`${cleanUrl}/rest/v1/profiles?select=*&order=created_at.desc`, {
        headers: {
          apikey: sbKey,
          Authorization: `Bearer ${sessionToken}`,
          'Content-Type': 'application/json'
        }
      });
      if (res.ok) {
        const data = await res.json();
        if (data && data.length > 0) {
          setUsersList(data);
        }
      }
    } catch (err) {
      console.error('Erro ao carregar lista de usuários:', err);
    }
  };

  useEffect(() => {
    if (activeView === 'admin' && currentUser?.role === 'admin') {
      fetchUsersList();
    }
  }, [activeView, currentUser]);

  // Alterar o nível de acesso (student | teacher | admin) de um usuário cadastrado
  const handleUpdateUserRole = async (targetUserId, newRole) => {
    if (currentUser?.role !== 'admin') return;

    if (sbUrl && sbKey && sessionToken && !targetUserId.startsWith('u-') && !targetUserId.startsWith('demo-')) {
      try {
        const cleanUrl = sbUrl.replace(/\/$/, '');
        const res = await fetch(`${cleanUrl}/rest/v1/profiles?id=eq.${targetUserId}`, {
          method: 'PATCH',
          headers: {
            apikey: sbKey,
            Authorization: `Bearer ${sessionToken}`,
            'Content-Type': 'application/json',
            Prefer: 'return=minimal'
          },
          body: JSON.stringify({ role: newRole })
        });
        if (!res.ok) {
          throw new Error('Verifique se a política RLS de Admin foi aplicada no Supabase.');
        }
      } catch (err) {
        notify(err.message, 'error');
        return;
      }
    }

    setUsersList((prev) => prev.map((u) => (u.id === targetUserId ? { ...u, role: newRole } : u)));

    if (targetUserId === currentUser.id) {
      const updatedSelf = { ...currentUser, role: newRole };
      setCurrentUser(updatedSelf);
      localStorage.setItem('rv_user', JSON.stringify(updatedSelf));
      if (newRole !== 'admin') {
        setActiveView('lms');
      }
    }

    notify(
      lang === 'pt'
        ? `Nível de acesso atualizado para ${getRoleLabel(newRole)}!`
        : `User role updated to ${getRoleLabel(newRole)}!`
    );
  };

  // Login ou Cadastro Real no Supabase Auth (Primeiro acesso sempre com perfil 'student')
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    if (!sbUrl || !sbKey) {
      notify(
        lang === 'pt'
          ? 'Configure SUPABASE_URL e SUPABASE_ANON_KEY nas linhas 38-39 do App.jsx antes de entrar.'
          : 'Configure SUPABASE_URL and SUPABASE_ANON_KEY in App.jsx (lines 38-39) before signing in.',
        'error'
      );
      return;
    }

    setAuthLoading(true);
    const cleanUrl = sbUrl.replace(/\/$/, '');
    const redirectOrigin = typeof window !== 'undefined' ? window.location.origin : '';
    const endpoint =
      authMode === 'signup'
        ? `${cleanUrl}/auth/v1/signup${redirectOrigin ? `?redirect_to=${encodeURIComponent(redirectOrigin)}` : ''}`
        : `${cleanUrl}/auth/v1/token?grant_type=password`;

    try {
      const payload =
        authMode === 'signup'
          ? {
              email: authForm.email,
              password: authForm.password,
              data: {
                full_name: authForm.full_name,
                ywam_base: authForm.ywam_base,
                preferred_language: lang
              }
            }
          : {
              email: authForm.email,
              password: authForm.password
            };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          apikey: sbKey,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error_description || data.msg || 'Erro na autenticação');
      }

      if (data.access_token && data.user) {
        setSessionToken(data.access_token);
        localStorage.setItem('rv_token', data.access_token);

        const authHeaders = {
          apikey: sbKey,
          Authorization: `Bearer ${data.access_token}`,
          'Content-Type': 'application/json'
        };

        const profRes = await fetch(`${cleanUrl}/rest/v1/profiles?id=eq.${data.user.id}&select=*`, {
          headers: authHeaders
        });

        const fallbackProfile = {
          id: data.user.id,
          full_name: authForm.full_name || data.user.user_metadata?.full_name || data.user.email.split('@')[0],
          email: data.user.email,
          ywam_base: authForm.ywam_base || data.user.user_metadata?.ywam_base || '',
          role: 'student',
          preferred_language: lang
        };

        let profile = null;
        if (profRes.ok) {
          const profData = await profRes.json();
          profile = profData?.[0];

          // Se o usuário existe no Auth mas não na tabela profiles, cria o registro agora
          if (!profile) {
            const insertRes = await fetch(`${cleanUrl}/rest/v1/profiles`, {
              method: 'POST',
              headers: { ...authHeaders, Prefer: 'return=representation' },
              body: JSON.stringify(fallbackProfile)
            });
            if (insertRes.ok) {
              const inserted = await insertRes.json();
              profile = inserted?.[0] || fallbackProfile;
            } else {
              // Caso o gatilho do banco já tenha criado a linha simultaneamente, busca novamente
              const retryRes = await fetch(`${cleanUrl}/rest/v1/profiles?id=eq.${data.user.id}&select=*`, {
                headers: authHeaders
              });
              const retryData = retryRes.ok ? await retryRes.json() : [];
              profile = retryData?.[0] || fallbackProfile;
            }
          }
        } else {
          const errDetail = await profRes.json().catch(() => ({}));
          console.error('Erro ao consultar profiles:', profRes.status, errDetail);
          profile = fallbackProfile;
          notify(
            `Aviso Supabase (${profRes.status}): ${errDetail.message || 'Tabela profiles inacessível'}`,
            'error'
          );
        }

        setCurrentUser(profile);
        localStorage.setItem('rv_user', JSON.stringify(profile));
        setShowAuthModal(false);
        setActiveView('lms');
        notify(lang === 'pt' ? `Bem-vindo(a), ${profile.full_name}!` : `Welcome, ${profile.full_name}!`);
      } else if (authMode === 'signup') {
        notify(
          lang === 'pt'
            ? 'Cadastro realizado como Estudante! Faça login para entrar.'
            : 'Registered as Student! Sign in to continue.'
        );
        setAuthMode('login');
      }
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setAuthLoading(false);
    }
  };

  // Registrar Oferta na tabela `donations` do Supabase
  const handleConfirmDonation = async () => {
    if (sbUrl && sbKey) {
      try {
        const cleanUrl = sbUrl.replace(/\/$/, '');
        await fetch(`${cleanUrl}/rest/v1/donations`, {
          method: 'POST',
          headers: {
            apikey: sbKey,
            'Content-Type': 'application/json',
            Prefer: 'return=minimal'
          },
          body: JSON.stringify({
            donor_name: donorName || 'Apoiador Anônimo',
            amount: offerAmount,
            currency: lang === 'pt' ? 'BRL' : 'USD',
            payment_method: offerMethod,
            status: 'pending'
          })
        });
      } catch (e) {
        console.error(e);
      }
    }
    notify(
      lang === 'pt'
        ? `Intenção de oferta de R$ ${offerAmount} (${offerMethod}) registrada com gratidão!`
        : `Offering intention of $${offerAmount} (${offerMethod}) registered with gratitude!`
    );
  };

  // Enviar Pergunta no Q&A
  const handlePostQuestion = async () => {
    if (!newQuestionText.trim() || !currentUser) return;

    const tempQuestion = {
      id: `q-${Date.now()}`,
      lesson_id: selectedLessonId,
      student_name: `${currentUser.full_name} (${currentUser.ywam_base || 'JOCUM'})`,
      question_text: newQuestionText.trim(),
      created_at: lang === 'pt' ? 'Agora mesmo' : 'Just now',
      answers: []
    };

    if (sbUrl && sbKey && sessionToken && !currentUser.id.startsWith('demo-')) {
      try {
        const cleanUrl = sbUrl.replace(/\/$/, '');
        await fetch(`${cleanUrl}/rest/v1/lesson_questions`, {
          method: 'POST',
          headers: {
            apikey: sbKey,
            Authorization: `Bearer ${sessionToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            lesson_id: selectedLessonId,
            student_id: currentUser.id,
            question_text: newQuestionText.trim()
          })
        });
      } catch (e) {
        console.error(e);
      }
    }

    setQuestions([tempQuestion, ...questions]);
    setNewQuestionText('');
    notify(lang === 'pt' ? 'Dúvida enviada aos Instrutores RV!' : 'Question submitted to RV Instructors!');
  };

  // Responder Pergunta (Restrito a Professores RV e Admins)
  const handlePostAnswer = async (questionId) => {
    const answerText = (replyTexts[questionId] || '').trim();
    if (!answerText || !currentUser) return;

    if (currentUser.role !== 'teacher' && currentUser.role !== 'admin') {
      notify('Apenas Professores RV ou Administradores podem responder dúvidas.', 'error');
      return;
    }

    if (sbUrl && sbKey && sessionToken && !currentUser.id.startsWith('demo-')) {
      try {
        const cleanUrl = sbUrl.replace(/\/$/, '');
        await fetch(`${cleanUrl}/rest/v1/lesson_answers`, {
          method: 'POST',
          headers: {
            apikey: sbKey,
            Authorization: `Bearer ${sessionToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            question_id: questionId,
            teacher_id: currentUser.id,
            answer_text: answerText
          })
        });
      } catch (e) {
        console.error(e);
      }
    }

    setQuestions(
      questions.map((q) =>
        q.id === questionId
          ? {
              ...q,
              answers: [
                ...q.answers,
                {
                  id: `ans-${Date.now()}`,
                  teacher_name: currentUser.full_name,
                  role: currentUser.role,
                  answer_text: answerText,
                  created_at: lang === 'pt' ? 'Agora mesmo' : 'Just now'
                }
              ]
            }
          : q
      )
    );
    setReplyTexts({ ...replyTexts, [questionId]: '' });
    notify(lang === 'pt' ? 'Resposta oficial publicada!' : 'Official answer published!');
  };

  // Criar Nova Aula via Painel Admin (CMS)
  const handleCreateLesson = async (e) => {
    e.preventDefault();
    if (!newLessonForm.title_pt || currentUser?.role !== 'admin') return;

    let cleanVideoId = newLessonForm.bunny_video_id.trim();
    if (cleanVideoId.includes('v=')) {
      cleanVideoId = cleanVideoId.split('v=')[1].split('&')[0];
    } else if (cleanVideoId.includes('youtu.be/')) {
      cleanVideoId = cleanVideoId.split('youtu.be/')[1].split('?')[0];
    }

    const created = {
      id: `l-${Date.now()}`,
      ...newLessonForm,
      bunny_video_id: cleanVideoId || 'dQw4w9WgXcQ',
      materials: []
    };

    if (sbUrl && sbKey && sessionToken && !currentUser.id.startsWith('demo-')) {
      try {
        const cleanUrl = sbUrl.replace(/\/$/, '');
        const res = await fetch(`${cleanUrl}/rest/v1/lessons`, {
          method: 'POST',
          headers: {
            apikey: sbKey,
            Authorization: `Bearer ${sessionToken}`,
            'Content-Type': 'application/json',
            Prefer: 'return=representation'
          },
          body: JSON.stringify({
            module_id: newLessonForm.module_id,
            order_index: Number(newLessonForm.order_index),
            title_pt: newLessonForm.title_pt,
            title_en: newLessonForm.title_en || newLessonForm.title_pt,
            summary_pt: newLessonForm.summary_pt,
            summary_en: newLessonForm.summary_en || newLessonForm.summary_pt,
            bunny_video_id: cleanVideoId,
            offline_audio_mp3_url: newLessonForm.offline_audio_mp3_url,
            practical_dynamic_pt: newLessonForm.practical_dynamic_pt,
            practical_dynamic_en: newLessonForm.practical_dynamic_en || newLessonForm.practical_dynamic_pt
          })
        });
        if (res.ok) {
          const data = await res.json();
          if (data?.[0]) created.id = data[0].id;
        }
      } catch (err) {
        console.error(err);
      }
    }

    setLessons([...lessons, created]);
    setNewLessonForm({
      ...newLessonForm,
      order_index: Number(newLessonForm.order_index) + 1,
      title_pt: '',
      title_en: '',
      summary_pt: '',
      summary_en: '',
      bunny_video_id: '',
      offline_audio_mp3_url: '',
      practical_dynamic_pt: '',
      practical_dynamic_en: ''
    });
    notify(lang === 'pt' ? 'Nova aula publicada na trilha!' : 'New lesson published to track!');
  };

  // Módulo e Aula atuais selecionados no LMS
  const currentModule = useMemo(
    () => modules.find((m) => m.id === selectedModuleId) || modules[0],
    [modules, selectedModuleId]
  );

  const moduleLessons = useMemo(
    () => lessons.filter((l) => l.module_id === currentModule?.id),
    [lessons, currentModule]
  );

  const currentLesson = useMemo(
    () => moduleLessons.find((l) => l.id === selectedLessonId) || moduleLessons[0] || lessons[0],
    [moduleLessons, selectedLessonId, lessons]
  );

  const progressPercentage = Math.min(100, Math.round((completedLessons.length / Math.max(1, lessons.length)) * 100));

  const filteredUsers = useMemo(() => {
    const term = userSearch.trim().toLowerCase();
    if (!term) return usersList;
    return usersList.filter(
      (u) =>
        (u.full_name || '').toLowerCase().includes(term) ||
        (u.email || '').toLowerCase().includes(term) ||
        (u.ywam_base || '').toLowerCase().includes(term)
    );
  }, [usersList, userSearch]);

  const isAdmin = currentUser?.role === 'admin';

  // --------------------------------------------------------------------------
  // 5. RENDERIZAÇÃO DA INTERFACE (DESIGN SYSTEM SHEMÁ)
  // --------------------------------------------------------------------------
  return (
    <div
      className="min-h-screen flex flex-col text-[#0A0703]"
      style={{ backgroundColor: '#F6F5EB', fontFamily: "'Montserrat', sans-serif" }}
    >
      {/* ================= BARRA SUPERIOR EXCLUSIVA DO ADMINISTRADOR ================= */}
      {isAdmin && (
        <div className="bg-[#3F3E20] text-[#F6F5EB] text-xs py-2 px-4 sticky top-0 z-50 shadow-md flex flex-wrap justify-between items-center border-b border-[#C5C29F]/30 gap-2">
          <div className="flex items-center space-x-3">
            <span
              className={`inline-block w-2.5 h-2.5 rounded-full ${
                isConnectedLive ? 'bg-emerald-400' : 'bg-[#BE4A01] animate-pulse'
              }`}
            />
            <span
              className="font-bold uppercase tracking-wider text-[#C5C29F]"
              style={{ fontFamily: "'Montserrat Alternates', sans-serif" }}
            >
              Modo Administrador
            </span>
          </div>

          <div className="flex items-center flex-wrap gap-2">
            {/* Alternador de Visão (Pública | LMS | Admin CMS) */}
            <div className="bg-[#0A0703]/50 p-1 rounded-lg flex text-xs border border-[#C5C29F]/20">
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
                onClick={() => setActiveView('lms')}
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
        </div>
      )}

      {/* ===================================================================== */}
      {/* VISÃO 1: ÁREA PÚBLICA (LANDING PAGE INSTITUCIONAL & OFERTAS)          */}
      {/* ===================================================================== */}
      {activeView === 'landing' && (
        <div className="flex-1">
          {/* Header Institucional */}
          <header
            className={`border-b border-[#C5C29F]/40 bg-[#F6F5EB]/95 backdrop-blur sticky ${
              isAdmin ? 'top-[44px]' : 'top-0'
            } z-40`}
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex justify-between items-center">
              {/* Marca Ready Vessels (Identidade Visual SHEMÁ) */}
              <div className="flex items-center space-x-3">
                <div className="w-11 h-11 bg-[#BE4A01] rounded-xl flex items-center justify-center p-2 shadow-sm">
                  <svg viewBox="0 0 100 100" className="w-full h-full fill-white">
                    <path d="M 18,28 Q 50,38 50,22 Q 50,38 82,28 L 82,75 Q 50,85 50,72 Q 50,85 18,75 Z" />
                    <path d="M 50,22 L 50,72" stroke="#BE4A01" strokeWidth="4" fill="none" />
                    <path
                      d="M 60,42 A 10,10 0 0,1 60,58"
                      stroke="#F6F5EB"
                      strokeWidth="5"
                      fill="none"
                      strokeLinecap="round"
                    />
                    <path
                      d="M 67,36 A 18,18 0 0,1 67,64"
                      stroke="#F6F5EB"
                      strokeWidth="5"
                      fill="none"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
                <div>
                  <div className="flex items-center space-x-1.5">
                    <span
                      className="text-xl font-bold tracking-tight text-[#3F3E20] leading-none"
                      style={{ fontFamily: "'Montserrat Alternates', sans-serif" }}
                    >
                      Ready Vessels
                    </span>
                    <span className="bg-[#89AAA3] text-[#3F3E20] text-[9px] font-extrabold px-1.5 py-0.5 rounded">
                      SHEMA
                    </span>
                  </div>
                  <span className="text-[9px] font-bold tracking-widest text-[#BE4A01] uppercase block mt-1">
                    {t.tagline}
                  </span>
                </div>
              </div>

              {/* Links de Navegação */}
              <nav className="hidden lg:flex space-x-7 text-xs font-bold uppercase tracking-wider text-[#3F3E20]">
                <a href="#sobre-shema" className="hover:text-[#BE4A01] transition">
                  {t.nav_shema}
                </a>
                <a href="#trilha" className="hover:text-[#BE4A01] transition">
                  {t.nav_trilha}
                </a>
                <a href="#instagram" className="hover:text-[#BE4A01] transition">
                  {t.nav_news}
                </a>
                <a href="#faq" className="hover:text-[#BE4A01] transition">
                  {t.nav_faq}
                </a>
                <a href="#ofertar" className="text-[#BE4A01] flex items-center space-x-1">
                  <Heart className="w-3.5 h-3.5 fill-[#BE4A01]" />
                  <span>{t.nav_donate}</span>
                </a>
              </nav>

              {/* Seletor de Idioma + Botões Login / Acesso */}
              <div className="flex items-center space-x-2">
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

                {!currentUser ? (
                  <button
                    onClick={() => {
                      setAuthMode('login');
                      setShowAuthModal(true);
                    }}
                    className="border border-[#C5C29F] bg-white hover:bg-[#C5C29F]/20 text-[#3F3E20] px-4 py-2.5 rounded-xl text-xs font-bold transition"
                  >
                    {t.btn_login}
                  </button>
                ) : (
                  <button
                    onClick={handleLogout}
                    className="border border-[#C5C29F] bg-white hover:bg-red-50 text-[#3F3E20] px-3 py-2.5 rounded-xl text-xs font-bold transition flex items-center space-x-1"
                    title={t.btn_logout}
                  >
                    <LogOut className="w-3.5 h-3.5 text-[#BE4A01]" />
                    <span className="hidden sm:inline">{t.btn_logout}</span>
                  </button>
                )}

                <button
                  onClick={() => handleEnterTraining()}
                  className="bg-[#BE4A01] hover:bg-[#9E3B00] text-white px-5 py-2.5 rounded-xl text-xs font-bold transition shadow-md flex items-center space-x-2"
                >
                  <span>{t.btn_enter_platform}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </header>

          {/* Hero Section */}
          <section className="py-16 lg:py-24 bg-gradient-to-b from-[#F6F5EB] to-[#C5C29F]/25">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-7 space-y-6">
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
                  className="text-3xl sm:text-5xl font-extrabold text-[#3F3E20] leading-tight"
                  style={{ fontFamily: "'Montserrat Alternates', sans-serif" }}
                >
                  {t.hero_title}
                </h1>

                <p
                  className="text-base sm:text-lg text-[#3F3E20]/85 leading-relaxed max-w-2xl"
                  style={{ fontFamily: "'Merriweather', serif" }}
                >
                  {t.hero_subtitle}
                </p>

                <div className="pt-2 flex flex-wrap gap-4">
                  <button
                    onClick={() => handleEnterTraining()}
                    className="bg-[#BE4A01] hover:bg-[#9E3B00] text-white px-8 py-4 rounded-xl font-bold shadow-lg transition flex items-center space-x-2 text-sm"
                  >
                    <Play className="w-5 h-5" />
                    <span>{t.hero_cta_demo}</span>
                  </button>
                  <a
                    href="#ofertar"
                    className="bg-white hover:bg-[#C5C29F]/30 border border-[#C5C29F] text-[#3F3E20] px-8 py-4 rounded-xl font-bold transition flex items-center space-x-2 text-sm"
                  >
                    <Heart className="w-4 h-4 text-[#BE4A01]" />
                    <span>{t.hero_cta_donate}</span>
                  </a>
                </div>

                <div className="pt-6 grid grid-cols-3 gap-4 border-t border-[#C5C29F]/60">
                  <div>
                    <p className="text-2xl font-extrabold text-[#BE4A01]">10</p>
                    <p className="text-xs font-bold text-[#3F3E20]/70">{t.stat_1}</p>
                  </div>
                  <div>
                    <p className="text-2xl font-extrabold text-[#777D45]">Cordel</p>
                    <p className="text-xs font-bold text-[#3F3E20]/70">{t.stat_2}</p>
                  </div>
                  <div>
                    <p className="text-2xl font-extrabold text-[#89AAA3]">App RV</p>
                    <p className="text-xs font-bold text-[#3F3E20]/70">{t.stat_3}</p>
                  </div>
                </div>
              </div>

              {/* Card Destaque do Aplicativo & Cordel */}
              <div className="lg:col-span-5">
                <div className="bg-white p-6 rounded-2xl shadow-xl border border-[#C5C29F]/70 space-y-4">
                  <div className="flex items-center justify-between border-b border-[#C5C29F]/40 pb-3">
                    <div className="flex items-center space-x-2">
                      <span className="w-3 h-3 rounded-full bg-[#BE4A01]" />
                      <span className="font-bold text-xs text-[#3F3E20] uppercase tracking-wider">
                        Aplicativo Ready Vessels
                      </span>
                    </div>
                    <span className="bg-[#777D45]/20 text-[#3F3E20] text-[10px] font-bold px-2 py-0.5 rounded">
                      Coleta de Áudio
                    </span>
                  </div>

                  <div className="p-4 bg-[#F6F5EB] rounded-xl border border-[#C5C29F]/40 space-y-2">
                    <div className="flex justify-between text-xs font-bold text-[#3F3E20]">
                      <span>Abas 1 a 5: Gravação & Edição</span>
                      <span className="text-[#BE4A01] font-mono">Audio HD</span>
                    </div>
                    <p className="text-xs text-[#3F3E20]/80 leading-relaxed" style={{ fontFamily: "'Merriweather', serif" }}>
                      Capacitação prática para gravação de histórias bíblicas orais, controle de ruído e taxonomia de gêneros no campo missionário.
                    </p>
                  </div>

                  <div className="p-4 bg-[#3F3E20] text-[#F6F5EB] rounded-xl flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Music className="w-6 h-6 text-[#C5C29F]" />
                      <div>
                        <h5 className="text-xs font-bold">Cordel Completo em Áudio</h5>
                        <p className="text-[10px] text-[#C5C29F]">Escuta diária de internalização</p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleEnterTraining()}
                      className="bg-[#BE4A01] hover:bg-[#9E3B00] text-white p-2.5 rounded-lg transition"
                    >
                      <Play className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Sobre o SHEMA & O Tripé do Ready Vessels */}
          <section id="sobre-shema" className="py-20 bg-[#F6F5EB]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-12 items-center">
              <div className="space-y-5">
                <span className="text-xs font-bold uppercase tracking-widest text-[#BE4A01]">{t.shema_tag}</span>
                <h2
                  className="text-3xl sm:text-4xl font-extrabold text-[#3F3E20]"
                  style={{ fontFamily: "'Montserrat Alternates', sans-serif" }}
                >
                  {t.shema_title}
                </h2>
                <p className="text-[#3F3E20]/85 text-sm sm:text-base leading-relaxed" style={{ fontFamily: "'Merriweather', serif" }}>
                  {t.shema_desc}
                </p>

                <div className="space-y-3 pt-2">
                  <div className="p-4 bg-white rounded-xl border border-[#C5C29F]/60">
                    <h4 className="font-bold text-[#3F3E20] text-sm flex items-center">
                      <Mic className="w-4 h-4 mr-2 text-[#BE4A01]" />
                      {t.obt_model_title}
                    </h4>
                    <p className="text-xs text-[#3F3E20]/75 mt-1" style={{ fontFamily: "'Merriweather', serif" }}>
                      {t.obt_model_desc}
                    </p>
                  </div>
                  <div className="p-4 bg-white rounded-xl border border-[#C5C29F]/60">
                    <h4 className="font-bold text-[#3F3E20] text-sm flex items-center">
                      <Layers className="w-4 h-4 mr-2 text-[#89AAA3]" />
                      {t.omt_model_title}
                    </h4>
                    <p className="text-xs text-[#3F3E20]/75 mt-1" style={{ fontFamily: "'Merriweather', serif" }}>
                      {t.omt_model_desc}
                    </p>
                  </div>
                </div>
              </div>

              {/* Card Tripé Ready Vessels */}
              <div className="bg-[#3F3E20] text-[#F6F5EB] p-8 rounded-2xl shadow-xl space-y-6">
                <h3
                  className="text-xl font-bold text-[#C5C29F] border-b border-[#C5C29F]/30 pb-3"
                  style={{ fontFamily: "'Montserrat Alternates', sans-serif" }}
                >
                  {t.tripe_title}
                </h3>
                <div className="space-y-5">
                  <div className="flex items-start space-x-3">
                    <span className="w-6 h-6 rounded-full bg-[#BE4A01] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      1
                    </span>
                    <div>
                      <h5 className="font-bold text-sm">{t.tripe_1_title}</h5>
                      <p className="text-xs text-[#C5C29F]/90 mt-1" style={{ fontFamily: "'Merriweather', serif" }}>
                        {t.tripe_1_desc}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <span className="w-6 h-6 rounded-full bg-[#89AAA3] text-[#3F3E20] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      2
                    </span>
                    <div>
                      <h5 className="font-bold text-sm">{t.tripe_2_title}</h5>
                      <p className="text-xs text-[#C5C29F]/90 mt-1" style={{ fontFamily: "'Merriweather', serif" }}>
                        {t.tripe_2_desc}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <span className="w-6 h-6 rounded-full bg-[#777D45] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      3
                    </span>
                    <div>
                      <h5 className="font-bold text-sm">{t.tripe_3_title}</h5>
                      <p className="text-xs text-[#C5C29F]/90 mt-1" style={{ fontFamily: "'Merriweather', serif" }}>
                        {t.tripe_3_desc}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Vitrine dos 10 Módulos (Sincronizada com o Supabase) */}
          <section id="trilha" className="py-20 bg-[#C5C29F]/20 border-t border-[#C5C29F]/40">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center max-w-3xl mx-auto mb-12">
                <span className="text-xs font-bold uppercase tracking-widest text-[#BE4A01]">{t.trilha_tag}</span>
                <h2
                  className="text-3xl sm:text-4xl font-extrabold text-[#3F3E20] mt-1"
                  style={{ fontFamily: "'Montserrat Alternates', sans-serif" }}
                >
                  {t.trilha_title}
                </h2>
                <p className="text-[#3F3E20]/80 mt-3 text-sm" style={{ fontFamily: "'Merriweather', serif" }}>
                  {t.trilha_desc}
                </p>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {modules.map((mod) => (
                  <div
                    key={mod.id}
                    onClick={() => handleEnterTraining(mod.id)}
                    className="bg-white p-5 rounded-xl border border-[#C5C29F]/60 shadow-sm hover:border-[#BE4A01] hover:shadow-md transition cursor-pointer flex flex-col justify-between"
                  >
                    <div>
                      <span className="text-[11px] font-extrabold text-[#BE4A01] uppercase tracking-wider">
                        {lang === 'pt' ? `Módulo ${mod.order_index}` : `Module ${mod.order_index}`}
                      </span>
                      <h4 className="font-bold text-[#3F3E20] text-sm mt-1">
                        {lang === 'pt' ? mod.title_pt : mod.title_en}
                      </h4>
                      <p className="text-xs text-[#3F3E20]/70 mt-2 line-clamp-3" style={{ fontFamily: "'Merriweather', serif" }}>
                        {lang === 'pt' ? mod.description_pt : mod.description_en}
                      </p>
                    </div>
                    <div className="mt-4 pt-2 border-t border-[#C5C29F]/30 flex items-center justify-between text-[11px] font-bold text-[#3F3E20]">
                      <span>{lang === 'pt' ? 'Abrir módulo' : 'Open module'}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#BE4A01]" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Feed de Notícias Instagram SHEMA */}
          <section id="instagram" className="py-20 bg-[#F6F5EB]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col sm:flex-row justify-between items-center mb-10">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-[#BE4A01]">{t.insta_tag}</span>
                  <h2
                    className="text-2xl sm:text-3xl font-extrabold text-[#3F3E20]"
                    style={{ fontFamily: "'Montserrat Alternates', sans-serif" }}
                  >
                    {t.insta_title}
                  </h2>
                </div>
                <a
                  href="https://www.instagram.com/shemaywam/"
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 sm:mt-0 text-xs font-bold text-[#BE4A01] hover:underline flex items-center space-x-1"
                >
                  <Instagram className="w-4 h-4" />
                  <span>@shemaywam</span>
                </a>
              </div>

              <div className="grid md:grid-cols-3 gap-6">
                {[
                  {
                    tag: 'Projeto Ativo',
                    title: 'Workshop Ready Vessels em Campo',
                    desc: 'Equipes locais concluíram a coleta inicial de narrativas bíblicas na língua materna utilizando o aplicativo RV.'
                  },
                  {
                    tag: 'Testemunho',
                    title: 'Internalização através do Cordel',
                    desc: '"Ouvir o cordel todos os dias ajudou toda a equipe a memorizar os critérios de registro linguístico."'
                  },
                  {
                    tag: 'Ferramenta RV',
                    title: 'Treinamento Online Global',
                    desc: 'Agora missionários em bases remotas podem receber a capacitação completa à distância em Português e Inglês.'
                  }
                ].map((post, i) => (
                  <div key={i} className="bg-white p-6 rounded-2xl border border-[#C5C29F]/60 shadow-sm space-y-3">
                    <span className="inline-block bg-[#89AAA3]/30 text-[#3F3E20] text-[10px] font-bold px-2.5 py-0.5 rounded">
                      {post.tag}
                    </span>
                    <h4 className="font-bold text-base text-[#3F3E20]">{post.title}</h4>
                    <p className="text-xs text-[#3F3E20]/75 leading-relaxed" style={{ fontFamily: "'Merriweather', serif" }}>
                      {post.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Sistema de Ofertas ao Ministério */}
          <section id="ofertar" className="py-20 bg-[#3F3E20] text-[#F6F5EB]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-6 space-y-4">
                <span className="text-xs font-bold uppercase tracking-widest text-[#C5C29F]">{t.donate_tag}</span>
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
                <div className="bg-white text-[#3F3E20] p-8 rounded-2xl shadow-2xl space-y-5">
                  <h3 className="text-lg font-bold border-b border-[#C5C29F]/40 pb-3">{t.donate_card_title}</h3>

                  <div className="grid grid-cols-3 gap-3">
                    {[50, 100, 250].map((val) => (
                      <button
                        key={val}
                        onClick={() => setOfferAmount(val)}
                        className={`p-3 rounded-xl font-bold text-sm border-2 transition ${
                          offerAmount === val
                            ? 'border-[#BE4A01] bg-[#BE4A01]/10 text-[#BE4A01]'
                            : 'border-[#C5C29F] hover:border-[#BE4A01]'
                        }`}
                      >
                        {lang === 'pt' ? `R$ ${val}` : `$ ${val}`}
                      </button>
                    ))}
                  </div>

                  <input
                    type="text"
                    value={donorName}
                    onChange={(e) => setDonorName(e.target.value)}
                    placeholder={lang === 'pt' ? 'Seu nome ou igreja (opcional)' : 'Your name or church (optional)'}
                    className="w-full p-3 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                  />

                  <div className="grid grid-cols-2 gap-3 text-xs font-bold">
                    <button
                      onClick={() => setOfferMethod('PIX')}
                      className={`p-3 rounded-xl border flex items-center justify-center space-x-2 ${
                        offerMethod === 'PIX' ? 'border-[#BE4A01] bg-[#BE4A01]/10' : 'border-[#C5C29F]'
                      }`}
                    >
                      <QrCode className="w-4 h-4 text-[#BE4A01]" />
                      <span>PIX</span>
                    </button>
                    <button
                      onClick={() => setOfferMethod('GLOBAL')}
                      className={`p-3 rounded-xl border flex items-center justify-center space-x-2 ${
                        offerMethod === 'GLOBAL' ? 'border-[#BE4A01] bg-[#BE4A01]/10' : 'border-[#C5C29F]'
                      }`}
                    >
                      <CreditCard className="w-4 h-4 text-[#89AAA3]" />
                      <span>Card / Global</span>
                    </button>
                  </div>

                  <button
                    onClick={handleConfirmDonation}
                    className="w-full py-4 bg-[#BE4A01] hover:bg-[#9E3B00] text-white rounded-xl text-xs font-bold uppercase tracking-wider transition shadow-md"
                  >
                    {t.btn_confirm_donate}
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* FAQ */}
          <section id="faq" className="py-20 bg-[#F6F5EB]">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-10">
                <span className="text-xs font-bold uppercase tracking-widest text-[#BE4A01]">{t.faq_tag}</span>
                <h2
                  className="text-3xl font-extrabold text-[#3F3E20] mt-1"
                  style={{ fontFamily: "'Montserrat Alternates', sans-serif" }}
                >
                  {t.faq_title}
                </h2>
              </div>

              <div className="space-y-3">
                {FAQ_ITEMS.map((item, idx) => (
                  <div key={idx} className="bg-white rounded-xl border border-[#C5C29F]/60 overflow-hidden">
                    <button
                      onClick={() => setOpenFaqIdx(openFaqIdx === idx ? -1 : idx)}
                      className="w-full p-5 text-left flex justify-between items-center font-bold text-sm text-[#3F3E20]"
                    >
                      <span>{lang === 'pt' ? item.q_pt : item.q_en}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#BE4A01] transition-transform ${
                          openFaqIdx === idx ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {openFaqIdx === idx && (
                      <div
                        className="px-5 pb-5 text-xs text-[#3F3E20]/80 leading-relaxed border-t border-[#C5C29F]/30 pt-3"
                        style={{ fontFamily: "'Merriweather', serif" }}
                      >
                        {lang === 'pt' ? item.a_pt : item.a_en}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      )}

      {/* ===================================================================== */}
      {/* VISÃO 2: PORTAL LMS (SALA DE AULA DO MISSIONÁRIO LOGADO)              */}
      {/* ===================================================================== */}
      {activeView === 'lms' && !currentUser && (
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-full border-4 border-[#C5C29F] border-t-[#BE4A01] animate-spin" />
          <p className="text-sm font-bold text-[#3F3E20]">
            {lang === 'pt' ? 'Carregando sua sala de aula Ready Vessels...' : 'Loading your Ready Vessels classroom...'}
          </p>
          <button
            onClick={() => {
              setActiveView('landing');
              setShowAuthModal(true);
            }}
            className="text-xs font-bold text-[#BE4A01] hover:underline"
          >
            {lang === 'pt' ? 'Voltar para o login' : 'Back to sign in'}
          </button>
        </div>
      )}

      {activeView === 'lms' && currentUser && (
        <div className="flex-1 flex flex-col">
          {/* Header do Portal LMS */}
          <header className="bg-white border-b border-[#C5C29F]/60 px-4 lg:px-8 py-3 flex flex-wrap justify-between items-center gap-4">
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setActiveView('landing')}
                className="text-[#3F3E20] hover:text-[#BE4A01] text-xs font-bold flex items-center bg-[#C5C29F]/20 px-3 py-1.5 rounded-lg border border-[#C5C29F]/40"
              >
                <ArrowLeft className="w-4 h-4 mr-1" />
                <span>{t.lms_back}</span>
              </button>
              <div>
                <h2 className="font-bold text-sm text-[#3F3E20] flex items-center">
                  <BookOpen className="w-4 h-4 mr-1.5 text-[#BE4A01]" />
                  <span>{t.lms_course_title}</span>
                </h2>
                <p className="text-[11px] text-[#3F3E20]/70">
                  {lang === 'pt'
                    ? `Módulo ${currentModule?.order_index}: ${currentModule?.title_pt}`
                    : `Module ${currentModule?.order_index}: ${currentModule?.title_en}`}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              {/* Seletor de Idioma PT / EN na Sala de Aula */}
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

              {/* Barra de Progresso */}
              <div className="hidden sm:block text-right">
                <div className="flex justify-between text-[11px] font-bold text-[#3F3E20] mb-1">
                  <span>{t.lms_progress}</span>
                  <span className="text-[#BE4A01] ml-2">{progressPercentage}%</span>
                </div>
                <div className="w-36 bg-[#C5C29F]/30 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-[#BE4A01] h-2 rounded-full transition-all duration-300"
                    style={{ width: `${progressPercentage}%` }}
                  />
                </div>
              </div>

              {/* Usuário Logado & Logout */}
              <div className="flex items-center space-x-2 border-l border-[#C5C29F]/60 pl-4">
                <div className="w-8 h-8 rounded-full bg-[#3F3E20] text-[#F6F5EB] font-bold text-xs flex items-center justify-center">
                  {(currentUser.full_name || 'RV').slice(0, 2).toUpperCase()}
                </div>
                <div className="text-xs">
                  <p className="font-bold text-[#3F3E20]">{currentUser.full_name}</p>
                  <p className="text-[10px] font-bold text-[#777D45] uppercase">{getRoleLabel(currentUser.role)}</p>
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

          {/* Grid Principal da Sala de Aula */}
          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full grid lg:grid-cols-12 gap-8">
            {/* Coluna Esquerda: Player + Cordel + Abas Interativas (8 Cols) */}
            <div className="lg:col-span-8 space-y-6">
              {/* Widget Obrigatório no Início de Cada Módulo: Cordel em Áudio */}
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
                      onClick={() => setShowCordelLyrics(!showCordelLyrics)}
                      className="bg-white/10 hover:bg-white/20 text-[#C5C29F] px-3 py-2 rounded-xl text-xs font-bold transition"
                    >
                      {t.btn_lyrics}
                    </button>
                    <button
                      onClick={() => {
                        setIsPlayingCordel(!isPlayingCordel);
                        notify(
                          !isPlayingCordel
                            ? `Reproduzindo Cordel do Módulo ${currentModule?.order_index}...`
                            : 'Cordel pausado.'
                        );
                      }}
                      className="bg-[#C5C29F] hover:bg-white text-[#3F3E20] px-4 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-1.5"
                    >
                      {isPlayingCordel ? <Pause className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                      <span>{t.btn_play_cordel}</span>
                    </button>
                  </div>
                </div>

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

              {/* Player de Vídeo (YouTube Não Listado / Bunny.net) */}
              <div className="bg-[#0A0703] rounded-2xl overflow-hidden shadow-xl border border-[#C5C29F]/60">
                <div className="aspect-video w-full">
                  <iframe
                    className="w-full h-full"
                    src={`https://www.youtube-nocookie.com/embed/${currentLesson?.bunny_video_id || 'dQw4w9WgXcQ'}?rel=0`}
                    title={currentLesson?.title_pt || 'Aula Ready Vessels'}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              </div>

              {/* Ações da Aula (Resumo, Download Offline MP3, Marcar Concluída) */}
              <div className="bg-white p-5 rounded-2xl border border-[#C5C29F]/60 flex flex-wrap justify-between items-center gap-4 shadow-sm">
                <div className="max-w-xl">
                  <h3 className="font-bold text-[#3F3E20] text-base">
                    {lang === 'pt' ? currentLesson?.title_pt : currentLesson?.title_en}
                  </h3>
                  <p className="text-xs text-[#3F3E20]/75 mt-1" style={{ fontFamily: "'Merriweather', serif" }}>
                    {lang === 'pt' ? currentLesson?.summary_pt : currentLesson?.summary_en}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() =>
                      notify(
                        lang === 'pt'
                          ? 'Iniciando download leve MP3 para estudo offline no campo...'
                          : 'Downloading lightweight MP3 for offline field study...'
                      )
                    }
                    className="bg-[#C5C29F]/30 hover:bg-[#C5C29F]/60 text-[#3F3E20] px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center space-x-2"
                  >
                    <Download className="w-4 h-4 text-[#BE4A01]" />
                    <span>{t.btn_download_audio}</span>
                  </button>

                  <button
                    onClick={() => {
                      if (currentLesson?.id && !completedLessons.includes(currentLesson.id)) {
                        setCompletedLessons([...completedLessons, currentLesson.id]);
                        notify(lang === 'pt' ? 'Aula marcada como concluída!' : 'Lesson marked as completed!');
                      }
                    }}
                    className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center space-x-2 ${
                      completedLessons.includes(currentLesson?.id)
                        ? 'bg-[#777D45] text-white'
                        : 'bg-[#BE4A01] hover:bg-[#9E3B00] text-white'
                    }`}
                  >
                    <CheckCircle className="w-4 h-4" />
                    <span>{t.btn_complete_lesson}</span>
                  </button>
                </div>
              </div>

              {/* Abas Interativas: Q&A | Dinâmica Prática | PDFs */}
              <div className="bg-white rounded-2xl border border-[#C5C29F]/60 overflow-hidden shadow-sm">
                <div className="flex border-b border-[#C5C29F]/40 bg-[#F6F5EB]">
                  <button
                    onClick={() => setLessonTab('qa')}
                    className={`px-5 py-3.5 text-xs font-bold border-b-2 flex items-center space-x-2 transition ${
                      lessonTab === 'qa'
                        ? 'border-[#BE4A01] text-[#BE4A01]'
                        : 'border-transparent text-[#3F3E20]/70 hover:text-[#3F3E20]'
                    }`}
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>{t.tab_qa}</span>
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
                    <span>{t.tab_materials}</span>
                  </button>
                </div>

                {/* Conteúdo Aba 1: Fórum Q&A */}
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
                        <span className="text-[11px] text-[#3F3E20]/60 font-semibold">
                          {currentUser.full_name}
                        </span>
                        <button
                          onClick={handlePostQuestion}
                          className="bg-[#BE4A01] hover:bg-[#9E3B00] text-white px-4 py-2 rounded-lg text-xs font-bold flex items-center space-x-1.5 transition"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>{t.btn_send_comment}</span>
                        </button>
                      </div>
                    </div>

                    {/* Lista de Perguntas e Respostas */}
                    <div className="space-y-4">
                      {questions.map((q) => (
                        <div key={q.id} className="border border-[#C5C29F]/60 rounded-xl p-4 bg-white space-y-3">
                          <div className="flex justify-between items-center">
                            <span className="text-xs font-bold text-[#3F3E20]">{q.student_name}</span>
                            <span className="text-[10px] text-[#3F3E20]/50">{q.created_at}</span>
                          </div>
                          <p className="text-xs text-[#3F3E20]/90 leading-relaxed" style={{ fontFamily: "'Merriweather', serif" }}>
                            {q.question_text}
                          </p>

                          {/* Respostas Oficiais (Selo Telha #BE4A01) */}
                          {q.answers.map((ans) => (
                            <div
                              key={ans.id}
                              className="ml-6 p-4 bg-[#F6F5EB] rounded-xl border-l-4 border-[#BE4A01] space-y-1.5"
                            >
                              <div className="flex items-center space-x-2">
                                <span className="text-xs font-bold text-[#3F3E20]">{ans.teacher_name}</span>
                                <span className="bg-[#BE4A01] text-white text-[9px] font-extrabold px-2 py-0.5 rounded uppercase">
                                  Professor / Instrutor RV
                                </span>
                              </div>
                              <p className="text-xs text-[#3F3E20]/90 leading-relaxed" style={{ fontFamily: "'Merriweather', serif" }}>
                                {ans.answer_text}
                              </p>
                            </div>
                          ))}

                          {/* Caixa de Resposta Exclusiva para Professores RV e Admins */}
                          {(currentUser.role === 'teacher' || currentUser.role === 'admin') && (
                            <div className="ml-6 pt-2 flex space-x-2">
                              <input
                                type="text"
                                value={replyTexts[q.id] || ''}
                                onChange={(e) => setReplyTexts({ ...replyTexts, [q.id]: e.target.value })}
                                placeholder="Responder oficialmente como Instrutor RV..."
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
                      ))}
                    </div>
                  </div>
                )}

                {/* Conteúdo Aba 2: Dinâmica Prática */}
                {lessonTab === 'dynamics' && (
                  <div className="p-6 space-y-4">
                    <h4 className="font-bold text-xs text-[#3F3E20] uppercase tracking-wider">{t.dyn_title}</h4>
                    <div className="p-5 bg-[#F6F5EB] rounded-xl border border-[#C5C29F]/60 space-y-4">
                      <p className="text-xs text-[#3F3E20]/90 leading-relaxed" style={{ fontFamily: "'Merriweather', serif" }}>
                        {lang === 'pt'
                          ? currentLesson?.practical_dynamic_pt
                          : currentLesson?.practical_dynamic_en}
                      </p>
                      <button
                        onClick={() => {
                          if (currentLesson?.id && !completedDynamics.includes(currentLesson.id)) {
                            setCompletedDynamics([...completedDynamics, currentLesson.id]);
                            notify('Dinâmica prática registrada no seu progresso!');
                          }
                        }}
                        className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center space-x-2 transition ${
                          completedDynamics.includes(currentLesson?.id)
                            ? 'bg-[#777D45] text-white'
                            : 'bg-[#3F3E20] text-white hover:bg-[#3F3E20]/90'
                        }`}
                      >
                        <Check className="w-4 h-4" />
                        <span>
                          {completedDynamics.includes(currentLesson?.id)
                            ? 'Dinâmica Concluída'
                            : 'Marcar Dinâmica como Concluída'}
                        </span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Conteúdo Aba 3: Materiais PDF */}
                {lessonTab === 'materials' && (
                  <div className="p-6 space-y-3">
                    <h4 className="font-bold text-xs text-[#3F3E20] uppercase tracking-wider">{t.materials_header}</h4>
                    {(currentLesson?.materials?.length ? currentLesson.materials : INITIAL_LESSONS[0].materials).map(
                      (mat) => (
                        <div
                          key={mat.id}
                          className="p-3.5 bg-[#F6F5EB] rounded-xl border border-[#C5C29F]/60 flex justify-between items-center"
                        >
                          <span className="text-xs font-bold text-[#3F3E20]">
                            {lang === 'pt' ? mat.title_pt : mat.title_en}
                          </span>
                          <button
                            onClick={() => notify(`Baixando ${mat.title_pt}...`)}
                            className="text-xs text-[#BE4A01] font-bold hover:underline flex items-center space-x-1"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>PDF</span>
                          </button>
                        </div>
                      )
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Coluna Direita: Navegação dos 10 Módulos + Suporte WhatsApp (4 Cols) */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-white rounded-2xl border border-[#C5C29F]/60 p-5 shadow-sm space-y-4">
                <div className="flex justify-between items-center border-b border-[#C5C29F]/40 pb-3">
                  <h3 className="text-sm font-bold text-[#3F3E20]">{t.trilha_playlist_t}</h3>
                  <span className="text-[10px] bg-[#C5C29F]/30 px-2 py-0.5 rounded font-bold text-[#3F3E20]">
                    10 Módulos
                  </span>
                </div>

                <div className="space-y-2 max-h-[440px] overflow-y-auto pr-1">
                  {modules.map((mod) => {
                    const isSelected = mod.id === currentModule?.id;
                    return (
                      <button
                        key={mod.id}
                        onClick={() => {
                          setSelectedModuleId(mod.id);
                          const firstLesson = lessons.find((l) => l.module_id === mod.id);
                          if (firstLesson) setSelectedLessonId(firstLesson.id);
                        }}
                        className={`w-full text-left p-3 rounded-xl border transition flex items-center justify-between ${
                          isSelected
                            ? 'border-2 border-[#BE4A01] bg-[#BE4A01]/5 font-extrabold text-[#BE4A01]'
                            : 'border-[#C5C29F]/40 bg-[#F6F5EB] text-[#3F3E20] hover:border-[#BE4A01]/50'
                        }`}
                      >
                        <span className="text-xs">
                          {String(mod.order_index).padStart(2, '0')}.{' '}
                          {lang === 'pt' ? mod.title_pt : mod.title_en}
                        </span>
                        {isSelected ? (
                          <Play className="w-4 h-4 text-[#BE4A01] shrink-0" />
                        ) : (
                          <CheckCircle className="w-4 h-4 text-[#777D45]/50 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Suporte Direto WhatsApp */}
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
                  <span>WhatsApp Ready Vessels</span>
                </a>
              </div>
            </div>
          </main>
        </div>
      )}

      {/* ===================================================================== */}
      {/* VISÃO 3: PAINEL ADMIN (GESTÃO DE USUÁRIOS & CMS DE AULAS)             */}
      {/* ===================================================================== */}
      {activeView === 'admin' && isAdmin && (
        <div className="max-w-5xl mx-auto px-4 py-10 w-full space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-[#C5C29F]/70 shadow-sm flex flex-wrap justify-between items-center gap-4">
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#BE4A01]">
                Administração Ready Vessels
              </span>
              <h2 className="text-xl font-extrabold text-[#3F3E20]">Painel de Controle & Permissões</h2>
              <p className="text-xs text-[#3F3E20]/70 mt-1">
                Gerencie os níveis de acesso (Estudante, Professor RV ou Administrador) e publique novas aulas.
              </p>
            </div>
            <div className="flex items-center space-x-2">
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
              <button
                onClick={() => setAdminTab('lessons')}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center space-x-2 transition ${
                  adminTab === 'lessons'
                    ? 'bg-[#BE4A01] text-white shadow'
                    : 'bg-[#F6F5EB] text-[#3F3E20] border border-[#C5C29F]'
                }`}
              >
                <Plus className="w-4 h-4" />
                <span>Cadastrar Aulas</span>
              </button>
            </div>
          </div>

          {/* ABA ADMIN 1: PAINEL DE ADMINISTRAÇÃO DE USUÁRIOS */}
          {adminTab === 'users' && (
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#C5C29F]/70 shadow-md space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-[#C5C29F]/40 pb-4">
                <div>
                  <h3 className="font-bold text-base text-[#3F3E20]">Usuários Cadastrados na Plataforma</h3>
                  <p className="text-xs text-[#3F3E20]/70">
                    Todo novo cadastro inicia como <strong>Estudante</strong>. Altere o perfil abaixo para promover a{' '}
                    <strong>Professor RV</strong> ou <strong>Administrador</strong>.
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
                            {getRoleLabel(user.role)}
                          </span>
                        </td>
                        <td className="py-3.5 px-3 text-right">
                          <select
                            value={user.role}
                            onChange={(e) => handleUpdateUserRole(user.id, e.target.value)}
                            className="p-2 text-xs font-bold rounded-xl border border-[#C5C29F] bg-white text-[#3F3E20] focus:outline-none focus:border-[#BE4A01]"
                          >
                            <option value="student">Estudante</option>
                            <option value="teacher">Professor RV</option>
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

          {/* ABA ADMIN 2: CADASTRAR NOVA AULA NA TRILHA */}
          {adminTab === 'lessons' && (
            <form
              onSubmit={handleCreateLesson}
              className="bg-white p-8 rounded-2xl border border-[#C5C29F]/70 shadow-md space-y-5"
            >
              <div className="grid sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-[#3F3E20] mb-1">Módulo da Trilha</label>
                  <select
                    value={newLessonForm.module_id}
                    onChange={(e) => setNewLessonForm({ ...newLessonForm, module_id: e.target.value })}
                    className="w-full p-3 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                  >
                    {modules.map((m) => (
                      <option key={m.id} value={m.id}>
                        Módulo {m.order_index} — {m.title_pt}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#3F3E20] mb-1">Ordem da Aula</label>
                  <input
                    type="number"
                    min={1}
                    value={newLessonForm.order_index}
                    onChange={(e) => setNewLessonForm({ ...newLessonForm, order_index: e.target.value })}
                    className="w-full p-3 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#3F3E20] mb-1">Título da Aula (Português) *</label>
                  <input
                    type="text"
                    required
                    value={newLessonForm.title_pt}
                    onChange={(e) => setNewLessonForm({ ...newLessonForm, title_pt: e.target.value })}
                    placeholder="Ex: Aula 02: Gravando no Aplicativo RV"
                    className="w-full p-3 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#3F3E20] mb-1">Título da Aula (Inglês)</label>
                  <input
                    type="text"
                    value={newLessonForm.title_en}
                    onChange={(e) => setNewLessonForm({ ...newLessonForm, title_en: e.target.value })}
                    placeholder="Ex: Lesson 02: Recording in RV App"
                    className="w-full p-3 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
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
                    onChange={(e) => setNewLessonForm({ ...newLessonForm, bunny_video_id: e.target.value })}
                    placeholder="Ex: https://youtu.be/SeuCodigoAqui"
                    className="w-full p-3 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#3F3E20] mb-1">
                    URL Áudio MP3 Offline (Supabase Storage)
                  </label>
                  <input
                    type="text"
                    value={newLessonForm.offline_audio_mp3_url}
                    onChange={(e) => setNewLessonForm({ ...newLessonForm, offline_audio_mp3_url: e.target.value })}
                    placeholder="https://...supabase.co/storage/v1/object/..."
                    className="w-full p-3 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#3F3E20] mb-1">Resumo da Aula (PT)</label>
                <textarea
                  rows={2}
                  value={newLessonForm.summary_pt}
                  onChange={(e) => setNewLessonForm({ ...newLessonForm, summary_pt: e.target.value })}
                  className="w-full p-3 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#3F3E20] mb-1">Dinâmica Prática da Aula (PT)</label>
                <textarea
                  rows={2}
                  value={newLessonForm.practical_dynamic_pt}
                  onChange={(e) => setNewLessonForm({ ...newLessonForm, practical_dynamic_pt: e.target.value })}
                  placeholder="Descreva o exercício prático que o missionário deve realizar ao final desta aula..."
                  className="w-full p-3 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-[#BE4A01] hover:bg-[#9E3B00] text-white rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center space-x-2 shadow-md transition"
              >
                <Plus className="w-4 h-4" />
                <span>Publicar Aula na Plataforma</span>
              </button>
            </form>
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL DE LOGIN & CADASTRO DE MISSIONÁRIOS (SUPABASE AUTH)             */}
      {/* ===================================================================== */}
      {showAuthModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-5 border border-[#C5C29F] shadow-2xl">
            <div className="flex justify-between items-center border-b border-[#C5C29F]/40 pb-3">
              <h3 className="font-bold text-base text-[#3F3E20]">
                {authMode === 'login' ? 'Acessar Ready Vessels Online' : 'Cadastro de Missionário'}
              </h3>
              <button onClick={() => setShowAuthModal(false)} className="text-[#3F3E20]/60 hover:text-[#3F3E20]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-3">
              {authMode === 'signup' && (
                <>
                  <div>
                    <label className="block text-[11px] font-bold text-[#3F3E20] mb-1">Nome Completo</label>
                    <input
                      type="text"
                      required
                      value={authForm.full_name}
                      onChange={(e) => setAuthForm({ ...authForm, full_name: e.target.value })}
                      className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#3F3E20] mb-1">Base JOCUM / Organização</label>
                    <input
                      type="text"
                      value={authForm.ywam_base}
                      onChange={(e) => setAuthForm({ ...authForm, ywam_base: e.target.value })}
                      placeholder="Ex: JOCUM Almirante Tamandaré"
                      className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="block text-[11px] font-bold text-[#3F3E20] mb-1">E-mail</label>
                <input
                  type="email"
                  required
                  value={authForm.email}
                  onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                  className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#3F3E20] mb-1">Senha</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={authForm.password}
                  onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                  className="w-full p-2.5 text-xs rounded-xl border border-[#C5C29F] bg-[#F6F5EB]"
                />
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3 bg-[#BE4A01] hover:bg-[#9E3B00] text-white rounded-xl text-xs font-bold uppercase tracking-wider"
              >
                {authLoading ? 'Processando...' : authMode === 'login' ? 'Entrar na Plataforma' : 'Criar Conta'}
              </button>
            </form>

            <div className="text-center text-xs text-[#3F3E20]/80">
              {authMode === 'login' ? (
                <button onClick={() => setAuthMode('signup')} className="text-[#BE4A01] font-bold hover:underline">
                  Ainda não tem conta? Cadastre-se aqui
                </button>
              ) : (
                <button onClick={() => setAuthMode('login')} className="text-[#BE4A01] font-bold hover:underline">
                  Já possui conta? Faça login
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Notificação Flutuante (Toast) */}
      {toast && (
        <div className="fixed bottom-5 right-5 bg-[#3F3E20] text-[#F6F5EB] px-5 py-3 rounded-xl shadow-2xl z-50 flex items-center space-x-3 border border-[#C5C29F]/40">
          <CheckCircle className="w-5 h-5 text-[#BE4A01] shrink-0" />
          <span className="text-xs font-bold">{toast.msg}</span>
        </div>
      )}
    </div>
  );
}
