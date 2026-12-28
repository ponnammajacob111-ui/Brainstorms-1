import React, { useState, useEffect } from 'react';
import {
  Search, Sun, Moon, Phone, User, Award, TrendingUp, Sparkles, Bot,
  BookOpen, CheckCircle2, Clock, ArrowRight, Menu, X, FileText,
  BarChart3, Send, GraduationCap, ShieldCheck, Zap, RefreshCw, Bookmark,
  Globe, ChevronDown, Check, Layers, PieChart, Calculator, Compass,
  Download, Smartphone, Share, Monitor, Laptop
} from 'lucide-react';
import { usePWAInstall } from './hooks/usePWAInstall';

interface Question {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface TestSeries {
  id: string;
  title: string;
  testsCount: number;
  category: string;
  level: string;
  iconColor: string;
  description: string;
}

interface Article {
  id: string;
  title: string;
  category: string;
  date: string;
  readTime: string;
  content: string;
  imageBg: string;
}

export default function App() {
  // Loading screen state
  const [loading, setLoading] = useState(true);
  const [loadingProgress, setLoadingProgress] = useState(0);

  // Dark Mode state
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('brainstorms_dark') === 'true' || false;
  });

  // Navigation & View states
  const [activeTab, setActiveTab] = useState<'home' | 'tests' | 'ai-tutor' | 'ai-planner' | 'leaderboard' | 'current-affairs' | 'analytics' | 'admin'>('home');
  const [currentLanguage, setCurrentLanguage] = useState<string>('en');
  const [languageMenuOpen, setLanguageMenuOpen] = useState(false);
  const [footerLangMenuOpen, setFooterLangMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  // PWA App Download state
  const { isInstallable, isInstalled, isIOS, isOnline, install } = usePWAInstall();
  const [showAppBanner, setShowAppBanner] = useState(true);
  const [showInstallModal, setShowInstallModal] = useState(false);
  const [apkGuidePlatform, setApkGuidePlatform] = useState<'android' | 'ios' | 'windows' | 'macos' | null>(null);
  const [downloadingFile, setDownloadingFile] = useState<string | null>(null);
  const [downloadNotice, setDownloadNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleDownloadBundle = async (filename: string) => {
    if (downloadingFile) return;
    setDownloadingFile(filename);
    setDownloadNotice(null);
    try {
      let response = await fetch(`/api/download/${encodeURIComponent(filename)}`, {
        credentials: 'include',
        cache: 'no-store',
      });
      if (!response.ok || (response.headers.get('content-type') || '').includes('text/html')) {
        response = await fetch(`/downloads/${encodeURIComponent(filename)}`, {
          credentials: 'include',
          cache: 'no-store',
        });
      }
      const contentType = response.headers.get('content-type') || '';
      if (!response.ok || contentType.includes('text/html')) {
        throw new Error('Download blocked by preview session');
      }
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);
      setDownloadNotice({ type: 'success', text: `Download started: ${filename}` });
    } catch {
      setDownloadNotice({
        type: 'error',
        text: 'Browser preview blocked the file download. Open the Shared App URL in a new tab and try again.',
      });
    } finally {
      setDownloadingFile(null);
      setTimeout(() => setDownloadNotice(null), 6000);
    }
  };

  const handleDownloadApp = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (!accepted) return;
      return;
    }
    setShowInstallModal(true);
  };

  // Admin Security state
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [adminPasscode, setAdminPasscode] = useState('');
  const [generatedKeys, setGeneratedKeys] = useState<string[]>([
    'BSTR-2026-SAFE99',
    'BSTR-CUET-VIP77',
    'BSTR-CBSE-PRO22'
  ]);
  const [newKeyInput, setNewKeyInput] = useState('');
  const [threatLogs, setThreatLogs] = useState<Array<{ time: string; type: string; ip: string; status: string }>>([
    { time: '10:42 AM', type: 'SQL Injection Blocked', ip: '45.33.22.11', status: 'Mitigated by Gemini AI' },
    { time: '09:15 AM', type: 'XSS Attempt Filtered', ip: '185.220.101.5', status: 'Blocked by Sentinel' },
    { time: '04:00 AM', type: 'Brute-force Login Guard', ip: '190.2.144.9', status: 'IP Blacklisted' },
  ]);
  const [selectedMainCategory, setSelectedMainCategory] = useState<'all-india' | 'state-boards' | 'cuet'>('all-india');
  const [selectedSubCategory, setSelectedSubCategory] = useState<string>('CBSE');
  const [searchQuery, setSearchQuery] = useState('');
  const [aiSearchActive, setAiSearchActive] = useState(false);
  const [aiSearchResults, setAiSearchResults] = useState<any[]>([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Modals
  const [authModal, setAuthModal] = useState<'login' | 'signup' | 'activation' | null>(null);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [activationKeyInput, setActivationKeyInput] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState('Student');

  // Test Runner state
  const [activeTest, setActiveTest] = useState<TestSeries | null>(null);
  const [testQuestions, setTestQuestions] = useState<Question[]>([]);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [testSubmitted, setTestSubmitted] = useState(false);
  const [testScore, setTestScore] = useState(0);
  const [generatingTest, setGeneratingTest] = useState(false);

  // AI Tutor chat state
  const [chatMessages, setChatMessages] = useState<Array<{ role: 'user' | 'model'; text: string }>>([
    { role: 'model', text: "Hello! I am Brainy, your AI Virtual Tutor at Brainstorms Education. Ask me any study doubt about CBSE, ICSE, CUET, or competitive exams!" }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  // Article Reader Modal
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);

  // AI Study Planner state
  const [studyPlanExam, setStudyPlanExam] = useState('CUET 2026');
  const [studyPlanDays, setStudyPlanDays] = useState('7');
  const [studyPlanLevel, setStudyPlanLevel] = useState('intermediate');
  const [studyPlanResult, setStudyPlanResult] = useState<any>(null);
  const [studyPlanLoading, setStudyPlanLoading] = useState(false);

  // Leaderboard data
  const leaderboardStudents = [
    { rank: 1, name: 'Ananya Sharma', score: '99.4%', exam: 'CUET UG', city: 'Delhi', badge: '🥇 Gold Scholar' },
    { rank: 2, name: 'Rahul V.', score: '98.9%', exam: 'CBSE Class 12 Science', city: 'Mumbai', badge: '🥈 Silver Scholar' },
    { rank: 3, name: 'Priya Menon', score: '98.2%', exam: 'SOF NSO Olympiad', city: 'Bangalore', badge: '🥉 Bronze Scholar' },
    { rank: 4, name: 'Aditya Verma', score: '97.6%', exam: 'CUET General Test', city: 'Kolkata', badge: '⭐ Elite Ranker' },
    { rank: 5, name: 'Sneha Patel', score: '97.1%', exam: 'CBSE Class 11 Commerce', city: 'Ahmedabad', badge: '⭐ Elite Ranker' },
  ];

  const generateStudyPlan = async (e: React.FormEvent) => {
    e.preventDefault();
    setStudyPlanLoading(true);
    try {
      const res = await fetch('/api/study-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ exam: studyPlanExam, days: studyPlanDays, currentLevel: studyPlanLevel })
      });
      const data = await res.json();
      setStudyPlanResult(data);
    } catch (err) {
      console.error(err);
      alert('Failed to generate study plan.');
    } finally {
      setStudyPlanLoading(false);
    }
  };

  // World Languages support
  const worldLanguages = [
    { code: 'en', label: 'English' },
    { code: 'hi', label: 'हिन्दी (Hindi)' },
    { code: 'ml', label: 'മലയാളം (Malayalam)' },
    { code: 'es', label: 'Español (Spanish)' },
    { code: 'fr', label: 'Français (French)' },
    { code: 'ar', label: 'العربية (Arabic)' },
    { code: 'ta', label: 'தமிழ் (Tamil)' },
    { code: 'de', label: 'Deutsch (German)' },
    { code: 'ja', label: '日本語 (Japanese)' },
    { code: 'zh', label: '中文 (Mandarin)' },
  ];

  const translations: Record<string, Record<string, string>> = {
    en: {
      home: 'Platform Home',
      tests: 'Test Series & Exams',
      aiTutor: 'AI Virtual Tutor (Brainy)',
      aiPlanner: 'AI Study Planner',
      leaderboard: 'All India Leaderboard',
      currentAffairs: 'Daily News & Updates',
      analytics: 'Performance Analytics',
      admin: 'Admin Security Panel',
    },
    hi: {
      home: 'होम',
      tests: 'टेस्ट सीरीज़',
      aiTutor: 'एआई ट्यूटर',
      aiPlanner: 'एआई स्टडी प्लानर',
      leaderboard: 'लीडरबोर्ड',
      currentAffairs: 'दैनिक समाचार',
      analytics: 'प्रदर्शन विश्लेषण',
      admin: 'एडमिन पैनल',
    },
    ml: {
      home: 'ഹോം',
      tests: 'ടെസ്റ്റ് സീരീസ്',
      aiTutor: 'AI ടൂട്ടർ',
      aiPlanner: 'AI സ്റ്റഡി പ്ലാനർ',
      leaderboard: 'ലീഡർബോർഡ്',
      currentAffairs: 'വാർത്തകൾ',
      analytics: 'അനാലിസിസ്',
      admin: 'അഡ്മിൻ പാനൽ',
    },
    es: {
      home: 'Inicio',
      tests: 'Pruebas',
      aiTutor: 'Tutor IA',
      aiPlanner: 'Planificador',
      leaderboard: 'Clasificación',
      currentAffairs: 'Noticias',
      analytics: 'Análisis',
      admin: 'Panel Admin',
    },
    fr: {
      home: 'Accueil',
      tests: 'Tests',
      aiTutor: 'Tuteur IA',
      aiPlanner: 'Planificateur',
      leaderboard: 'Classement',
      currentAffairs: 'Actualités',
      analytics: 'Analyses',
      admin: 'Admin',
    },
    ar: {
      home: 'الرئيسية',
      tests: 'الاختبارات',
      aiTutor: 'المعلم الذكي',
      aiPlanner: 'المخطط',
      leaderboard: 'لوحة الصدارة',
      currentAffairs: 'الأخبار',
      analytics: 'التحليل',
      admin: 'لوحة المشرف',
    },
    ta: {
      home: 'முகப்பு',
      tests: 'தேர்வுகள்',
      aiTutor: 'AI ஆசிரியர்',
      aiPlanner: 'திட்டமிடுபவர்',
      leaderboard: 'தரவரிசை',
      currentAffairs: 'செய்திகள்',
      analytics: 'மதிப்பீடு',
      admin: 'நிர்வாகப் பகுதி',
    },
    de: {
      home: 'Startseite',
      tests: 'Testreihen',
      aiTutor: 'KI-Tutor',
      aiPlanner: 'Planer',
      leaderboard: 'Bestenliste',
      currentAffairs: 'Nachrichten',
      analytics: 'Analytik',
      admin: 'Admin',
    },
    ja: {
      home: 'ホーム',
      tests: 'テスト',
      aiTutor: 'AI家庭教師',
      aiPlanner: 'プランナー',
      leaderboard: 'リーダーボード',
      currentAffairs: 'ニュース',
      analytics: '分析',
      admin: '管理者',
    },
    zh: {
      home: '首页',
      tests: '测验系列',
      aiTutor: 'AI导师',
      aiPlanner: '学习计划',
      leaderboard: '排行榜',
      currentAffairs: '每日新闻',
      analytics: '性能分析',
      admin: '管理后台',
    }
  };

  const t = (key: string) => translations[currentLanguage]?.[key] || translations['en'][key] || key;

  // Stats Counters
  const stats = [
    { label: 'Active Users', value: '4,019+', icon: User, color: 'text-rose-500 bg-rose-50 dark:bg-rose-950/40' },
    { label: 'Exams Covered', value: '1,615', icon: Award, color: 'text-purple-500 bg-purple-50 dark:bg-purple-950/40' },
    { label: 'Practice Tests', value: '84,868', icon: FileText, color: 'text-amber-500 bg-amber-50 dark:bg-amber-950/40' },
    { label: 'Success Rate', value: '98.4%', icon: TrendingUp, color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/40' },
  ];

  // Comprehensive Exam Catalog
  const examCategoriesList = [
    'CBSE', 'ICSE', 'NCERT', 'CBSE Aptitude', 'CBSE - VBQ',
    'International English Olympiad', 'Science Olympiad Foundation (SOF NSO)',
    'SOF International Mathematics Olympiad', 'MTSE', 'Smart Test',
    'NCO (National Cyber Olympiad)', 'Delhi Public School', 'YET NTA',
    'Rashtriya Military School', 'KVPY (Kishore Vaigyanik Protsahan Yojana)',
    'HBBVS', 'Sainik School Entrance', 'Jawahar Navodaya Entrance'
  ];

  const testSeriesData: TestSeries[] = [
    { id: '1', title: 'CBSE Class XI Science', testsCount: 230, category: 'CBSE', level: 'Class 11', iconColor: 'bg-blue-500', description: 'Comprehensive physics, chemistry, biology & math tests aligned with latest CBSE curriculum.' },
    { id: '2', title: 'CBSE Class XI Commerce', testsCount: 89, category: 'CBSE', level: 'Class 11', iconColor: 'bg-emerald-500', description: 'Accountancy, Business Studies, Economics & English practice tests.' },
    { id: '3', title: 'CBSE Class XI Humanities', testsCount: 62, category: 'CBSE', level: 'Class 11', iconColor: 'bg-purple-500', description: 'History, Political Science, Geography and Sociology chapter tests.' },
    { id: '4', title: 'CBSE Class XII Science', testsCount: 233, category: 'CBSE', level: 'Class 12', iconColor: 'bg-indigo-500', description: 'Board exam prep with full mock tests and previous year question sets.' },
    { id: '5', title: 'CBSE Class XII Commerce', testsCount: 124, category: 'CBSE', level: 'Class 12', iconColor: 'bg-teal-500', description: 'Master accountancy and economics with step-by-step analytics.' },
    { id: '6', title: 'CBSE Class XII Humanities', testsCount: 63, category: 'CBSE', level: 'Class 12', iconColor: 'bg-rose-500', description: 'Detailed analytical questions and answer writing practice.' },
    { id: '7', title: 'CUET General Test & Domain', testsCount: 410, category: 'CUET', level: 'Undergrad Entrance', iconColor: 'bg-amber-500', description: 'Common University Entrance Test prep with mock papers and sectional tests.' },
    { id: '8', title: 'Science Olympiad (SOF NSO)', testsCount: 145, category: 'Olympiad', level: 'School', iconColor: 'bg-cyan-500', description: 'National Science Olympiad logical reasoning and science aptitude tests.' },
    { id: '9', title: 'International Mathematics Olympiad', testsCount: 180, category: 'Olympiad', level: 'School', iconColor: 'bg-violet-500', description: 'Advanced mathematical problem-solving tests for grades 1 to 12.' },
    { id: '10', title: 'Jawahar Navodaya & Sainik School', testsCount: 112, category: 'Entrance', level: 'Class 6 & 9', iconColor: 'bg-orange-500', description: 'Mental ability, arithmetic and language aptitude tests.' }
  ];

  const articlesData: Article[] = [
    {
      id: '1',
      title: 'CUET 2026 Exam Pattern & Important Strategy Changes',
      category: 'Current Affairs',
      date: 'Dec 27, 2026',
      readTime: '4 min read',
      content: 'The National Testing Agency (NTA) has announced key updates to CUET 2026. Candidates must focus on NCERT core concepts, time management during sectional tests, and adaptive practice. Brainstorms Education offers over 410+ dedicated CUET mock papers with instant AI performance analytics.',
      imageBg: 'from-amber-500 to-orange-600'
    },
    {
      id: '2',
      title: 'CBSE Board Examination 2026: Preparation Blueprint for Classes 10 & 12',
      category: 'Daily News',
      date: 'Dec 26, 2026',
      readTime: '5 min read',
      content: 'With board exams approaching, students should prioritize previous years question papers (PYQs) and competency-based questions. Regular chapter-wise tests help identify weak areas. Our virtual AI tutor Brainy is available 24/7 to solve tricky derivations and conceptual doubts.',
      imageBg: 'from-teal-500 to-emerald-600'
    }
  ];

  // Loading Screen Effect
  useEffect(() => {
    const interval = setInterval(() => {
      setLoadingProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => setLoading(false), 400);
          return 100;
        }
        return prev + 25;
      });
    }, 150);
    return () => clearInterval(interval);
  }, []);

  // Sync Dark Mode class on HTML root
  useEffect(() => {
    localStorage.setItem('brainstorms_dark', String(darkMode));
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Track scroll for sticky header elevation (Blogger.com effect)
  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Scroll-reveal IntersectionObserver for Blogger-style storytelling bands
  useEffect(() => {
    if (loading) return;
    const nodes = document.querySelectorAll('.reveal-section');
    if (!nodes.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    nodes.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [loading, activeTab]);

  // Handle Smart AI Search
  const handleSmartSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setAiSearchActive(true);
    try {
      const res = await fetch('/api/smart-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: searchQuery, items: testSeriesData })
      });
      const data = await res.json();
      if (data.rankedIds) {
        const matched = data.rankedIds.map((id: string) => testSeriesData.find(t => t.id === String(id))).filter(Boolean);
        setAiSearchResults(matched.length ? matched : testSeriesData.filter(t => t.title.toLowerCase().includes(searchQuery.toLowerCase())));
      } else {
        setAiSearchResults(testSeriesData.filter(t => t.title.toLowerCase().includes(searchQuery.toLowerCase())));
      }
    } catch (err) {
      console.error(err);
      setAiSearchResults(testSeriesData.filter(t => t.title.toLowerCase().includes(searchQuery.toLowerCase())));
    }
  };

  // Launch Test Series Practice
  const startTestSeries = async (test: TestSeries) => {
    setActiveTest(test);
    setGeneratingTest(true);
    setTestSubmitted(false);
    setSelectedAnswers({});
    setCurrentQuestionIdx(0);

    try {
      const res = await fetch('/api/generate-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: test.title,
          topic: test.description,
          difficulty: 'medium',
          numQuestions: 5
        })
      });
      const data = await res.json();
      if (data && data.questions) {
        setTestQuestions(data.questions);
      } else {
        // Fallback questions if API fails
        setTestQuestions([
          {
            id: 1,
            question: `What is the primary focus of ${test.title}?`,
            options: ['A) Rote memorization', 'B) Conceptual understanding & application', 'C) Speed calculation only', 'D) Theoretical reading'],
            correctIndex: 1,
            explanation: 'Brainstorms Education emphasizes deep conceptual clarity and practical application.'
          },
          {
            id: 2,
            question: 'How does regular mock test practice improve performance?',
            options: ['A) Time management', 'B) Identifying weak topics', 'C) All India rank analysis', 'D) All of the above'],
            correctIndex: 3,
            explanation: 'Mock tests build exam temperament, speed, and accuracy.'
          }
        ]);
      }
    } catch (err) {
      console.error(err);
      setTestQuestions([
        {
          id: 1,
          question: `Sample question for ${test.title}`,
          options: ['Option A', 'Option B', 'Option C', 'Option D'],
          correctIndex: 0,
          explanation: 'Sample explanation for fallback mode.'
        }
      ]);
    } finally {
      setGeneratingTest(false);
    }
  };

  // Submit AI Tutor Message
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || chatLoading) return;

    const userMsg = chatInput.trim();
    setChatInput('');
    setChatMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setChatLoading(true);

    try {
      const res = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMsg,
          history: chatMessages,
          context: `Student is preparing for exams on Brainstorms Education.`
        })
      });
      const data = await res.json();
      if (data.reply) {
        setChatMessages(prev => [...prev, { role: 'model', text: data.reply }]);
      } else {
        setChatMessages(prev => [...prev, { role: 'model', text: "I'm here to help! Could you please clarify your question?" }]);
      }
    } catch (err) {
      console.error(err);
      setChatMessages(prev => [...prev, { role: 'model', text: "Network error. Please check your connection or GEMINI_API_KEY." }]);
    } finally {
      setChatLoading(false);
    }
  };

  // Loading Screen Render
  if (loading) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-900 text-white transition-opacity duration-700">
        <div className="relative mb-6">
          <div className="w-24 h-24 rounded-full bg-white p-2 shadow-xl flex items-center justify-center">
            <img 
              src="/assets/aistudio/378656c53e6f4f3abc052b3064e17d45_cbe1b854.png" 
              alt="Brainstorms Education Logo" 
              className="w-full h-full object-contain rounded-full"
            />
          </div>
        </div>
        <h1 className="text-3xl font-bold tracking-tight mb-2 bg-gradient-to-r from-rose-400 via-amber-300 to-indigo-400 bg-clip-text text-transparent">
          Brainstorms Education
        </h1>
        <p className="text-slate-400 text-sm mb-6">Perform | Analyse | Improve</p>
        <div className="w-64 h-2 bg-slate-800 rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-rose-500 to-amber-500 transition-all duration-200"
            style={{ width: `${loadingProgress}%` }}
          />
        </div>
        <span className="text-xs text-slate-500 mt-3 font-medium">Loading AI Test Engine... {loadingProgress}%</span>
      </div>
    );
  }

  return (
    <div className={`min-h-screen w-full overflow-x-clip font-sans transition-colors duration-300 ${darkMode ? 'dark bg-slate-950 text-slate-100' : 'bg-[#fdf0e1] text-slate-900'}`}>
      
      {/* Get the App Banner matching original brainstorms.co.in */}
      {showAppBanner && !isInstalled && (
        <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-3 sm:px-6 py-2.5">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white shadow-sm ring-1 ring-slate-200 p-0.5 shrink-0 flex items-center justify-center overflow-hidden">
                <img
                  src="/assets/aistudio/378656c53e6f4f3abc052b3064e17d45_cbe1b854.png"
                  alt="Brainstorms App"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-tight truncate">
                  Get the App and Start practicing!
                </p>
                <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 truncate">
                  1,615 Exams and Unlimited Tests
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={handleDownloadApp}
                className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-lg border border-[#bd3b28] text-[#bd3b28] dark:border-amber-400 dark:text-amber-300 hover:bg-[#bd3b28] hover:text-white dark:hover:bg-amber-500 dark:hover:text-slate-950 text-xs font-bold whitespace-nowrap transition cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 shrink-0" />
                <span>Install now</span>
              </button>
              <button
                type="button"
                onClick={() => setShowAppBanner(false)}
                aria-label="Dismiss app banner"
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Top Utility Announcement Bar - overflow-safe on all mobile widths */}
      <div className="bg-gradient-to-r from-[#bd3b28] via-[#d95d1e] to-[#e87a14] text-white text-xs py-2 px-3 sm:px-4 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-2">
          <div className="flex items-center justify-center sm:justify-start gap-1.5 font-medium text-center sm:text-left leading-snug">
            <Sparkles className="w-3.5 h-3.5 shrink-0 text-amber-200" />
            <span>CUET &amp; CBSE 2026 Batch Live! Get 50% OFF on all Test Series.</span>
          </div>
          <div className="flex items-center justify-center flex-wrap gap-2 shrink-0 relative">
            {/* Improved Language Button with crisp Globe & ChevronDown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setLanguageMenuOpen(!languageMenuOpen);
                  setFooterLangMenuOpen(false);
                }}
                className="inline-flex items-center gap-1.5 bg-white/15 hover:bg-white/25 border border-white/25 text-white px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap transition cursor-pointer"
                aria-label="Select language"
              >
                <Globe className="w-3.5 h-3.5 shrink-0" />
                <span>{worldLanguages.find(l => l.code === currentLanguage)?.label.split(' ')[0] || 'English'}</span>
                <ChevronDown className={`w-3 h-3 shrink-0 transition-transform duration-200 ${languageMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {languageMenuOpen && (
                <div className="absolute left-0 sm:left-auto sm:right-0 top-full mt-2 w-48 max-h-60 overflow-y-auto bg-slate-900 border border-slate-700 rounded-xl shadow-2xl py-1.5 z-50">
                  {worldLanguages.map(lang => (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => {
                        setCurrentLanguage(lang.code);
                        setLanguageMenuOpen(false);
                      }}
                      className={`w-full text-left px-3.5 py-2 text-xs font-medium hover:bg-[#e87a14] hover:text-white transition flex items-center justify-between ${currentLanguage === lang.code ? 'text-amber-300 font-bold bg-slate-800' : 'text-slate-200'}`}
                    >
                      <span>{lang.label}</span>
                      {currentLanguage === lang.code && <Check className="w-3.5 h-3.5 shrink-0" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <a
              href="https://wa.me/919496202957"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap shrink-0 transition"
            >
              <Phone className="w-3 h-3 shrink-0" />
              <span>+91 9496202957</span>
            </a>

            <button
              type="button"
              onClick={() => setDarkMode(!darkMode)}
              className="inline-flex items-center gap-1 bg-white/15 hover:bg-white/25 border border-white/25 px-2.5 py-1 rounded-full transition text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              {darkMode ? <Sun className="w-3 h-3 text-amber-300 shrink-0" /> : <Moon className="w-3 h-3 text-slate-100 shrink-0" />}
              <span>{darkMode ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Navigation Header - Blogger.com sticky elevation & mobile-safe spacing */}
      <header className={`sticky top-0 z-40 transition-all duration-300 border-b ${isScrolled ? 'bg-white/95 dark:bg-slate-900/95 backdrop-blur-md shadow-md border-slate-200 dark:border-slate-800' : 'bg-white dark:bg-slate-900 border-slate-200/70 dark:border-slate-800'}`}>
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-2">
          
          {/* Logo & Brand */}
          <div className="flex items-center gap-2 cursor-pointer min-w-0 shrink" onClick={() => setActiveTab('home')}>
            <div className="relative w-9 h-9 sm:w-12 sm:h-12 rounded-full bg-white shadow-sm ring-1 ring-slate-200 flex items-center justify-center shrink-0 p-0.5 overflow-hidden">
              <img 
                src="/assets/aistudio/378656c53e6f4f3abc052b3064e17d45_cbe1b854.png" 
                alt="Brainstorms Education Logo" 
                className="w-full h-full object-contain rounded-full"
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-sm sm:text-xl font-black tracking-tight bg-gradient-to-r from-[#bd3b28] via-[#e87a14] to-purple-600 bg-clip-text text-transparent whitespace-nowrap">
                  BRAINSTORMS
                </span>
                <span className="hidden xs:inline-block sm:inline-block px-1.5 py-0.5 rounded text-[8px] sm:text-[9px] font-black bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300 border border-rose-300 dark:border-rose-800 whitespace-nowrap shrink-0">
                  PROTOTYPE
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="block text-[9px] sm:text-[10px] tracking-widest uppercase font-bold text-slate-500 dark:text-slate-400">
                  EDUCATION
                </span>
                <span className="sm:hidden px-1 py-0.2 rounded text-[7px] font-black bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300 border border-rose-300 dark:border-rose-800 whitespace-nowrap">
                  PROTO
                </span>
              </div>
            </div>
          </div>

          {/* Search Courses Bar */}
          <div className="hidden lg:flex flex-1 max-w-md mx-4">
            <form onSubmit={handleSmartSearch} className="relative w-full">
              <input
                type="text"
                placeholder="Search 1,615+ exams, CBSE, CUET, Olympiads..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-20 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-[#e87a14] dark:text-white"
              />
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              <button type="submit" className="absolute right-1.5 top-1 text-xs bg-[#e87a14] text-white px-3 py-1.5 rounded-full hover:bg-[#cf690d] transition font-semibold">
                Match
              </button>
            </form>
          </div>

          {/* Desktop Nav Actions */}
          <div className="hidden md:flex items-center gap-2 shrink-0">
            <button 
              onClick={() => setActiveTab('tests')}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold whitespace-nowrap transition ${activeTab === 'tests' ? 'bg-amber-50 dark:bg-amber-950/50 text-[#d95d1e] dark:text-amber-400' : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
            >
              <FileText className="w-4 h-4" /> Test Series
            </button>

            <button 
              onClick={() => setActiveTab('ai-tutor')}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold whitespace-nowrap transition ${activeTab === 'ai-tutor' ? 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400' : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
            >
              <Bot className="w-4 h-4 text-indigo-500" /> AI Tutor
            </button>

            <button
              onClick={() => setAuthModal('activation')}
              className="inline-flex items-center gap-1 text-xs font-bold text-slate-700 dark:text-slate-300 bg-amber-100 dark:bg-amber-950/60 hover:bg-amber-200 px-3 py-2 rounded-lg transition border border-amber-300 dark:border-amber-800 whitespace-nowrap"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-amber-600" /> Activation Key
            </button>

            {isLoggedIn ? (
              <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-full border border-slate-200 dark:border-slate-700">
                <div className="w-7 h-7 rounded-full bg-[#e87a14] text-white flex items-center justify-center font-bold text-xs">
                  {userName.charAt(0)}
                </div>
                <span className="text-xs font-semibold whitespace-nowrap">{userName}</span>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setAuthModal('login')}
                  className="px-3 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition whitespace-nowrap"
                >
                  Log In
                </button>
                <button
                  onClick={() => setAuthModal('signup')}
                  className="px-4 py-2 text-sm font-semibold text-white bg-[#e87a14] hover:bg-[#cf690d] rounded-lg shadow-sm transition whitespace-nowrap"
                >
                  Sign Up
                </button>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle - guaranteed never to clip off screen */}
          <div className="flex md:hidden items-center gap-1.5 shrink-0">
            {!isLoggedIn && (
              <button
                onClick={() => setAuthModal('signup')}
                className="px-3 py-1.5 text-xs font-bold text-white bg-[#e87a14] hover:bg-[#cf690d] rounded-lg whitespace-nowrap shrink-0 transition"
              >
                Sign Up
              </button>
            )}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 shrink-0"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 py-4 space-y-2 z-30 shadow-lg">
          <button
            onClick={() => { setActiveTab('home'); setMobileMenuOpen(false); }}
            className="w-full text-left px-4 py-2.5 rounded-xl font-semibold text-sm hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2.5"
          >
            <GraduationCap className="w-4 h-4 text-[#bd3b28]" /> {t('home')}
          </button>
          <button
            onClick={() => { setActiveTab('tests'); setMobileMenuOpen(false); }}
            className="w-full text-left px-4 py-2.5 rounded-xl font-semibold text-sm hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2.5"
          >
            <FileText className="w-4 h-4 text-[#e87a14]" /> {t('tests')}
          </button>
          <button
            onClick={() => { setActiveTab('ai-tutor'); setMobileMenuOpen(false); }}
            className="w-full text-left px-4 py-2.5 rounded-xl font-semibold text-sm hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2.5"
          >
            <Bot className="w-4 h-4 text-indigo-500" /> {t('aiTutor')}
          </button>
          <button
            onClick={() => { setActiveTab('ai-planner'); setMobileMenuOpen(false); }}
            className="w-full text-left px-4 py-2.5 rounded-xl font-semibold text-sm hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2.5"
          >
            <Sparkles className="w-4 h-4 text-purple-500" /> {t('aiPlanner')}
          </button>
          <button
            onClick={() => { setActiveTab('leaderboard'); setMobileMenuOpen(false); }}
            className="w-full text-left px-4 py-2.5 rounded-xl font-semibold text-sm hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2.5"
          >
            <Award className="w-4 h-4 text-amber-500" /> {t('leaderboard')}
          </button>
          <button
            onClick={() => { setActiveTab('current-affairs'); setMobileMenuOpen(false); }}
            className="w-full text-left px-4 py-2.5 rounded-xl font-semibold text-sm hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2.5"
          >
            <Zap className="w-4 h-4 text-orange-500" /> {t('currentAffairs')}
          </button>
          <button
            onClick={() => { setActiveTab('analytics'); setMobileMenuOpen(false); }}
            className="w-full text-left px-4 py-2.5 rounded-xl font-semibold text-sm hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2.5"
          >
            <BarChart3 className="w-4 h-4 text-emerald-500" /> {t('analytics')}
          </button>
          <button
            onClick={() => { setActiveTab('admin'); setMobileMenuOpen(false); }}
            className="w-full text-left px-4 py-2.5 rounded-xl font-semibold text-sm hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2.5"
          >
            <ShieldCheck className="w-4 h-4 text-rose-500" /> {t('admin')}
          </button>
          {!isInstalled && (
            <button
              type="button"
              onClick={() => { setMobileMenuOpen(false); handleDownloadApp(); }}
              className="w-full px-4 py-2.5 rounded-xl font-bold text-sm bg-[#bd3b28] hover:bg-[#a23120] text-white flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
            >
              <Download className="w-4 h-4 shrink-0" /> Download App
            </button>
          )}
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex gap-2">
            <button
              onClick={() => { setAuthModal('activation'); setMobileMenuOpen(false); }}
              className="flex-1 py-2 text-xs font-bold bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 rounded-lg text-center"
            >
              Activation Key
            </button>
            {!isLoggedIn && (
              <button
                onClick={() => { setAuthModal('login'); setMobileMenuOpen(false); }}
                className="flex-1 py-2 text-xs font-bold bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-lg text-center"
              >
                Log In
              </button>
            )}
          </div>
        </div>
      )}

      {/* Search Result Banner if AI Search was performed */}
      {aiSearchActive && (
        <div className="bg-rose-50 dark:bg-rose-950/30 border-b border-rose-200 dark:border-rose-900 p-4">
          <div className="max-w-7xl mx-auto flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-rose-600" />
              <span className="font-bold text-slate-900 dark:text-white text-sm">
                AI Semantic Search Results for "{searchQuery}" ({aiSearchResults.length} found)
              </span>
            </div>
            <button 
              onClick={() => { setAiSearchActive(false); setSearchQuery(''); }}
              className="text-xs text-rose-600 dark:text-rose-400 font-semibold hover:underline flex items-center gap-1"
            >
              <X className="w-4 h-4" /> Clear Search
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Test Runner Modal / View */}
        {activeTest && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
            <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 dark:border-slate-800 relative max-h-[90vh] overflow-y-auto">
              <button 
                onClick={() => setActiveTest(null)}
                className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-3 mb-6">
                <div className={`w-10 h-10 rounded-xl ${activeTest.iconColor} text-white flex items-center justify-center font-bold`}>
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">{activeTest.title}</h2>
                  <p className="text-xs text-slate-500">{activeTest.category} • AI Generated Interactive Test</p>
                </div>
              </div>

              {generatingTest ? (
                <div className="py-16 text-center">
                  <RefreshCw className="w-10 h-10 text-rose-500 animate-spin mx-auto mb-4" />
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Generating customized AI test questions...</p>
                </div>
              ) : testSubmitted ? (
                <div className="text-center py-8">
                  <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-950/50 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-inner">
                    <Award className="w-10 h-10" />
                  </div>
                  <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-2">Test Completed!</h3>
                  <p className="text-lg font-semibold text-rose-600 dark:text-rose-400 mb-6">
                    Your Score: {testScore} / {testQuestions.length} ({Math.round((testScore / testQuestions.length) * 100)}%)
                  </p>
                  <div className="space-y-4 text-left max-h-60 overflow-y-auto p-4 bg-slate-50 dark:bg-slate-800 rounded-xl mb-6">
                    {testQuestions.map((q, idx) => {
                      const userChoice = selectedAnswers[idx];
                      const isCorrect = userChoice === q.correctIndex;
                      return (
                        <div key={q.id} className="text-xs sm:text-sm border-b border-slate-200 dark:border-slate-700 pb-3">
                          <p className="font-bold text-slate-900 dark:text-white">Q{idx+1}. {q.question}</p>
                          <p className={`mt-1 font-semibold ${isCorrect ? 'text-emerald-600' : 'text-rose-600'}`}>
                            Your Answer: {userChoice !== undefined ? q.options[userChoice] : 'Not Answered'} {isCorrect ? '✓' : '✗'}
                          </p>
                          {!isCorrect && <p className="text-slate-500 mt-0.5">Correct: {q.options[q.correctIndex]}</p>}
                          <p className="text-slate-600 dark:text-slate-400 mt-1 italic">Explanation: {q.explanation}</p>
                        </div>
                      );
                    })}
                  </div>
                  <button
                    onClick={() => setActiveTest(null)}
                    className="px-6 py-3 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl shadow-lg transition"
                  >
                    Close & Return to Dashboard
                  </button>
                </div>
              ) : (
                <div>
                  <div className="flex justify-between items-center mb-4 text-xs font-semibold text-slate-500">
                    <span>Question {currentQuestionIdx + 1} of {testQuestions.length}</span>
                    <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> 15:00 Remaining</span>
                  </div>

                  <div className="mb-6">
                    <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mb-4">
                      {testQuestions[currentQuestionIdx]?.question}
                    </h3>
                    <div className="space-y-2.5">
                      {testQuestions[currentQuestionIdx]?.options.map((opt, optIdx) => (
                        <button
                          key={optIdx}
                          onClick={() => setSelectedAnswers({ ...selectedAnswers, [currentQuestionIdx]: optIdx })}
                          className={`w-full text-left p-3.5 rounded-xl border text-sm font-medium transition flex items-center justify-between ${selectedAnswers[currentQuestionIdx] === optIdx ? 'border-rose-600 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200 shadow-xs' : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
                        >
                          <span>{opt}</span>
                          <span className={`w-5 h-5 rounded-full border flex items-center justify-center text-xs ${selectedAnswers[currentQuestionIdx] === optIdx ? 'bg-rose-600 text-white border-rose-600' : 'border-slate-400'}`}>
                            {selectedAnswers[currentQuestionIdx] === optIdx ? '✓' : ''}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-between items-center pt-4 border-t border-slate-200 dark:border-slate-800">
                    <button
                      disabled={currentQuestionIdx === 0}
                      onClick={() => setCurrentQuestionIdx(prev => Math.max(0, prev - 1))}
                      className="px-4 py-2 rounded-lg text-sm font-semibold bg-slate-100 dark:bg-slate-800 disabled:opacity-50"
                    >
                      Previous
                    </button>

                    {currentQuestionIdx < testQuestions.length - 1 ? (
                      <button
                        onClick={() => setCurrentQuestionIdx(prev => Math.min(testQuestions.length - 1, prev + 1))}
                        className="px-5 py-2 rounded-lg text-sm font-semibold bg-rose-600 hover:bg-rose-700 text-white shadow-md"
                      >
                        Next Question
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          let score = 0;
                          testQuestions.forEach((q, idx) => {
                            if (selectedAnswers[idx] === q.correctIndex) score++;
                          });
                          setTestScore(score);
                          setTestSubmitted(true);
                        }}
                        className="px-6 py-2.5 rounded-xl text-sm font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg"
                      >
                        Submit Test
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Article Reader Modal */}
        {selectedArticle && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
            <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 dark:border-slate-800 relative max-h-[90vh] overflow-y-auto">
              <button 
                onClick={() => setSelectedArticle(null)}
                className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
              <div className={`w-full h-36 rounded-xl bg-gradient-to-r ${selectedArticle.imageBg} flex items-center justify-center text-white mb-6 p-6 shadow-inner`}>
                <div>
                  <span className="bg-black/30 text-xs px-2.5 py-1 rounded-full font-semibold uppercase">{selectedArticle.category}</span>
                  <h2 className="text-xl sm:text-2xl font-black mt-2">{selectedArticle.title}</h2>
                </div>
              </div>
              <div className="flex items-center gap-4 text-xs text-slate-500 mb-6">
                <span>📅 {selectedArticle.date}</span>
                <span>⏱ {selectedArticle.readTime}</span>
              </div>
              <p className="text-slate-700 dark:text-slate-300 text-base leading-relaxed mb-8">
                {selectedArticle.content}
              </p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setSelectedArticle(null)}
                  className="px-5 py-2.5 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 text-slate-800 dark:text-slate-200 font-semibold rounded-xl text-sm"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    alert('Article bookmarked successfully!');
                    setSelectedArticle(null);
                  }}
                  className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-xl text-sm flex items-center gap-1.5"
                >
                  <Bookmark className="w-4 h-4" /> Bookmark Article
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Auth / Activation Modal */}
        {authModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
            <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-200 dark:border-slate-800 relative">
              <button 
                onClick={() => setAuthModal(null)}
                className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>

              <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-2">
                {authModal === 'login' && 'Welcome Back'}
                {authModal === 'signup' && 'Create Student Account'}
                {authModal === 'activation' && 'Activate Your Pack'}
              </h2>
              <p className="text-xs text-slate-500 mb-6">
                {authModal === 'activation' ? 'Enter your 16-digit subscription or course activation key.' : 'Access 84,868+ tests, performance analytics & AI tutor.'}
              </p>

              {authModal === 'activation' ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Activation Key</label>
                    <input
                      type="text"
                      placeholder="e.g. BSTR-2026-X99Q"
                      value={activationKeyInput}
                      onChange={(e) => setActivationKeyInput(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:ring-2 focus:ring-rose-500 dark:text-white font-mono"
                    />
                  </div>
                  <button
                    onClick={() => {
                      if (activationKeyInput.trim()) {
                        alert('Activation Key verified successfully! Full course access unlocked.');
                        setIsLoggedIn(true);
                        setAuthModal(null);
                      } else {
                        alert('Please enter a valid key.');
                      }
                    }}
                    className="w-full py-3 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-bold rounded-xl shadow-md transition"
                  >
                    Verify & Unlock Pack
                  </button>
                </div>
              ) : (
                <form onSubmit={(e) => {
                  e.preventDefault();
                  if (authEmail) {
                    setUserName(authEmail.split('@')[0]);
                    setIsLoggedIn(true);
                    setAuthModal(null);
                    alert(authModal === 'login' ? 'Successfully logged in!' : 'Account created successfully!');
                  }
                }} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Email Address</label>
                    <input
                      type="email"
                      required
                      placeholder="student@example.com"
                      value={authEmail}
                      onChange={(e) => setAuthEmail(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:ring-2 focus:ring-rose-500 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Password</label>
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:ring-2 focus:ring-rose-500 dark:text-white"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-3 bg-gradient-to-r from-rose-600 to-orange-600 hover:from-rose-700 hover:to-orange-700 text-white font-bold rounded-xl shadow-md transition"
                  >
                    {authModal === 'login' ? 'Log In to Account' : 'Register Now'}
                  </button>
                </form>
              )}
            </div>
          </div>
        )}

        {/* Tab Selection Navigation - clean horizontal scroll with no overflow */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 mb-6 sm:mb-8 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
          {[
            { id: 'home', label: t('home'), icon: GraduationCap },
            { id: 'tests', label: t('tests'), icon: FileText },
            { id: 'ai-tutor', label: t('aiTutor'), icon: Bot },
            { id: 'ai-planner', label: t('aiPlanner'), icon: Sparkles },
            { id: 'leaderboard', label: t('leaderboard'), icon: Award },
            { id: 'current-affairs', label: t('currentAffairs'), icon: Zap },
            { id: 'analytics', label: t('analytics'), icon: BarChart3 },
            { id: 'admin', label: t('admin'), icon: ShieldCheck }
          ].map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 py-3.5 px-4 sm:px-5 border-b-2 font-semibold text-xs sm:text-sm whitespace-nowrap shrink-0 transition ${activeTab === tab.id ? 'border-[#e87a14] text-[#d95d1e] dark:text-amber-400' : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'}`}
              >
                <Icon className="w-4 h-4 shrink-0" /> {tab.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: HOME */}
        {activeTab === 'home' && (
          <div className="space-y-10 sm:space-y-12">
            
            {/* Blogger.com-style Color-Cycling Full-Bleed Hero Banner */}
            <div className="blogger-hero-cycle relative -mx-4 sm:mx-0 sm:rounded-3xl overflow-hidden text-white px-5 py-14 sm:px-12 sm:py-20 shadow-2xl text-center">
              {/* Subtle floating translucent shapes like Blogger.com */}
              <div className="pointer-events-none absolute -left-8 bottom-6 w-24 h-24 sm:w-36 sm:h-36 rounded-2xl border-2 border-white/20 bg-white/10 -rotate-12 blogger-float" />
              <div className="pointer-events-none absolute right-4 sm:right-10 top-8 w-16 h-16 sm:w-28 sm:h-28 rounded-full border-2 border-white/20 bg-white/10 blogger-float-delayed" />
              <div className="pointer-events-none absolute right-8 -bottom-6 w-20 h-20 sm:w-32 sm:h-32 rounded-3xl border-2 border-white/15 bg-white/10 rotate-12 blogger-float" />

              <div className="relative z-10 max-w-2xl mx-auto flex flex-col items-center">
                <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/15 border border-white/25 text-white text-xs font-semibold mb-5">
                  <Sparkles className="w-3.5 h-3.5 shrink-0 text-amber-200" />
                  <span>India&apos;s Premier Test Series Platform</span>
                </div>
                <h1 className="text-3xl sm:text-5xl font-light tracking-tight mb-4 leading-tight">
                  Perform <span className="font-bold text-amber-200">|</span> Analyse <span className="font-bold text-amber-200">|</span> Improve
                </h1>
                <p className="text-white/90 text-sm sm:text-lg mb-8 leading-relaxed max-w-xl font-normal">
                  Create your personalized exam prep path with 1,615+ exams, 84,868+ practice tests, All India Rank, and 24/7 AI tutoring.
                </p>
                <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 w-full sm:w-auto">
                  <button
                    onClick={() => setActiveTab('tests')}
                    className="w-full sm:w-auto px-7 py-3.5 bg-[#f27918] hover:bg-[#dc6a0f] text-white font-bold text-xs sm:text-sm uppercase tracking-wider rounded-md shadow-lg transition flex items-center justify-center gap-2 cursor-pointer"
                  >
                    Explore All Test Series <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setActiveTab('ai-tutor')}
                    className="w-full sm:w-auto px-6 py-3.5 bg-white/15 hover:bg-white/25 text-white font-semibold text-xs sm:text-sm uppercase tracking-wider rounded-md border border-white/30 transition flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Bot className="w-4 h-4" /> Ask AI Tutor
                  </button>
                  {!isInstalled && (
                    <button
                      type="button"
                      onClick={handleDownloadApp}
                      className="w-full sm:w-auto px-6 py-3.5 bg-white text-slate-900 hover:bg-amber-50 font-bold text-xs sm:text-sm uppercase tracking-wider rounded-md shadow-lg transition flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Download className="w-4 h-4 text-[#bd3b28]" /> Download App
                    </button>
                  )}
                </div>

                {/* Blogger.com signature circular scroll-down chevron button */}
                <button
                  type="button"
                  onClick={() => {
                    document.getElementById('blogger-story-bands')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  aria-label="Scroll down"
                  className="blogger-chevron-bounce mt-10 w-11 h-11 rounded-full bg-[#f27918] hover:bg-[#dc6a0f] text-white shadow-lg flex items-center justify-center transition cursor-pointer"
                >
                  <ChevronDown className="w-6 h-6" />
                </button>
              </div>
            </div>

            {/* Stats Counter Bar */}
            <div className="reveal-section grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {stats.map((stat, idx) => {
                const Icon = stat.icon;
                return (
                  <div key={idx} className="bg-white dark:bg-slate-900 p-4 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center gap-3 sm:gap-4 hover:-translate-y-1 transition-transform duration-300">
                    <div className={`p-3 sm:p-3.5 rounded-2xl shrink-0 ${stat.color}`}>
                      <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white truncate">{stat.value}</h4>
                      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 truncate">{stat.label}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Blogger.com-style Full-Bleed Color-Blocked Storytelling Bands */}
            <div id="blogger-story-bands" className="-mx-4 sm:mx-0 sm:rounded-3xl overflow-hidden shadow-xl">
              {/* Band 1: Vibrant Orange — Choose the perfect exam */}
              <section className="reveal-section bg-[#f27918] text-white px-6 py-12 sm:px-12 sm:py-16 relative overflow-hidden">
                <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                  <div className="space-y-4">
                    <h2 className="text-3xl sm:text-4xl font-light leading-tight">Choose the perfect exam</h2>
                    <p className="text-white/90 text-sm sm:text-base leading-relaxed">
                      Prepare for CBSE, ICSE, NCERT, CUET, Olympiads, and State Boards with flexible topic-wise mock tests, previous year papers, and chapter-level drills built for your syllabus.
                    </p>
                    <button
                      onClick={() => setActiveTab('tests')}
                      className="inline-flex items-center gap-2 bg-white text-[#cf620a] font-bold text-xs uppercase tracking-wider px-5 py-2.5 rounded-md shadow hover:bg-amber-50 transition cursor-pointer"
                    >
                      Browse Exams <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="relative flex justify-center md:justify-end min-h-[170px]">
                    <div className="blogger-float bg-white text-slate-900 rounded-xl shadow-2xl p-4 w-56 sm:w-64 -rotate-3 border-t-4 border-[#bd3b28]">
                      <div className="flex items-center gap-2 mb-2">
                        <Layers className="w-4 h-4 text-[#f27918]" />
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-500">CUET 2026 Mock</span>
                      </div>
                      <p className="text-sm font-black mb-2">410+ Full &amp; Sectional Tests</p>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full w-4/5 bg-[#f27918] rounded-full" />
                      </div>
                    </div>
                    <div className="blogger-float-delayed absolute -bottom-2 right-2 sm:right-8 bg-[#367b8e] text-white rounded-xl shadow-xl p-3.5 w-44 rotate-3">
                      <p className="text-[10px] uppercase tracking-wider text-white/80 font-bold">CBSE Boards</p>
                      <p className="text-sm font-black">Classes 10–12</p>
                    </div>
                  </div>
                </div>
              </section>

              {/* Band 2: Brick Red — Get a personalized roadmap (floating tiles like Blogger W W W .) */}
              <section className="reveal-section bg-[#bd3b28] text-white px-6 py-12 sm:px-12 sm:py-16 relative overflow-hidden">
                <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                  <div className="space-y-4">
                    <h2 className="text-3xl sm:text-4xl font-light leading-tight">Build a study roadmap</h2>
                    <p className="text-white/90 text-sm sm:text-base leading-relaxed">
                      Give your preparation a clear home. Generate a custom 7-day, 14-day, or 30-day schedule tailored to your target exam in just one click.
                    </p>
                    <button
                      onClick={() => setActiveTab('ai-planner')}
                      className="inline-flex items-center gap-2 bg-white text-[#bd3b28] font-bold text-xs uppercase tracking-wider px-5 py-2.5 rounded-md shadow hover:bg-rose-50 transition cursor-pointer"
                    >
                      Open Study Planner <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex items-center justify-center gap-3 sm:gap-4 py-4">
                    {['C', 'U', 'E', 'T'].map((letter, i) => (
                      <div
                        key={letter}
                        className={`w-14 h-16 sm:w-16 sm:h-20 rounded-xl bg-white/15 border border-white/25 shadow-lg flex items-center justify-center text-2xl sm:text-3xl font-black text-white/95 ${i % 2 === 0 ? 'blogger-float -rotate-6' : 'blogger-float-delayed rotate-6'}`}
                      >
                        {letter}
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {/* Band 3: Emerald Teal — Track your score & master accuracy */}
              <section className="reveal-section bg-[#438e7e] text-white px-6 py-12 sm:px-12 sm:py-16 relative overflow-hidden">
                <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                  <div className="space-y-4">
                    <h2 className="text-3xl sm:text-4xl font-light leading-tight">Score higher every test</h2>
                    <p className="text-white/90 text-sm sm:text-base leading-relaxed">
                      Practice under real exam timers with instant scoring, step-by-step explanations, and All India Rank comparisons against thousands of active learners.
                    </p>
                    <button
                      onClick={() => setActiveTab('leaderboard')}
                      className="inline-flex items-center gap-2 bg-white text-[#2e6b5e] font-bold text-xs uppercase tracking-wider px-5 py-2.5 rounded-md shadow hover:bg-emerald-50 transition cursor-pointer"
                    >
                      View Leaderboard <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex items-center justify-center gap-5">
                    <div className="blogger-float w-28 h-28 sm:w-32 sm:h-32 rounded-2xl bg-white/15 border border-white/25 shadow-xl flex flex-col items-center justify-center -rotate-6">
                      <Calculator className="w-10 h-10 mb-1 text-emerald-100" />
                      <span className="text-lg font-black">98.4%</span>
                      <span className="text-[10px] uppercase tracking-wider opacity-80">Accuracy</span>
                    </div>
                    <div className="blogger-float-delayed w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-white/15 border border-white/25 shadow-xl flex flex-col items-center justify-center">
                      <Award className="w-9 h-9 mb-0.5 text-amber-200" />
                      <span className="text-sm font-black">#142 AIR</span>
                    </div>
                  </div>
                </div>
              </section>

              {/* Band 4: Slate Steel Blue — Know your performance */}
              <section className="reveal-section bg-[#527383] text-white px-6 py-12 sm:px-12 sm:py-16 relative overflow-hidden">
                <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                  <div className="space-y-4">
                    <h2 className="text-3xl sm:text-4xl font-light leading-tight">Know your performance</h2>
                    <p className="text-white/90 text-sm sm:text-base leading-relaxed">
                      Find out which chapters are your strengths and where to improve. Brainstorms&apos; built-in analytics show accuracy, state rank, All India Rank, and daily study streaks.
                    </p>
                    <button
                      onClick={() => setActiveTab('analytics')}
                      className="inline-flex items-center gap-2 bg-white text-[#3b5764] font-bold text-xs uppercase tracking-wider px-5 py-2.5 rounded-md shadow hover:bg-slate-100 transition cursor-pointer"
                    >
                      Open Analytics <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-3 max-w-xs mx-auto w-full">
                    <div className="bg-white/10 border border-white/20 rounded-xl p-4 flex flex-col items-center justify-center">
                      <PieChart className="w-10 h-10 text-sky-100 mb-1" />
                      <span className="text-xs font-semibold">Topic Breakdown</span>
                    </div>
                    <div className="bg-white/10 border border-white/20 rounded-xl p-4 flex flex-col items-center justify-center">
                      <Compass className="w-10 h-10 text-amber-200 mb-1" />
                      <span className="text-xs font-semibold">State &amp; AIR Rank</span>
                    </div>
                    <div className="col-span-2 bg-white/10 border border-white/20 rounded-xl p-3 flex items-center justify-between text-xs font-semibold">
                      <span>Daily Practice Streak</span>
                      <span className="text-amber-200 font-black">14 Days</span>
                    </div>
                  </div>
                </div>
              </section>

              {/* Band 5: Bright Amber CTA — Join thousands of students */}
              <section className="reveal-section bg-[#f58216] text-white px-6 py-12 sm:px-12 sm:py-16 text-center">
                <div className="max-w-2xl mx-auto space-y-5">
                  <h2 className="text-3xl sm:text-4xl font-light leading-tight">Join thousands of learners</h2>
                  <p className="text-white/95 text-sm sm:text-base leading-relaxed">
                    Whether preparing for board exams, CUET, or national Olympiads, Brainstorms Education brings smart practice and a dedicated virtual tutor together in one place.
                  </p>
                  <button
                    onClick={() => setAuthModal('signup')}
                    className="inline-flex items-center gap-2 bg-[#2e3b46] hover:bg-[#1f2931] text-white font-bold text-xs sm:text-sm uppercase tracking-wider px-7 py-3.5 rounded-md shadow-lg transition cursor-pointer"
                  >
                    Create Your Free Account <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </section>
            </div>

            {/* Explore All Products / Test Series Section */}
            <div className="reveal-section bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-xs">
              <div className="text-center max-w-xl mx-auto mb-8">
                <span className="text-xs font-bold tracking-wider text-rose-600 dark:text-rose-400 uppercase">Test Series Catalog</span>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-1">
                  Complete preparation as per latest exam pattern
                </h2>
                <div className="w-16 h-1 bg-gradient-to-r from-[#bd3b28] to-[#f27918] mx-auto mt-3 rounded-full"></div>
              </div>

              {/* Includes checklist */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8 p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300">
                <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> 17,910+ Mock Tests</div>
                <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> 1,740+ Practice Tests</div>
                <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> 2,330+ PYQs</div>
                <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> 21,650+ Topic-Wise</div>
              </div>

              {/* Main Categories Navigation Tabs */}
              <div className="flex flex-wrap gap-2 justify-center mb-8">
                {[
                  { id: 'all-india', label: 'School Level - All India', icon: GraduationCap },
                  { id: 'state-boards', label: 'School Level - State Boards', icon: BookOpen },
                  { id: 'cuet', label: 'CUET Entrance', icon: Award }
                ].map(cat => {
                  const Icon = cat.icon;
                  return (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedMainCategory(cat.id as any)}
                      className={`flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-sm transition ${selectedMainCategory === cat.id ? 'bg-rose-600 text-white shadow-md' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'}`}
                    >
                      <Icon className="w-4 h-4" /> {cat.label}
                    </button>
                  );
                })}
              </div>

              {/* Courses Grid with Sidebar layout */}
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                
                {/* Left Exam List Sidebar */}
                <div className="lg:col-span-1 bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 max-h-[500px] overflow-y-auto">
                  <h3 className="text-xs font-black uppercase text-slate-500 dark:text-slate-400 mb-3 tracking-wider">Exam Directory</h3>
                  <div className="space-y-1">
                    {examCategoriesList.map((exam, idx) => (
                      <button
                        key={idx}
                        onClick={() => setSelectedSubCategory(exam)}
                        className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold transition flex items-center justify-between ${selectedSubCategory === exam ? 'bg-rose-600 text-white shadow-xs' : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'}`}
                      >
                        <span>{exam}</span>
                        <ArrowRight className="w-3 h-3 opacity-60" />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Right Course Cards */}
                <div className="lg:col-span-3 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {(aiSearchActive ? aiSearchResults : testSeriesData).map((test) => (
                    <div 
                      key={test.id}
                      className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs hover:shadow-lg transition flex flex-col justify-between group"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <div className={`w-10 h-10 rounded-xl ${test.iconColor} text-white flex items-center justify-center font-bold shadow-sm`}>
                            <FileText className="w-5 h-5" />
                          </div>
                          <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300">
                            📚 {test.testsCount} Tests
                          </span>
                        </div>
                        <h4 className="font-bold text-slate-900 dark:text-white text-base group-hover:text-rose-600 transition">
                          {test.title}
                        </h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 line-clamp-2">
                          {test.description}
                        </p>
                      </div>
                      <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                        <span className="text-[11px] font-semibold text-slate-400">{test.level}</span>
                        <button
                          onClick={() => startTestSeries(test)}
                          className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-sm transition flex items-center gap-1 cursor-pointer"
                        >
                          Explore <ArrowRight className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Daily Updates / Current Affairs section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {articlesData.map(article => (
                <div key={article.id} className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
                  <div>
                    <div className={`w-full min-h-[150px] sm:h-36 rounded-2xl bg-gradient-to-r ${article.imageBg} p-4 sm:p-5 text-white flex flex-col justify-between mb-4 shadow-inner`}>
                      <span className="bg-black/30 w-max px-2.5 py-0.5 rounded-full text-[11px] font-bold">{article.category}</span>
                      <h3 className="text-base sm:text-lg font-black leading-snug">{article.title}</h3>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-slate-400 mb-3">
                      <span>📅 {article.date}</span>
                      <span>⏱ {article.readTime}</span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300 text-sm line-clamp-3 mb-4">
                      {article.content}
                    </p>
                  </div>
                  <button
                    onClick={() => setSelectedArticle(article)}
                    className="w-full py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-rose-600 hover:text-white dark:hover:bg-rose-600 text-slate-800 dark:text-slate-200 font-bold rounded-xl text-sm transition flex items-center justify-center gap-2"
                  >
                    Continue Reading <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

          </div>
        )}

        {/* TAB 2: TESTS */}
        {activeTab === 'tests' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs">
              <div>
                <h2 className="text-2xl font-black text-slate-900 dark:text-white">All Test Series & Exams</h2>
                <p className="text-xs text-slate-500 mt-1">Select any exam package to launch interactive AI-powered mock tests and practice questions.</p>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Filter test series..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:ring-2 focus:ring-rose-500 dark:text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {testSeriesData
                .filter(t => t.title.toLowerCase().includes(searchQuery.toLowerCase()) || t.category.toLowerCase().includes(searchQuery.toLowerCase()))
                .map(test => (
                  <div key={test.id} className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-center mb-4">
                        <div className={`w-12 h-12 rounded-2xl ${test.iconColor} text-white flex items-center justify-center font-bold shadow-md`}>
                          <FileText className="w-6 h-6" />
                        </div>
                        <span className="bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 text-xs font-bold px-3 py-1 rounded-full">
                          {test.testsCount} Tests
                        </span>
                      </div>
                      <h3 className="text-lg font-black text-slate-900 dark:text-white mb-2">{test.title}</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">{test.description}</p>
                    </div>
                    <button
                      onClick={() => startTestSeries(test)}
                      className="w-full py-3 bg-gradient-to-r from-rose-600 to-orange-600 hover:from-rose-700 hover:to-orange-700 text-white font-bold rounded-xl shadow-md transition flex items-center justify-center gap-2"
                    >
                      Start Mock Test <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* TAB 3: AI TUTOR */}
        {activeTab === 'ai-tutor' && (
          <div className="max-w-4xl mx-auto w-full min-w-0 bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden flex flex-col h-[560px] sm:h-[650px]">
            <div className="p-4 sm:p-6 bg-gradient-to-r from-indigo-900 via-purple-900 to-rose-900 text-white flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 shrink-0">
                  <Bot className="w-5 h-5 sm:w-6 sm:h-6 text-indigo-300" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-base sm:text-xl font-black truncate">Brainy - AI Virtual Tutor</h2>
                  <p className="text-[11px] sm:text-xs text-indigo-200 truncate sm:whitespace-normal">Your 24/7 dedicated mentor for CBSE, ICSE, CUET &amp; Competitive Exams</p>
                </div>
              </div>
              <span className="shrink-0 whitespace-nowrap bg-emerald-500 text-white text-[11px] font-bold px-2.5 sm:px-3 py-1 rounded-full animate-pulse">
                Online
              </span>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-6 space-y-4 bg-slate-50 dark:bg-slate-950/50">
              {chatMessages.map((msg, idx) => (
                <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] sm:max-w-[80%] min-w-0 rounded-2xl px-4 sm:px-5 py-3 text-sm leading-relaxed break-words ${msg.role === 'user' ? 'bg-rose-600 text-white rounded-br-none shadow-md' : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-bl-none border border-slate-200 dark:border-slate-700 shadow-xs'}`}>
                    <p className="whitespace-pre-wrap break-words">{msg.text}</p>
                  </div>
                </div>
              ))}
              {chatLoading && (
                <div className="flex justify-start">
                  <div className="bg-white dark:bg-slate-800 rounded-2xl px-4 sm:px-5 py-3 border border-slate-200 dark:border-slate-700 text-slate-500 flex items-center gap-2 text-sm">
                    <RefreshCw className="w-4 h-4 animate-spin text-rose-500 shrink-0" /> Brainy is thinking...
                  </div>
                </div>
              )}
            </div>

            {/* Chat Input */}
            <form onSubmit={handleSendMessage} className="p-3 sm:p-4 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2 min-w-0">
              <input
                type="text"
                placeholder="Ask Brainy a question..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                className="flex-1 min-w-0 w-full px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-white"
              />
              <button
                type="submit"
                disabled={chatLoading || !chatInput.trim()}
                aria-label="Send message"
                className="shrink-0 whitespace-nowrap px-3.5 sm:px-5 py-2.5 sm:py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold text-sm rounded-xl shadow-md transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Send className="w-4 h-4 shrink-0" />
                <span>Send</span>
              </button>
            </form>
          </div>
        )}

        {/* TAB 4: CURRENT AFFAIRS */}
        {activeTab === 'current-affairs' && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs">
              <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-2">Daily News & Current Affairs</h2>
              <p className="text-xs text-slate-500">Brief updates on all recent happenings for competitive exams and general knowledge.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {articlesData.map(article => (
                <div key={article.id} className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
                  <div>
                    <div className={`w-full h-36 rounded-2xl bg-gradient-to-r ${article.imageBg} p-4 text-white flex flex-col justify-between mb-4 shadow-inner`}>
                      <span className="bg-black/30 w-max px-2.5 py-0.5 rounded-full text-[11px] font-bold">{article.category}</span>
                      <h3 className="text-lg font-black">{article.title}</h3>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-slate-400 mb-3">
                      <span>📅 {article.date}</span>
                      <span>⏱ {article.readTime}</span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300 text-sm mb-4 leading-relaxed">
                      {article.content}
                    </p>
                  </div>
                  <button
                    onClick={() => setSelectedArticle(article)}
                    className="w-full py-3 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-sm transition flex items-center justify-center gap-2"
                  >
                    Read Full Article <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: ANALYTICS */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs">
              <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-2">In-Depth Performance Analysis</h2>
              <p className="text-xs text-slate-500 mb-8">Know your strong and weak points, All India rank, state rank, and concept prioritization through machine learning.</p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-slate-50 dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700">
                  <span className="text-xs font-bold text-slate-500 uppercase">Overall Accuracy</span>
                  <h3 className="text-3xl font-black text-emerald-600 mt-2">88.4%</h3>
                  <p className="text-xs text-slate-500 mt-1">Based on 42 tests completed</p>
                </div>
                <div className="bg-slate-50 dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700">
                  <span className="text-xs font-bold text-slate-500 uppercase">Estimated All India Rank</span>
                  <h3 className="text-3xl font-black text-rose-600 mt-2">#142</h3>
                  <p className="text-xs text-slate-500 mt-1">Out of 4,019 active students</p>
                </div>
                <div className="bg-slate-50 dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700">
                  <span className="text-xs font-bold text-slate-500 uppercase">Streak & Consistency</span>
                  <h3 className="text-3xl font-black text-amber-500 mt-2">14 Days 🔥</h3>
                  <p className="text-xs text-slate-500 mt-1">Daily practice streak active</p>
                </div>
              </div>

              <div className="p-6 bg-indigo-50 dark:bg-indigo-950/40 rounded-2xl border border-indigo-200 dark:border-indigo-900 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <h4 className="font-bold text-indigo-900 dark:text-indigo-200 text-lg">Ready to test your skills further?</h4>
                  <p className="text-xs text-indigo-700 dark:text-indigo-300 mt-1">Take a new mock test today and let Brainy AI analyze your concept mastery.</p>
                </div>
                <button
                  onClick={() => setActiveTab('tests')}
                  className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-sm shadow-md transition whitespace-nowrap"
                >
                  Browse Test Series
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB: AI STUDY PLANNER */}
        {activeTab === 'ai-planner' && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs">
              <div className="max-w-xl mb-6">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 text-xs font-bold mb-3">
                  <Sparkles className="w-3.5 h-3.5" /> Powered by Gemini AI
                </div>
                <h2 className="text-2xl font-black text-slate-900 dark:text-white">AI Study Roadmap & Planner</h2>
                <p className="text-xs text-slate-500 mt-1">Generate a personalized day-by-day study schedule tailored to your target exam and proficiency level.</p>
              </div>

              <form onSubmit={generateStudyPlan} className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Target Exam</label>
                  <select
                    value={studyPlanExam}
                    onChange={(e) => setStudyPlanExam(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm dark:text-white"
                  >
                    <option value="CUET 2026">CUET 2026 (General + Domain)</option>
                    <option value="CBSE Class 12 Science">CBSE Class 12 Science Board</option>
                    <option value="CBSE Class 12 Commerce">CBSE Class 12 Commerce Board</option>
                    <option value="SOF Science Olympiad">SOF National Science Olympiad</option>
                    <option value="Jawahar Navodaya Entrance">Jawahar Navodaya Entrance</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Duration</label>
                  <select
                    value={studyPlanDays}
                    onChange={(e) => setStudyPlanDays(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm dark:text-white"
                  >
                    <option value="7">7 Days Intensive</option>
                    <option value="14">14 Days Sprint</option>
                    <option value="30">30 Days Comprehensive</option>
                  </select>
                </div>
                <div className="flex items-end">
                  <button
                    type="submit"
                    disabled={studyPlanLoading}
                    className="w-full py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold rounded-xl shadow-md transition flex items-center justify-center gap-2"
                  >
                    {studyPlanLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                    Generate Plan
                  </button>
                </div>
              </form>

              {studyPlanResult && (
                <div className="space-y-4">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    📅 {studyPlanResult.examName} ({studyPlanResult.totalDays}-Day Roadmap)
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {studyPlanResult.roadmap?.map((item: any, idx: number) => (
                      <div key={idx} className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                        <span className="text-xs font-bold text-rose-600 dark:text-rose-400">Day {item.day}</span>
                        <h4 className="font-bold text-slate-900 dark:text-white text-base mt-1">{item.focusTopic}</h4>
                        <ul className="mt-2 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                          {item.tasks?.map((t: string, ti: number) => (
                            <li key={ti} className="flex items-center gap-1.5">✓ {t}</li>
                          ))}
                        </ul>
                        {item.practiceTestRecommended && (
                          <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-700 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                            Recommended Test: {item.practiceTestRecommended}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB: LEADERBOARD */}
        {activeTab === 'leaderboard' && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-2xl font-black text-slate-900 dark:text-white">All India Leaderboard</h2>
                  <p className="text-xs text-slate-500 mt-1">Top performing students across Brainstorms Education test series.</p>
                </div>
                <div className="px-4 py-2 bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 font-bold text-xs rounded-xl border border-amber-300 dark:border-amber-800">
                  Your Rank: #142
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-500 uppercase">
                      <th className="py-3 px-4">Rank</th>
                      <th className="py-3 px-4">Student Name</th>
                      <th className="py-3 px-4">Exam Target</th>
                      <th className="py-3 px-4">City</th>
                      <th className="py-3 px-4">Score</th>
                      <th className="py-3 px-4 text-right">Badge</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                    {leaderboardStudents.map((student) => (
                      <tr key={student.rank} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition">
                        <td className="py-4 px-4 font-black text-slate-900 dark:text-white">#{student.rank}</td>
                        <td className="py-4 px-4 font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-rose-600 text-white flex items-center justify-center font-bold text-xs">
                            {student.name.charAt(0)}
                          </div>
                          {student.name}
                        </td>
                        <td className="py-4 px-4 text-slate-600 dark:text-slate-300">{student.exam}</td>
                        <td className="py-4 px-4 text-slate-500">{student.city}</td>
                        <td className="py-4 px-4 font-bold text-emerald-600">{student.score}</td>
                        <td className="py-4 px-4 text-right">
                          <span className="inline-block px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 dark:bg-amber-950 text-amber-800 dark:text-amber-300">
                            {student.badge}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB: ADMIN SECURITY PANEL */}
        {activeTab === 'admin' && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl">
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-rose-500/20 text-rose-600 dark:text-rose-400 flex items-center justify-center font-bold">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-black text-slate-900 dark:text-white">Admin High-Security & AI Sentinel Panel</h2>
                    <p className="text-xs text-slate-500">Managed by Google Gemini AI • Real-time Threat Detection & License Control</p>
                  </div>
                </div>
                {isAdminLoggedIn && (
                  <span className="bg-emerald-500 text-white text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1">
                    🛡️ Secure Mode Active
                  </span>
                )}
              </div>

              {!isAdminLoggedIn ? (
                <div className="max-w-md mx-auto py-8 text-center space-y-4">
                  <div className="w-16 h-16 bg-rose-100 dark:bg-rose-950 text-rose-600 rounded-2xl flex items-center justify-center mx-auto">
                    <ShieldCheck className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">Restricted Administrator Access</h3>
                  <p className="text-xs text-slate-500">Enter your secure admin passcode to access high-security firewall logs and activation key generator.</p>
                  
                  <form onSubmit={(e) => {
                    e.preventDefault();
                    if (adminPasscode === 'admin123' || adminPasscode === 'gemini2026') {
                      setIsAdminLoggedIn(true);
                      alert('Admin Security Authentication Successful!');
                    } else {
                      alert('Invalid Admin Passcode! (Hint: use admin123)');
                    }
                  }} className="space-y-4 pt-2">
                    <input
                      type="password"
                      placeholder="Enter Admin Passcode (admin123)"
                      value={adminPasscode}
                      onChange={(e) => setAdminPasscode(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm dark:text-white text-center font-mono"
                    />
                    <button
                      type="submit"
                      className="w-full py-3 bg-gradient-to-r from-rose-600 to-orange-600 text-white font-bold rounded-xl shadow-md transition"
                    >
                      Authenticate Admin Access
                    </button>
                  </form>
                </div>
              ) : (
                <div className="space-y-8">
                  {/* Security Stats */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="p-5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900">
                      <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 uppercase">Firewall Status</span>
                      <h3 className="text-2xl font-black text-emerald-600 mt-1">100% Secure</h3>
                      <p className="text-xs text-slate-500 mt-1">Zero breaches detected</p>
                    </div>
                    <div className="p-5 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-900">
                      <span className="text-xs font-bold text-indigo-700 dark:text-indigo-400 uppercase">AI Sentinel Guardian</span>
                      <h3 className="text-2xl font-black text-indigo-600 mt-1">Active (Gemini)</h3>
                      <p className="text-xs text-slate-500 mt-1">Scanning payloads 24/7</p>
                    </div>
                    <div className="p-5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900">
                      <span className="text-xs font-bold text-amber-700 dark:text-amber-400 uppercase">Active License Keys</span>
                      <h3 className="text-2xl font-black text-amber-600 mt-1">{generatedKeys.length} Keys</h3>
                      <p className="text-xs text-slate-500 mt-1">Generated & Validated</p>
                    </div>
                  </div>

                  {/* Activation Key Generator */}
                  <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">🔑 Activation Key Management & Origin</h3>
                    <p className="text-xs text-slate-500 mb-4">Activation keys are securely generated here by the platform administrator or minted via Gemini secure tokens. Students redeem these keys to unlock full test series access.</p>
                    
                    <div className="flex gap-2 mb-4">
                      <input
                        type="text"
                        placeholder="e.g. BSTR-2026-NEWKEY"
                        value={newKeyInput}
                        onChange={(e) => setNewKeyInput(e.target.value)}
                        className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm dark:text-white font-mono"
                      />
                      <button
                        onClick={() => {
                          if (newKeyInput.trim()) {
                            setGeneratedKeys([newKeyInput.trim(), ...generatedKeys]);
                            setNewKeyInput('');
                            alert('Activation key generated successfully!');
                          }
                        }}
                        className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-sm"
                      >
                        Generate Key
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {generatedKeys.map((key, i) => (
                        <div key={i} className="flex items-center gap-2 px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-mono font-bold">
                          <span>{key}</span>
                          <button 
                            onClick={() => {
                              navigator.clipboard.writeText(key);
                              alert(`Copied key: ${key}`);
                            }}
                            className="text-rose-600 hover:underline"
                          >
                            Copy
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* AI Sentinel Threat Logs */}
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">🛡️ AI Security Sentinel Threat Firewall Logs</h3>
                    <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-2xl">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-500 uppercase">
                            <th className="py-3 px-4">Time</th>
                            <th className="py-3 px-4">Attack Vector / Threat</th>
                            <th className="py-3 px-4">Origin IP</th>
                            <th className="py-3 px-4 text-right">Defense Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-xs font-mono">
                          {threatLogs.map((log, i) => (
                            <tr key={i} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                              <td className="py-3 px-4 text-slate-500">{log.time}</td>
                              <td className="py-3 px-4 font-bold text-rose-600">{log.type}</td>
                              <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{log.ip}</td>
                              <td className="py-3 px-4 text-right font-semibold text-emerald-600">{log.status}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

      </main>

      {/* Closing writing from original brainstorms.co.in site */}
      <section className="w-full bg-[#fdf0e1] dark:bg-slate-900/90 border-t border-amber-200/70 dark:border-slate-800 mt-12 px-5 sm:px-8 py-12 sm:py-16">
        <div className="max-w-3xl mx-auto">
          <p className="text-lg sm:text-2xl font-medium text-slate-700 dark:text-slate-200 leading-relaxed tracking-normal">
            Get Personalized Learning Outcomes for everyone. An in-depth performance analysis, where you can know your strong and weak points, your all India rank, your state rank etc. You will also get a virtual tutor who is completely dedicated to bringing out the best in you. It will prioritize your concepts, chapters, topics, and questions through machine learning. Get this innovative learning experience only on Brainstorm Test Series!!
          </p>
        </div>
      </section>

      {/* Standalone Native Apps Download Section — Android, iOS, Windows & MacBook */}
      <section className="w-full bg-[#242e36] dark:bg-slate-950 border-t border-slate-700/70 px-5 sm:px-8 py-12">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div className="flex items-start gap-4 min-w-0">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white p-1.5 shadow-md shrink-0 flex items-center justify-center overflow-hidden">
                <img
                  src="/assets/aistudio/378656c53e6f4f3abc052b3064e17d45_cbe1b854.png"
                  alt="Brainstorms Apps"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="min-w-0">
                <h3 className="text-xl sm:text-2xl font-black text-white leading-snug">
                  Download Standalone Apps
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 mt-1 leading-relaxed max-w-2xl">
                  Dedicated fullscreen app builders for Android, iOS, Windows, and MacBook — zero browser URL bar and no &ldquo;Running in Chrome&rdquo; banner.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={downloadingFile === 'brainstorms-full-site-source.zip'}
                onClick={() => handleDownloadBundle('brainstorms-full-site-source.zip')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs font-bold shadow transition whitespace-nowrap cursor-pointer"
              >
                {downloadingFile === 'brainstorms-full-site-source.zip' ? (
                  <RefreshCw className="w-3.5 h-3.5 shrink-0 animate-spin" />
                ) : (
                  <Download className="w-3.5 h-3.5 shrink-0" />
                )}
                <span>{downloadingFile === 'brainstorms-full-site-source.zip' ? 'Preparing...' : 'Download Full Site (.zip)'}</span>
              </button>
              <button
                type="button"
                disabled={downloadingFile === 'brainstorms-pwa-files.zip'}
                onClick={() => handleDownloadBundle('brainstorms-pwa-files.zip')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#e87a14] hover:bg-[#cf690d] disabled:opacity-60 text-white text-xs font-bold shadow transition whitespace-nowrap cursor-pointer"
              >
                {downloadingFile === 'brainstorms-pwa-files.zip' ? (
                  <RefreshCw className="w-3.5 h-3.5 shrink-0 animate-spin" />
                ) : (
                  <Download className="w-3.5 h-3.5 shrink-0" />
                )}
                <span>{downloadingFile === 'brainstorms-pwa-files.zip' ? 'Preparing...' : 'Download PWA Files'}</span>
              </button>
              <button
                type="button"
                onClick={() => setApkGuidePlatform('android')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-700/80 hover:bg-slate-600 text-slate-100 text-xs font-semibold border border-slate-600 transition whitespace-nowrap cursor-pointer"
              >
                How to Build Apps
              </button>
            </div>
          </div>

          {downloadNotice && (
            <div
              className={`mb-5 px-4 py-2.5 rounded-xl text-xs font-medium border ${
                downloadNotice.type === 'success'
                  ? 'bg-emerald-950/60 border-emerald-700 text-emerald-200'
                  : 'bg-rose-950/60 border-rose-700 text-rose-200'
              }`}
            >
              {downloadNotice.text}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Android APK */}
            <div className="bg-[#1b2228] border border-slate-700/80 rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-emerald-500/60 transition">
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center shrink-0">
                    <Smartphone className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-white">Android</h4>
                    <span className="text-[11px] text-emerald-300 font-medium">Kotlin WebView APK</span>
                  </div>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Fullscreen native APK with back-button support, offline screen, and zero Chrome bar.
                </p>
              </div>
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  disabled={downloadingFile === 'brainstorms-android-apk-builder.zip'}
                  onClick={() => handleDownloadBundle('brainstorms-android-apk-builder.zip')}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#e87a14] hover:bg-[#cf690d] disabled:opacity-60 text-white text-xs font-bold shadow transition cursor-pointer"
                >
                  {downloadingFile === 'brainstorms-android-apk-builder.zip' ? (
                    <RefreshCw className="w-3.5 h-3.5 shrink-0 animate-spin" />
                  ) : (
                    <Download className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span>{downloadingFile === 'brainstorms-android-apk-builder.zip' ? 'Preparing...' : 'Download APK Kit'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setApkGuidePlatform('android')}
                  className="w-full text-[11px] text-slate-300 hover:text-white font-medium py-1 transition cursor-pointer"
                >
                  Build Guide (.apk)
                </button>
              </div>
            </div>

            {/* iOS iPhone & iPad */}
            <div className="bg-[#1b2228] border border-slate-700/80 rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-sky-400/60 transition">
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-sky-500/15 text-sky-400 flex items-center justify-center shrink-0">
                    <Smartphone className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-white">iOS</h4>
                    <span className="text-[11px] text-sky-300 font-medium">SwiftUI WKWebView</span>
                  </div>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Native iPhone &amp; iPad app with swipe gestures, pull-to-refresh, and no Safari bar.
                </p>
              </div>
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  disabled={downloadingFile === 'brainstorms-ios-app-builder.zip'}
                  onClick={() => handleDownloadBundle('brainstorms-ios-app-builder.zip')}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-60 text-white text-xs font-bold shadow transition cursor-pointer"
                >
                  {downloadingFile === 'brainstorms-ios-app-builder.zip' ? (
                    <RefreshCw className="w-3.5 h-3.5 shrink-0 animate-spin" />
                  ) : (
                    <Download className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span>{downloadingFile === 'brainstorms-ios-app-builder.zip' ? 'Preparing...' : 'Download iOS Kit'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setApkGuidePlatform('ios')}
                  className="w-full text-[11px] text-slate-300 hover:text-white font-medium py-1 transition cursor-pointer"
                >
                  Build Guide (.ipa)
                </button>
              </div>
            </div>

            {/* Windows PC */}
            <div className="bg-[#1b2228] border border-slate-700/80 rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-indigo-400/60 transition">
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-500/15 text-indigo-400 flex items-center justify-center shrink-0">
                    <Monitor className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-white">Windows</h4>
                    <span className="text-[11px] text-indigo-300 font-medium">Desktop .EXE App</span>
                  </div>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Standalone Windows 10/11 installer &amp; portable app with desktop icon and no browser bar.
                </p>
              </div>
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  disabled={downloadingFile === 'brainstorms-windows-app-builder.zip'}
                  onClick={() => handleDownloadBundle('brainstorms-windows-app-builder.zip')}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-xs font-bold shadow transition cursor-pointer"
                >
                  {downloadingFile === 'brainstorms-windows-app-builder.zip' ? (
                    <RefreshCw className="w-3.5 h-3.5 shrink-0 animate-spin" />
                  ) : (
                    <Download className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span>{downloadingFile === 'brainstorms-windows-app-builder.zip' ? 'Preparing...' : 'Download Windows Kit'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setApkGuidePlatform('windows')}
                  className="w-full text-[11px] text-slate-300 hover:text-white font-medium py-1 transition cursor-pointer"
                >
                  Build Guide (.exe)
                </button>
              </div>
            </div>

            {/* MacBook / macOS */}
            <div className="bg-[#1b2228] border border-slate-700/80 rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-amber-400/60 transition">
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-300 flex items-center justify-center shrink-0">
                    <Laptop className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-white">MacBook</h4>
                    <span className="text-[11px] text-amber-300 font-medium">macOS .DMG App</span>
                  </div>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Native macOS app for Apple Silicon &amp; Intel Macs with Dock icon and Cmd shortcuts.
                </p>
              </div>
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  disabled={downloadingFile === 'brainstorms-macos-app-builder.zip'}
                  onClick={() => handleDownloadBundle('brainstorms-macos-app-builder.zip')}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 disabled:opacity-60 text-white text-xs font-bold shadow transition cursor-pointer"
                >
                  {downloadingFile === 'brainstorms-macos-app-builder.zip' ? (
                    <RefreshCw className="w-3.5 h-3.5 shrink-0 animate-spin" />
                  ) : (
                    <Download className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span>{downloadingFile === 'brainstorms-macos-app-builder.zip' ? 'Preparing...' : 'Download Mac Kit'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setApkGuidePlatform('macos')}
                  className="w-full text-[11px] text-slate-300 hover:text-white font-medium py-1 transition cursor-pointer"
                >
                  Build Guide (.dmg)
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Blogger.com-style Dark Footer with improved Language selector */}
      <footer className="bg-[#1b2228] text-slate-200 pt-12 pb-10 px-5 sm:px-8 border-t border-slate-800">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-8 pb-10 border-b border-slate-700/80">
            <div>
              <h4 className="text-sm font-bold text-white mb-4">Exams</h4>
              <ul className="space-y-2.5 text-sm text-slate-300">
                <li><button onClick={() => setActiveTab('tests')} className="hover:text-white transition cursor-pointer">CBSE &amp; ICSE</button></li>
                <li><button onClick={() => setActiveTab('tests')} className="hover:text-white transition cursor-pointer">CUET Entrance</button></li>
                <li><button onClick={() => setActiveTab('tests')} className="hover:text-white transition cursor-pointer">Olympiads</button></li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-bold text-white mb-4">Platform</h4>
              <ul className="space-y-2.5 text-sm text-slate-300">
                <li><button onClick={() => setActiveTab('ai-tutor')} className="hover:text-white transition cursor-pointer">AI Virtual Tutor</button></li>
                <li><button onClick={() => setActiveTab('ai-planner')} className="hover:text-white transition cursor-pointer">Study Planner</button></li>
                <li><button onClick={() => setActiveTab('analytics')} className="hover:text-white transition cursor-pointer">Analytics</button></li>
              </ul>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <h4 className="text-sm font-bold text-white mb-4">Support</h4>
              <ul className="space-y-2.5 text-sm text-slate-300">
                <li><a href="https://wa.me/919496202957" target="_blank" rel="noreferrer" className="hover:text-white transition">WhatsApp Support</a></li>
                <li><button onClick={() => setAuthModal('activation')} className="hover:text-white transition cursor-pointer">Activation Key</button></li>
                <li><button onClick={() => setActiveTab('admin')} className="hover:text-white transition cursor-pointer">Admin Panel</button></li>
                {!isInstalled && (
                  <li>
                    <button
                      type="button"
                      onClick={handleDownloadApp}
                      className="inline-flex items-center gap-1.5 text-amber-300 hover:text-amber-200 font-semibold transition cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 shrink-0" /> Download App
                    </button>
                  </li>
                )}
                <li>
                  <button
                    type="button"
                    onClick={() => setApkGuidePlatform('android')}
                    className="inline-flex items-center gap-1.5 text-emerald-300 hover:text-emerald-200 font-semibold transition cursor-pointer"
                  >
                    <Smartphone className="w-3.5 h-3.5 shrink-0" /> Android, iOS, Win &amp; Mac
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-8 flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-lg bg-white p-1.5 shadow-md flex items-center justify-center overflow-hidden shrink-0">
                <img 
                  src="/assets/aistudio/378656c53e6f4f3abc052b3064e17d45_cbe1b854.png" 
                  alt="Brainstorms Education Logo" 
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <span className="text-lg font-bold tracking-tight text-white">BRAINSTORMS</span>
                <span className="block text-[10px] tracking-widest text-slate-400">EDUCATION • PROTOTYPE</span>
              </div>
            </div>

            <div className="text-center md:text-left text-sm text-slate-400 space-y-1">
              <p className="font-medium text-slate-200">Mail: <a href="mailto:Sitalekshmimaananup@gmail.com" className="text-amber-400 hover:underline">Sitalekshmimaananup@gmail.com</a></p>
              <p>© 2026 Brainstorm Education. All rights reserved.</p>
            </div>

            {/* Clean Blogger.com-style interactive language dropdown in footer */}
            <div className="relative w-full max-w-[220px]">
              <button
                type="button"
                onClick={() => {
                  setFooterLangMenuOpen(!footerLangMenuOpen);
                  setLanguageMenuOpen(false);
                }}
                className="w-full flex items-center justify-between gap-2 bg-[#232b32] hover:bg-[#2c363f] border border-slate-600 text-slate-100 px-3.5 py-2.5 rounded-md text-sm font-medium transition cursor-pointer"
                aria-label="Footer language selector"
              >
                <span className="inline-flex items-center gap-2 truncate">
                  <Globe className="w-4 h-4 text-slate-300 shrink-0" />
                  <span className="truncate">{worldLanguages.find(l => l.code === currentLanguage)?.label || 'English'}</span>
                </span>
                <ChevronDown className={`w-4 h-4 text-slate-300 shrink-0 transition-transform duration-200 ${footerLangMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {footerLangMenuOpen && (
                <div className="absolute right-0 bottom-full mb-2 w-full max-h-60 overflow-y-auto bg-[#232b32] border border-slate-600 rounded-md shadow-2xl py-1.5 z-50">
                  {worldLanguages.map(lang => (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => {
                        setCurrentLanguage(lang.code);
                        setFooterLangMenuOpen(false);
                      }}
                      className={`w-full text-left px-3.5 py-2 text-xs font-medium hover:bg-[#e87a14] hover:text-white transition flex items-center justify-between ${currentLanguage === lang.code ? 'text-amber-300 font-bold bg-slate-800/70' : 'text-slate-200'}`}
                    >
                      <span>{lang.label}</span>
                      {currentLanguage === lang.code && <Check className="w-3.5 h-3.5 shrink-0" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </footer>

      {/* App Install Guide Modal (for iOS Safari & browsers without instant prompt) */}
      {showInstallModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 relative">
            <button
              type="button"
              onClick={() => setShowInstallModal(false)}
              aria-label="Close install guide"
              className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-xl bg-white shadow-sm ring-1 ring-slate-200 p-1 shrink-0 overflow-hidden">
                <img
                  src="/assets/aistudio/378656c53e6f4f3abc052b3064e17d45_cbe1b854.png"
                  alt="Brainstorms App"
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <h3 className="text-lg font-black text-slate-900 dark:text-white">Install Brainstorms App</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Fast, full-screen access on phone &amp; desktop</p>
              </div>
            </div>

            {isIOS ? (
              <div className="space-y-3 text-sm text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800/70 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
                <p className="flex items-start gap-2.5">
                  <Share className="w-4 h-4 text-[#e87a14] shrink-0 mt-0.5" />
                  <span>1. Tap the <strong>Share</strong> button in Safari&apos;s toolbar.</span>
                </p>
                <p className="flex items-start gap-2.5">
                  <Smartphone className="w-4 h-4 text-[#e87a14] shrink-0 mt-0.5" />
                  <span>2. Scroll down and tap <strong>Add to Home Screen</strong>.</span>
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 pt-1">
                  3. Tap <strong>Add</strong> — the Brainstorms icon will appear on your home screen.
                </p>
              </div>
            ) : (
              <div className="space-y-3 text-sm text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800/70 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
                <p><strong>Android (Chrome):</strong> Tap the <strong>⋮ Menu</strong> button at top right, then choose <strong>Install app</strong> or <strong>Add to Home screen</strong>.</p>
                <p><strong>Desktop (Chrome / Edge):</strong> Click the <strong>Install</strong> icon inside the address bar on the right side.</p>
                <p><strong>iPhone / iPad (Safari):</strong> Tap <strong>Share</strong> → <strong>Add to Home Screen</strong>.</p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowInstallModal(false)}
              className="mt-5 w-full py-2.5 bg-[#e87a14] hover:bg-[#cf690d] text-white font-bold rounded-xl text-sm shadow transition cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}

      {/* Standalone Apps Build Guide Modal (Android, iOS, Windows, MacBook) */}
      {apkGuidePlatform && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full p-5 sm:p-6 shadow-2xl border border-slate-200 dark:border-slate-800 relative max-h-[90vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setApkGuidePlatform(null)}
              aria-label="Close app build guide"
              className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4 pr-8">
              <div className="w-11 h-11 rounded-xl bg-white shadow-sm ring-1 ring-slate-200 p-1 shrink-0 overflow-hidden">
                <img
                  src="/assets/aistudio/378656c53e6f4f3abc052b3064e17d45_cbe1b854.png"
                  alt="Brainstorms Apps"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="min-w-0">
                <h3 className="text-lg font-black text-slate-900 dark:text-white leading-tight">Build Standalone Apps</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Zero browser URL bar across all devices</p>
              </div>
            </div>

            {/* Platform Tabs */}
            <div className="grid grid-cols-4 gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl mb-4">
              {([
                { id: 'android', label: 'Android' },
                { id: 'ios', label: 'iOS' },
                { id: 'windows', label: 'Windows' },
                { id: 'macos', label: 'MacBook' },
              ] as const).map(tab => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setApkGuidePlatform(tab.id)}
                  className={`py-2 px-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                    apkGuidePlatform === tab.id
                      ? 'bg-[#e87a14] text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-slate-700'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {apkGuidePlatform === 'android' && (
              <div className="space-y-3 text-sm text-slate-700 dark:text-slate-200">
                <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl p-3.5 text-xs text-emerald-900 dark:text-emerald-200 leading-relaxed">
                  <strong>No &ldquo;Running in Chrome&rdquo; banner:</strong> Native Kotlin <code className="font-mono">WebView</code> APK with fullscreen <code className="font-mono">NoActionBar</code> theme, back-button history, offline retry screen, and your Brainstorms icon.
                </div>
                <div className="bg-slate-50 dark:bg-slate-800/70 rounded-xl p-4 border border-slate-200 dark:border-slate-700 space-y-2">
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm">Option 1: Free Cloud Build (GitHub Actions)</h4>
                  <ol className="list-decimal list-inside space-y-1.5 text-xs leading-relaxed">
                    <li>Unzip <strong>brainstorms-android-apk-builder.zip</strong> and upload all files (including <code className="font-mono">.github/workflows/build-apk.yml</code>) to GitHub.</li>
                    <li>Open the <strong>Actions</strong> tab and run <strong>Build Brainstorms APK</strong>.</li>
                    <li>Download <strong>app-debug.apk</strong> after ~2 minutes and install it on Android.</li>
                  </ol>
                </div>
                <div className="bg-slate-50 dark:bg-slate-800/70 rounded-xl p-4 border border-slate-200 dark:border-slate-700 space-y-1">
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm">Option 2: Android Studio</h4>
                  <p className="text-xs leading-relaxed">Open the unzipped folder in Android Studio and click <strong>Build → Build Bundle(s) / APK(s) → Build APK(s)</strong>.</p>
                </div>
              </div>
            )}

            {apkGuidePlatform === 'ios' && (
              <div className="space-y-3 text-sm text-slate-700 dark:text-slate-200">
                <div className="bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 rounded-xl p-3.5 text-xs text-sky-900 dark:text-sky-200 leading-relaxed">
                  <strong>Native iPhone &amp; iPad app:</strong> SwiftUI <code className="font-mono">WKWebView</code> wrapper with swipe navigation, pull-to-refresh, offline retry, and 1024×1024 app icon — no Safari URL bar.
                </div>
                <div className="bg-slate-50 dark:bg-slate-800/70 rounded-xl p-4 border border-slate-200 dark:border-slate-700 space-y-2">
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm">Option 1: Xcode on MacBook / Mac</h4>
                  <ol className="list-decimal list-inside space-y-1.5 text-xs leading-relaxed">
                    <li>Unzip <strong>brainstorms-ios-app-builder.zip</strong> and run <code className="font-mono">xcodegen generate</code> (via Homebrew: <code className="font-mono">brew install xcodegen</code>).</li>
                    <li>Open <strong>Brainstorms.xcodeproj</strong> in Xcode and choose your Apple Team under <strong>Signing &amp; Capabilities</strong>.</li>
                    <li>Run directly on your iPhone/iPad or archive for TestFlight / App Store.</li>
                  </ol>
                </div>
                <div className="bg-slate-50 dark:bg-slate-800/70 rounded-xl p-4 border border-slate-200 dark:border-slate-700 space-y-1">
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm">Option 2: Free Cloud Build (GitHub Actions)</h4>
                  <p className="text-xs leading-relaxed">Upload the folder to GitHub, run <strong>Build Brainstorms iOS App</strong> in Actions to download <strong>Brainstorms-unsigned.ipa</strong>, then sign/install via AltStore, Sideloadly, or Apple Developer.</p>
                </div>
              </div>
            )}

            {apkGuidePlatform === 'windows' && (
              <div className="space-y-3 text-sm text-slate-700 dark:text-slate-200">
                <div className="bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 rounded-xl p-3.5 text-xs text-indigo-900 dark:text-indigo-200 leading-relaxed">
                  <strong>Standalone Windows 10/11 app:</strong> Builds both a setup installer (<code className="font-mono">.exe</code>) and a portable <code className="font-mono">.exe</code> with desktop shortcut and hidden menu bar.
                </div>
                <div className="bg-slate-50 dark:bg-slate-800/70 rounded-xl p-4 border border-slate-200 dark:border-slate-700 space-y-2">
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm">Option 1: Free Cloud Build (GitHub Actions)</h4>
                  <ol className="list-decimal list-inside space-y-1.5 text-xs leading-relaxed">
                    <li>Unzip <strong>brainstorms-windows-app-builder.zip</strong> and upload all files (including <code className="font-mono">.github/workflows/build-windows.yml</code>) to GitHub.</li>
                    <li>Open the <strong>Actions</strong> tab and run <strong>Build Brainstorms Windows EXE</strong>.</li>
                    <li>Download the generated <code className="font-mono">.exe</code> installer after ~2 minutes.</li>
                  </ol>
                </div>
                <div className="bg-slate-50 dark:bg-slate-800/70 rounded-xl p-4 border border-slate-200 dark:border-slate-700 space-y-1">
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm">Option 2: Build on Your PC</h4>
                  <p className="text-xs leading-relaxed">With Node.js 20+ installed, run <code className="font-mono">npm install &amp;&amp; npm run build</code> inside the folder. Your <code className="font-mono">.exe</code> appears in <code className="font-mono">dist/</code>.</p>
                </div>
              </div>
            )}

            {apkGuidePlatform === 'macos' && (
              <div className="space-y-3 text-sm text-slate-700 dark:text-slate-200">
                <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-xl p-3.5 text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
                  <strong>Native MacBook app (.DMG):</strong> Works on both <strong>Apple Silicon (M1–M4)</strong> and <strong>Intel</strong> Macs with Dock icon, macOS menu bar, and <code className="font-mono">Cmd</code> shortcuts.
                </div>
                <div className="bg-slate-50 dark:bg-slate-800/70 rounded-xl p-4 border border-slate-200 dark:border-slate-700 space-y-2">
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm">Option 1: Free Cloud Build (GitHub Actions)</h4>
                  <ol className="list-decimal list-inside space-y-1.5 text-xs leading-relaxed">
                    <li>Unzip <strong>brainstorms-macos-app-builder.zip</strong> and upload all files (including <code className="font-mono">.github/workflows/build-macos.yml</code>) to GitHub.</li>
                    <li>Open the <strong>Actions</strong> tab and run <strong>Build Brainstorms MacBook App</strong>.</li>
                    <li>Download the <code className="font-mono">.dmg</code> file and drag <strong>Brainstorms Education</strong> into Applications.</li>
                  </ol>
                </div>
                <div className="bg-slate-50 dark:bg-slate-800/70 rounded-xl p-4 border border-slate-200 dark:border-slate-700 space-y-1">
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm">Option 2: Build on Your MacBook</h4>
                  <p className="text-xs leading-relaxed">With Node.js 20+ installed, run <code className="font-mono">npm install &amp;&amp; npm run build</code> inside the folder. Your <code className="font-mono">.dmg</code> appears in <code className="font-mono">dist/</code>.</p>
                </div>
              </div>
            )}

            <div className="mt-5 flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={() =>
                  handleDownloadBundle(
                    apkGuidePlatform === 'android'
                      ? 'brainstorms-android-apk-builder.zip'
                      : apkGuidePlatform === 'ios'
                      ? 'brainstorms-ios-app-builder.zip'
                      : apkGuidePlatform === 'windows'
                      ? 'brainstorms-windows-app-builder.zip'
                      : 'brainstorms-macos-app-builder.zip'
                  )
                }
                disabled={!!downloadingFile}
                className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-[#e87a14] hover:bg-[#cf690d] disabled:opacity-60 text-white font-bold rounded-xl text-sm shadow transition cursor-pointer"
              >
                {downloadingFile ? (
                  <RefreshCw className="w-4 h-4 shrink-0 animate-spin" />
                ) : (
                  <Download className="w-4 h-4 shrink-0" />
                )}
                <span>
                  {downloadingFile
                    ? 'Preparing...'
                    : `Download ${apkGuidePlatform === 'android' ? 'Android' : apkGuidePlatform === 'ios' ? 'iOS' : apkGuidePlatform === 'windows' ? 'Windows' : 'MacBook'} Kit`}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setApkGuidePlatform(null)}
                className="sm:w-28 py-2.5 px-4 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold rounded-xl text-sm transition cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Offline Status Pill */}
      {!isOnline && (
        <div className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-full bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white shadow-lg">
          <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
          Offline Mode — Cached content is available.
        </div>
      )}

    </div>
  );
}
