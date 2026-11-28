import React, { useState } from 'react';
import { Image as ImageIcon, X } from 'lucide-react';
import confetti from 'canvas-confetti';
import { PostPrivacy, UserProfileDoc } from '../../shared/types';
import { convertToWebP } from '../../shared/utils/webpConverter';

interface PostComposerProps {
  profile: UserProfileDoc | null;
  onCreatePost: (
    content: string,
    imageWebP?: string | null,
    privacy?: PostPrivacy,
    tags?: string[]
  ) => Promise<void> | void;
  onOpenAuth: () => void;
  isModal?: boolean;
  onCloseModal?: () => void;
}

export const PostComposer: React.FC<PostComposerProps> = ({
  profile,
  onCreatePost,
  onOpenAuth,
  isModal = false,
  onCloseModal,
}) => {
  const [content, setContent] = useState('');
  const [imageWebP, setImageWebP] = useState<string | null>(null);
  const [privacy, setPrivacy] = useState<PostPrivacy>('Public');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleImagePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsProcessing(true);
    try {
      const converted = await convertToWebP(file, 1200, 1200, 0.82);
      setImageWebP(converted);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() && !imageWebP) return;
    if (!profile) {
      onOpenAuth();
      return;
    }

    setIsSubmitting(true);
    try {
      const tags = content.match(/#[a-zA-Z0-9_]+/g)?.map((t) => t.slice(1)) || [];
      await onCreatePost(content.trim(), imageWebP, privacy, tags);
      setContent('');
      setImageWebP(null);
      if (onCloseModal) onCloseModal();
      confetti({
        particleCount: 40,
        spread: 55,
        origin: { y: 0.65 },
        colors: ['#FC7847', '#15616C'],
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className={isModal ? '' : 'card'} onSubmit={handleSubmit}>
      <div className="composer-top">
        <img
          src={profile?.avatar || '/images/app_icon.webp'}
          alt={profile?.displayName || 'Guest'}
          className="avatar-md"
        />
        <textarea
          className="textarea"
          rows={isModal ? 4 : 3}
          placeholder={
            profile
              ? `What's on your mind, ${profile.displayName.split(' ')[0]}? Add #tags to join topics...`
              : 'Sign in to share posts and photos with everyone...'
          }
          value={content}
          onChange={(e) => setContent(e.target.value)}
          autoFocus={isModal}
        />
      </div>

      {imageWebP && (
        <div className="image-preview-wrap">
          <img src={imageWebP} alt="Upload preview" />
          <button
            type="button"
            className="image-remove-btn"
            onClick={() => setImageWebP(null)}
            aria-label="Remove image"
          >
            <X size={15} />
          </button>
        </div>
      )}

      <div className="composer-footer">
        <div className="composer-tools">
          <label className="chip" style={{ cursor: 'pointer' }}>
            <ImageIcon size={15} color="var(--teal-ink)" />
            <span>{isProcessing ? 'Converting...' : 'Photo (.webp)'}</span>
            <input
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handleImagePick}
              disabled={isProcessing}
            />
          </label>

          <select
            className="chip"
            value={privacy}
            onChange={(e) => setPrivacy(e.target.value as PostPrivacy)}
            aria-label="Post privacy"
          >
            <option value="Public">Public</option>
            <option value="Friends">Friends</option>
            <option value="Only me">Only Me</option>
          </select>
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          {isModal && onCloseModal && (
            <button type="button" className="btn btn-subtle btn-sm" onClick={onCloseModal}>
              Cancel
            </button>
          )}
          <button
            type="submit"
            className="btn btn-coral btn-sm"
            disabled={(!content.trim() && !imageWebP) || isProcessing || isSubmitting}
          >
            {isSubmitting ? 'Posting...' : 'Post'}
          </button>
        </div>
      </div>
    </form>
  );
};
