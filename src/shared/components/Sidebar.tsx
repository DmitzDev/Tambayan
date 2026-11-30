import React from 'react';
import { Newspaper, Compass, Coffee, Bell, User, Bookmark } from 'lucide-react';
import { NavTab } from '../types';

interface SidebarProps {
  currentTab: NavTab;
  setCurrentTab: (tab: NavTab) => void;
  unreadCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  setCurrentTab,
  unreadCount,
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
    </aside>
  );
};
