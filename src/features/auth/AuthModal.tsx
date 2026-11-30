import React, { useState } from 'react';
import { Camera, X } from 'lucide-react';
import { convertToWebP } from '../../shared/utils/webpConverter';
import { mapAuthError, registerWithEmail, signInWithEmail } from './authService';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [avatarWebP, setAvatarWebP] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleAvatarPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const webp = await convertToWebP(file, 320, 320, 0.82);
      setAvatarWebP(webp);
    } catch {
      setError('Could not process profile picture.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (isRegister) {
        if (!name.trim()) throw new Error('Please enter your full name.');
        await registerWithEmail(name, email, password, avatarWebP);
      } else {
        await signInWithEmail(email, password);
      }
      onClose();
    } catch (err: any) {
      setError(mapAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" style={{ maxWidth: '420px' }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <img
              src="/images/logo.webp"
              alt="Tambayan"
              style={{ width: '28px', height: '28px', borderRadius: '50%', objectFit: 'cover' }}
            />
            <h3 style={{ fontSize: '17px' }}>
              {isRegister ? 'Create Tambayan Account' : 'Log in to Tambayan'}
            </h3>
          </div>
          <button type="button" className="post-icon-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && <div className="alert-banner">{error}</div>}

            {isRegister && (
              <>
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '4px' }}>
                  <label
                    className="profile-avatar-wrap"
                    style={{ cursor: 'pointer', display: 'inline-block' }}
                    title="Click to upload profile picture"
                  >
                    <img
                      src={avatarWebP || '/images/logo.webp'}
                      alt="Profile picture"
                      className="avatar-lg"
                      style={{ width: '76px', height: '76px' }}
                    />
                    <span className="profile-avatar-edit">
                      <Camera size={14} />
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={handleAvatarPick}
                    />
                  </label>
                </div>

                <div className="field-group">
                  <label className="field-label">Full Name</label>
                  <input
                    type="text"
                    className="input"
                    placeholder="e.g. Alex Reyes"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
              </>
            )}

            <div className="field-group">
              <label className="field-label">Email Address</label>
              <input
                type="email"
                className="input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="field-group">
              <label className="field-label">Password</label>
              <input
                type="password"
                className="input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
              />
            </div>
          </div>

          <div className="modal-footer" style={{ justifyContent: 'space-between' }}>
            <button
              type="button"
              onClick={() => {
                setIsRegister((prev) => !prev);
                setError(null);
              }}
              style={{ fontSize: '13px', fontWeight: 700, color: 'var(--teal-ink)' }}
            >
              {isRegister ? 'Have an account? Log In' : 'Need an account? Sign Up'}
            </button>

            <button type="submit" className="btn btn-coral" disabled={loading}>
              {loading ? 'Please wait...' : isRegister ? 'Sign Up' : 'Log In'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
