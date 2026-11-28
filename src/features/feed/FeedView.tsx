import React, { useMemo, useState } from 'react';
import { Clock, Flame, Newspaper, X } from 'lucide-react';
import {
  Post,
  PostPrivacy,
  ReactionType,
  Story,
  UserProfileDoc,
} from '../../shared/types';
import { EmptyState } from '../../shared/components/EmptyState';
import { StoriesBar } from './StoriesBar';
import { PostComposer } from './PostComposer';
import { PostCard } from './PostCard';

interface FeedViewProps {
  posts: Post[];
  stories: Story[];
  profile: UserProfileDoc | null;
  selectedTag: string | null;
  onSelectTag: (tag: string | null) => void;
  onCreatePost: (
    content: string,
    imageWebP?: string | null,
    privacy?: PostPrivacy,
    tags?: string[]
  ) => Promise<void>;
  onToggleReaction: (postId: string, type: ReactionType, post: Post) => void;
  onAddComment: (postId: string, text: string, parentId?: string | null) => void;
  onToggleSavePost: (postId: string) => void;
  onDeletePost: (postId: string) => void;
  onOpenAuth: () => void;
}

export const FeedView: React.FC<FeedViewProps> = ({
  posts,
  stories,
  profile,
  selectedTag,
  onSelectTag,
  onCreatePost,
  onToggleReaction,
  onAddComment,
  onToggleSavePost,
  onDeletePost,
  onOpenAuth,
}) => {
  const [sortBy, setSortBy] = useState<'latest' | 'top'>('latest');
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);

  const visiblePosts = useMemo(() => {
    const filtered = selectedTag
      ? posts.filter((p) =>
          p.tags.some((t) => t.toLowerCase() === selectedTag.toLowerCase())
        )
      : posts;

    return [...filtered].sort((a, b) => {
      if (sortBy === 'top') {
        const scoreA =
          Object.values(a.reactions).reduce((acc, v) => acc + v, 0) +
          a.comments.length * 2;
        const scoreB =
          Object.values(b.reactions).reduce((acc, v) => acc + v, 0) +
          b.comments.length * 2;
        return scoreB - scoreA;
      }
      return b.createdAt - a.createdAt;
    });
  }, [posts, selectedTag, sortBy]);

  return (
    <div className="center-col">
      <StoriesBar stories={stories} profile={profile} onOpenAuth={onOpenAuth} />

      {selectedTag && (
        <div
          className="card"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderColor: 'var(--coral)',
            background: 'var(--coral-tint)',
            padding: '10px 16px',
          }}
        >
          <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--coral)' }}>
            Showing posts tagged #{selectedTag}
          </span>
          <button
            type="button"
            onClick={() => onSelectTag(null)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '12px',
              fontWeight: 700,
              color: 'var(--coral)',
            }}
          >
            <X size={15} /> Clear filter
          </button>
        </div>
      )}

      <PostComposer
        profile={profile}
        onCreatePost={onCreatePost}
        onOpenAuth={onOpenAuth}
      />

      {visiblePosts.length > 0 && (
        <div className="feed-toolbar">
          <span className="feed-toolbar-title">
            News Feed ({visiblePosts.length})
          </span>
          <div style={{ display: 'flex', gap: '6px' }}>
            <button
              type="button"
              className={`chip ${sortBy === 'latest' ? 'active' : ''}`}
              onClick={() => setSortBy('latest')}
            >
              <Clock size={13} /> Latest
            </button>
            <button
              type="button"
              className={`chip ${sortBy === 'top' ? 'active' : ''}`}
              onClick={() => setSortBy('top')}
            >
              <Flame size={13} /> Top
            </button>
          </div>
        </div>
      )}

      {visiblePosts.length === 0 ? (
        <EmptyState
          icon={<Newspaper size={22} />}
          title={selectedTag ? `No posts for #${selectedTag}` : 'Your News Feed is empty'}
          description="Be the first to share an update, upload a photo, or start a conversation with the community."
          action={
            !profile ? (
              <button type="button" className="btn btn-coral btn-sm" onClick={onOpenAuth}>
                Sign In to Post
              </button>
            ) : undefined
          }
        />
      ) : (
        visiblePosts.map((post) => (
          <PostCard
            key={post.id}
            post={post}
            profile={profile}
            isSaved={!!profile?.savedPostIds.includes(post.id)}
            onToggleReaction={onToggleReaction}
            onAddComment={onAddComment}
            onToggleSave={onToggleSavePost}
            onDeletePost={onDeletePost}
            onSelectTag={(tag) => onSelectTag(tag)}
            onOpenImage={setLightboxSrc}
            onOpenAuth={onOpenAuth}
          />
        ))
      )}

      {lightboxSrc && (
        <div
          className="modal-backdrop"
          style={{ background: 'rgba(17, 19, 21, 0.9)' }}
          onClick={() => setLightboxSrc(null)}
        >
          <div style={{ position: 'relative', maxWidth: '90vw', maxHeight: '88vh' }} onClick={(e) => e.stopPropagation()}>
            <img
              src={lightboxSrc}
              alt="Full view"
              style={{
                maxWidth: '90vw',
                maxHeight: '88vh',
                borderRadius: 'var(--radius-md)',
                objectFit: 'contain',
              }}
            />
            <button
              type="button"
              onClick={() => setLightboxSrc(null)}
              style={{
                position: 'absolute',
                top: '-14px',
                right: '-14px',
                width: '34px',
                height: '34px',
                borderRadius: '50%',
                background: 'var(--coral)',
                color: '#FFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
              aria-label="Close image preview"
            >
              <X size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
