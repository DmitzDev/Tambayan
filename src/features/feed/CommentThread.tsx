import React, { useState } from 'react';
import { Send, CornerDownRight, X } from 'lucide-react';
import { CommentItem, UserProfileDoc } from '../../shared/types';
import { formatRelativeTime } from '../../shared/utils/timeUtils';

interface CommentThreadProps {
  comments: CommentItem[];
  postId: string;
  profile: UserProfileDoc | null;
  onAddComment: (postId: string, text: string, parentId?: string | null) => void;
  onOpenAuth: () => void;
}

export const CommentThread: React.FC<CommentThreadProps> = ({
  comments,
  postId,
  profile,
  onAddComment,
  onOpenAuth,
}) => {
  const [text, setText] = useState('');
  const [replyingTo, setReplyingTo] = useState<CommentItem | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    if (!profile) {
      onOpenAuth();
      return;
    }
    onAddComment(postId, text.trim(), replyingTo ? replyingTo.id : null);
    setText('');
    setReplyingTo(null);
  };

  const topLevel = comments.filter((c) => !c.parentId);
  const repliesOf = (id: string) => comments.filter((c) => c.parentId === id);

  return (
    <div className="comments-section">
      {topLevel.length === 0 ? (
        <p style={{ fontSize: '13px', color: 'var(--ink-muted)' }}>
          No comments yet. Be the first to reply.
        </p>
      ) : (
        topLevel.map((comment) => {
          const replies = repliesOf(comment.id);
          return (
            <div key={comment.id} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                <img src={comment.authorAvatar} alt={comment.authorName} className="avatar-sm" />
                <div style={{ flex: 1 }}>
                  <div className="comment-bubble">
                    <span className="comment-author">{comment.authorName}</span>
                    <p className="comment-text">{comment.content}</p>
                  </div>
                  <div style={{ display: 'flex', gap: '12px', marginTop: '4px', paddingLeft: '4px' }}>
                    <span style={{ fontSize: '11px', color: 'var(--ink-muted)' }}>
                      {formatRelativeTime(comment.createdAt)}
                    </span>
                    <button
                      type="button"
                      onClick={() => setReplyingTo(comment)}
                      style={{ fontSize: '11px', fontWeight: 700, color: 'var(--coral)' }}
                    >
                      Reply
                    </button>
                  </div>
                </div>
              </div>

              {replies.length > 0 && (
                <div style={{ marginLeft: '36px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {replies.map((reply) => (
                    <div key={reply.id} style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                      <CornerDownRight size={14} color="var(--ink-muted)" style={{ marginTop: '6px' }} />
                      <img
                        src={reply.authorAvatar}
                        alt={reply.authorName}
                        style={{ width: '24px', height: '24px', borderRadius: '50%', objectFit: 'cover' }}
                      />
                      <div className="comment-bubble" style={{ padding: '6px 10px' }}>
                        <span className="comment-author" style={{ fontSize: '12px' }}>
                          {reply.authorName}
                        </span>
                        <p className="comment-text" style={{ fontSize: '12px' }}>
                          {reply.content}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })
      )}

      {replyingTo && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'var(--coral-tint)',
            color: 'var(--coral)',
            padding: '6px 12px',
            borderRadius: 'var(--radius-sm)',
            fontSize: '12px',
            fontWeight: 700,
          }}
        >
          <span>Replying to {replyingTo.authorName}</span>
          <button type="button" onClick={() => setReplyingTo(null)} style={{ color: 'var(--coral)' }}>
            <X size={14} />
          </button>
        </div>
      )}

      <form className="comment-form" onSubmit={handleSubmit}>
        <input
          type="text"
          className="input"
          style={{ borderRadius: 'var(--radius-full)', padding: '8px 14px' }}
          placeholder={replyingTo ? `Reply to ${replyingTo.authorName}...` : 'Write a comment...'}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button
          type="submit"
          className="icon-btn"
          style={{ background: 'var(--coral)', color: '#FFF', flexShrink: 0 }}
          disabled={!text.trim()}
          aria-label="Send comment"
        >
          <Send size={14} />
        </button>
      </form>
    </div>
  );
};
