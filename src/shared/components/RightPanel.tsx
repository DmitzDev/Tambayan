import React, { useMemo } from 'react';
import { Flame, TrendingUp, Check } from 'lucide-react';
import { HangoutRoom, Post } from '../types';

interface RightPanelProps {
  posts: Post[];
  hangouts: HangoutRoom[];
  currentUid?: string;
  onToggleJoinHangout: (room: HangoutRoom) => void;
  selectedTag: string | null;
  onSelectTag: (tag: string | null) => void;
  onOpenHangoutsTab: () => void;
}

export const RightPanel: React.FC<RightPanelProps> = ({
  posts,
  hangouts,
  currentUid,
  onToggleJoinHangout,
  selectedTag,
  onSelectTag,
  onOpenHangoutsTab,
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
                    src={room.bannerWebP || '/images/hangout_daily.webp'}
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
