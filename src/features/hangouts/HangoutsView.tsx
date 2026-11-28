import React, { useState } from 'react';
import { Check, Coffee, Image as ImageIcon, Plus, X } from 'lucide-react';
import { HangoutRoom, UserProfileDoc } from '../../shared/types';
import { EmptyState } from '../../shared/components/EmptyState';
import { convertToWebP } from '../../shared/utils/webpConverter';
import { createHangoutRoom } from './hangoutsService';

interface HangoutsViewProps {
  hangouts: HangoutRoom[];
  profile: UserProfileDoc | null;
  onToggleJoinHangout: (room: HangoutRoom) => void;
  onOpenAuth: () => void;
}

export const HangoutsView: React.FC<HangoutsViewProps> = ({
  hangouts,
  profile,
  onToggleJoinHangout,
  onOpenAuth,
}) => {
  const [isHostOpen, setIsHostOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [category, setCategory] = useState('Coffee & Chill');
  const [bannerWebP, setBannerWebP] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const handleBannerPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const webp = await convertToWebP(file, 960, 480, 0.8);
    setBannerWebP(webp);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) {
      onOpenAuth();
      return;
    }
    if (!title.trim()) return;
    setIsCreating(true);
    try {
      await createHangoutRoom(profile, title, subtitle, category, bannerWebP);
      setTitle('');
      setSubtitle('');
      setBannerWebP(null);
      setIsHostOpen(false);
    } finally {
      setIsCreating(false);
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
        <div>
          <h2 style={{ fontSize: '20px' }}>Live Hangout Rooms</h2>
          <p style={{ fontSize: '13px', color: 'var(--ink-secondary)', marginTop: '2px' }}>
            Drop into open rooms hosted by real members or start your own lounge.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-coral btn-sm"
          onClick={() => (profile ? setIsHostOpen(true) : onOpenAuth())}
        >
          <Plus size={15} /> Host Room
        </button>
      </div>

      {hangouts.length === 0 ? (
        <EmptyState
          icon={<Coffee size={22} />}
          title="No active hangout rooms yet"
          description="Host the first live room for music, coworking, gaming, or casual kwentuhan."
          action={
            <button
              type="button"
              className="btn btn-coral btn-sm"
              onClick={() => (profile ? setIsHostOpen(true) : onOpenAuth())}
            >
              <Plus size={15} /> Start a Hangout Room
            </button>
          }
        />
      ) : (
        <div className="card-grid">
          {hangouts.map((room) => {
            const isJoined = !!profile && room.participantIds.includes(profile.uid);
            return (
              <div key={room.id} className="entity-card">
                <img src={room.bannerWebP} alt={room.title} className="entity-banner" loading="lazy" />
                <div className="entity-body">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="tag-pill">{room.category}</span>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        fontSize: '12px',
                        fontWeight: 700,
                        color: 'var(--coral)',
                      }}
                    >
                      <span className="live-dot" />
                      {room.participantIds.length} active
                    </span>
                  </div>
                  <h4 style={{ fontSize: '16px' }}>{room.title}</h4>
                  <p style={{ fontSize: '13px', color: 'var(--ink-secondary)', flex: 1 }}>
                    {room.subtitle || `Hosted by ${room.hostName}`}
                  </p>
                  <button
                    type="button"
                    className={`btn btn-sm btn-full ${isJoined ? 'btn-teal-outline' : 'btn-teal'}`}
                    style={{ marginTop: '6px' }}
                    onClick={() => (profile ? onToggleJoinHangout(room) : onOpenAuth())}
                  >
                    {isJoined ? (
                      <>
                        <Check size={14} /> In Lounge (Leave)
                      </>
                    ) : (
                      'Join Hangout Room'
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {isHostOpen && (
        <div className="modal-backdrop" onClick={() => setIsHostOpen(false)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ fontSize: '17px' }}>Host a Live Hangout Room</h3>
              <button type="button" className="post-icon-btn" onClick={() => setIsHostOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreate}>
              <div className="modal-body">
                <div className="field-group">
                  <label className="field-label">Room Title</label>
                  <input
                    type="text"
                    className="input"
                    placeholder="e.g. Late Night Lo-Fi & Coworking"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                </div>
                <div className="field-group">
                  <label className="field-label">Category</label>
                  <select
                    className="select"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    <option value="Coffee & Chill">Coffee & Chill</option>
                    <option value="Music & Acoustic">Music & Acoustic</option>
                    <option value="Coworking">Coworking</option>
                    <option value="Gaming">Gaming</option>
                    <option value="Casual Chat">Casual Chat</option>
                  </select>
                </div>
                <div className="field-group">
                  <label className="field-label">What's the vibe?</label>
                  <textarea
                    className="textarea"
                    placeholder="Tell people what to expect in this room..."
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                  />
                </div>
                <label className="chip" style={{ cursor: 'pointer', alignSelf: 'flex-start' }}>
                  <ImageIcon size={15} color="var(--teal-ink)" />
                  <span>{bannerWebP ? 'Cover ready (.webp)' : 'Upload Room Cover (.webp)'}</span>
                  <input type="file" accept="image/*" style={{ display: 'none' }} onChange={handleBannerPick} />
                </label>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-subtle btn-sm" onClick={() => setIsHostOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-coral btn-sm" disabled={isCreating}>
                  {isCreating ? 'Starting...' : 'Go Live'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
