import React, { useState } from 'react';
import { Check, Image as ImageIcon, Plus, UserPlus, Users, X } from 'lucide-react';
import { Community, UserProfileDoc } from '../../shared/types';
import { EmptyState } from '../../shared/components/EmptyState';
import { convertToWebP } from '../../shared/utils/webpConverter';
import { createCommunity } from './exploreService';

interface ExploreViewProps {
  communities: Community[];
  directoryUsers: UserProfileDoc[];
  profile: UserProfileDoc | null;
  onToggleJoinCommunity: (community: Community) => void;
  onToggleConnectUser: (targetUid: string) => void;
  onOpenAuth: () => void;
}

export const ExploreView: React.FC<ExploreViewProps> = ({
  communities,
  directoryUsers,
  profile,
  onToggleJoinCommunity,
  onToggleConnectUser,
  onOpenAuth,
}) => {
  const [filter, setFilter] = useState<'all' | 'groups' | 'people'>('all');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [name, setName] = useState('');
  const [tag, setTag] = useState('');
  const [description, setDescription] = useState('');
  const [bannerWebP, setBannerWebP] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const otherPeople = directoryUsers.filter((u) => u.uid !== profile?.uid);

  const handleBannerPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const webp = await convertToWebP(file, 960, 480, 0.8);
    setBannerWebP(webp);
  };

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) {
      onOpenAuth();
      return;
    }
    if (!name.trim()) return;
    setIsSaving(true);
    try {
      await createCommunity(profile, name, description, tag, bannerWebP);
      setName('');
      setTag('');
      setDescription('');
      setBannerWebP(null);
      setIsCreateOpen(false);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="center-col">
      <div
        className="card"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'groups', label: `Groups (${communities.length})` },
              { id: 'people', label: `People (${otherPeople.length})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`chip ${filter === tab.id ? 'active' : ''}`}
              onClick={() => setFilter(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="btn btn-coral btn-sm"
          onClick={() => (profile ? setIsCreateOpen(true) : onOpenAuth())}
        >
          <Plus size={15} /> Create Group
        </button>
      </div>

      {(filter === 'all' || filter === 'groups') && (
        <section style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <h3 style={{ fontSize: '17px' }}>Communities & Groups</h3>
          {communities.length === 0 ? (
            <EmptyState
              icon={<Users size={22} />}
              title="No groups created yet"
              description="Start the first Tambayan community group around an interest, city, or hobby."
              action={
                <button
                  type="button"
                  className="btn btn-coral btn-sm"
                  onClick={() => (profile ? setIsCreateOpen(true) : onOpenAuth())}
                >
                  <Plus size={15} /> Create First Group
                </button>
              }
            />
          ) : (
            <div className="card-grid">
              {communities.map((comm) => {
                const isMember = !!profile && comm.memberIds.includes(profile.uid);
                return (
                  <div key={comm.id} className="entity-card">
                    <img src={comm.bannerWebP} alt={comm.name} className="entity-banner" loading="lazy" />
                    <div className="entity-body">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                        <h4 style={{ fontSize: '16px' }}>{comm.name}</h4>
                        <span className="tag-pill">#{comm.tag}</span>
                      </div>
                      <p style={{ fontSize: '13px', color: 'var(--ink-secondary)', flex: 1 }}>
                        {comm.description || 'Open community group on Tambayan.'}
                      </p>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          paddingTop: '10px',
                          borderTop: '1px solid var(--border)',
                          marginTop: '4px',
                        }}
                      >
                        <span style={{ fontSize: '12px', color: 'var(--ink-muted)', fontWeight: 600 }}>
                          {comm.memberIds.length} {comm.memberIds.length === 1 ? 'member' : 'members'}
                        </span>
                        <button
                          type="button"
                          className={`btn btn-sm ${isMember ? 'btn-teal-outline' : 'btn-teal'}`}
                          onClick={() => (profile ? onToggleJoinCommunity(comm) : onOpenAuth())}
                        >
                          {isMember ? (
                            <>
                              <Check size={13} /> Joined
                            </>
                          ) : (
                            'Join Group'
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {(filter === 'all' || filter === 'people') && (
        <section style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <h3 style={{ fontSize: '17px' }}>People on Tambayan</h3>
          {otherPeople.length === 0 ? (
            <EmptyState
              icon={<UserPlus size={22} />}
              title="No other members yet"
              description="As people sign up for Tambayan, their real profiles will appear here so you can connect."
            />
          ) : (
            <div className="card-grid">
              {otherPeople.map((person) => {
                const isConnected = !!profile?.connectedUserIds.includes(person.uid);
                return (
                  <div
                    key={person.uid}
                    className="card"
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      textAlign: 'center',
                      gap: '10px',
                    }}
                  >
                    <img src={person.avatar} alt={person.displayName} className="avatar-lg" />
                    <div>
                      <h4 style={{ fontSize: '15px' }}>{person.displayName}</h4>
                      <span style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>{person.handle}</span>
                    </div>
                    {person.bio && (
                      <p style={{ fontSize: '13px', color: 'var(--ink-secondary)' }}>{person.bio}</p>
                    )}
                    <button
                      type="button"
                      className={`btn btn-sm btn-full ${isConnected ? 'btn-teal-outline' : 'btn-teal'}`}
                      style={{ marginTop: 'auto' }}
                      onClick={() => (profile ? onToggleConnectUser(person.uid) : onOpenAuth())}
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
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {isCreateOpen && (
        <div className="modal-backdrop" onClick={() => setIsCreateOpen(false)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ fontSize: '17px' }}>Create Community Group</h3>
              <button type="button" className="post-icon-btn" onClick={() => setIsCreateOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreateGroup}>
              <div className="modal-body">
                <div className="field-group">
                  <label className="field-label">Group Name</label>
                  <input
                    type="text"
                    className="input"
                    placeholder="e.g. Weekend Coffee Crawlers"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="field-group">
                  <label className="field-label">Topic Tag</label>
                  <input
                    type="text"
                    className="input"
                    placeholder="e.g. CoffeeLovers"
                    value={tag}
                    onChange={(e) => setTag(e.target.value)}
                    required
                  />
                </div>
                <div className="field-group">
                  <label className="field-label">Description</label>
                  <textarea
                    className="textarea"
                    placeholder="What is this group about?"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>
                <label className="chip" style={{ cursor: 'pointer', alignSelf: 'flex-start' }}>
                  <ImageIcon size={15} color="var(--teal-ink)" />
                  <span>{bannerWebP ? 'Banner ready (.webp)' : 'Upload Group Banner (.webp)'}</span>
                  <input type="file" accept="image/*" style={{ display: 'none' }} onChange={handleBannerPick} />
                </label>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-subtle btn-sm" onClick={() => setIsCreateOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-coral btn-sm" disabled={isSaving}>
                  {isSaving ? 'Creating...' : 'Create Group'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
