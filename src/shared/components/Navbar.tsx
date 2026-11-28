import React from 'react';
import { Search, Plus, Bell, Sun, Moon, LogOut, LogIn, X } from 'lucide-react';
import { NavTab, UserProfileDoc } from '../types';

interface NavbarProps {
  setCurrentTab: (tab: NavTab) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  onOpenCreatePost: () => void;
  profile: UserProfileDoc | null;
  onSignOut: () => void;
  onOpenAuth: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
  unreadCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  setCurrentTab,
  searchQuery,
  setSearchQuery,
  onOpenCreatePost,
  profile,
  onSignOut,
  onOpenAuth,
  isDark,
  onToggleTheme,
  unreadCount,
}) => {
  return (
    <header className="navbar">
      <div className="navbar-inner">
        <button
          type="button"
          className="brand-btn"
          onClick={() => setCurrentTab('feed')}
        >
          <div className="brand-mark">
            <img src="/images/app_icon.webp" alt="Tambayan" />
          </div>
          <div>
            <span className="brand-wordmark">Tambayan</span>
            <span className="brand-tagline">Connect & Hangout</span>
          </div>
        </button>

        <div className="nav-search">
          <Search size={17} className="nav-search-icon" />
          <input
            type="text"
            className="nav-search-input"
            placeholder="Search posts, #tags, or people..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search Tambayan"
          />
          {searchQuery && (
            <button
              type="button"
              className="nav-search-clear"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <div className="nav-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={onToggleTheme}
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label="Toggle theme"
          >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <button
            type="button"
            className="icon-btn"
            onClick={() => setCurrentTab('notifications')}
            title="Notifications"
            aria-label="Notifications"
          >
            <Bell size={18} />
            {unreadCount > 0 && <span className="badge-dot" />}
          </button>

          <button type="button" className="btn btn-coral" onClick={onOpenCreatePost}>
            <Plus size={17} strokeWidth={2.5} />
            <span className="btn-label-desktop">New Post</span>
          </button>

          {profile ? (
            <>
              <button
                type="button"
                className="nav-profile-btn"
                onClick={() => setCurrentTab('profile')}
                title="My Profile"
              >
                <img
                  src={profile.avatar || '/images/app_icon.webp'}
                  alt={profile.displayName}
                  className="nav-profile-avatar"
                />
                <span className="nav-profile-name">
                  {profile.displayName.split(' ')[0]}
                </span>
              </button>

              <button
                type="button"
                className="icon-btn"
                onClick={onSignOut}
                title="Sign out"
                aria-label="Sign out"
              >
                <LogOut size={17} />
              </button>
            </>
          ) : (
            <button type="button" className="btn btn-teal" onClick={onOpenAuth}>
              <LogIn size={16} />
              <span className="btn-label-desktop">Log In</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
