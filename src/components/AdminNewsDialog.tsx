import { useState } from 'react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, OperationType, handleFirestoreError } from '../lib/firebase';
import { UserData } from '../lib/useUser';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Button } from "./ui/button";
import { toast } from 'sonner';
import { PlusCircle } from 'lucide-react';
import { useLanguage } from '../lib/LanguageContext';

export function AdminNewsDialog({ userData }: { userData: UserData | null }) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState<'update' | 'event' | 'maintenance'>('update');
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const { t } = useLanguage();

  const handleSave = async () => {
    if (!userData) return;
    if (!title || !content) {
      toast.error(t.admin.errorFields);
      return;
    }

    setLoading(true);
    try {
      await addDoc(collection(db, 'news'), {
        title,
        content,
        category,
        authorId: userData.uid,
        authorName: userData.displayName,
        createdAt: serverTimestamp(),
        imageUrl: `https://picsum.photos/seed/${Math.random()}/800/400`
      });
      toast.success(t.admin.success);
      setTitle('');
      setContent('');
      setOpen(false);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'news');
      toast.error(t.admin.errorPublish);
    } finally {
      setLoading(false);
    }
  };

  if (userData?.role === 'player') return null;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={
        <Button variant="ghost" className="w-full justify-start gap-2 rounded-xl text-primary">
          <PlusCircle size={18} />
          {t.nav.addNews}
        </Button>
      } />
      <DialogContent className="sm:max-w-[525px] rounded-3xl">
        <DialogHeader>
          <DialogTitle>{t.admin.newsTitle}</DialogTitle>
          <DialogDescription>
            {t.admin.newsDesc}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="title">{t.admin.titleLabel}</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t.admin.titleLabel}
              className="rounded-xl"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="content">{t.admin.contentLabel}</Label>
            <textarea
              id="content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="..."
              className="flex min-h-[120px] w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>
          <div className="grid gap-2">
            <Label>{t.admin.categoryLabel}</Label>
            <div className="flex gap-2">
              {(['update', 'event', 'maintenance'] as const).map((cat) => (
                <Button
                  key={cat}
                  type="button"
                  variant={category === cat ? 'default' : 'outline'}
                  onClick={() => setCategory(cat)}
                  className="rounded-full text-xs h-8"
                >
                  {cat === 'update' ? t.news.categories.update : cat === 'event' ? t.news.categories.event : t.news.categories.maint}
                </Button>
              ))}
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button onClick={handleSave} disabled={loading} className="m3-button-filled">
            {loading ? t.admin.publishing : t.admin.publish}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
