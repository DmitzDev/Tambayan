import React, { useEffect, useState } from 'react';
import { Plus, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { Story, UserProfileDoc } from '../../shared/types';
import { convertToWebP } from '../../shared/utils/webpConverter';
import { createStory } from './feedService';

interface StoriesBarProps {
  stories: Story[];
  profile: UserProfileDoc | null;
  onOpenAuth: () => void;
}

export const StoriesBar: React.FC<StoriesBarProps> = ({
  stories,
  profile,
  onOpenAuth,
}) => {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (activeIdx === null) return;
    setProgress(0);
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          if (activeIdx < stories.length - 1) {
            setActiveIdx(activeIdx + 1);
          } else {
            setActiveIdx(null);
          }
          return 0;
        }
        return prev + 2;
      });
    }, 100);
    return () => clearInterval(interval);
  }, [activeIdx, stories.length]);

  const handleStoryPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!profile) {
      onOpenAuth();
      return;
    }
    setIsUploading(true);
    try {
      const webp = await convertToWebP(file, 1080, 1920, 0.84);
      await createStory(profile, webp);
    } catch {
      // ignore conversion errors
    } finally {
      setIsUploading(false);
    }
  };

  const activeStory = activeIdx !== null ? stories[activeIdx] : null;

  return (
    <div>
      <div className="stories-row">
        <label className="story-tile">
          <img
            src={profile?.avatar || '/images/app_icon.webp'}
            alt="Add story"
            className="story-create-img"
          />
          <div className="story-create-plus">
            <Plus size={16} strokeWidth={3} />
          </div>
          <div className="story-create-label">
            {isUploading ? 'Uploading...' : 'Add Story'}
          </div>
          <input
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={handleStoryPick}
            disabled={isUploading}
          />
        </label>

        {stories.map((story, idx) => (
          <button
            key={story.id}
            type="button"
            className="story-tile"
            onClick={() => setActiveIdx(idx)}
            style={{ textAlign: 'left' }}
          >
            <img src={story.imageWebP} alt={story.authorName} className="story-img" />
            <div className="story-scrim" />
            <div className="story-ring">
              <img src={story.authorAvatar} alt={story.authorName} />
            </div>
            <span className="story-author">{story.authorName}</span>
          </button>
        ))}
      </div>

      {activeStory && (
        <div
          className="modal-backdrop"
          style={{ background: 'rgba(17, 19, 21, 0.92)' }}
          onClick={() => setActiveIdx(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'relative',
              width: '100%',
              maxWidth: '400px',
              height: '78vh',
              borderRadius: 'var(--radius-lg)',
              overflow: 'hidden',
              background: '#000',
            }}
          >
            <div
              style={{
                position: 'absolute',
                top: '12px',
                left: '12px',
                right: '12px',
                height: '3px',
                background: 'rgba(255,255,255,0.3)',
                borderRadius: '2px',
                zIndex: 10,
              }}
            >
              <div
                style={{
                  height: '100%',
                  width: `${progress}%`,
                  background: '#FFF',
                  transition: 'width 0.1s linear',
                }}
              />
            </div>

            <div
              style={{
                position: 'absolute',
                top: '22px',
                left: '14px',
                right: '14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                zIndex: 10,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <img src={activeStory.authorAvatar} alt={activeStory.authorName} className="avatar-sm" />
                <span style={{ color: '#FFF', fontSize: '13px', fontWeight: 700 }}>
                  {activeStory.authorName}
                </span>
              </div>
              <button type="button" onClick={() => setActiveIdx(null)} style={{ color: '#FFF' }}>
                <X size={20} />
              </button>
            </div>

            <img src={activeStory.imageWebP} alt="Story" className="story-img" />

            {activeIdx !== null && activeIdx > 0 && (
              <button
                type="button"
                onClick={() => setActiveIdx(activeIdx - 1)}
                style={{
                  position: 'absolute',
                  left: '10px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: '34px',
                  height: '34px',
                  borderRadius: '50%',
                  background: 'rgba(0,0,0,0.55)',
                  color: '#FFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <ChevronLeft size={20} />
              </button>
            )}

            {activeIdx !== null && activeIdx < stories.length - 1 && (
              <button
                type="button"
                onClick={() => setActiveIdx(activeIdx + 1)}
                style={{
                  position: 'absolute',
                  right: '10px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: '34px',
                  height: '34px',
                  borderRadius: '50%',
                  background: 'rgba(0,0,0,0.55)',
                  color: '#FFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <ChevronRight size={20} />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
