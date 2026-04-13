import { useEffect, useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, OperationType, handleFirestoreError } from './firebase';

export interface UserData {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  minecraftNickname?: string;
  role: 'player' | 'moderator' | 'admin';
  createdAt: any;
  lastLogin: any;
}

export function useUser() {
  const [user, loading, error] = useAuthState(auth);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [userLoading, setUserLoading] = useState(true);

  useEffect(() => {
    async function syncUser() {
      if (user) {
        const userRef = doc(db, 'users', user.uid);
        try {
          const snap = await getDoc(userRef);
          if (snap.exists()) {
            const data = snap.data() as UserData;
            setUserData(data);
            // Update last login
            await setDoc(userRef, { lastLogin: serverTimestamp() }, { merge: true });
          } else {
            // Create new user
            const newData: UserData = {
              uid: user.uid,
              email: user.email || '',
              displayName: user.displayName || '',
              photoURL: user.photoURL || '',
              role: 'player',
              createdAt: serverTimestamp(),
              lastLogin: serverTimestamp(),
            };
            await setDoc(userRef, newData);
            setUserData(newData);
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.GET, `users/${user.uid}`);
        }
      } else {
        setUserData(null);
      }
      setUserLoading(false);
    }

    if (!loading) {
      syncUser();
    }
  }, [user, loading]);

  return { user, userData, loading: loading || userLoading, error };
}
