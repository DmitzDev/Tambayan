import React, { useState } from 'react';
import { Image as ImageIcon, Type, X } from 'lucide-react';
import { UserProfileDoc } from '../../shared/types';
import { convertToWebP } from '../../shared/utils/webpConverter';
import { createStory } from './feedService';

interface CreateStoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserProfileDoc;
}

const STORY_BG_COLORS = [
  { id: 'royal', color: '#1B4FD8', label: 'Royal Blue' },
  { id: 'navy', color: '#102A63', label: 'Deep Navy' },
  { id: 'ink', color: '#111827', label: 'Deep Ink' },
  { id: 'slate', color: '#252E3C', label: 'Slate' },
];

export const CreateStoryModal: React.FC<CreateStoryModalProps> = ({
  isOpen,
  onClose,
  profile,
}) => {
  const [storyType, setStoryType] = useState<'photo' | 'text'>('photo');
  const [imageWebP, setImageWebP] = useState<string | null>(null);
  const [caption, setCaption] = useState('');
  const [bgColor, setBgColor] = useState('#1B4FD8');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleImagePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setIsProcessing(true);
    try {
      const webp = await convertToWebP(file, 1080, 1920, 0.82);
      setImageWebP(webp);
    } catch {
      setError('Could not process image. Please try another file.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleShare = async (e: React.FormEvent) => {
    e.preventDefault();
    if (storyType === 'photo' && !imageWebP) {
      setError('Please select a photo for your story.');
      return;
    }
    if (storyType === 'text' && !caption.trim()) {
      setError('Please write something for your text story.');
      return;
    }

    setError(null);
    setIsSharing(true);
    try {
      await createStory(profile, {
        type: storyType,
        imageWebP: storyType === 'photo' ? imageWebP : null,
        caption,
        bgColor,
      });
      setImageWebP(null);
      setCaption('');
      onClose();
    } catch {
      setError('Could not share story. Please try again.');
    } finally {
      setIsSharing(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" style={{ maxWidth: '440px' }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 style={{ fontSize: '17px' }}>Create Story</h3>
          <button type="button" className="post-icon-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleShare}>
          <div className="modal-body">
            {/* Story Type Tabs */}
            <div className="auth-tabs" style={{ marginBottom: 0 }}>
              <button
                type="button"
                className={`auth-tab ${storyType === 'photo' ? 'active' : ''}`}
                onClick={() => {
                  setStoryType('photo');
                  setError(null);
                }}
                style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
              >
                <ImageIcon size={15} /> Photo Story
              </button>
              <button
                type="button"
                className={`auth-tab ${storyType === 'text' ? 'active' : ''}`}
                onClick={() => {
                  setStoryType('text');
                  setError(null);
                }}
                style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
              >
                <Type size={15} /> Text Story
              </button>
            </div>

            {error && <div className="alert-banner">{error}</div>}

            {storyType === 'photo' ? (
              <>
                {imageWebP ? (
                  <div
                    style={{
                      position: 'relative',
                      height: '280px',
                      borderRadius: 'var(--radius-md)',
                      overflow: 'hidden',
                      border: '1px solid var(--border)',
                      background: '#0D1117',
                    }}
                  >
                    <img
                      src={imageWebP}
                      alt="Story preview"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    <button
                      type="button"
                      className="image-remove-btn"
                      onClick={() => setImageWebP(null)}
                      aria-label="Remove photo"
                    >
                      <X size={15} />
                    </button>
                  </div>
                ) : (
                  <label
                    style={{
                      height: '200px',
                      borderRadius: 'var(--radius-md)',
                      border: '1.5px dashed var(--border-strong)',
                      background: 'var(--surface-subtle)',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      cursor: 'pointer',
                      color: 'var(--ink-secondary)',
                    }}
                  >
                    <ImageIcon size={28} color="var(--coral)" />
                    <strong style={{ fontSize: '14px' }}>
                      {isProcessing ? 'Processing photo...' : 'Choose a Photo'}
                    </strong>
                    <span style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>
                      Visible for 24 hours
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={handleImagePick}
                      disabled={isProcessing}
                    />
                  </label>
                )}

                <div className="field-group">
                  <label className="field-label">Caption (Optional)</label>
                  <input
                    type="text"
                    className="input"
                    placeholder="Add a caption to your story..."
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                    maxLength={180}
                  />
                </div>
              </>
            ) : (
              <>
                <div
                  style={{
                    height: '240px',
                    borderRadius: 'var(--radius-md)',
                    background: bgColor,
                    padding: '24px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textAlign: 'center',
                  }}
                >
                  <textarea
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                    placeholder="Start typing your story..."
                    maxLength={220}
                    rows={4}
                    style={{
                      width: '100%',
                      background: 'transparent',
                      border: 'none',
                      outline: 'none',
                      color: '#FFFFFF',
                      fontSize: '20px',
                      fontWeight: 700,
                      textAlign: 'center',
                      resize: 'none',
                      fontFamily: 'var(--font-display)',
                    }}
                    autoFocus
                  />
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span className="field-label">Background</span>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    {STORY_BG_COLORS.map((swatch) => (
                      <button
                        key={swatch.id}
                        type="button"
                        className={`story-bg-swatch ${bgColor === swatch.color ? 'active' : ''}`}
                        style={{ background: swatch.color }}
                        onClick={() => setBgColor(swatch.color)}
                        title={swatch.label}
                        aria-label={swatch.label}
                      />
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-subtle btn-sm" onClick={onClose}>
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-coral btn-sm"
              disabled={isProcessing || isSharing}
            >
              {isSharing ? 'Sharing...' : 'Share to Story'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
