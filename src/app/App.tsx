import React, { useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { useAuth } from './AuthContext';
import { useTheme } from './ThemeContext';
import {
  Community,
  HangoutRoom,
  NavTab,
  NotificationItem,
  Post,
  PostPrivacy,
  ReactionType,
  Story,
  UserProfileDoc,
} from '../shared/types';
import { formatRelativeTime } from '../shared/utils/timeUtils';
import { Navbar } from '../shared/components/Navbar';
import { Sidebar } from '../shared/components/Sidebar';
import { RightPanel } from '../shared/components/RightPanel';
import { MobileBottomBar } from '../shared/components/MobileBottomBar';
import { LandingAuthView } from '../features/auth/LandingAuthView';
import { AuthModal } from '../features/auth/AuthModal';
import {
  addPostComment,
  createPost,
  deletePost,
  subscribePosts,
  subscribeStories,
  togglePostReaction,
} from '../features/feed/feedService';
import { FeedView } from '../features/feed/FeedView';
import { PostComposer } from '../features/feed/PostComposer';
import {
  subscribeCommunities,
  subscribeDirectoryUsers,
  toggleConnectUser,
  toggleJoinCommunity,
} from '../features/explore/exploreService';
import { ExploreView } from '../features/explore/ExploreView';
import {
  subscribeHangouts,
  toggleJoinHangoutRoom,
} from '../features/hangouts/hangoutsService';
import { HangoutsView } from '../features/hangouts/HangoutsView';
import { MessengerDock } from '../features/messenger/MessengerDock';
import { NotificationsView } from '../features/notifications/NotificationsView';
import { toggleSavedPost } from '../features/profile/profileService';
import { ProfileView } from '../features/profile/ProfileView';

export const App: React.FC = () => {
  const { isDark, toggleTheme } = useTheme();
  const { profile, isAuthLoading, signOut } = useAuth();

  const [isGuestMode, setIsGuestMode] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const [currentTab, setCurrentTab] = useState<NavTab>('feed');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [readNotifIds, setReadNotifIds] = useState<Record<string, boolean>>({});

  // 100% Live Firestore State (Zero Mock Data)
  const [posts, setPosts] = useState<Post[]>([]);
  const [stories, setStories] = useState<Story[]>([]);
  const [communities, setCommunities] = useState<Community[]>([]);
  const [hangouts, setHangouts] = useState<HangoutRoom[]>([]);
  const [directoryUsers, setDirectoryUsers] = useState<UserProfileDoc[]>([]);

  useEffect(() => {
    const unsubs = [
      subscribePosts(setPosts),
      subscribeStories(setStories),
      subscribeCommunities(setCommunities),
      subscribeHangouts(setHangouts),
      subscribeDirectoryUsers(setDirectoryUsers),
    ];
    return () => unsubs.forEach((u) => u());
  }, []);

  // Derive real-time notifications from live posts & comments
  const liveNotifications = useMemo<NotificationItem[]>(() => {
    const items: NotificationItem[] = [];
    posts.forEach((p) => {
      p.comments.forEach((c) => {
        if (!profile || c.authorId !== profile.uid) {
          const id = `c_${c.id}`;
          items.push({
            id,
            type: 'comment',
            authorName: c.authorName,
            authorAvatar: c.authorAvatar,
            timeAgo: formatRelativeTime(c.createdAt),
            content: c.content,
            previewImage: p.imageWebP || undefined,
            read: !!readNotifIds[id],
          });
        }
      });

      if (!profile || p.authorId !== profile.uid) {
        const id = `p_${p.id}`;
        items.push({
          id,
          type: p.content.includes('@') ? 'mention' : 'post',
          authorName: p.authorName,
          authorAvatar: p.authorAvatar,
          timeAgo: formatRelativeTime(p.createdAt),
          content: p.content.length > 90 ? `${p.content.slice(0, 90)}...` : p.content,
          previewImage: p.imageWebP || undefined,
          read: !!readNotifIds[id],
        });
      }
    });
    return items.slice(0, 20);
  }, [posts, profile, readNotifIds]);

  const unreadCount = liveNotifications.filter((n) => !n.read).length;

  const filteredPosts = useMemo(() => {
    if (!searchQuery.trim()) return posts;
    const q = searchQuery.toLowerCase();
    return posts.filter(
      (p) =>
        p.content.toLowerCase().includes(q) ||
        p.authorName.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
    );
  }, [posts, searchQuery]);

  const handleMarkAllRead = () => {
    const next: Record<string, boolean> = { ...readNotifIds };
    liveNotifications.forEach((n) => {
      next[n.id] = true;
    });
    setReadNotifIds(next);
  };

  const handleCreatePost = async (
    content: string,
    imageWebP?: string | null,
    privacy: PostPrivacy = 'Public',
    tags: string[] = []
  ) => {
    if (!profile) {
      setIsAuthModalOpen(true);
      return;
    }
    await createPost(profile, content, imageWebP, privacy, tags);
  };

  const handleToggleReaction = async (postId: string, type: ReactionType, post: Post) => {
    if (!profile) {
      setIsAuthModalOpen(true);
      return;
    }
    await togglePostReaction(postId, profile.uid, type, post);
  };

  const handleAddComment = async (postId: string, text: string, parentId?: string | null) => {
    if (!profile) {
      setIsAuthModalOpen(true);
      return;
    }
    const target = posts.find((p) => p.id === postId);
    await addPostComment(postId, profile, text, target?.comments || [], parentId);
  };

  const handleToggleSavePost = async (postId: string) => {
    if (!profile) {
      setIsAuthModalOpen(true);
      return;
    }
    const isSaved = profile.savedPostIds.includes(postId);
    await toggleSavedPost(profile.uid, postId, isSaved);
  };

  const handleDeletePost = async (postId: string) => {
    if (!profile) return;
    await deletePost(postId);
  };

  const handleToggleJoinCommunity = async (community: Community) => {
    if (!profile) {
      setIsAuthModalOpen(true);
      return;
    }
    await toggleJoinCommunity(community, profile.uid);
  };

  const handleToggleConnectUser = async (targetUid: string) => {
    if (!profile) {
      setIsAuthModalOpen(true);
      return;
    }
    const isConnected = profile.connectedUserIds.includes(targetUid);
    await toggleConnectUser(profile.uid, targetUid, isConnected);
  };

  const handleToggleJoinHangout = async (room: HangoutRoom) => {
    if (!profile) {
      setIsAuthModalOpen(true);
      return;
    }
    await toggleJoinHangoutRoom(room, profile.uid);
  };

  const handleSignOut = async () => {
    await signOut();
    setIsGuestMode(false);
    setCurrentTab('feed');
  };

  if (isAuthLoading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'var(--canvas)',
          color: 'var(--ink-muted)',
          fontSize: '14px',
          fontWeight: 600,
        }}
      >
        Loading Tambayan...
      </div>
    );
  }

  if (!profile && !isGuestMode) {
    return (
      <LandingAuthView
        isDark={isDark}
        onToggleTheme={toggleTheme}
        onExploreGuest={() => setIsGuestMode(true)}
      />
    );
  }

  const userPosts = profile ? posts.filter((p) => p.authorId === profile.uid) : [];
  const savedPosts = profile
    ? posts.filter((p) => profile.savedPostIds.includes(p.id))
    : [];

  return (
    <div className="app-shell">
      <Navbar
        setCurrentTab={setCurrentTab}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onOpenCreatePost={() => (profile ? setIsCreateModalOpen(true) : setIsAuthModalOpen(true))}
        profile={profile}
        onSignOut={handleSignOut}
        onOpenAuth={() => setIsGuestMode(false)}
        isDark={isDark}
        onToggleTheme={toggleTheme}
        unreadCount={unreadCount}
      />

      <main className="main-grid">
        <Sidebar
          currentTab={currentTab}
          setCurrentTab={setCurrentTab}
          profile={profile}
          postsCount={userPosts.length}
          unreadCount={unreadCount}
          onOpenAuth={() => setIsAuthModalOpen(true)}
        />

        <section style={{ minWidth: 0 }}>
          {currentTab === 'feed' && (
            <FeedView
              posts={filteredPosts}
              stories={stories}
              profile={profile}
              selectedTag={selectedTag}
              onSelectTag={setSelectedTag}
              onCreatePost={handleCreatePost}
              onToggleReaction={handleToggleReaction}
              onAddComment={handleAddComment}
              onToggleSavePost={handleToggleSavePost}
              onDeletePost={handleDeletePost}
              onOpenAuth={() => setIsAuthModalOpen(true)}
            />
          )}

          {currentTab === 'explore' && (
            <ExploreView
              communities={communities}
              directoryUsers={directoryUsers}
              profile={profile}
              onToggleJoinCommunity={handleToggleJoinCommunity}
              onToggleConnectUser={handleToggleConnectUser}
              onOpenAuth={() => setIsAuthModalOpen(true)}
            />
          )}

          {currentTab === 'hangouts' && (
            <HangoutsView
              hangouts={hangouts}
              profile={profile}
              onToggleJoinHangout={handleToggleJoinHangout}
              onOpenAuth={() => setIsAuthModalOpen(true)}
            />
          )}

          {currentTab === 'notifications' && (
            <NotificationsView
              notifications={liveNotifications}
              onMarkAllRead={handleMarkAllRead}
              onOpenFeed={() => setCurrentTab('feed')}
            />
          )}

          {(currentTab === 'profile' || currentTab === 'saved') && (
            <ProfileView
              profile={profile}
              userPosts={userPosts}
              savedPosts={savedPosts}
              communities={communities}
              initialTab={currentTab === 'saved' ? 'saved' : 'posts'}
              onToggleSavePost={handleToggleSavePost}
              onOpenAuth={() => setIsAuthModalOpen(true)}
            />
          )}
        </section>

        <RightPanel
          posts={posts}
          hangouts={hangouts}
          currentUid={profile?.uid}
          onToggleJoinHangout={handleToggleJoinHangout}
          selectedTag={selectedTag}
          onSelectTag={(tag) => {
            setSelectedTag(tag);
            if (tag && currentTab !== 'feed') setCurrentTab('feed');
          }}
          onOpenHangoutsTab={() => setCurrentTab('hangouts')}
        />
      </main>

      <MessengerDock
        profile={profile}
        onOpenAuth={() => setIsAuthModalOpen(true)}
      />

      <MobileBottomBar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        profile={profile}
        unreadCount={unreadCount}
        onOpenAuth={() => setIsAuthModalOpen(true)}
      />

      {/* Quick Create Post Modal */}
      {isCreateModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsCreateModalOpen(false)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ fontSize: '17px' }}>Create Post</h3>
              <button
                type="button"
                className="post-icon-btn"
                onClick={() => setIsCreateModalOpen(false)}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>
            <div className="modal-body">
              <PostComposer
                profile={profile}
                onCreatePost={handleCreatePost}
                onOpenAuth={() => setIsAuthModalOpen(true)}
                isModal
                onCloseModal={() => setIsCreateModalOpen(false)}
              />
            </div>
          </div>
        </div>
      )}

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />
    </div>
  );
};
