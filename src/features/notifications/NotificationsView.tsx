import React, { useState } from 'react';
import { Bell, Check, CheckCheck, MessageSquare, User, UserPlus } from 'lucide-react';
import { NotificationItem, UserProfileDoc } from '../../shared/types';
import { formatRelativeTime } from '../../shared/utils/timeUtils';
import { EmptyState } from '../../shared/components/EmptyState';

interface NotificationsViewProps {
  notifications: NotificationItem[];
  profile: UserProfileDoc | null;
  onMarkAllRead: () => void;
  onMarkOneRead: (id: string) => void;
  onViewProfile: (uid: string) => void;
  onToggleConnect: (uid: string) => void;
  onOpenFeed: () => void;
  onOpenAuth: () => void;
}

export const NotificationsView: React.FC<NotificationsViewProps> = ({
  notifications,
  profile,
  onMarkAllRead,
  onMarkOneRead,
  onViewProfile,
  onToggleConnect,
  onOpenFeed,
  onOpenAuth,
}) => {
  const [filter, setFilter] = useState<'all' | 'connections' | 'interactions'>('all');

  if (!profile) {
    return (
      <EmptyState
        icon={<Bell size={22} />}
        title="Sign in to view your notifications"
        description="See real-time alerts when people connect with you, react to your posts, or reply to your stories."
        action={
          <button type="button" className="btn btn-coral btn-sm" onClick={onOpenAuth}>
            Sign In
          </button>
        }
      />
    );
  }

  const visible = notifications.filter((n) => {
    if (filter === 'connections') return n.type === 'connect';
    if (filter === 'interactions') return n.type !== 'connect';
    return true;
  });

  return (
    <div className="center-col">
      <div
        className="card"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`chip ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All ({notifications.length})
          </button>
          <button
            type="button"
            className={`chip ${filter === 'connections' ? 'active' : ''}`}
            onClick={() => setFilter('connections')}
          >
            Connections
          </button>
          <button
            type="button"
            className={`chip ${filter === 'interactions' ? 'active' : ''}`}
            onClick={() => setFilter('interactions')}
          >
            Reactions & Replies
          </button>
        </div>

        {notifications.some((n) => !n.read) && (
          <button
            type="button"
            onClick={onMarkAllRead}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              fontSize: '13px',
              fontWeight: 700,
              color: 'var(--coral)',
            }}
          >
            <CheckCheck size={16} /> Mark all read
          </button>
        )}
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={<Bell size={22} />}
          title="No notifications yet"
          description="When someone connects with you, reacts, or comments on your posts and stories, it will appear here in real time."
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {visible.map((item) => {
            const isConnectedBack = profile.connectedUserIds.includes(item.actorId);
            return (
              <div
                key={item.id}
                className={`notif-card ${!item.read ? 'unread' : ''}`}
                onClick={() => {
                  if (!item.read) onMarkOneRead(item.id);
                }}
              >
                <img src={item.actorAvatar} alt={item.actorName} className="avatar-md" />
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                    <span style={{ fontSize: '14px' }}>
                      <strong>{item.actorName}</strong> {item.message}
                    </span>
                    <span style={{ fontSize: '11px', color: 'var(--ink-muted)', whiteSpace: 'nowrap' }}>
                      {formatRelativeTime(item.createdAt)}
                    </span>
                  </div>

                  {item.snippet && (
                    <p style={{ fontSize: '13px', color: 'var(--ink-secondary)' }}>
                      "{item.snippet}"
                    </p>
                  )}

                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '2px' }}>
                    {item.type === 'connect' ? (
                      <>
                        <button
                          type="button"
                          className={`btn btn-sm ${isConnectedBack ? 'btn-teal-outline' : 'btn-coral'}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (!item.read) onMarkOneRead(item.id);
                            onToggleConnect(item.actorId);
                          }}
                        >
                          {isConnectedBack ? (
                            <>
                              <Check size={13} /> Connected
                            </>
                          ) : (
                            <>
                              <UserPlus size={13} /> Connect Back
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          className="btn btn-subtle btn-sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (!item.read) onMarkOneRead(item.id);
                            onViewProfile(item.actorId);
                          }}
                        >
                          <User size={13} /> View Profile
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-teal btn-sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (!item.read) onMarkOneRead(item.id);
                          onOpenFeed();
                        }}
                      >
                        <MessageSquare size={12} /> View in Feed
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
