import React, { useRef, useState } from 'react';
import { ReactionType } from '../../shared/types';

interface ReactionsBarProps {
  currentReaction?: ReactionType;
  reactions: Record<ReactionType, number>;
  onSelectReaction: (type: ReactionType) => void;
}

const REACTIONS: Record<ReactionType, { emoji: string; label: string }> = {
  like: { emoji: '👍', label: 'Like' },
  love: { emoji: '❤️', label: 'Love' },
  haha: { emoji: '😆', label: 'Haha' },
  wow: { emoji: '😮', label: 'Wow' },
  sad: { emoji: '😢', label: 'Sad' },
  angry: { emoji: '😡', label: 'Angry' },
};

export const ReactionsBar: React.FC<ReactionsBarProps> = ({
  currentReaction,
  reactions,
  onSelectReaction,
}) => {
  const [showPicker, setShowPicker] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleEnter = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setShowPicker(true);
  };

  const handleLeave = () => {
    timerRef.current = setTimeout(() => setShowPicker(false), 220);
  };

  const total = Object.values(reactions).reduce((a, b) => a + b, 0);
  const topEmojis = (Object.keys(reactions) as ReactionType[])
    .filter((k) => reactions[k] > 0)
    .sort((a, b) => reactions[b] - reactions[a])
    .slice(0, 3)
    .map((k) => REACTIONS[k].emoji);

  return (
    <div
      className="reactions-wrap"
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
    >
      {showPicker && (
        <div className="reactions-popover">
          {(Object.keys(REACTIONS) as ReactionType[]).map((type) => (
            <button
              key={type}
              type="button"
              className="reaction-emoji"
              title={REACTIONS[type].label}
              onClick={() => {
                onSelectReaction(type);
                setShowPicker(false);
              }}
            >
              {REACTIONS[type].emoji}
            </button>
          ))}
        </div>
      )}

      <button
        type="button"
        className={`post-action-btn ${currentReaction ? 'active' : ''}`}
        onClick={() => onSelectReaction(currentReaction || 'like')}
      >
        <span style={{ fontSize: '16px', lineHeight: 1 }}>
          {currentReaction ? REACTIONS[currentReaction].emoji : '👍'}
        </span>
        <span>{currentReaction ? REACTIONS[currentReaction].label : 'Like'}</span>
        {total > 0 && (
          <span style={{ fontWeight: 700, marginLeft: '2px' }}>
            {topEmojis.join('')} {total}
          </span>
        )}
      </button>
    </div>
  );
};
