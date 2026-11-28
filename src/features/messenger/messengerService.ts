import {
  addDoc,
  collection,
  limit,
  onSnapshot,
  orderBy,
  query,
  Unsubscribe,
} from 'firebase/firestore';
import { db } from '../../config/firebase';
import { ChatMessage, UserProfileDoc } from '../../shared/types';

export function subscribeChatMessages(
  roomId: string,
  callback: (msgs: ChatMessage[]) => void
): Unsubscribe {
  const q = query(
    collection(db, 'chat_rooms', roomId, 'messages'),
    orderBy('createdAt', 'asc'),
    limit(50)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const msgs: ChatMessage[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          senderId: d.senderId || '',
          senderName: d.senderName || 'Member',
          senderAvatar: d.senderAvatar || '/images/app_icon.webp',
          text: d.text || '',
          createdAt: d.createdAt || Date.now(),
        };
      });
      callback(msgs);
    },
    (err) => console.warn('Chat subscription error:', err)
  );
}

export async function sendChatMessage(
  roomId: string,
  profile: UserProfileDoc,
  text: string
): Promise<void> {
  await addDoc(collection(db, 'chat_rooms', roomId, 'messages'), {
    senderId: profile.uid,
    senderName: profile.displayName,
    senderAvatar: profile.avatar || '/images/app_icon.webp',
    text: text.trim(),
    createdAt: Date.now(),
  });
}
