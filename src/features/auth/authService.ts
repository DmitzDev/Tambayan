import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '../../config/firebase';
import { UserProfileDoc } from '../../shared/types';

export function buildHandle(displayName: string, uid: string): string {
  const base = displayName
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .slice(0, 18);
  return `@${base || `user${uid.slice(0, 5)}`}`;
}

export async function ensureUserProfileDoc(
  uid: string,
  email: string,
  displayName: string,
  avatar?: string | null
): Promise<UserProfileDoc> {
  const userRef = doc(db, 'users', uid);
  const snap = await getDoc(userRef);

  if (snap.exists()) {
    const data = snap.data() as Partial<UserProfileDoc>;
    return {
      uid,
      email: data.email || email,
      displayName: data.displayName || displayName || 'Tambayan Member',
      handle: data.handle || buildHandle(displayName, uid),
      avatar: data.avatar || avatar || '/images/app_icon.webp',
      coverImage: data.coverImage || '/images/cover_profile.webp',
      bio: data.bio || '',
      location: data.location || '',
      savedPostIds: data.savedPostIds || [],
      joinedCommunityIds: data.joinedCommunityIds || [],
      connectedUserIds: data.connectedUserIds || [],
      createdAt: data.createdAt || Date.now(),
    };
  }

  const newDoc: UserProfileDoc = {
    uid,
    email,
    displayName: displayName || 'Tambayan Member',
    handle: buildHandle(displayName || 'member', uid),
    avatar: avatar || '/images/app_icon.webp',
    coverImage: '/images/cover_profile.webp',
    bio: '',
    location: '',
    savedPostIds: [],
    joinedCommunityIds: [],
    connectedUserIds: [],
    createdAt: Date.now(),
  };

  await setDoc(userRef, newDoc);
  return newDoc;
}

export async function signInWithEmail(email: string, password: string) {
  const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
  await ensureUserProfileDoc(
    cred.user.uid,
    cred.user.email || email.trim(),
    cred.user.displayName || email.split('@')[0],
    cred.user.photoURL
  );
  return cred.user;
}

export async function registerWithEmail(
  fullName: string,
  email: string,
  password: string,
  avatarWebP?: string | null
) {
  const cleanName = fullName.trim();
  const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
  await updateProfile(cred.user, {
    displayName: cleanName,
    photoURL: '/images/app_icon.webp',
  });
  await ensureUserProfileDoc(
    cred.user.uid,
    email.trim(),
    cleanName,
    avatarWebP || '/images/app_icon.webp'
  );
  return cred.user;
}

export async function signOutUser() {
  await firebaseSignOut(auth);
}

export function mapAuthError(err: any): string {
  const code = err?.code || '';
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password') {
    return 'Incorrect email or password. Please try again.';
  }
  if (code === 'auth/user-not-found') {
    return 'No account found with this email. Switch to Sign Up to create one.';
  }
  if (code === 'auth/email-already-in-use') {
    return 'An account with this email already exists. Try logging in instead.';
  }
  if (code === 'auth/weak-password') {
    return 'Password must be at least 6 characters long.';
  }
  return err?.message || 'Authentication failed. Please try again.';
}
