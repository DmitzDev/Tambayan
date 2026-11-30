import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  LogIn,
  LogOut,
  Moon,
  Plus,
  Search,
  Sun,
  Users,
  FileText,
  X,
} from 'lucide-react';
import { Community, NavTab, Post, UserProfileDoc } from '../types';

interface NavbarProps {
  setCurrentTab: (tab: NavTab) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  onOpenCreatePost: () => void;
  profile: UserProfileDoc | null;
  directoryUsers: UserProfileDoc[];
  communities: Community[];
  posts: Post[];
  onSelectUser: (user: UserProfileDoc) => void;
  onSelectOwnProfile: () => void;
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
  directoryUsers,
  communities,
  posts,
  onSelectUser,
  onSelectOwnProfile,
  onSignOut,
  onOpenAuth,
  isDark,
  onToggleTheme,
  unreadCount,
}) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const searchWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const trimmed = searchQuery.trim().toLowerCase();

  const matchedUsers = useMemo(() => {
    if (!trimmed) return [];
    return directoryUsers
      .filter(
        (u) =>
          u.displayName.toLowerCase().includes(trimmed) ||
          u.handle.toLowerCase().includes(trimmed) ||
          u.bio.toLowerCase().includes(trimmed) ||
          u.location.toLowerCase().includes(trimmed)
      )
      .slice(0, 6);
  }, [directoryUsers, trimmed]);

  const matchedGroups = useMemo(() => {
    if (!trimmed) return [];
    return communities
      .filter(
        (c) =>
          c.name.toLowerCase().includes(trimmed) ||
          c.tag.toLowerCase().includes(trimmed) ||
          c.description.toLowerCase().includes(trimmed)
      )
      .slice(0, 4);
  }, [communities, trimmed]);

  const matchedPostsCount = useMemo(() => {
    if (!trimmed) return 0;
    return posts.filter(
      (p) =>
        p.content.toLowerCase().includes(trimmed) ||
        p.authorName.toLowerCase().includes(trimmed) ||
        p.tags.some((t) => t.toLowerCase().includes(trimmed))
    ).length;
  }, [posts, trimmed]);

  const hasAnyResult =
    matchedUsers.length > 0 || matchedGroups.length > 0 || matchedPostsCount > 0;

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <button
          type="button"
          className="brand-btn"
          onClick={() => setCurrentTab('feed')}
        >
          <div className="brand-mark">
            <img src="/images/logo.webp" alt="Tambayan" />
          </div>
          <div>
            <span className="brand-wordmark">Tambayan</span>
            <span className="brand-tagline">Connect & Hangout</span>
          </div>
        </button>

        {/* Live Global Search */}
        <div className="nav-search" ref={searchWrapRef}>
          <Search size={17} className="nav-search-icon" />
          <input
            type="text"
            className="nav-search-input"
            placeholder="Search people, groups, or posts..."
            value={searchQuery}
            onFocus={() => setIsDropdownOpen(true)}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setIsDropdownOpen(true);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setIsDropdownOpen(false);
              if (e.key === 'Enter' && trimmed) {
                setCurrentTab('feed');
                setIsDropdownOpen(false);
              }
            }}
            aria-label="Search Tambayan"
          />
          {searchQuery && (
            <button
              type="button"
              className="nav-search-clear"
              onClick={() => {
                setSearchQuery('');
                setIsDropdownOpen(false);
              }}
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}

          {isDropdownOpen && trimmed.length > 0 && (
            <div className="nav-search-dropdown" role="listbox">
              {!hasAnyResult ? (
                <div style={{ padding: '16px', textAlign: 'center', fontSize: '13px', color: 'var(--ink-muted)' }}>
                  No accounts, groups, or posts found for "{searchQuery.trim()}".
                </div>
              ) : (
                <>
                  {matchedUsers.length > 0 && (
                    <div>
                      <div className="search-section-label">People</div>
                      {matchedUsers.map((user) => (
                        <button
                          key={user.uid}
                          type="button"
                          className="search-result-item"
                          onClick={() => {
                            onSelectUser(user);
                            setIsDropdownOpen(false);
                          }}
                        >
                          <img
                            src={user.avatar || '/images/logo.webp'}
                            alt={user.displayName}
                            className="avatar-sm"
                          />
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div
                              style={{
                                fontSize: '14px',
                                fontWeight: 700,
                                color: 'var(--ink)',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                              }}
                            >
                              {user.displayName}
                              {profile?.uid === user.uid && (
                                <span style={{ fontSize: '11px', color: 'var(--coral)', marginLeft: '6px' }}>
                                  (You)
                                </span>
                              )}
                            </div>
                            <div style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>
                              {user.handle}
                              {user.location ? ` • ${user.location}` : ''}
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}

                  {matchedGroups.length > 0 && (
                    <div>
                      <div className="search-section-label">Groups</div>
                      {matchedGroups.map((group) => (
                        <button
                          key={group.id}
                          type="button"
                          className="search-result-item"
                          onClick={() => {
                            setCurrentTab('explore');
                            setIsDropdownOpen(false);
                          }}
                        >
                          <div
                            style={{
                              width: '30px',
                              height: '30px',
                              borderRadius: 'var(--radius-sm)',
                              background: 'var(--teal-tint)',
                              color: 'var(--teal-ink)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0,
                            }}
                          >
                            <Users size={15} />
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--ink)' }}>
                              {group.name}
                            </div>
                            <div style={{ fontSize: '11px', color: 'var(--ink-muted)' }}>
                              #{group.tag} • {group.memberIds.length} members
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}

                  {matchedPostsCount > 0 && (
                    <div style={{ borderTop: '1px solid var(--border)', marginTop: '4px', paddingTop: '4px' }}>
                      <button
                        type="button"
                        className="search-result-item"
                        onClick={() => {
                          setCurrentTab('feed');
                          setIsDropdownOpen(false);
                        }}
                      >
                        <div
                          style={{
                            width: '30px',
                            height: '30px',
                            borderRadius: '50%',
                            background: 'var(--coral-tint)',
                            color: 'var(--coral)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          <FileText size={15} />
                        </div>
                        <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--coral)' }}>
                          See {matchedPostsCount} matching {matchedPostsCount === 1 ? 'post' : 'posts'} in News Feed
                        </span>
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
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
                onClick={onSelectOwnProfile}
                title="My Profile"
              >
                <img
                  src={profile.avatar || '/images/logo.webp'}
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
