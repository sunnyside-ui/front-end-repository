import { useState, useEffect, type FormEvent } from 'react';
import { getUsers, saveUsers, setSession } from '../utils/auth';
import type { UserSession } from '../types';

interface Props {
  onLogin: (session: UserSession) => void;
}

type Tab = 'signin' | 'signup';

export default function AuthPage({ onLogin }: Props) {
  const [tab, setTab] = useState<Tab>('signin');
  const [error, setError] = useState('');

  // Sign-in fields
  const [siEmail,    setSiEmail]    = useState('');
  const [siPassword, setSiPassword] = useState('');
  const [siShowPw,   setSiShowPw]   = useState(false);

  // Sign-up fields
  const [suName,        setSuName]        = useState('');
  const [suEmail,       setSuEmail]       = useState('');
  const [suPassword,    setSuPassword]    = useState('');
  const [suConfirm,     setSuConfirm]     = useState('');
  const [suShowPw,      setSuShowPw]      = useState(false);
  const [suShowConfirm, setSuShowConfirm] = useState(false);

  useEffect(() => {
    document.body.classList.add('auth-page');
    document.body.classList.remove('chat-page');
    return () => { document.body.classList.remove('auth-page'); };
  }, []);

  function switchTab(t: Tab) {
    setError('');
    setTab(t);
  }

  function handleSignIn(e: FormEvent) {
    e.preventDefault();
    setError('');
    const email = siEmail.trim().toLowerCase();
    if (!email || !siPassword) return setError('Please fill in all fields.');
    const users = getUsers();
    const user  = users[email];
    if (!user)                      return setError('No account found with that email.');
    if (user.password !== siPassword) return setError('Incorrect password.');
    setSession(user);
    onLogin({ email: user.email, name: user.name });
  }

  function handleSignUp(e: FormEvent) {
    e.preventDefault();
    setError('');
    const name  = suName.trim();
    const email = suEmail.trim().toLowerCase();
    if (!name || !email || !suPassword || !suConfirm) return setError('Please fill in all fields.');
    if (suPassword.length < 6)   return setError('Password must be at least 6 characters.');
    if (suPassword !== suConfirm) return setError('Passwords do not match.');
    const users = getUsers();
    if (users[email]) return setError('An account with this email already exists.');
    users[email] = { email, name, password: suPassword };
    saveUsers(users);
    setSession(users[email]);
    onLogin({ email, name });
  }

  return (
    <>
      <div className="auth-bg">
        <div className="auth-blob auth-blob-1" />
        <div className="auth-blob auth-blob-2" />
        <div className="auth-blob auth-blob-3" />
      </div>

      <div className="auth-card">
        <div className="auth-logo"><span>✦</span></div>
        <h1 className="auth-brand">OrbitChat</h1>
        <p className="auth-tagline">Your intelligent conversation companion</p>

        <div className="auth-tabs">
          <button
            className={`auth-tab${tab === 'signin' ? ' active' : ''}`}
            onClick={() => switchTab('signin')}
          >Sign In</button>
          <button
            className={`auth-tab${tab === 'signup' ? ' active' : ''}`}
            onClick={() => switchTab('signup')}
          >Create Account</button>
        </div>

        {error && <div className="auth-error visible">{error}</div>}

        {/* ── Sign In ── */}
        {tab === 'signin' && (
          <form className="auth-form" onSubmit={handleSignIn} noValidate>
            <div className="auth-field">
              <label>Email</label>
              <div className="auth-input-wrap">
                <svg className="field-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z"/>
                </svg>
                <input
                  type="email" value={siEmail}
                  onChange={e => setSiEmail(e.target.value)}
                  placeholder="you@example.com" autoComplete="email"
                />
              </div>
            </div>

            <div className="auth-field">
              <label>Password</label>
              <div className="auth-input-wrap">
                <svg className="field-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18 8h-1V6A5 5 0 0 0 7 6v2H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10a2 2 0 0 0-2-2zm-6 9a2 2 0 1 1 0-4 2 2 0 0 1 0 4zm3.1-9H8.9V6a3.1 3.1 0 0 1 6.2 0v2z"/>
                </svg>
                <input
                  type={siShowPw ? 'text' : 'password'} value={siPassword}
                  onChange={e => setSiPassword(e.target.value)}
                  placeholder="••••••••" autoComplete="current-password"
                />
                <button
                  type="button" className="toggle-pw"
                  style={{ opacity: siShowPw ? 1 : 0.4 }}
                  onClick={() => setSiShowPw(p => !p)}
                >👁</button>
              </div>
            </div>

            <div className="auth-forgot">
              <a href="#" onClick={e => e.preventDefault()}>Forgot password?</a>
            </div>

            <button type="submit" className="auth-submit">
              <span>Sign In</span>
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M10 17l5-5-5-5v10z"/>
              </svg>
            </button>
          </form>
        )}

        {/* ── Sign Up ── */}
        {tab === 'signup' && (
          <form className="auth-form" onSubmit={handleSignUp} noValidate>
            <div className="auth-field">
              <label>Display Name</label>
              <div className="auth-input-wrap">
                <svg className="field-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z"/>
                </svg>
                <input
                  type="text" value={suName}
                  onChange={e => setSuName(e.target.value)}
                  placeholder="Your name" autoComplete="name"
                />
              </div>
            </div>

            <div className="auth-field">
              <label>Email</label>
              <div className="auth-input-wrap">
                <svg className="field-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z"/>
                </svg>
                <input
                  type="email" value={suEmail}
                  onChange={e => setSuEmail(e.target.value)}
                  placeholder="you@example.com" autoComplete="email"
                />
              </div>
            </div>

            <div className="auth-field">
              <label>Password</label>
              <div className="auth-input-wrap">
                <svg className="field-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18 8h-1V6A5 5 0 0 0 7 6v2H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10a2 2 0 0 0-2-2zm-6 9a2 2 0 1 1 0-4 2 2 0 0 1 0 4zm3.1-9H8.9V6a3.1 3.1 0 0 1 6.2 0v2z"/>
                </svg>
                <input
                  type={suShowPw ? 'text' : 'password'} value={suPassword}
                  onChange={e => setSuPassword(e.target.value)}
                  placeholder="Min. 6 characters" autoComplete="new-password"
                />
                <button
                  type="button" className="toggle-pw"
                  style={{ opacity: suShowPw ? 1 : 0.4 }}
                  onClick={() => setSuShowPw(p => !p)}
                >👁</button>
              </div>
            </div>

            <div className="auth-field">
              <label>Confirm Password</label>
              <div className="auth-input-wrap">
                <svg className="field-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18 8h-1V6A5 5 0 0 0 7 6v2H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10a2 2 0 0 0-2-2zm-6 9a2 2 0 1 1 0-4 2 2 0 0 1 0 4zm3.1-9H8.9V6a3.1 3.1 0 0 1 6.2 0v2z"/>
                </svg>
                <input
                  type={suShowConfirm ? 'text' : 'password'} value={suConfirm}
                  onChange={e => setSuConfirm(e.target.value)}
                  placeholder="Repeat password" autoComplete="new-password"
                />
                <button
                  type="button" className="toggle-pw"
                  style={{ opacity: suShowConfirm ? 1 : 0.4 }}
                  onClick={() => setSuShowConfirm(p => !p)}
                >👁</button>
              </div>
            </div>

            <button type="submit" className="auth-submit">
              <span>Create Account</span>
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M10 17l5-5-5-5v10z"/>
              </svg>
            </button>
          </form>
        )}
      </div>
    </>
  );
}
