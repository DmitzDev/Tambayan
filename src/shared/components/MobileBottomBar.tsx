import React from 'react';
import { Home, Compass, Coffee, Bell, User } from 'lucide-react';
import { NavTab, UserProfileDoc } from '../types';

interface MobileBottomBarProps {
  currentTab: NavTab;
  setCurrentTab: (tab: NavTab) => void;
  profile: UserProfileDoc | null;
  unreadCount: number;
  onOpenAuth: () => void;
}

export const MobileBottomBar: React.FC<MobileBottomBarProps> = ({
  currentTab,
  setCurrentTab,
  profile,
  unreadCount,
  onOpenAuth,
}) => {
  const goTo = (tab: NavTab) => {
    setCurrentTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <nav className="mobile-nav" aria-label="Mobile Navigation">
      <button
        type="button"
        className={`mobile-nav-btn ${currentTab === 'feed' ? 'active' : ''}`}
        onClick={() => goTo('feed')}
      >
        <Home size={20} />
        <span>Feed</span>
      </button>

      <button
        type="button"
        className={`mobile-nav-btn ${currentTab === 'explore' ? 'active' : ''}`}
        onClick={() => goTo('explore')}
      >
        <Compass size={20} />
        <span>Explore</span>
      </button>

      <button
        type="button"
        className={`mobile-nav-btn ${currentTab === 'hangouts' ? 'active' : ''}`}
        onClick={() => goTo('hangouts')}
      >
        <Coffee size={20} />
        <span>Hangouts</span>
      </button>

      <button
        type="button"
        className={`mobile-nav-btn ${currentTab === 'notifications' ? 'active' : ''}`}
        onClick={() => goTo('notifications')}
      >
        <Bell size={20} />
        {unreadCount > 0 && <span className="badge-dot" style={{ top: '4px', right: '26%' }} />}
        <span>Alerts</span>
      </button>

      <button
        type="button"
        className={`mobile-nav-btn ${currentTab === 'profile' || currentTab === 'saved' ? 'active' : ''}`}
        onClick={() => {
          if (!profile) onOpenAuth();
          else goTo('profile');
        }}
      >
        {profile?.avatar ? (
          <img src={profile.avatar} alt={profile.displayName} className="mobile-nav-avatar" />
        ) : (
          <User size={20} />
        )}
        <span>Profile</span>
      </button>
    </nav>
  );
};
