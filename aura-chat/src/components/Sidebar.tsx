import { useState } from 'react';
import { groupSessionsByDate, formatSessionDate } from '../utils/helpers';
import type { ChatSession, UserSession } from '../types';
import SettingsModal from './SettingsModal';

interface Props {
  sessions: ChatSession[];
  currentSessionId: string | null;
  user: UserSession;
  dark: boolean;
  onNewChat: () => void;
  onLoadSession: (id: string) => void;
  onDeleteSession: (id: string) => void;
  onLogout: () => void;
  onToggleTheme: () => void;
  onClearAllChats: () => void;
  onUpdateName: (name: string) => void;
}

export default function Sidebar({
  sessions, currentSessionId, user, dark,
  onNewChat, onLoadSession, onDeleteSession, onLogout,
  onToggleTheme, onClearAllChats, onUpdateName,
}: Props) {
  const groups = groupSessionsByDate(sessions);
  const [showSettings, setShowSettings] = useState(false);

  return (
    <>
    <div className="sidebar">
      {/* Header */}
      <div className="sidebar-header">
        <span className="sidebar-title">Chats</span>
        <button
          className="icon-btn settings-btn"
          title="Settings"
          onClick={() => setShowSettings(true)}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M19.14 12.94c.04-.3.06-.61.06-.94s-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.49.49 0 0 0-.59-.22l-2.39.96a6.9 6.9 0 0 0-1.62-.94l-.36-2.54a.48.48 0 0 0-.48-.41h-3.84a.48.48 0 0 0-.47.41l-.36 2.54a7.2 7.2 0 0 0-1.62.94l-2.39-.96a.48.48 0 0 0-.59.22L2.74 8.87a.47.47 0 0 0 .12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.36 1.04.67 1.62.94l.36 2.54c.06.24.28.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54a7.2 7.2 0 0 0 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32a.47.47 0 0 0-.12-.61l-2.01-1.58zM12 15.6A3.6 3.6 0 1 1 12 8.4a3.6 3.6 0 0 1 0 7.2z"/>
          </svg>
        </button>
      </div>

      {/* Chat list */}
      <div className="chat-list">
        <button className="new-chat-pill" onClick={onNewChat}>
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <path d="M19 11h-6V5h-2v6H5v2h6v6h2v-6h6z"/>
          </svg>
          New Chat
        </button>

        {sessions.length === 0 ? (
          <div className="chat-list-empty">No saved chats yet.</div>
        ) : (
          Object.entries(groups).map(([label, list]) => (
            <div key={label}>
              <div className="chat-group-label">{label}</div>
              {list.map(s => (
                <div
                  key={s.id}
                  className={`chat-list-item${s.id === currentSessionId ? ' active' : ''}`}
                  onClick={() => onLoadSession(s.id)}
                >
                  <div className="chat-item-info">
                    <div className="chat-item-title">{s.title || 'New Chat'}</div>
                    <div className="chat-item-date">{formatSessionDate(s.createdAt)}</div>
                  </div>
                  <button
                    className="chat-item-delete"
                    title="Delete chat"
                    onClick={e => { e.stopPropagation(); onDeleteSession(s.id); }}
                  >&times;</button>
                </div>
              ))}
            </div>
          ))
        )}
      </div>

      {/* User strip */}
      <div className="sidebar-user">
        <div className="sidebar-user-avatar">
          {(user.name || 'U')[0].toUpperCase()}
        </div>
        <div className="sidebar-user-info">
          <span className="sidebar-user-name">{user.name}</span>
          <span className="sidebar-user-email">{user.email}</span>
        </div>
        <button className="icon-btn logout-btn" title="Log out" onClick={onLogout}>
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5-5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z"/>
          </svg>
        </button>
      </div>
    </div>

    {showSettings && (
      <SettingsModal
        user={user}
        dark={dark}
        onToggleTheme={onToggleTheme}
        onClearAllChats={onClearAllChats}
        onUpdateName={onUpdateName}
        onClose={() => setShowSettings(false)}
      />
    )}
    </>
  );
}
