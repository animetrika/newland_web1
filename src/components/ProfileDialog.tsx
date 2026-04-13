import { useState } from 'react';
import { doc, updateDoc } from 'firebase/firestore';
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
import { User as UserIcon } from 'lucide-react';
import { useLanguage } from '../lib/LanguageContext';

export function ProfileDialog({ userData }: { userData: UserData | null }) {
  const [nickname, setNickname] = useState(userData?.minecraftNickname || '');
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const { t } = useLanguage();

  const handleSave = async () => {
    if (!userData) return;
    setLoading(true);
    try {
      const userRef = doc(db, 'users', userData.uid);
      await updateDoc(userRef, { minecraftNickname: nickname });
      toast.success(t.profile.success);
      setOpen(false);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${userData.uid}`);
      toast.error(t.profile.error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={
        <Button variant="ghost" className="w-full justify-start gap-2 rounded-xl">
          <UserIcon size={18} />
          {t.nav.profile}
        </Button>
      } />
      <DialogContent className="sm:max-w-[425px] rounded-3xl">
        <DialogHeader>
          <DialogTitle>{t.profile.title}</DialogTitle>
          <DialogDescription>
            {t.profile.desc}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="nickname">{t.profile.nickname}</Label>
            <Input
              id="nickname"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="Steve"
              className="rounded-xl"
            />
          </div>
        </div>
        <DialogFooter>
          <Button onClick={handleSave} disabled={loading} className="m3-button-filled">
            {loading ? t.profile.saving : t.profile.save}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
