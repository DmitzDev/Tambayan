import React from 'react';
import { Newspaper, Compass, Coffee, Bell, User, Bookmark } from 'lucide-react';
import { NavTab, UserProfileDoc } from '../types';

interface SidebarProps {
  currentTab: NavTab;
  setCurrentTab: (tab: NavTab) => void;
  profile: UserProfileDoc | null;
  postsCount: number;
  unreadCount: number;
  onOpenAuth: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  setCurrentTab,
  profile,
  postsCount,
  unreadCount,
  onOpenAuth,
}) => {
  const navItems: { id: NavTab; label: string; icon: React.ComponentType<any>; badge?: number }[] = [
    { id: 'feed', label: 'News Feed', icon: Newspaper },
    { id: 'explore', label: 'Groups & People', icon: Compass },
    { id: 'hangouts', label: 'Live Hangouts', icon: Coffee },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: unreadCount },
    { id: 'profile', label: 'My Profile', icon: User },
    { id: 'saved', label: 'Saved Items', icon: Bookmark },
  ];

  return (
    <aside className="sidebar-col">
      <nav className="card sidebar-nav" aria-label="Main Navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className={`sidebar-item ${isActive ? 'active' : ''}`}
              onClick={() => setCurrentTab(item.id)}
            >
              <Icon size={19} strokeWidth={isActive ? 2.4 : 2} />
              <span>{item.label}</span>
              {item.badge && item.badge > 0 ? (
                <span className="sidebar-badge">{item.badge}</span>
              ) : null}
            </button>
          );
        })}
      </nav>

      <div className="card sidebar-user-card">
        <img
          src={profile?.avatar || '/images/app_icon.webp'}
          alt={profile?.displayName || 'Guest'}
          className="avatar-lg"
        />
        <div>
          <h4 style={{ fontSize: '16px' }}>{profile?.displayName || 'Guest Visitor'}</h4>
          <span style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>
            {profile ? profile.handle : 'Sign in to join Tambayan'}
          </span>
        </div>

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
    </aside>
  );
};
