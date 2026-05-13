import { useState } from 'react';
import { getUsers, saveUsers } from '../utils/auth';
import type { UserSession } from '../types';

interface Props {
  user: UserSession;
  dark: boolean;
  onToggleTheme: () => void;
  onClearAllChats: () => void;
  onUpdateName: (name: string) => void;
  onClose: () => void;
}

export default function SettingsModal({ user, dark, onToggleTheme, onClearAllChats, onUpdateName, onClose }: Props) {
  const [name, setName]   = useState(user.name);
  const [saved, setSaved] = useState(false);

  function saveName() {
    const trimmed = name.trim();
    if (!trimmed || trimmed === user.name) return;
    const users = getUsers();
    if (users[user.email]) {
      users[user.email].name = trimmed;
      saveUsers(users);
    }
    try {
      const raw = localStorage.getItem('aiChatSession');
      if (raw) {
        const s = JSON.parse(raw);
        s.name = trimmed;
        localStorage.setItem('aiChatSession', JSON.stringify(s));
      }
    } catch { /* ignore */ }
    onUpdateName(trimmed);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  function handleClearChats() {
    if (window.confirm('Delete all chat history? This cannot be undone.')) {
      onClearAllChats();
      onClose();
    }
  }

  return (
    <div className="settings-overlay" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="settings-modal">

        {/* Header */}
        <div className="settings-header">
          <h2>Settings</h2>
          <button className="settings-close-btn" onClick={onClose} title="Close">&times;</button>
        </div>

        {/* ── Account ── */}
        <section className="settings-section">
          <h3 className="settings-section-title">Account</h3>

          <div className="settings-field">
            <label>Display Name</label>
            <div className="settings-input-row">
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Your name"
                maxLength={40}
              />
              <button
                className={`settings-save-btn${saved ? ' saved' : ''}`}
                onClick={saveName}
                disabled={!name.trim() || name.trim() === user.name}
              >
                {saved ? '✓ Saved' : 'Save'}
              </button>
            </div>
          </div>

          <div className="settings-field">
            <label>Email</label>
            <input type="text" value={user.email} readOnly className="settings-readonly" />
          </div>
        </section>

        {/* ── Appearance ── */}
        <section className="settings-section">
          <h3 className="settings-section-title">Appearance</h3>
          <div className="settings-row">
            <div>
              <div className="settings-row-label">Theme</div>
              <div className="settings-row-sub">{dark ? 'Dark mode is active' : 'Light mode is active'}</div>
            </div>
            <button
              className={`settings-toggle${dark ? ' on' : ''}`}
              onClick={onToggleTheme}
              title="Toggle theme"
            >
              <span className="settings-toggle-thumb" />
            </button>
          </div>
        </section>

        {/* ── Data ── */}
        <section className="settings-section">
          <h3 className="settings-section-title">Data</h3>
          <div className="settings-row">
            <div>
              <div className="settings-row-label">Chat History</div>
              <div className="settings-row-sub">Permanently delete all saved conversations</div>
            </div>
            <button className="settings-danger-btn" onClick={handleClearChats}>
              Clear All
            </button>
          </div>
        </section>

        {/* ── About ── */}
        <section className="settings-section settings-section--last">
          <h3 className="settings-section-title">About</h3>
          <div className="settings-info-row"><span>App</span><span>OrbitChat</span></div>
          <div className="settings-info-row"><span>Version</span><span>1.0.0</span></div>
          <div className="settings-info-row"><span>Storage</span><span>Local (browser only)</span></div>
        </section>

      </div>
    </div>
  );
}
