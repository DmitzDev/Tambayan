import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Pause,
  Play,
  Plus,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import { Story, UserProfileDoc } from '../../shared/types';
import { formatRelativeTime } from '../../shared/utils/timeUtils';
import {
  deleteStory,
  markStoryViewed,
  reactToStory,
  replyToStory,
} from './feedService';
import { sendUserNotification } from '../notifications/notificationsService';
import { CreateStoryModal } from './CreateStoryModal';

interface StoriesBarProps {
  stories: Story[];
  profile: UserProfileDoc | null;
  onOpenAuth: () => void;
}

interface AuthorStoryGroup {
  authorId: string;
  authorName: string;
  authorAvatar: string;
  items: Story[]; // chronological oldest -> newest
  latestAt: number;
  hasUnseen: boolean;
}

const QUICK_REACTIONS = ['👍', '❤️', '😆', '😮', '😢'];

export const StoriesBar: React.FC<StoriesBarProps> = ({
  stories,
  profile,
  onOpenAuth,
}) => {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [activeGroupIdx, setActiveGroupIdx] = useState<number | null>(null);
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [replyFeedback, setReplyFeedback] = useState<string | null>(null);
  const [showInsights, setShowInsights] = useState(false);

  // Group 24h stories by author (Facebook style)
  const storyGroups = useMemo<AuthorStoryGroup[]>(() => {
    const map = new Map<string, AuthorStoryGroup>();

    // Sort oldest -> newest so slides play in chronological order
    const sorted = [...stories].sort((a, b) => a.createdAt - b.createdAt);
    sorted.forEach((story) => {
      const existing = map.get(story.authorId);
      const isUnseen = !!profile && !story.viewedBy.includes(profile.uid);
      if (existing) {
        existing.items.push(story);
        existing.latestAt = Math.max(existing.latestAt, story.createdAt);
        if (isUnseen) existing.hasUnseen = true;
      } else {
        map.set(story.authorId, {
          authorId: story.authorId,
          authorName: story.authorName,
          authorAvatar: story.authorAvatar,
          items: [story],
          latestAt: story.createdAt,
          hasUnseen: isUnseen,
        });
      }
    });

    // Current user's story first, then unseen stories, then most recent
    return Array.from(map.values()).sort((a, b) => {
      if (profile && a.authorId === profile.uid) return -1;
      if (profile && b.authorId === profile.uid) return 1;
      if (a.hasUnseen !== b.hasUnseen) return a.hasUnseen ? -1 : 1;
      return b.latestAt - a.latestAt;
    });
  }, [stories, profile]);

  const activeGroup = activeGroupIdx !== null ? storyGroups[activeGroupIdx] || null : null;
  const activeStory = activeGroup ? activeGroup.items[activeSlideIdx] || null : null;

  const closeViewer = useCallback(() => {
    setActiveGroupIdx(null);
    setActiveSlideIdx(0);
    setProgress(0);
    setIsPaused(false);
    setShowInsights(false);
    setReplyText('');
    setReplyFeedback(null);
  }, []);

  const goNext = useCallback(() => {
    if (activeGroupIdx === null || !activeGroup) return;
    if (activeSlideIdx < activeGroup.items.length - 1) {
      setActiveSlideIdx((prev) => prev + 1);
      setProgress(0);
    } else if (activeGroupIdx < storyGroups.length - 1) {
      setActiveGroupIdx((prev) => (prev !== null ? prev + 1 : null));
      setActiveSlideIdx(0);
      setProgress(0);
    } else {
      closeViewer();
    }
  }, [activeGroupIdx, activeGroup, activeSlideIdx, storyGroups.length, closeViewer]);

  const goPrev = useCallback(() => {
    if (activeGroupIdx === null) return;
    if (activeSlideIdx > 0) {
      setActiveSlideIdx((prev) => prev - 1);
      setProgress(0);
    } else if (activeGroupIdx > 0) {
      const prevGroup = storyGroups[activeGroupIdx - 1];
      setActiveGroupIdx(activeGroupIdx - 1);
      setActiveSlideIdx(Math.max(0, prevGroup.items.length - 1));
      setProgress(0);
    }
  }, [activeGroupIdx, activeSlideIdx, storyGroups]);

  // Mark story viewed in Firestore
  useEffect(() => {
    if (!activeStory || !profile) return;
    if (!activeStory.viewedBy.includes(profile.uid)) {
      markStoryViewed(activeStory.id, profile.uid).catch(() => {});
    }
  }, [activeStory, profile]);

  // Auto-advance timer (pauses when typing, viewing insights, or manually paused)
  useEffect(() => {
    if (!activeStory || isPaused || showInsights || replyText.trim().length > 0) return;

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          goNext();
          return 0;
        }
        return prev + 2; // 5s per slide
      });
    }, 100);

    return () => clearInterval(interval);
  }, [activeStory, isPaused, showInsights, replyText, goNext]);

  // Keyboard navigation
  useEffect(() => {
    if (!activeStory) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (document.activeElement?.tagName === 'INPUT') {
        if (e.key === 'Escape') closeViewer();
        return;
      }
      if (e.key === 'ArrowRight') goNext();
      else if (e.key === 'ArrowLeft') goPrev();
      else if (e.key === ' ') {
        e.preventDefault();
        setIsPaused((p) => !p);
      } else if (e.key === 'Escape') {
        closeViewer();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeStory, goNext, goPrev, closeViewer]);

  const openGroup = (groupIdx: number) => {
    const group = storyGroups[groupIdx];
    // Start at first unseen slide if available, otherwise slide 0
    const firstUnseen = profile
      ? group.items.findIndex((s) => !s.viewedBy.includes(profile.uid))
      : 0;
    setActiveGroupIdx(groupIdx);
    setActiveSlideIdx(firstUnseen >= 0 ? firstUnseen : 0);
    setProgress(0);
    setIsPaused(false);
    setShowInsights(false);
  };

  const handleReact = async (emoji: string) => {
    if (!activeStory) return;
    if (!profile) {
      closeViewer();
      onOpenAuth();
      return;
    }
    const isRemoving = activeStory.reactions[profile.uid] === emoji;
    await reactToStory(activeStory.id, profile.uid, emoji, activeStory.reactions);
    if (!isRemoving) {
      sendUserNotification(activeStory.authorId, profile, {
        type: 'story_reaction',
        message: `reacted ${emoji} to your story`,
        snippet: activeStory.caption || undefined,
      }).catch(() => {});
    }
  };

  const handleReplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeStory || !replyText.trim()) return;
    if (!profile) {
      closeViewer();
      onOpenAuth();
      return;
    }
    const outgoing = replyText.trim();
    setReplyText('');
    await replyToStory(activeStory.id, profile, outgoing, activeStory.replies);
    sendUserNotification(activeStory.authorId, profile, {
      type: 'story_reply',
      message: 'replied to your story',
      snippet: outgoing,
    }).catch(() => {});
    setReplyFeedback('Reply sent!');
    setTimeout(() => setReplyFeedback(null), 2000);
  };

  const handleDeleteCurrent = async () => {
    if (!activeStory) return;
    const idToDelete = activeStory.id;
    closeViewer();
    await deleteStory(idToDelete);
  };

  const isOwner = !!profile && !!activeStory && activeStory.authorId === profile.uid;
  const myReaction = profile && activeStory ? activeStory.reactions[profile.uid] : undefined;

  return (
    <div>
      {/* Horizontal Stories Strip */}
      <div className="stories-row">
        <button
          type="button"
          className="story-tile"
          onClick={() => (profile ? setIsCreateOpen(true) : onOpenAuth())}
        >
          <img
            src={profile?.avatar || '/images/logo.webp'}
            alt="Create Story"
            className="story-create-img"
          />
          <div className="story-create-plus">
            <Plus size={16} strokeWidth={3} />
          </div>
          <div className="story-create-label">Add Story</div>
        </button>

        {storyGroups.map((group, idx) => {
          const latest = group.items[group.items.length - 1];
          return (
            <button
              key={group.authorId}
              type="button"
              className="story-tile"
              onClick={() => openGroup(idx)}
              style={{ textAlign: 'left' }}
            >
              {latest.type === 'photo' && latest.imageWebP ? (
                <img src={latest.imageWebP} alt={group.authorName} className="story-img" />
              ) : (
                <div
                  className="story-text-thumb"
                  style={{ background: latest.bgColor || '#1B4FD8' }}
                >
                  {latest.caption}
                </div>
              )}
              <div className="story-scrim" />
              <div className={`story-ring ${group.hasUnseen ? '' : 'seen'}`}>
                <img src={group.authorAvatar} alt={group.authorName} />
              </div>
              {group.items.length > 1 && (
                <span className="story-count-badge">{group.items.length}</span>
              )}
              <span className="story-author">
                {profile && group.authorId === profile.uid ? 'Your Story' : group.authorName}
              </span>
            </button>
          );
        })}
      </div>

      {/* Create Story Modal */}
      {profile && (
        <CreateStoryModal
          isOpen={isCreateOpen}
          onClose={() => setIsCreateOpen(false)}
          profile={profile}
        />
      )}

      {/* Fullscreen Facebook-Style Story Viewer */}
      {activeGroup && activeStory && (
        <div
          className="modal-backdrop"
          style={{ background: 'rgba(13, 17, 23, 0.92)' }}
          onClick={closeViewer}
        >
          <div className="story-viewer-box" onClick={(e) => e.stopPropagation()}>
            {/* Multi-segment progress bars */}
            <div className="story-segments">
              {activeGroup.items.map((item, idx) => (
                <div key={item.id} className="story-segment-track">
                  <div
                    className="story-segment-fill"
                    style={{
                      width:
                        idx < activeSlideIdx
                          ? '100%'
                          : idx === activeSlideIdx
                          ? `${progress}%`
                          : '0%',
                    }}
                  />
                </div>
              ))}
            </div>

            {/* Header */}
            <div className="story-viewer-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                <img
                  src={activeStory.authorAvatar}
                  alt={activeStory.authorName}
                  className="avatar-sm"
                  style={{ border: '2px solid #FFFFFF' }}
                />
                <div style={{ minWidth: 0 }}>
                  <div
                    style={{
                      color: '#FFFFFF',
                      fontSize: '13px',
                      fontWeight: 700,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {activeStory.authorName}
                  </div>
                  <div style={{ color: 'rgba(255,255,255,0.75)', fontSize: '11px' }}>
                    {formatRelativeTime(activeStory.createdAt)}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <button
                  type="button"
                  className="story-viewer-btn"
                  onClick={() => setIsPaused((p) => !p)}
                  title={isPaused ? 'Play' : 'Pause'}
                  aria-label={isPaused ? 'Play story' : 'Pause story'}
                >
                  {isPaused ? <Play size={15} /> : <Pause size={15} />}
                </button>

                {isOwner && (
                  <button
                    type="button"
                    className="story-viewer-btn"
                    onClick={handleDeleteCurrent}
                    title="Delete story"
                    aria-label="Delete story"
                  >
                    <Trash2 size={15} />
                  </button>
                )}

                <button
                  type="button"
                  className="story-viewer-btn"
                  onClick={closeViewer}
                  title="Close"
                  aria-label="Close story viewer"
                >
                  <X size={17} />
                </button>
              </div>
            </div>

            {/* Story Slide Content */}
            {activeStory.type === 'photo' && activeStory.imageWebP ? (
              <img src={activeStory.imageWebP} alt="Story" className="story-img" />
            ) : (
              <div
                style={{
                  flex: 1,
                  background: activeStory.bgColor || '#1B4FD8',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '64px 28px 130px',
                  textAlign: 'center',
                  color: '#FFFFFF',
                  fontSize: '24px',
                  fontWeight: 800,
                  fontFamily: 'var(--font-display)',
                  lineHeight: 1.35,
                  wordBreak: 'break-word',
                }}
              >
                {activeStory.caption}
              </div>
            )}

            {/* Left / Right Nav Arrows */}
            {(activeSlideIdx > 0 || (activeGroupIdx !== null && activeGroupIdx > 0)) && (
              <button
                type="button"
                className="story-viewer-btn"
                onClick={goPrev}
                style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', zIndex: 20 }}
                aria-label="Previous story"
              >
                <ChevronLeft size={20} />
              </button>
            )}

            <button
              type="button"
              className="story-viewer-btn"
              onClick={goNext}
              style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', zIndex: 20 }}
              aria-label="Next story"
            >
              <ChevronRight size={20} />
            </button>

            {/* Footer: Caption, Reactions, Reply OR Owner Insights */}
            <div className="story-viewer-footer">
              {activeStory.type === 'photo' && activeStory.caption && (
                <div className="story-caption-box">{activeStory.caption}</div>
              )}

              {replyFeedback && (
                <div style={{ textAlign: 'center', fontSize: '12px', fontWeight: 700, color: '#93B8FF' }}>
                  {replyFeedback}
                </div>
              )}

              {isOwner ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <button
                    type="button"
                    className="btn btn-sm"
                    style={{
                      background: 'rgba(255,255,255,0.16)',
                      color: '#FFFFFF',
                      alignSelf: 'center',
                    }}
                    onClick={() => setShowInsights((prev) => !prev)}
                  >
                    <Eye size={14} />
                    <span>
                      {activeStory.viewedBy.length}{' '}
                      {activeStory.viewedBy.length === 1 ? 'view' : 'views'} •{' '}
                      {Object.keys(activeStory.reactions).length} reactions •{' '}
                      {activeStory.replies.length} replies
                    </span>
                  </button>

                  {showInsights && (
                    <div
                      style={{
                        background: 'var(--surface)',
                        color: 'var(--ink)',
                        borderRadius: 'var(--radius-md)',
                        padding: '12px',
                        maxHeight: '180px',
                        overflowY: 'auto',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '8px',
                      }}
                    >
                      <strong style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>
                        Story Activity
                      </strong>
                      {Object.keys(activeStory.reactions).length > 0 && (
                        <div style={{ fontSize: '14px', display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                          {Object.values(activeStory.reactions).map((emoji, i) => (
                            <span key={i}>{emoji}</span>
                          ))}
                        </div>
                      )}
                      {activeStory.replies.length === 0 ? (
                        <p style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>
                          No replies yet.
                        </p>
                      ) : (
                        activeStory.replies.map((r) => (
                          <div key={r.id} style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                            <img src={r.authorAvatar} alt={r.authorName} className="avatar-sm" style={{ width: '24px', height: '24px' }} />
                            <div style={{ fontSize: '12px' }}>
                              <strong>{r.authorName}</strong>{' '}
                              <span style={{ color: 'var(--ink-secondary)' }}>{r.text}</span>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <div className="story-reaction-strip">
                    {QUICK_REACTIONS.map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        className={`story-react-btn ${myReaction === emoji ? 'active' : ''}`}
                        onClick={() => handleReact(emoji)}
                        title={`React ${emoji}`}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>

                  <form
                    onSubmit={handleReplySubmit}
                    style={{ display: 'flex', gap: '8px', alignItems: 'center' }}
                  >
                    <input
                      type="text"
                      className="story-reply-input"
                      placeholder={`Reply to ${activeStory.authorName.split(' ')[0]}...`}
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                    />
                    <button
                      type="submit"
                      className="icon-btn"
                      style={{
                        background: 'var(--coral)',
                        color: '#FFFFFF',
                        width: '36px',
                        height: '36px',
                        flexShrink: 0,
                      }}
                      disabled={!replyText.trim()}
                      aria-label="Send reply"
                    >
                      <Send size={15} />
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
