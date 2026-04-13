import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from 'react-router-dom';
import { useUser, UserData } from './lib/useUser';
import { useTheme } from './lib/useTheme';
import { auth, googleProvider, db } from './lib/firebase';
import { signInWithPopup, signOut } from 'firebase/auth';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from './lib/firebase';
import { 
  LogOut, 
  LogIn, 
  User as UserIcon, 
  Shield, 
  Menu, 
  X,
  ChevronRight,
  Gamepad2,
  Users,
  Calendar,
  ExternalLink,
  Settings,
  Sun,
  Moon,
  Download,
  FileArchive,
  Box,
  Plane,
  Ship,
  Wind
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from './components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from './components/ui/avatar';
import { Badge } from './components/ui/badge';
import { Toaster } from './components/ui/sonner';
import { toast } from 'sonner';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./components/ui/dropdown-menu";
import { ProfileDialog } from './components/ProfileDialog';
import { AdminNewsDialog } from './components/AdminNewsDialog';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LanguageProvider, useLanguage } from './lib/LanguageContext';
import { NewsDetail } from './components/NewsDetail';
import { Rules } from './components/Rules';

// --- Components ---

function Navbar() {
  const { user, userData, loading } = useUser();
  const { theme, toggleTheme } = useTheme();
  const { language, setLanguage, t } = useLanguage();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      toast.success(t.nav.loginSuccess || 'Logged in!');
    } catch (error) {
      toast.error('Login error');
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    toast.info(t.nav.logoutInfo || 'Logged out');
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-outline/10">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-on-primary shadow-lg">
            <Gamepad2 size={24} />
          </div>
          <span className="text-xl font-bold tracking-tight text-primary">NEWLAND</span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-8">
          <Link to="/" className="text-sm font-medium hover:text-primary transition-colors">{t.nav.home}</Link>
          <a href="/#news" className="text-sm font-medium hover:text-primary transition-colors">{t.nav.news}</a>
          <Link to="/rules" className="text-sm font-medium hover:text-primary transition-colors">{t.nav.rules}</Link>
          <a href="/#download" className="text-sm font-medium hover:text-primary transition-colors">{t.nav.download}</a>
        </div>

        <div className="flex items-center gap-2">
          {/* Language Switcher */}
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => setLanguage(language === 'en' ? 'ru' : 'en')}
            className="rounded-full px-3 font-bold text-xs"
          >
            {language.toUpperCase()}
          </Button>

          <Button variant="ghost" size="icon" onClick={toggleTheme} className="rounded-full">
            {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
          </Button>

          {!loading && (
            user ? (
              <div className="flex items-center gap-3">
                <DropdownMenu>
                  <DropdownMenuTrigger render={
                    <Avatar className="w-10 h-10 border-2 border-primary/20 cursor-pointer hover:scale-105 transition-transform">
                      <AvatarImage src={user.photoURL || ''} />
                      <AvatarFallback><UserIcon /></AvatarFallback>
                    </Avatar>
                  } />
                  <DropdownMenuContent className="w-56 rounded-2xl p-2" align="end">
                    <DropdownMenuLabel>{t.nav.account}</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <div className="p-1">
                      <ProfileDialog userData={userData} />
                      <AdminNewsDialog userData={userData} />
                    </div>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleLogout} className="text-error focus:text-error rounded-xl gap-2">
                      <LogOut size={18} />
                      {t.nav.logout}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            ) : (
              <Button onClick={handleLogin} className="m3-button-filled gap-2">
                <LogIn size={18} />
                {t.nav.login}
              </Button>
            )
          )}
          
          <button className="md:hidden ml-2 p-2 rounded-full hover:bg-surface-variant/20 transition-colors" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            {isMenuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      <AnimatePresence>
        {isMenuOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMenuOpen(false)}
              className="fixed inset-0 bg-black/40 z-[-1] md:hidden"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -10 }}
              className="md:hidden absolute top-16 left-4 right-4 bg-surface rounded-[32px] shadow-2xl border border-outline/10 p-4 flex flex-col gap-2 z-50 overflow-hidden"
            >
              <Link 
                to="/" 
                onClick={() => setIsMenuOpen(false)} 
                className="flex items-center gap-4 text-lg font-medium p-4 rounded-2xl hover:bg-primary/10 hover:text-primary transition-all active:scale-95"
              >
                <Gamepad2 size={20} /> {t.nav.home}
              </Link>
              <a 
                href="/#news" 
                onClick={() => setIsMenuOpen(false)} 
                className="flex items-center gap-4 text-lg font-medium p-4 rounded-2xl hover:bg-primary/10 hover:text-primary transition-all active:scale-95"
              >
                <Calendar size={20} /> {t.nav.news}
              </a>
              <Link 
                to="/rules" 
                onClick={() => setIsMenuOpen(false)} 
                className="flex items-center gap-4 text-lg font-medium p-4 rounded-2xl hover:bg-primary/10 hover:text-primary transition-all active:scale-95"
              >
                <Shield size={20} /> {t.nav.rules}
              </Link>
              <a 
                href="/#download" 
                onClick={() => setIsMenuOpen(false)} 
                className="flex items-center gap-4 text-lg font-medium p-4 rounded-2xl hover:bg-primary/10 hover:text-primary transition-all active:scale-95"
              >
                <Download size={20} /> {t.nav.download}
              </a>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </nav>
  );
}

function Hero() {
  const { t } = useLanguage();
  return (
    <section className="pt-32 pb-16 px-4">
      <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
        >
          <Badge className="mb-4 bg-primary-container text-on-primary-container hover:bg-primary-container px-4 py-1 rounded-full text-sm font-semibold">
            {t.hero.version}
          </Badge>
          <h1 className="text-5xl md:text-7xl font-bold leading-tight mb-6 text-on-background">
            {t.hero.title} <span className="text-primary">Newland</span>
          </h1>
          <p className="text-lg text-on-surface-variant mb-8 max-w-xl">
            {t.hero.description}
          </p>
          <div className="flex flex-wrap gap-4">
            <a href="#download">
              <Button className="m3-button-filled text-lg h-14 px-8 shadow-xl shadow-primary/20">
                {t.hero.ctaDownload}
              </Button>
            </a>
            <Link to="/rules">
              <Button variant="outline" className="m3-button-outlined text-lg h-14 px-8">
                {t.hero.ctaRules}
              </Button>
            </Link>
          </div>
          
          <div className="mt-12 flex flex-wrap gap-8">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-surface-variant rounded-xl"><Wind size={20} className="text-primary" /></div>
              <span className="text-sm font-medium">{t.hero.feature1}</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-surface-variant rounded-xl"><Plane size={20} className="text-primary" /></div>
              <span className="text-sm font-medium">{t.hero.feature2}</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-surface-variant rounded-xl"><Ship size={20} className="text-primary" /></div>
              <span className="text-sm font-medium">{t.hero.feature3}</span>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="relative"
        >
          <div className="aspect-square rounded-[40px] overflow-hidden shadow-2xl rotate-3 bg-primary-container/20 p-4">
            <img 
              src="https://picsum.photos/seed/minecraft-create/800/800" 
              alt="Minecraft Create Mod" 
              className="w-full h-full object-cover rounded-[32px] -rotate-3 transition-transform hover:rotate-0 duration-700"
              referrerPolicy="no-referrer"
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function NewsCard({ id, title, date, category, image }: { id: string, title: string, date: string, category: string, image: string }) {
  const navigate = useNavigate();
  const { t } = useLanguage();
  return (
    <motion.div 
      whileHover={{ y: -8 }}
      onClick={() => navigate(`/news/${id}`)}
      className="m3-card group cursor-pointer"
    >
      <div className="aspect-video rounded-2xl overflow-hidden mb-4 relative">
        <img 
          src={image} 
          alt={title} 
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          referrerPolicy="no-referrer"
        />
        <Badge className="absolute top-3 left-3 bg-black/50 backdrop-blur-md text-white border-none">
          {category}
        </Badge>
      </div>
      <div className="flex items-center gap-2 text-xs text-on-surface-variant mb-2">
        <Calendar size={14} />
        {date}
      </div>
      <h3 className="text-xl font-bold mb-2 group-hover:text-primary transition-colors">{title}</h3>
      <p className="text-sm text-on-surface-variant line-clamp-2">
        {t.news.more}...
      </p>
      <div className="mt-4 flex items-center text-primary font-semibold text-sm gap-1">
        {t.news.more} <ChevronRight size={16} />
      </div>
    </motion.div>
  );
}

function NewsSection() {
  const [news, setNews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { t, language } = useLanguage();

  useEffect(() => {
    const path = 'news';
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(6));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const newsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setNews(newsData);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, path);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const defaultNews = [
    { title: "Welcome to Newland!", date: "12 Apr 2024", category: "update", image: "https://picsum.photos/seed/mc1/600/400" },
    { title: "Spring Event: Egg Hunt", date: "10 Apr 2024", category: "event", image: "https://picsum.photos/seed/mc2/600/400" },
    { title: "Maintenance Completed", date: "08 Apr 2024", category: "maint", image: "https://picsum.photos/seed/mc3/600/400" },
  ];

  const displayNews = news.length > 0 ? news.map(n => ({
    id: n.id,
    title: n.title,
    date: n.createdAt?.toDate ? n.createdAt.toDate().toLocaleDateString(language === 'ru' ? 'ru-RU' : 'en-US') : 'Recently',
    category: t.news.categories[n.category as keyof typeof t.news.categories] || n.category,
    image: n.imageUrl
  })) : defaultNews.map((n, i) => ({ 
    ...n, 
    id: `default-${i}`,
    category: t.news.categories[n.category as keyof typeof t.news.categories] || n.category
  }));

  return (
    <section id="news" className="py-20 px-4 bg-surface-variant/10">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-12">
          <div>
            <h2 className="text-4xl font-bold mb-2">{t.news.title}</h2>
            <p className="text-on-surface-variant">{t.news.subtitle}</p>
          </div>
          <Button variant="ghost" className="gap-2 text-primary rounded-full">
            {t.news.more} <ExternalLink size={18} />
          </Button>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {displayNews.map((item, i) => (
            <NewsCard key={i} {...item} />
          ))}
        </div>
      </div>
    </section>
  );
}

function Footer() {
  const { t } = useLanguage();
  return (
    <footer className="py-12 px-4 border-t border-outline/10">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-on-primary">
            <Gamepad2 size={18} />
          </div>
          <span className="text-lg font-bold tracking-tight text-primary">NEWLAND</span>
        </div>
        
        <p className="text-sm text-on-surface-variant">
          © 2024 Newland Minecraft Server. Not an official Mojang AB product.
        </p>
        
        <div className="flex gap-6">
          <a href="#" className="text-on-surface-variant hover:text-primary transition-colors">Discord</a>
          <a href="#" className="text-on-surface-variant hover:text-primary transition-colors">VKontakte</a>
          <a href="#" className="text-on-surface-variant hover:text-primary transition-colors">Telegram</a>
        </div>
      </div>
    </footer>
  );
}

function ModpackSection() {
  const { t } = useLanguage();
  return (
    <section id="download" className="py-20 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold mb-4">{t.download.title}</h2>
          <p className="text-on-surface-variant">{t.download.subtitle}</p>
        </div>
        
        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          <motion.div whileHover={{ scale: 1.02 }} className="m3-card flex flex-col items-center text-center p-10">
            <div className="w-20 h-20 bg-primary-container text-on-primary-container rounded-3xl flex items-center justify-center mb-6">
              <FileArchive size={40} />
            </div>
            <h3 className="text-2xl font-bold mb-2">{t.download.zipTitle}</h3>
            <p className="text-sm text-on-surface-variant mb-8">{t.download.zipDesc}</p>
            <Button className="m3-button-filled w-full gap-2 h-12">
              <Download size={18} /> {t.download.btnZip}
            </Button>
          </motion.div>

          <motion.div whileHover={{ scale: 1.02 }} className="m3-card flex flex-col items-center text-center p-10">
            <div className="w-20 h-20 bg-secondary-container text-on-secondary-container rounded-3xl flex items-center justify-center mb-6">
              <Box size={40} />
            </div>
            <h3 className="text-2xl font-bold mb-2">{t.download.mrpackTitle}</h3>
            <p className="text-sm text-on-surface-variant mb-8">{t.download.mrpackDesc}</p>
            <Button className="m3-button-tonal w-full gap-2 h-12">
              <Download size={18} /> {t.download.btnMrpack}
            </Button>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <LanguageProvider>
        <Router>
          <div className="min-h-screen selection:bg-primary-container selection:text-on-primary-container">
            <Navbar />
            <main>
              <Routes>
                <Route path="/" element={
                  <>
                    <Hero />
                    <NewsSection />
                    <ModpackSection />
                    
                    {/* Features Section */}
                    <section className="py-20 px-4 bg-surface-variant/5">
                      <FeaturesSection />
                    </section>
                  </>
                } />
                <Route path="/news/:id" element={<NewsDetail />} />
                <Route path="/rules" element={<Rules />} />
              </Routes>
            </main>
            <Footer />
            <Toaster position="bottom-right" />
          </div>
        </Router>
      </LanguageProvider>
    </ErrorBoundary>
  );
}

function FeaturesSection() {
  const { t } = useLanguage();
  return (
    <div className="max-w-7xl mx-auto grid md:grid-cols-3 gap-12">
      <div className="text-center">
        <div className="w-16 h-16 bg-primary-container text-on-primary-container rounded-3xl flex items-center justify-center mx-auto mb-6">
          <Shield size={32} />
        </div>
        <h3 className="text-xl font-bold mb-3">{t.features.f1Title}</h3>
        <p className="text-on-surface-variant">{t.features.f1Desc}</p>
      </div>
      <div className="text-center">
        <div className="w-16 h-16 bg-secondary-container text-on-secondary-container rounded-3xl flex items-center justify-center mx-auto mb-6">
          <Plane size={32} />
        </div>
        <h3 className="text-xl font-bold mb-3">{t.features.f2Title}</h3>
        <p className="text-on-surface-variant">{t.features.f2Desc}</p>
      </div>
      <div className="text-center">
        <div className="w-16 h-16 bg-tertiary-container text-on-tertiary-container rounded-3xl flex items-center justify-center mx-auto mb-6">
          <Gamepad2 size={32} />
        </div>
        <h3 className="text-xl font-bold mb-3">{t.features.f3Title}</h3>
        <p className="text-on-surface-variant">{t.features.f3Desc}</p>
      </div>
    </div>
  );
}
