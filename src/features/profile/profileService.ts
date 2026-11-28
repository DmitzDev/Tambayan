import { updateProfile } from 'firebase/auth';
import { arrayRemove, arrayUnion, doc, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../../config/firebase';
import { UserProfileDoc } from '../../shared/types';

export async function updateUserProfileDoc(
  uid: string,
  updates: Partial<Pick<UserProfileDoc, 'displayName' | 'bio' | 'location' | 'avatar' | 'coverImage'>>
): Promise<void> {
  await setDoc(doc(db, 'users', uid), updates, { merge: true });

  if (auth.currentUser) {
    const authUpdates: { displayName?: string; photoURL?: string } = {};
    if (updates.displayName) {
      authUpdates.displayName = updates.displayName;
    }
    // Only sync short URLs to Firebase Auth photoURL; base64 .webp lives in Firestore users/{uid}
    if (updates.avatar && !updates.avatar.startsWith('data:')) {
      authUpdates.photoURL = updates.avatar;
    }
    if (Object.keys(authUpdates).length > 0) {
      await updateProfile(auth.currentUser, authUpdates);
    }
  }
}

export async function toggleSavedPost(
  uid: string,
  postId: string,
  isSaved: boolean
): Promise<void> {
  await updateDoc(doc(db, 'users', uid), {
    savedPostIds: isSaved ? arrayRemove(postId) : arrayUnion(postId),
  });
}
