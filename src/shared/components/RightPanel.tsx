import React, { useMemo } from 'react';
import { Flame, TrendingUp, Check } from 'lucide-react';
import { HangoutRoom, Post, UserProfileDoc } from '../types';

interface RightPanelProps {
  profile: UserProfileDoc | null;
  postsCount: number;
  posts: Post[];
  hangouts: HangoutRoom[];
  currentUid?: string;
  onToggleJoinHangout: (room: HangoutRoom) => void;
  selectedTag: string | null;
  onSelectTag: (tag: string | null) => void;
  onOpenHangoutsTab: () => void;
  onOpenProfile: () => void;
  onOpenAuth: () => void;
}

export const RightPanel: React.FC<RightPanelProps> = ({
  profile,
  postsCount,
  posts,
  hangouts,
  currentUid,
  onToggleJoinHangout,
  selectedTag,
  onSelectTag,
  onOpenHangoutsTab,
  onOpenProfile,
  onOpenAuth,
}) => {
  // Compute real trending tags from live Firestore posts (zero mock data)
  const trendingTags = useMemo(() => {
    const counts: Record<string, number> = {};
    posts.forEach((post) => {
      (post.tags || []).forEach((rawTag) => {
        const clean = rawTag.trim();
        if (!clean) return;
        counts[clean] = (counts[clean] || 0) + 1;
      });
    });

    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([tag, count]) => ({ tag, count }));
  }, [posts]);

  return (
    <aside className="right-col">
      {/* User Profile Summary Card (Top of Right Panel) */}
      <div className="card sidebar-user-card">
        <button
          type="button"
          onClick={() => (profile ? onOpenProfile() : onOpenAuth())}
          style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}
        >
          <img
            src={profile?.avatar || '/images/logo.webp'}
            alt={profile?.displayName || 'Guest'}
            className="avatar-lg"
          />
          <div>
            <h4 style={{ fontSize: '16px' }}>{profile?.displayName || 'Guest Visitor'}</h4>
            <span style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>
              {profile ? profile.handle : 'Sign in to join Tambayan'}
            </span>
          </div>
        </button>

        {profile?.location && (
          <p style={{ fontSize: '12px', color: 'var(--ink-secondary)' }}>
            {profile.location}
          </p>
        )}

        {profile ? (
          <div className="stats-row">
            <div className="stat-cell">
              <span className="stat-val">{postsCount}</span>
              <span className="stat-lbl">Posts</span>
            </div>
            <div className="stat-cell">
              <span className="stat-val">{profile.connectedUserIds.length}</span>
              <span className="stat-lbl">Connections</span>
            </div>
            <div className="stat-cell">
              <span className="stat-val">{profile.joinedCommunityIds.length}</span>
              <span className="stat-lbl">Groups</span>
            </div>
          </div>
        ) : (
          <button
            type="button"
            className="btn btn-coral btn-sm btn-full"
            onClick={onOpenAuth}
          >
            Sign In / Join
          </button>
        )}
      </div>

      {/* Live Hangouts Widget */}
      <div className="card">
        <div className="widget-header">
          <span className="widget-title">
            <Flame size={17} color="var(--coral)" />
            <span>Live Hangouts</span>
          </span>
          <button
            type="button"
            onClick={onOpenHangoutsTab}
            style={{ fontSize: '12px', fontWeight: 700, color: 'var(--teal-ink)' }}
          >
            View all
          </button>
        </div>

        {hangouts.length === 0 ? (
          <p style={{ fontSize: '13px', color: 'var(--ink-muted)', lineHeight: 1.5 }}>
            No active hangout rooms yet. Start one from the Hangouts tab!
          </p>
        ) : (
          <div className="widget-list">
            {hangouts.slice(0, 4).map((room) => {
              const isJoined = !!currentUid && room.participantIds.includes(currentUid);
              return (
                <div
                  key={room.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '8px',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--surface-subtle)',
                  }}
                >
                  <img
                    src={room.bannerWebP || '/images/logo.webp'}
                    alt={room.title}
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: 'var(--radius-sm)',
                      objectFit: 'cover',
                      flexShrink: 0,
                    }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: '13px',
                        fontWeight: 700,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {room.title}
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '5px',
                        fontSize: '11px',
                        color: 'var(--coral)',
                        fontWeight: 700,
                        marginTop: '2px',
                      }}
                    >
                      <span className="live-dot" />
                      <span>{room.participantIds.length} active</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className={`btn btn-sm ${isJoined ? 'btn-teal-outline' : 'btn-teal'}`}
                    onClick={() => onToggleJoinHangout(room)}
                  >
                    {isJoined ? (
                      <>
                        <Check size={12} /> In
                      </>
                    ) : (
                      'Join'
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Dynamic Trending Tags Widget */}
      <div className="card">
        <div className="widget-header">
          <span className="widget-title">
            <TrendingUp size={17} color="var(--teal-ink)" />
            <span>Trending Tags</span>
          </span>
          {selectedTag && (
            <button
              type="button"
              onClick={() => onSelectTag(null)}
              style={{ fontSize: '12px', fontWeight: 700, color: 'var(--coral)' }}
            >
              Clear
            </button>
          )}
        </div>

        {trendingTags.length === 0 ? (
          <p style={{ fontSize: '13px', color: 'var(--ink-muted)', lineHeight: 1.5 }}>
            Add #hashtags to your posts and trending topics will appear here in real time.
          </p>
        ) : (
          <div className="widget-list">
            {trendingTags.map(({ tag, count }) => {
              const isSelected = selectedTag?.toLowerCase() === tag.toLowerCase();
              return (
                <button
                  key={tag}
                  type="button"
                  className={`trending-row ${isSelected ? 'active' : ''}`}
                  onClick={() => onSelectTag(isSelected ? null : tag)}
                >
                  <div>
                    <div
                      style={{
                        fontSize: '13px',
                        fontWeight: 700,
                        color: isSelected ? 'var(--coral)' : 'var(--ink)',
                      }}
                    >
                      #{tag}
                    </div>
                    <div style={{ fontSize: '11px', color: 'var(--ink-muted)' }}>
                      {count} {count === 1 ? 'post' : 'posts'}
                    </div>
                  </div>
                  <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--teal-ink)' }}>
                    Filter →
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
};
