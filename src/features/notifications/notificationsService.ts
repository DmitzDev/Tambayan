import {
  addDoc,
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  Unsubscribe,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../../config/firebase';
import { NotificationItem, NotificationType, UserProfileDoc } from '../../shared/types';

export function subscribeUserNotifications(
  uid: string,
  callback: (items: NotificationItem[]) => void
): Unsubscribe {
  const q = query(
    collection(db, 'users', uid, 'notifications'),
    orderBy('createdAt', 'desc'),
    limit(40)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items: NotificationItem[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          type: (d.type as NotificationType) || 'connect',
          actorId: d.actorId || '',
          actorName: d.actorName || 'Tambayan Member',
          actorAvatar: d.actorAvatar || '/images/logo.webp',
          message: d.message || '',
          snippet: d.snippet || '',
          previewImage: d.previewImage || undefined,
          createdAt: d.createdAt || Date.now(),
          read: !!d.read,
        };
      });
      callback(items);
    },
    (err) => console.warn('Notifications subscription error:', err)
  );
}

export async function sendUserNotification(
  targetUid: string,
  actor: UserProfileDoc,
  payload: {
    type: NotificationType;
    message: string;
    snippet?: string;
    previewImage?: string | null;
  }
): Promise<void> {
  if (!targetUid || targetUid === actor.uid) return;

  await addDoc(collection(db, 'users', targetUid, 'notifications'), {
    type: payload.type,
    actorId: actor.uid,
    actorName: actor.displayName,
    actorAvatar: actor.avatar || '/images/logo.webp',
    message: payload.message,
    snippet: payload.snippet || '',
    previewImage: payload.previewImage || null,
    createdAt: Date.now(),
    read: false,
  });
}

export async function markNotificationRead(uid: string, notifId: string): Promise<void> {
  await updateDoc(doc(db, 'users', uid, 'notifications', notifId), {
    read: true,
  });
}

export async function markAllNotificationsRead(
  uid: string,
  unreadIds: string[]
): Promise<void> {
  if (unreadIds.length === 0) return;
  const batch = writeBatch(db);
  unreadIds.forEach((id) => {
    batch.update(doc(db, 'users', uid, 'notifications', id), { read: true });
  });
  await batch.commit();
}
