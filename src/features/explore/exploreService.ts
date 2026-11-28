import {
  addDoc,
  arrayRemove,
  arrayUnion,
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  Unsubscribe,
  updateDoc,
} from 'firebase/firestore';
import { db } from '../../config/firebase';
import { Community, UserProfileDoc } from '../../shared/types';

export function subscribeCommunities(
  callback: (communities: Community[]) => void
): Unsubscribe {
  const q = query(collection(db, 'communities'), orderBy('createdAt', 'desc'), limit(40));
  return onSnapshot(
    q,
    (snapshot) => {
      const list: Community[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          name: d.name || 'Untitled Group',
          description: d.description || '',
          tag: d.tag || 'Tambayan',
          bannerWebP: d.bannerWebP || '/images/community_coffee.webp',
          creatorId: d.creatorId || '',
          memberIds: d.memberIds || [],
          createdAt: d.createdAt || Date.now(),
        };
      });
      callback(list);
    },
    (err) => console.warn('Communities subscription error:', err)
  );
}

export async function createCommunity(
  creator: UserProfileDoc,
  name: string,
  description: string,
  tag: string,
  bannerWebP?: string | null
): Promise<string> {
  const cleanTag = tag.replace(/^#/, '').trim() || 'Community';
  const docRef = await addDoc(collection(db, 'communities'), {
    name: name.trim(),
    description: description.trim(),
    tag: cleanTag,
    bannerWebP: bannerWebP || '/images/community_coffee.webp',
    creatorId: creator.uid,
    memberIds: [creator.uid],
    createdAt: Date.now(),
  });
  await updateDoc(doc(db, 'users', creator.uid), {
    joinedCommunityIds: arrayUnion(docRef.id),
  });
  return docRef.id;
}

export async function toggleJoinCommunity(
  community: Community,
  uid: string
): Promise<void> {
  const isMember = community.memberIds.includes(uid);
  await updateDoc(doc(db, 'communities', community.id), {
    memberIds: isMember ? arrayRemove(uid) : arrayUnion(uid),
  });
  await updateDoc(doc(db, 'users', uid), {
    joinedCommunityIds: isMember ? arrayRemove(community.id) : arrayUnion(community.id),
  });
}

export function subscribeDirectoryUsers(
  callback: (users: UserProfileDoc[]) => void
): Unsubscribe {
  const q = query(collection(db, 'users'), orderBy('createdAt', 'desc'), limit(40));
  return onSnapshot(
    q,
    (snapshot) => {
      const list: UserProfileDoc[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          uid: docSnap.id,
          email: d.email || '',
          displayName: d.displayName || 'Tambayan Member',
          handle: d.handle || `@user${docSnap.id.slice(0, 5)}`,
          avatar: d.avatar || '/images/app_icon.webp',
          coverImage: d.coverImage || '/images/cover_profile.webp',
          bio: d.bio || '',
          location: d.location || '',
          savedPostIds: d.savedPostIds || [],
          joinedCommunityIds: d.joinedCommunityIds || [],
          connectedUserIds: d.connectedUserIds || [],
          createdAt: d.createdAt || Date.now(),
        };
      });
      callback(list);
    },
    (err) => console.warn('Users directory subscription error:', err)
  );
}

export async function toggleConnectUser(
  currentUid: string,
  targetUid: string,
  isConnected: boolean
): Promise<void> {
  await updateDoc(doc(db, 'users', currentUid), {
    connectedUserIds: isConnected ? arrayRemove(targetUid) : arrayUnion(targetUid),
  });
}
