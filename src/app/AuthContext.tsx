import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { UserProfileDoc } from '../shared/types';
import {
  buildHandle,
  ensureUserProfileDoc,
  signOutUser,
} from '../features/auth/authService';

interface AuthContextValue {
  profile: UserProfileDoc | null;
  isAuthLoading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  profile: null,
  isAuthLoading: true,
  signOut: async () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [profile, setProfile] = useState<UserProfileDoc | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  useEffect(() => {
    let unsubProfile: (() => void) | null = null;

    const unsubAuth = onAuthStateChanged(auth, async (fbUser) => {
      if (unsubProfile) {
        unsubProfile();
        unsubProfile = null;
      }

      if (!fbUser) {
        setProfile(null);
        setIsAuthLoading(false);
        return;
      }

      const fallbackName = fbUser.displayName || fbUser.email?.split('@')[0] || 'Tambayan Member';

      try {
        const ensured = await ensureUserProfileDoc(
          fbUser.uid,
          fbUser.email || '',
          fallbackName,
          fbUser.photoURL
        );
        setProfile(ensured);
      } catch {
        setProfile({
          uid: fbUser.uid,
          email: fbUser.email || '',
          displayName: fallbackName,
          handle: buildHandle(fallbackName, fbUser.uid),
          avatar: fbUser.photoURL || '/images/app_icon.webp',
          coverImage: '/images/cover_profile.webp',
          bio: '',
          location: '',
          savedPostIds: [],
          joinedCommunityIds: [],
          connectedUserIds: [],
          createdAt: Date.now(),
        });
      }

      unsubProfile = onSnapshot(
        doc(db, 'users', fbUser.uid),
        (snap) => {
          if (snap.exists()) {
            const data = snap.data() as Partial<UserProfileDoc>;
            setProfile({
              uid: fbUser.uid,
              email: data.email || fbUser.email || '',
              displayName: data.displayName || fallbackName,
              handle: data.handle || buildHandle(fallbackName, fbUser.uid),
              avatar: data.avatar || fbUser.photoURL || '/images/app_icon.webp',
              coverImage: data.coverImage || '/images/cover_profile.webp',
              bio: data.bio || '',
              location: data.location || '',
              savedPostIds: data.savedPostIds || [],
              joinedCommunityIds: data.joinedCommunityIds || [],
              connectedUserIds: data.connectedUserIds || [],
              createdAt: data.createdAt || Date.now(),
            });
          }
          setIsAuthLoading(false);
        },
        () => {
          setIsAuthLoading(false);
        }
      );
    });

    return () => {
      unsubAuth();
      if (unsubProfile) unsubProfile();
    };
  }, []);

  const signOut = async () => {
    await signOutUser();
    setProfile(null);
  };

  return (
    <AuthContext.Provider value={{ profile, isAuthLoading, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
