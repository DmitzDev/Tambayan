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
import { HangoutRoom, UserProfileDoc } from '../../shared/types';

export function subscribeHangouts(
  callback: (rooms: HangoutRoom[]) => void
): Unsubscribe {
  const q = query(collection(db, 'hangouts'), orderBy('createdAt', 'desc'), limit(30));
  return onSnapshot(
    q,
    (snapshot) => {
      const rooms: HangoutRoom[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          title: d.title || 'Untitled Hangout',
          subtitle: d.subtitle || '',
          category: d.category || 'Casual',
          bannerWebP: d.bannerWebP || '/images/hangout_daily.webp',
          hostId: d.hostId || '',
          hostName: d.hostName || 'Tambayan Host',
          participantIds: d.participantIds || [],
          createdAt: d.createdAt || Date.now(),
        };
      });
      callback(rooms);
    },
    (err) => console.warn('Hangouts subscription error:', err)
  );
}

export async function createHangoutRoom(
  host: UserProfileDoc,
  title: string,
  subtitle: string,
  category: string,
  bannerWebP?: string | null
): Promise<string> {
  const docRef = await addDoc(collection(db, 'hangouts'), {
    title: title.trim(),
    subtitle: subtitle.trim(),
    category: category.trim() || 'Casual',
    bannerWebP: bannerWebP || '/images/hangout_daily.webp',
    hostId: host.uid,
    hostName: host.displayName,
    participantIds: [host.uid],
    createdAt: Date.now(),
  });
  return docRef.id;
}

export async function toggleJoinHangoutRoom(
  room: HangoutRoom,
  uid: string
): Promise<void> {
  const isJoined = room.participantIds.includes(uid);
  await updateDoc(doc(db, 'hangouts', room.id), {
    participantIds: isJoined ? arrayRemove(uid) : arrayUnion(uid),
  });
}
