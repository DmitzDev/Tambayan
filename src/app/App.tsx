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
import {
  markAllNotificationsRead,
  markNotificationRead,
  sendUserNotification,
  subscribeUserNotifications,
} from '../features/notifications/notificationsService';
import { toggleSavedPost } from '../features/profile/profileService';
import { ProfileView } from '../features/profile/ProfileView';

export const App: React.FC = () => {
  const { isDark, toggleTheme } = useTheme();
  const { profile, isAuthLoading, signOut } = useAuth();

  const [isGuestMode, setIsGuestMode] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const [currentTab, setCurrentTab] = useState<NavTab>('feed');
  const [viewedUserUid, setViewedUserUid] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  // 100% Live Firestore State (Zero Mock Data)
  const [posts, setPosts] = useState<Post[]>([]);
  const [stories, setStories] = useState<Story[]>([]);
  const [communities, setCommunities] = useState<Community[]>([]);
  const [hangouts, setHangouts] = useState<HangoutRoom[]>([]);
  const [directoryUsers, setDirectoryUsers] = useState<UserProfileDoc[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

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

  // Subscribe to current user's real-time Firestore notifications
  useEffect(() => {
    if (!profile?.uid) {
      setNotifications([]);
      return;
    }
    const unsub = subscribeUserNotifications(profile.uid, setNotifications);
    return () => unsub();
  }, [profile?.uid]);

  const unreadCount = notifications.filter((n) => !n.read).length;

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

  const handleMarkAllRead = async () => {
    if (!profile) return;
    const unreadIds = notifications.filter((n) => !n.read).map((n) => n.id);
    await markAllNotificationsRead(profile.uid, unreadIds);
  };

  const handleMarkOneRead = async (notifId: string) => {
    if (!profile) return;
    await markNotificationRead(profile.uid, notifId);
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
    const isRemoving = post.userReactions[profile.uid] === type;
    await togglePostReaction(postId, profile.uid, type, post);
    if (!isRemoving) {
      sendUserNotification(post.authorId, profile, {
        type: 'reaction',
        message: `reacted (${type}) to your post`,
        snippet: post.content.slice(0, 80),
        previewImage: post.imageWebP,
      }).catch(() => {});
    }
  };

  const handleAddComment = async (postId: string, text: string, parentId?: string | null) => {
    if (!profile) {
      setIsAuthModalOpen(true);
      return;
    }
    const target = posts.find((p) => p.id === postId);
    await addPostComment(postId, profile, text, target?.comments || [], parentId);
    if (target) {
      sendUserNotification(target.authorId, profile, {
        type: 'comment',
        message: 'commented on your post',
        snippet: text.slice(0, 90),
        previewImage: target.imageWebP,
      }).catch(() => {});
    }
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
    if (!isConnected) {
      sendUserNotification(targetUid, profile, {
        type: 'connect',
        message: 'connected with you on Tambayan',
      }).catch(() => {});
    }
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

  const handleTabChange = (tab: NavTab) => {
    setViewedUserUid(null);
    setCurrentTab(tab);
  };

  const handleSelectUserFromSearch = (user: UserProfileDoc) => {
    if (profile && user.uid === profile.uid) {
      setViewedUserUid(null);
    } else {
      setViewedUserUid(user.uid);
    }
    setCurrentTab('profile');
  };

  const viewedProfile = viewedUserUid
    ? directoryUsers.find((u) => u.uid === viewedUserUid) || null
    : profile;
  const isViewingOwnProfile = !viewedUserUid || (!!profile && viewedUserUid === profile.uid);

  const userPosts = profile ? posts.filter((p) => p.authorId === profile.uid) : [];
  const displayedProfilePosts = viewedProfile
    ? posts.filter((p) => p.authorId === viewedProfile.uid)
    : [];
  const savedPosts = profile
    ? posts.filter((p) => profile.savedPostIds.includes(p.id))
    : [];

  return (
    <div className="app-shell">
      <Navbar
        setCurrentTab={handleTabChange}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onOpenCreatePost={() => (profile ? setIsCreateModalOpen(true) : setIsAuthModalOpen(true))}
        profile={profile}
        directoryUsers={directoryUsers}
        communities={communities}
        posts={posts}
        onSelectUser={handleSelectUserFromSearch}
        onSelectOwnProfile={() => handleTabChange('profile')}
        onSignOut={handleSignOut}
        onOpenAuth={() => setIsGuestMode(false)}
        isDark={isDark}
        onToggleTheme={toggleTheme}
        unreadCount={unreadCount}
      />

      <main className="main-grid">
        <Sidebar
          currentTab={currentTab}
          setCurrentTab={handleTabChange}
          unreadCount={unreadCount}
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
              notifications={notifications}
              profile={profile}
              onMarkAllRead={handleMarkAllRead}
              onMarkOneRead={handleMarkOneRead}
              onViewProfile={(uid) => {
                setViewedUserUid(uid);
                setCurrentTab('profile');
              }}
              onToggleConnect={handleToggleConnectUser}
              onOpenFeed={() => handleTabChange('feed')}
              onOpenAuth={() => setIsAuthModalOpen(true)}
            />
          )}

          {(currentTab === 'profile' || currentTab === 'saved') && (
            <ProfileView
              profile={viewedProfile}
              isOwnProfile={isViewingOwnProfile}
              isConnected={
                !!profile &&
                !!viewedProfile &&
                profile.connectedUserIds.includes(viewedProfile.uid)
              }
              onToggleConnect={
                viewedProfile ? () => handleToggleConnectUser(viewedProfile.uid) : undefined
              }
              onBackToFeed={() => handleTabChange('feed')}
              userPosts={displayedProfilePosts}
              savedPosts={savedPosts}
              communities={communities}
              initialTab={currentTab === 'saved' && isViewingOwnProfile ? 'saved' : 'posts'}
              onToggleSavePost={handleToggleSavePost}
              onOpenAuth={() => setIsAuthModalOpen(true)}
            />
          )}
        </section>

        <RightPanel
          profile={profile}
          postsCount={userPosts.length}
          posts={posts}
          hangouts={hangouts}
          currentUid={profile?.uid}
          onToggleJoinHangout={handleToggleJoinHangout}
          selectedTag={selectedTag}
          onSelectTag={(tag) => {
            setSelectedTag(tag);
            if (tag && currentTab !== 'feed') setCurrentTab('feed');
          }}
          onOpenHangoutsTab={() => handleTabChange('hangouts')}
          onOpenProfile={() => handleTabChange('profile')}
          onOpenAuth={() => setIsAuthModalOpen(true)}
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
