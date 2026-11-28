import React, { useEffect, useRef, useState } from 'react';
import { ChevronUp, MessageCircle, Minus, Send, X } from 'lucide-react';
import { ChatMessage, UserProfileDoc } from '../../shared/types';
import { sendChatMessage, subscribeChatMessages } from './messengerService';

interface MessengerDockProps {
  profile: UserProfileDoc | null;
  onOpenAuth: () => void;
}

export const MessengerDock: React.FC<MessengerDockProps> = ({
  profile,
  onOpenAuth,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unsub = subscribeChatMessages('tambayan_lounge', setMessages);
    return () => unsub();
  }, []);

  useEffect(() => {
    if (isOpen && !isMinimized) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, isMinimized]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    if (!profile) {
      onOpenAuth();
      return;
    }
    const outgoing = text.trim();
    setText('');
    await sendChatMessage('tambayan_lounge', profile, outgoing);
  };

  return (
    <div className="messenger-dock">
      {!isOpen ? (
        <button
          type="button"
          className="messenger-fab"
          onClick={() => {
            setIsOpen(true);
            setIsMinimized(false);
          }}
          title="Open Tambayan Chat Lounge"
          aria-label="Open Chat Lounge"
        >
          <MessageCircle size={24} />
        </button>
      ) : (
        <div className="messenger-window">
          <div className="messenger-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span className="live-dot" style={{ background: '#FFF' }} />
              <strong style={{ fontSize: '14px' }}>Tambayan Chat Lounge</strong>
            </div>
            <div style={{ display: 'flex', gap: '6px' }}>
              <button
                type="button"
                onClick={() => setIsMinimized((prev) => !prev)}
                style={{ color: '#FFF' }}
                aria-label="Minimize chat"
              >
                {isMinimized ? <ChevronUp size={16} /> : <Minus size={16} />}
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                style={{ color: '#FFF' }}
                aria-label="Close chat"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {!isMinimized && (
            <>
              <div className="messenger-messages">
                {messages.length === 0 ? (
                  <p style={{ fontSize: '12px', color: 'var(--ink-muted)', margin: 'auto', textAlign: 'center' }}>
                    Say hello to everyone online!
                  </p>
                ) : (
                  messages.map((m) => {
                    const isMine = profile?.uid === m.senderId;
                    return (
                      <div
                        key={m.id}
                        style={{
                          display: 'flex',
                          flexDirection: isMine ? 'row-reverse' : 'row',
                          gap: '6px',
                          alignItems: 'flex-end',
                        }}
                      >
                        <img
                          src={m.senderAvatar}
                          alt={m.senderName}
                          style={{ width: '22px', height: '22px', borderRadius: '50%', objectFit: 'cover' }}
                        />
                        <div className={`messenger-bubble ${isMine ? 'mine' : 'theirs'}`}>
                          {!isMine && (
                            <div style={{ fontSize: '10px', fontWeight: 700, color: 'var(--ink-muted)', marginBottom: '2px' }}>
                              {m.senderName}
                            </div>
                          )}
                          <span>{m.text}</span>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={endRef} />
              </div>

              <form className="messenger-form" onSubmit={handleSend}>
                <input
                  type="text"
                  className="input"
                  style={{ borderRadius: 'var(--radius-full)', padding: '7px 12px', fontSize: '13px' }}
                  placeholder={profile ? 'Type a message...' : 'Sign in to chat...'}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                />
                <button
                  type="submit"
                  className="icon-btn"
                  style={{ background: 'var(--coral)', color: '#FFF', width: '34px', height: '34px', flexShrink: 0 }}
                  disabled={!text.trim()}
                  aria-label="Send message"
                >
                  <Send size={14} />
                </button>
              </form>
            </>
          )}
        </div>
      )}
    </div>
  );
};
