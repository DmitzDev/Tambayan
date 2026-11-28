import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  Unsubscribe,
  updateDoc,
} from 'firebase/firestore';
import { db } from '../../config/firebase';
import {
  CommentItem,
  Post,
  PostPrivacy,
  ReactionType,
  Story,
  UserProfileDoc,
} from '../../shared/types';

export function subscribePosts(callback: (posts: Post[]) => void): Unsubscribe {
  const q = query(collection(db, 'posts'), orderBy('createdAt', 'desc'), limit(50));
  return onSnapshot(
    q,
    (snapshot) => {
      const posts: Post[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          authorId: d.authorId || '',
          authorName: d.authorName || 'Tambayan Member',
          authorAvatar: d.authorAvatar || '/images/app_icon.webp',
          content: d.content || '',
          imageWebP: d.imageWebP || null,
          privacy: d.privacy || 'Public',
          tags: d.tags || [],
          createdAt: d.createdAt || Date.now(),
          reactions: d.reactions || {
            like: 0,
            love: 0,
            haha: 0,
            wow: 0,
            sad: 0,
            angry: 0,
          },
          userReactions: d.userReactions || {},
          comments: d.comments || [],
        };
      });
      callback(posts);
    },
    (err) => console.warn('Posts subscription error:', err)
  );
}

export async function createPost(
  profile: UserProfileDoc,
  content: string,
  imageWebP?: string | null,
  privacy: PostPrivacy = 'Public',
  tags: string[] = []
): Promise<string> {
  const docRef = await addDoc(collection(db, 'posts'), {
    authorId: profile.uid,
    authorName: profile.displayName,
    authorAvatar: profile.avatar || '/images/app_icon.webp',
    content,
    imageWebP: imageWebP || null,
    privacy,
    tags,
    createdAt: Date.now(),
    reactions: { like: 0, love: 0, haha: 0, wow: 0, sad: 0, angry: 0 },
    userReactions: {},
    comments: [],
  });
  return docRef.id;
}

export async function deletePost(postId: string): Promise<void> {
  await deleteDoc(doc(db, 'posts', postId));
}

export async function togglePostReaction(
  postId: string,
  uid: string,
  chosen: ReactionType,
  post: Post
): Promise<void> {
  const existing = post.userReactions[uid];
  const nextReactions = { ...post.reactions };
  const nextUserReactions = { ...post.userReactions };

  if (existing === chosen) {
    nextReactions[existing] = Math.max(0, (nextReactions[existing] || 1) - 1);
    delete nextUserReactions[uid];
  } else {
    if (existing) {
      nextReactions[existing] = Math.max(0, (nextReactions[existing] || 1) - 1);
    }
    nextReactions[chosen] = (nextReactions[chosen] || 0) + 1;
    nextUserReactions[uid] = chosen;
  }

  await updateDoc(doc(db, 'posts', postId), {
    reactions: nextReactions,
    userReactions: nextUserReactions,
  });
}

export async function addPostComment(
  postId: string,
  profile: UserProfileDoc,
  content: string,
  existingComments: CommentItem[],
  parentId?: string | null
): Promise<void> {
  const newComment: CommentItem = {
    id: `c_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    authorId: profile.uid,
    authorName: profile.displayName,
    authorAvatar: profile.avatar || '/images/app_icon.webp',
    content,
    createdAt: Date.now(),
    parentId: parentId || null,
  };

  await updateDoc(doc(db, 'posts', postId), {
    comments: [...existingComments, newComment],
  });
}

export function subscribeStories(callback: (stories: Story[]) => void): Unsubscribe {
  const q = query(collection(db, 'stories'), orderBy('createdAt', 'desc'), limit(20));
  return onSnapshot(
    q,
    (snapshot) => {
      const cutoff = Date.now() - 24 * 60 * 60 * 1000;
      const stories: Story[] = [];
      snapshot.forEach((docSnap) => {
        const d = docSnap.data();
        if (d.createdAt && d.createdAt > cutoff) {
          stories.push({
            id: docSnap.id,
            authorId: d.authorId,
            authorName: d.authorName,
            authorAvatar: d.authorAvatar || '/images/app_icon.webp',
            imageWebP: d.imageWebP,
            caption: d.caption || '',
            createdAt: d.createdAt,
          });
        }
      });
      callback(stories);
    },
    (err) => console.warn('Stories subscription error:', err)
  );
}

export async function createStory(
  profile: UserProfileDoc,
  imageWebP: string,
  caption = ''
): Promise<string> {
  const docRef = await addDoc(collection(db, 'stories'), {
    authorId: profile.uid,
    authorName: profile.displayName,
    authorAvatar: profile.avatar || '/images/app_icon.webp',
    imageWebP,
    caption,
    createdAt: Date.now(),
  });
  return docRef.id;
}
