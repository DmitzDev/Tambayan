import React, { useState } from 'react';
import {
  Bookmark,
  Check,
  Globe,
  Lock,
  MessageCircle,
  Share2,
  Trash2,
  Users,
} from 'lucide-react';
import { Post, ReactionType, UserProfileDoc } from '../../shared/types';
import { formatRelativeTime } from '../../shared/utils/timeUtils';
import { ReactionsBar } from './ReactionsBar';
import { CommentThread } from './CommentThread';

interface PostCardProps {
  post: Post;
  profile: UserProfileDoc | null;
  isSaved: boolean;
  onToggleReaction: (postId: string, type: ReactionType, post: Post) => void;
  onAddComment: (postId: string, text: string, parentId?: string | null) => void;
  onToggleSave: (postId: string) => void;
  onDeletePost: (postId: string) => void;
  onSelectTag: (tag: string) => void;
  onOpenImage: (src: string) => void;
  onOpenAuth: () => void;
}

export const PostCard: React.FC<PostCardProps> = ({
  post,
  profile,
  isSaved,
  onToggleReaction,
  onAddComment,
  onToggleSave,
  onDeletePost,
  onSelectTag,
  onOpenImage,
  onOpenAuth,
}) => {
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const userReaction = profile ? post.userReactions[profile.uid] : undefined;
  const isOwner = !!profile && profile.uid === post.authorId;

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <article className="card post-card">
      <div className="post-header">
        <div className="post-author">
          <img src={post.authorAvatar} alt={post.authorName} className="avatar-md" />
          <div>
            <span className="post-author-name">{post.authorName}</span>
            <span className="post-meta">
              {formatRelativeTime(post.createdAt)} •
              {post.privacy === 'Public' ? (
                <Globe size={11} />
              ) : post.privacy === 'Friends' ? (
                <Users size={11} />
              ) : (
                <Lock size={11} />
              )}
              {post.privacy}
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '4px' }}>
          <button
            type="button"
            className={`post-icon-btn ${isSaved ? 'active' : ''}`}
            onClick={() => (profile ? onToggleSave(post.id) : onOpenAuth())}
            title={isSaved ? 'Remove bookmark' : 'Save post'}
            aria-label="Save post"
          >
            <Bookmark size={16} fill={isSaved ? 'currentColor' : 'none'} />
          </button>

          {isOwner && (
            <button
              type="button"
              className="post-icon-btn"
              onClick={() => onDeletePost(post.id)}
              title="Delete post"
              aria-label="Delete post"
            >
              <Trash2 size={16} />
            </button>
          )}
        </div>
      </div>

      {post.content && <p className="post-content">{post.content}</p>}

      {post.imageWebP && (
        <div className="post-media" onClick={() => onOpenImage(post.imageWebP!)}>
          <img src={post.imageWebP} alt="Post attachment" loading="lazy" />
        </div>
      )}

      {post.tags.length > 0 && (
        <div className="post-tags">
          {post.tags.map((tag) => (
            <button
              key={tag}
              type="button"
              className="tag-pill"
              onClick={() => onSelectTag(tag)}
            >
              #{tag}
            </button>
          ))}
        </div>
      )}

      <div className="post-actions">
        <ReactionsBar
          currentReaction={userReaction}
          reactions={post.reactions}
          onSelectReaction={(type) => {
            if (!profile) {
              onOpenAuth();
              return;
            }
            onToggleReaction(post.id, type, post);
          }}
        />

        <button
          type="button"
          className={`post-action-btn ${commentsOpen ? 'active' : ''}`}
          onClick={() => setCommentsOpen((prev) => !prev)}
        >
          <MessageCircle size={17} />
          <span>{post.comments.length} Comments</span>
        </button>

        <button type="button" className="post-action-btn" onClick={handleShare}>
          {copied ? (
            <>
              <Check size={17} color="var(--teal-ink)" />
              <span style={{ color: 'var(--teal-ink)' }}>Copied</span>
            </>
          ) : (
            <>
              <Share2 size={17} />
              <span>Share</span>
            </>
          )}
        </button>
      </div>

      {commentsOpen && (
        <CommentThread
          comments={post.comments}
          postId={post.id}
          profile={profile}
          onAddComment={onAddComment}
          onOpenAuth={onOpenAuth}
        />
      )}
    </article>
  );
};
