export type NavTab =
  | 'feed'
  | 'explore'
  | 'hangouts'
  | 'notifications'
  | 'profile'
  | 'saved';

export type ReactionType = 'like' | 'love' | 'haha' | 'wow' | 'sad' | 'angry';

export type PostPrivacy = 'Public' | 'Friends' | 'Only me';

export interface UserProfileDoc {
  uid: string;
  email: string;
  displayName: string;
  handle: string;
  avatar: string;
  coverImage: string;
  bio: string;
  location: string;
  savedPostIds: string[];
  joinedCommunityIds: string[];
  connectedUserIds: string[];
  createdAt: number;
}

export interface CommentItem {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  content: string;
  createdAt: number;
  parentId?: string | null;
}

export interface Post {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  content: string;
  imageWebP?: string | null;
  privacy: PostPrivacy;
  tags: string[];
  createdAt: number;
  reactions: Record<ReactionType, number>;
  userReactions: Record<string, ReactionType>;
  comments: CommentItem[];
}

export interface Story {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  imageWebP: string;
  caption?: string;
  createdAt: number;
}

export interface Community {
  id: string;
  name: string;
  description: string;
  tag: string;
  bannerWebP: string;
  creatorId: string;
  memberIds: string[];
  createdAt: number;
}

export interface HangoutRoom {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  bannerWebP: string;
  hostId: string;
  hostName: string;
  participantIds: string[];
  createdAt: number;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  text: string;
  createdAt: number;
}

export interface NotificationItem {
  id: string;
  type: 'mention' | 'comment' | 'post';
  authorName: string;
  authorAvatar: string;
  timeAgo: string;
  content: string;
  previewImage?: string;
  read: boolean;
}
