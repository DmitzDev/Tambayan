import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Camera,
  Check,
  Edit3,
  Grid,
  Heart,
  MapPin,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { Community, Post, UserProfileDoc } from '../../shared/types';
import { EmptyState } from '../../shared/components/EmptyState';
import { convertToWebP } from '../../shared/utils/webpConverter';
import { formatRelativeTime } from '../../shared/utils/timeUtils';
import { updateUserProfileDoc } from './profileService';

interface ProfileViewProps {
  profile: UserProfileDoc | null;
  isOwnProfile?: boolean;
  isConnected?: boolean;
  onToggleConnect?: () => void;
  onBackToFeed?: () => void;
  userPosts: Post[];
  savedPosts: Post[];
  communities: Community[];
  initialTab?: 'posts' | 'saved' | 'groups';
  onToggleSavePost: (postId: string) => void;
  onOpenAuth: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  profile,
  isOwnProfile = true,
  isConnected = false,
  onToggleConnect,
  onBackToFeed,
  userPosts,
  savedPosts,
  communities,
  initialTab = 'posts',
  onToggleSavePost,
  onOpenAuth,
}) => {
  const [activeTab, setActiveTab] = useState<'posts' | 'saved' | 'groups'>(initialTab);
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(profile?.displayName || '');
  const [editBio, setEditBio] = useState(profile?.bio || '');
  const [editLocation, setEditLocation] = useState(profile?.location || '');
  const [editAvatar, setEditAvatar] = useState<string | null>(null);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (profile) {
      setEditName(profile.displayName);
      setEditBio(profile.bio);
      setEditLocation(profile.location);
    }
  }, [profile]);

  if (!profile) {
    return (
      <EmptyState
        icon={<Users size={22} />}
        title="Sign in to view your profile"
        description="Create a free Tambayan account to customize your profile, save posts, and join communities."
        action={
          <button type="button" className="btn btn-coral btn-sm" onClick={onOpenAuth}>
            Sign In / Create Account
          </button>
        }
      />
    );
  }

  const myGroups = communities.filter((c) => c.memberIds.includes(profile.uid));

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    setIsUploadingPhoto(true);
    try {
      const webp = await convertToWebP(file, 320, 320, 0.82);
      await updateUserProfileDoc(profile.uid, { avatar: webp });
    } catch {
      setUploadError('Could not update profile picture. Please try a smaller image.');
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const handleCoverChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    setIsUploadingPhoto(true);
    try {
      const webp = await convertToWebP(file, 1200, 480, 0.8);
      await updateUserProfileDoc(profile.uid, { coverImage: webp });
    } catch {
      setUploadError('Could not update cover photo.');
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const handleModalAvatarPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const webp = await convertToWebP(file, 320, 320, 0.82);
      setEditAvatar(webp);
    } catch {
      setUploadError('Could not process profile picture.');
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName.trim()) return;
    setIsSaving(true);
    try {
      await updateUserProfileDoc(profile.uid, {
        displayName: editName.trim(),
        bio: editBio.trim(),
        location: editLocation.trim(),
        ...(editAvatar ? { avatar: editAvatar } : {}),
      });
      setEditAvatar(null);
      setIsEditing(false);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="center-col">
      {!isOwnProfile && onBackToFeed && (
        <button
          type="button"
          className="chip"
          onClick={onBackToFeed}
          style={{ alignSelf: 'flex-start' }}
        >
          <ArrowLeft size={14} /> Back to News Feed
        </button>
      )}

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ position: 'relative' }}>
          {profile.coverImage ? (
            <img
              src={profile.coverImage}
              alt="Profile cover"
              className="profile-cover"
            />
          ) : (
            <div
              className="profile-cover"
              style={{ background: 'var(--teal)' }}
            />
          )}
          {isOwnProfile && (
            <label
              className="chip"
              style={{
                position: 'absolute',
                bottom: '12px',
                right: '12px',
                cursor: 'pointer',
                background: 'var(--surface-overlay)',
              }}
              title="Change cover photo"
            >
              <Camera size={13} color="var(--coral)" />
              <span>{isUploadingPhoto ? 'Uploading...' : 'Change Cover'}</span>
              <input
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={handleCoverChange}
                disabled={isUploadingPhoto}
              />
            </label>
          )}
        </div>

        <div className="profile-body">
          {uploadError && <div className="alert-banner" style={{ marginTop: '12px' }}>{uploadError}</div>}
          <div className="profile-top-row">
            <div className="profile-avatar-wrap">
              <img src={profile.avatar} alt={profile.displayName} className="profile-avatar" />
              {isOwnProfile && (
                <label className="profile-avatar-edit" title="Update profile picture">
                  <Camera size={14} />
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={handleAvatarChange}
                    disabled={isUploadingPhoto}
                  />
                </label>
              )}
            </div>

            {isOwnProfile ? (
              <button
                type="button"
                className="btn btn-coral btn-sm"
                onClick={() => setIsEditing(true)}
              >
                <Edit3 size={14} /> Edit Profile
              </button>
            ) : (
              onToggleConnect && (
                <button
                  type="button"
                  className={`btn btn-sm ${isConnected ? 'btn-teal-outline' : 'btn-coral'}`}
                  onClick={onToggleConnect}
                >
                  {isConnected ? (
                    <>
                      <Check size={14} /> Connected
                    </>
                  ) : (
                    <>
                      <UserPlus size={14} /> Connect
                    </>
                  )}
                </button>
              )
            )}
          </div>

          <div>
            <h2 style={{ fontSize: '22px' }}>{profile.displayName}</h2>
            <span style={{ fontSize: '13px', color: 'var(--ink-muted)' }}>{profile.handle}</span>
          </div>

          {profile.bio && (
            <p style={{ fontSize: '14px', color: 'var(--ink-secondary)', maxWidth: '580px' }}>
              {profile.bio}
            </p>
          )}

          {profile.location && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '13px', color: 'var(--ink-muted)' }}>
              <MapPin size={14} color="var(--coral)" />
              <span>{profile.location}</span>
            </div>
          )}

          <div className="stats-row" style={{ justifyContent: 'flex-start', gap: '28px' }}>
            <div className="stat-cell" style={{ alignItems: 'flex-start' }}>
              <span className="stat-val">{userPosts.length}</span>
              <span className="stat-lbl">Posts</span>
            </div>
            <div className="stat-cell" style={{ alignItems: 'flex-start' }}>
              <span className="stat-val">{profile.connectedUserIds.length}</span>
              <span className="stat-lbl">Connections</span>
            </div>
            <div className="stat-cell" style={{ alignItems: 'flex-start' }}>
              <span className="stat-val">{myGroups.length}</span>
              <span className="stat-lbl">Groups</span>
            </div>
          </div>
        </div>
      </div>

      <div className="tab-bar">
        <button
          type="button"
          className={`chip ${activeTab === 'posts' ? 'active' : ''}`}
          onClick={() => setActiveTab('posts')}
        >
          <Grid size={14} /> {isOwnProfile ? 'My Posts' : 'Posts'} ({userPosts.length})
        </button>
        {isOwnProfile && (
          <button
            type="button"
            className={`chip ${activeTab === 'saved' ? 'active' : ''}`}
            onClick={() => setActiveTab('saved')}
          >
            <Bookmark size={14} /> Saved ({savedPosts.length})
          </button>
        )}
        <button
          type="button"
          className={`chip ${activeTab === 'groups' ? 'active' : ''}`}
          onClick={() => setActiveTab('groups')}
        >
          <Users size={14} /> {isOwnProfile ? 'My Groups' : 'Groups'} ({myGroups.length})
        </button>
      </div>

      {activeTab === 'posts' &&
        (userPosts.length === 0 ? (
          <EmptyState
            icon={<Grid size={22} />}
            title="No posts yet"
            description="Posts you publish on the News Feed will appear here."
          />
        ) : (
          userPosts.map((post) => (
            <article key={post.id} className="card post-card">
              <div className="post-header">
                <div className="post-author">
                  <img src={post.authorAvatar} alt={post.authorName} className="avatar-md" />
                  <div>
                    <span className="post-author-name">{post.authorName}</span>
                    <span className="post-meta">{formatRelativeTime(post.createdAt)}</span>
                  </div>
                </div>
              </div>
              <p className="post-content">{post.content}</p>
              {post.imageWebP && (
                <div className="post-media" style={{ cursor: 'default' }}>
                  <img src={post.imageWebP} alt="Post" />
                </div>
              )}
              <div className="post-actions">
                <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--coral)', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                  <Heart size={15} fill="currentColor" />{' '}
                  {Object.values(post.reactions).reduce((a, b) => a + b, 0)} Reactions
                </span>
                <span style={{ fontSize: '13px', color: 'var(--ink-muted)' }}>
                  {post.comments.length} Comments
                </span>
              </div>
            </article>
          ))
        ))}

      {activeTab === 'saved' &&
        (savedPosts.length === 0 ? (
          <EmptyState
            icon={<Bookmark size={22} />}
            title="No saved posts yet"
            description="Tap the bookmark icon on any post in the News Feed to save it for later."
          />
        ) : (
          savedPosts.map((post) => (
            <article key={post.id} className="card post-card">
              <div className="post-header">
                <div className="post-author">
                  <img src={post.authorAvatar} alt={post.authorName} className="avatar-md" />
                  <div>
                    <span className="post-author-name">{post.authorName}</span>
                    <span className="post-meta">{formatRelativeTime(post.createdAt)}</span>
                  </div>
                </div>
                <button
                  type="button"
                  className="post-icon-btn active"
                  onClick={() => onToggleSavePost(post.id)}
                  title="Remove bookmark"
                >
                  <Trash2 size={15} />
                </button>
              </div>
              <p className="post-content">{post.content}</p>
              {post.imageWebP && (
                <div className="post-media" style={{ cursor: 'default' }}>
                  <img src={post.imageWebP} alt="Saved post" />
                </div>
              )}
            </article>
          ))
        ))}

      {activeTab === 'groups' &&
        (myGroups.length === 0 ? (
          <EmptyState
            icon={<Users size={22} />}
            title="You haven't joined any groups yet"
            description="Visit Groups & People to join or create a community."
          />
        ) : (
          <div className="card-grid">
            {myGroups.map((group) => (
              <div key={group.id} className="entity-card">
                <img src={group.bannerWebP} alt={group.name} className="entity-banner" />
                <div className="entity-body">
                  <h4 style={{ fontSize: '15px' }}>{group.name}</h4>
                  <p style={{ fontSize: '13px', color: 'var(--ink-secondary)' }}>{group.description}</p>
                </div>
              </div>
            ))}
          </div>
        ))}

      {isEditing && (
        <div className="modal-backdrop" onClick={() => setIsEditing(false)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ fontSize: '17px' }}>Edit Profile</h3>
              <button type="button" className="post-icon-btn" onClick={() => setIsEditing(false)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSaveProfile}>
              <div className="modal-body">
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <img
                    src={editAvatar || profile.avatar}
                    alt={profile.displayName}
                    className="avatar-lg"
                  />
                  <label className="chip" style={{ cursor: 'pointer' }}>
                    <Camera size={14} color="var(--coral)" />
                    <span>Change Profile Picture</span>
                    <input
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={handleModalAvatarPick}
                    />
                  </label>
                </div>

                <div className="field-group">
                  <label className="field-label">Full Name</label>
                  <input
                    type="text"
                    className="input"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    required
                  />
                </div>
                <div className="field-group">
                  <label className="field-label">Location / Hometown</label>
                  <input
                    type="text"
                    className="input"
                    placeholder="e.g. Metro Manila, Philippines"
                    value={editLocation}
                    onChange={(e) => setEditLocation(e.target.value)}
                  />
                </div>
                <div className="field-group">
                  <label className="field-label">Bio</label>
                  <textarea
                    className="textarea"
                    placeholder="Tell people a bit about yourself..."
                    value={editBio}
                    onChange={(e) => setEditBio(e.target.value)}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-subtle btn-sm" onClick={() => setIsEditing(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-coral btn-sm" disabled={isSaving}>
                  {isSaving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
