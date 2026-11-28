import React, { useState } from 'react';
import { Eye, EyeOff, Sun, Moon, MessageCircle, Users, Radio, ArrowRight, Camera } from 'lucide-react';
import { convertToWebP } from '../../shared/utils/webpConverter';
import { mapAuthError, registerWithEmail, signInWithEmail } from './authService';

interface LandingAuthViewProps {
  isDark: boolean;
  onToggleTheme: () => void;
  onExploreGuest: () => void;
}

export const LandingAuthView: React.FC<LandingAuthViewProps> = ({
  isDark,
  onToggleTheme,
  onExploreGuest,
}) => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [avatarWebP, setAvatarWebP] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAvatarPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const webp = await convertToWebP(file, 320, 320, 0.82);
      setAvatarWebP(webp);
    } catch {
      setError('Could not process profile picture. Please try another image.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      if (mode === 'signup') {
        if (!fullName.trim()) {
          throw new Error('Please enter your full name.');
        }
        await registerWithEmail(fullName, email, password, avatarWebP);
      } else {
        await signInWithEmail(email, password);
      }
    } catch (err: any) {
      setError(mapAuthError(err));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <header className="auth-topbar">
        <div className="brand-btn" style={{ cursor: 'default' }}>
          <div className="brand-mark">
            <img src="/images/app_icon.webp" alt="Tambayan" />
          </div>
          <div>
            <span className="brand-wordmark">Tambayan</span>
            <span className="brand-tagline">Social Network for Everyone</span>
          </div>
        </div>

        <button
          type="button"
          className="icon-btn"
          onClick={onToggleTheme}
          title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          aria-label="Toggle theme"
        >
          {isDark ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </header>

      <main className="auth-main">
        {/* Left Brand Column */}
        <div>
          <h1 className="auth-hero-title">
            Your place to<br />
            connect, share &<br />
            <span>hang out live</span>.
          </h1>
          <p className="auth-hero-sub">
            Tambayan brings friends, communities, and real-time conversations together in one
            clean, fast social space built for everyone.
          </p>

          <div className="auth-pillars">
            <div className="auth-pillar">
              <div className="auth-pillar-icon">
                <MessageCircle size={18} />
              </div>
              <strong style={{ fontSize: '14px' }}>Live Feed</strong>
              <span style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>
                Real-time posts, reactions, stories, and threaded replies.
              </span>
            </div>

            <div className="auth-pillar">
              <div className="auth-pillar-icon">
                <Users size={18} />
              </div>
              <strong style={{ fontSize: '14px' }}>Open Groups</strong>
              <span style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>
                Create communities around hobbies, local spots, and ideas.
              </span>
            </div>

            <div className="auth-pillar">
              <div className="auth-pillar-icon">
                <Radio size={18} />
              </div>
              <strong style={{ fontSize: '14px' }}>Hangout Rooms</strong>
              <span style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>
                Drop into live lounges and chat with people online now.
              </span>
            </div>
          </div>
        </div>

        {/* Right Auth Card */}
        <div className="auth-card">
          <div className="auth-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
              onClick={() => {
                setMode('login');
                setError(null);
              }}
            >
              Log In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signup'}
              className={`auth-tab ${mode === 'signup' ? 'active' : ''}`}
              onClick={() => {
                setMode('signup');
                setError(null);
              }}
            >
              Create Account
            </button>
          </div>

          {error && (
            <div className="alert-banner" style={{ marginBottom: '16px' }}>
              {error}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}
          >
            {mode === 'signup' && (
              <>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <img
                    src={avatarWebP || '/images/app_icon.webp'}
                    alt="Profile preview"
                    className="avatar-lg"
                    style={{ width: '56px', height: '56px' }}
                  />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <label className="chip" style={{ cursor: 'pointer', alignSelf: 'flex-start' }}>
                      <Camera size={14} color="var(--coral)" />
                      <span>{avatarWebP ? 'Change Profile Photo' : 'Upload Profile Photo'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        style={{ display: 'none' }}
                        onChange={handleAvatarPick}
                      />
                    </label>
                    <span style={{ fontSize: '11px', color: 'var(--ink-muted)' }}>
                      Optional • Automatically compressed to .webp
                    </span>
                  </div>
                </div>

                <div className="field-group">
                  <label className="field-label" htmlFor="auth-fullname">
                    Full Name
                  </label>
                  <input
                    id="auth-fullname"
                    type="text"
                    className="input"
                    placeholder="e.g. Alex Reyes"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                  />
                </div>
              </>
            )}

            <div className="field-group">
              <label className="field-label" htmlFor="auth-email">
                Email Address
              </label>
              <input
                id="auth-email"
                type="email"
                className="input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="auth-password">
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  className="input"
                  style={{ paddingRight: '42px' }}
                  placeholder={mode === 'signup' ? 'At least 6 characters' : 'Enter password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  style={{
                    position: 'absolute',
                    right: '10px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--ink-muted)',
                    padding: '4px',
                  }}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-coral btn-full"
              style={{ marginTop: '4px', height: '42px' }}
              disabled={isLoading}
            >
              {isLoading
                ? 'Please wait...'
                : mode === 'signup'
                ? 'Create Tambayan Account'
                : 'Log In to Tambayan'}
            </button>
          </form>

          <div
            style={{
              marginTop: '18px',
              paddingTop: '16px',
              borderTop: '1px solid var(--border)',
              textAlign: 'center',
            }}
          >
            <button
              type="button"
              className="btn btn-teal-outline btn-full"
              onClick={onExploreGuest}
            >
              <span>Browse as Guest</span>
              <ArrowRight size={15} />
            </button>
          </div>
        </div>
      </main>

      <footer className="auth-footer">
        Tambayan © {new Date().getFullYear()} • Real-time Social Network for Everyone
      </footer>
    </div>
  );
};
