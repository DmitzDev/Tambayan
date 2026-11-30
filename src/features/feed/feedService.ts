import {
  addDoc,
  arrayUnion,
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
  StoryReply,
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
          authorAvatar: d.authorAvatar || '/images/logo.webp',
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
    authorAvatar: profile.avatar || '/images/logo.webp',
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
    authorAvatar: profile.avatar || '/images/logo.webp',
    content,
    createdAt: Date.now(),
    parentId: parentId || null,
  };

  await updateDoc(doc(db, 'posts', postId), {
    comments: [...existingComments, newComment],
  });
}

export function subscribeStories(callback: (stories: Story[]) => void): Unsubscribe {
  const q = query(collection(db, 'stories'), orderBy('createdAt', 'desc'), limit(40));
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
            authorId: d.authorId || '',
            authorName: d.authorName || 'Tambayan Member',
            authorAvatar: d.authorAvatar || '/images/logo.webp',
            type: d.type || (d.imageWebP ? 'photo' : 'text'),
            imageWebP: d.imageWebP || null,
            caption: d.caption || '',
            bgColor: d.bgColor || '#1B4FD8',
            viewedBy: d.viewedBy || [],
            reactions: d.reactions || {},
            replies: d.replies || [],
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
  payload: {
    type: 'photo' | 'text';
    imageWebP?: string | null;
    caption?: string;
    bgColor?: string;
  }
): Promise<string> {
  const docRef = await addDoc(collection(db, 'stories'), {
    authorId: profile.uid,
    authorName: profile.displayName,
    authorAvatar: profile.avatar || '/images/logo.webp',
    type: payload.type,
    imageWebP: payload.imageWebP || null,
    caption: (payload.caption || '').trim(),
    bgColor: payload.bgColor || '#1B4FD8',
    viewedBy: [profile.uid],
    reactions: {},
    replies: [],
    createdAt: Date.now(),
  });
  return docRef.id;
}

export async function markStoryViewed(storyId: string, uid: string): Promise<void> {
  await updateDoc(doc(db, 'stories', storyId), {
    viewedBy: arrayUnion(uid),
  });
}

export async function reactToStory(
  storyId: string,
  uid: string,
  emoji: string,
  currentReactions: Record<string, string>
): Promise<void> {
  const next = { ...currentReactions };
  if (next[uid] === emoji) {
    delete next[uid];
  } else {
    next[uid] = emoji;
  }
  await updateDoc(doc(db, 'stories', storyId), {
    reactions: next,
  });
}

export async function replyToStory(
  storyId: string,
  profile: UserProfileDoc,
  text: string,
  existingReplies: StoryReply[]
): Promise<void> {
  const newReply: StoryReply = {
    id: `sr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    authorId: profile.uid,
    authorName: profile.displayName,
    authorAvatar: profile.avatar || '/images/logo.webp',
    text: text.trim(),
    createdAt: Date.now(),
  };
  await updateDoc(doc(db, 'stories', storyId), {
    replies: [...existingReplies, newReply],
  });
}

export async function deleteStory(storyId: string): Promise<void> {
  await deleteDoc(doc(db, 'stories', storyId));
}
