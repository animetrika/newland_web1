import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db, OperationType, handleFirestoreError } from '../lib/firebase';
import { motion } from 'motion/react';
import { Calendar, User, ChevronLeft, Share2 } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { useLanguage } from '../lib/LanguageContext';

export function NewsDetail() {
  const { id } = useParams();
  const [news, setNews] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { t, language } = useLanguage();

  useEffect(() => {
    async function fetchNews() {
      if (!id) return;
      try {
        const docRef = doc(db, 'news', id);
        const snap = await getDoc(docRef);
        if (snap.exists()) {
          setNews({ id: snap.id, ...snap.data() });
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, `news/${id}`);
      } finally {
        setLoading(false);
      }
    }
    fetchNews();
  }, [id]);

  if (loading) return <div className="pt-32 text-center">{t.news.loading}</div>;
  if (!news) return <div className="pt-32 text-center">{t.news.notFound}</div>;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="pt-32 pb-20 px-4 max-w-4xl mx-auto"
    >
      <Link to="/">
        <Button variant="ghost" className="mb-8 gap-2 rounded-full">
          <ChevronLeft size={18} /> {t.news.back}
        </Button>
      </Link>

      <div className="aspect-video rounded-[40px] overflow-hidden mb-8 shadow-2xl">
        <img 
          src={news.imageUrl} 
          alt={news.title} 
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
      </div>

      <div className="flex flex-wrap gap-4 items-center mb-6">
        <Badge className="bg-primary-container text-on-primary-container hover:bg-primary-container px-4 py-1 rounded-full">
          {t.news.categories[news.category as keyof typeof t.news.categories] || news.category}
        </Badge>
        <div className="flex items-center gap-2 text-sm text-on-surface-variant">
          <Calendar size={16} />
          {news.createdAt?.toDate ? news.createdAt.toDate().toLocaleDateString(language === 'ru' ? 'ru-RU' : 'en-US') : 'Recently'}
        </div>
        <div className="flex items-center gap-2 text-sm text-on-surface-variant">
          <User size={16} />
          {news.authorName}
        </div>
      </div>

      <h1 className="text-4xl md:text-6xl font-bold mb-8 text-on-background leading-tight">
        {news.title}
      </h1>

      <div className="prose prose-lg dark:prose-invert max-w-none text-on-surface-variant leading-relaxed whitespace-pre-wrap">
        {news.content}
      </div>

      <div className="mt-12 pt-8 border-t border-outline/10 flex justify-between items-center">
        <Button variant="outline" className="m3-button-outlined gap-2" onClick={() => {
          navigator.share({ title: news.title, url: window.location.href }).catch(() => {
            navigator.clipboard.writeText(window.location.href);
            alert(t.news.shared);
          });
        }}>
          <Share2 size={18} /> {t.news.share}
        </Button>
      </div>
    </motion.div>
  );
}
