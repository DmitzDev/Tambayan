import React, { useState } from 'react';
import { Bell, CheckCheck, MessageSquare } from 'lucide-react';
import { NotificationItem } from '../../shared/types';
import { EmptyState } from '../../shared/components/EmptyState';

interface NotificationsViewProps {
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  onOpenFeed: () => void;
}

export const NotificationsView: React.FC<NotificationsViewProps> = ({
  notifications,
  onMarkAllRead,
  onOpenFeed,
}) => {
  const [filter, setFilter] = useState<'all' | 'mentions'>('all');

  const visible =
    filter === 'mentions'
      ? notifications.filter((n) => n.type === 'mention')
      : notifications;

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
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            type="button"
            className={`chip ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All Activity ({notifications.length})
          </button>
          <button
            type="button"
            className={`chip ${filter === 'mentions' ? 'active' : ''}`}
            onClick={() => setFilter('mentions')}
          >
            @ Mentions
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
          title="You're all caught up"
          description="Real-time replies, mentions, and new community posts will show up here as they happen."
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {visible.map((item) => (
            <div key={item.id} className={`notif-card ${!item.read ? 'unread' : ''}`}>
              <img src={item.authorAvatar} alt={item.authorName} className="avatar-md" />
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                  <span style={{ fontSize: '14px' }}>
                    <strong>{item.authorName}</strong>{' '}
                    {item.type === 'mention'
                      ? 'mentioned someone in a post'
                      : item.type === 'comment'
                      ? 'commented on a post'
                      : 'shared a new post'}
                  </span>
                  <span style={{ fontSize: '11px', color: 'var(--ink-muted)', whiteSpace: 'nowrap' }}>
                    {item.timeAgo}
                  </span>
                </div>
                <p style={{ fontSize: '13px', color: 'var(--ink-secondary)' }}>"{item.content}"</p>
                <div>
                  <button type="button" className="btn btn-teal btn-sm" onClick={onOpenFeed}>
                    <MessageSquare size={12} /> View in Feed
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
