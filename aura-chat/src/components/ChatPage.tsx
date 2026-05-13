import { useState, useEffect, useRef, type KeyboardEvent } from 'react';
import Sidebar from './Sidebar';
import MessageBubble from './MessageBubble';
import WelcomeScreen from './WelcomeScreen';
import TypingIndicator from './TypingIndicator';
import AttachPreview from './AttachPreview';
import { clearSession } from '../utils/auth';
import {
  loadSessions, saveSessions, createSession,
  deleteSession as removeSession, toStorable,
} from '../utils/storage';
import { getTime, formatBytes, getFileEmoji, autoReplies, fileReplies } from '../utils/helpers';
import type { UserSession, Message, ChatSession, PendingFile } from '../types';

interface Props {
  session: UserSession;
  onLogout: () => void;
}

export default function ChatPage({ session, onLogout }: Props) {
  const [dark,             setDark]             = useState(() => document.body.classList.contains('dark'));
  const [sidebarOpen,      setSidebarOpen]       = useState(false);
  const [sessions,         setSessions]          = useState<ChatSession[]>(() => loadSessions(session.email));
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [messages,         setMessages]          = useState<Message[]>([]);
  const [showWelcome,      setShowWelcome]       = useState(true);
  const [inputText,        setInputText]         = useState('');
  const [pendingFiles,     setPendingFiles]       = useState<PendingFile[]>([]);
  const [isTyping,         setIsTyping]           = useState(false);
  const [dragOver,         setDragOver]           = useState(false);
  const [headerTitle,      setHeaderTitle]        = useState('New Chat');
  const [displayName,      setDisplayName]        = useState(session.name);

  // Refs for stale-closure-safe access inside setTimeout
  const sessionIdRef  = useRef<string | null>(null);
  const chatBodyRef   = useRef<HTMLDivElement>(null);
  const fileInputRef  = useRef<HTMLInputElement>(null);
  const dragCounter   = useRef(0);

  useEffect(() => {
    document.body.classList.add('chat-page');
    document.body.classList.remove('auth-page');
    return () => { document.body.classList.remove('chat-page'); };
  }, []);

  // Keep ref in sync with state
  useEffect(() => { sessionIdRef.current = currentSessionId; }, [currentSessionId]);

  // Boot: load first session or create new
  useEffect(() => {
    const all = loadSessions(session.email);
    if (all.length > 0) loadSessionById(all[0].id, all);
    else                startNewChat(all);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function scrollToBottom() {
    if (chatBodyRef.current)
      chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
  }

  function refreshSessions() {
    setSessions(loadSessions(session.email));
  }

  function startNewChat(existingSessions?: ChatSession[]) {
    void existingSessions;
    setPendingFiles([]);
    setMessages([]);
    setShowWelcome(true);
    setHeaderTitle('New Chat');
    const id = createSession(session.email);
    setCurrentSessionId(id);
    sessionIdRef.current = id;
    refreshSessions();
  }

  function loadSessionById(id: string, allSessions?: ChatSession[]) {
    const list = allSessions ?? loadSessions(session.email);
    const s    = list.find(x => x.id === id);
    if (!s) return;
    setPendingFiles([]);
    setMessages(s.messages);
    setCurrentSessionId(id);
    sessionIdRef.current = id;
    setHeaderTitle(s.title || 'New Chat');
    setShowWelcome(s.messages.length === 0);
    refreshSessions();
    setTimeout(scrollToBottom, 50);
  }

  function handleDeleteSession(id: string) {
    removeSession(session.email, id);
    const remaining = loadSessions(session.email);
    setSessions(remaining);
    if (currentSessionId === id) {
      if (remaining.length > 0) loadSessionById(remaining[0].id, remaining);
      else                      startNewChat(remaining);
    }
  }

  function toggleTheme() {
    const isDark = document.body.classList.toggle('dark');
    setDark(isDark);
    localStorage.setItem('orbitChatTheme', isDark ? 'dark' : 'light');
  }

  function handleLogout() {
    clearSession();
    onLogout();
  }

  function handleClearAllChats() {
    saveSessions(session.email, []);
    setSessions([]);
    startNewChat([]);
  }

  function addFilesToPending(fileList: FileList) {
    Array.from(fileList).forEach(file => {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = e => {
          setPendingFiles(prev => [...prev, { file, dataUrl: e.target?.result as string }]);
        };
        reader.readAsDataURL(file);
      } else {
        setPendingFiles(prev => [...prev, { file, dataUrl: null }]);
      }
    });
  }

  function persistMessages(msgs: Message[], sid: string | null, currentTitle: string) {
    if (!sid) return;
    const all = loadSessions(session.email);
    const idx = all.findIndex(s => s.id === sid);
    if (idx === -1) return;
    all[idx].messages = msgs.map(toStorable);
    if (!all[idx].title) {
      const first = msgs.find(m => m.side === 'right');
      if (first) {
        const title = (first.type === 'text' ? first.content : first.fileName).slice(0, 45);
        all[idx].title = title;
        if (title !== currentTitle) setHeaderTitle(title);
      }
    }
    saveSessions(session.email, all);
    setSessions([...all]);
  }

  function sendMessage() {
    const text     = inputText.trim();
    const hasFiles = pendingFiles.length > 0;
    if (!text && !hasFiles) return;

    setShowWelcome(false);
    const filesToSend = [...pendingFiles];
    setPendingFiles([]);

    const time        = getTime();
    const newMessages: Message[] = [];

    filesToSend.forEach(entry => {
      if (entry.dataUrl) {
        newMessages.push({ type: 'image', side: 'right', content: entry.dataUrl, fileName: entry.file.name, time });
      } else {
        newMessages.push({
          type: 'file', side: 'right', time,
          fileName: entry.file.name,
          fileSize: formatBytes(entry.file.size),
          emoji:    getFileEmoji(entry.file.name),
          objectUrl: URL.createObjectURL(entry.file),
        });
      }
    });

    if (text) {
      newMessages.push({ type: 'text', side: 'right', content: text, time });
      setInputText('');
    }

    const updatedMessages = [...messages, ...newMessages];
    setMessages(updatedMessages);
    persistMessages(updatedMessages, sessionIdRef.current, headerTitle);
    setTimeout(scrollToBottom, 50);

    // Bot reply
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      const pool  = hasFiles ? fileReplies : autoReplies;
      const reply = pool[Math.floor(Math.random() * pool.length)];
      const botMsg: Message = { type: 'text', side: 'left', content: reply, time: getTime() };
      const withBot = [...updatedMessages, botMsg];
      setMessages(withBot);
      persistMessages(withBot, sessionIdRef.current, headerTitle);
      setTimeout(scrollToBottom, 50);
    }, 1200 + Math.random() * 800);
  }

  // Drag & drop
  function onDragEnter(e: React.DragEvent) {
    e.preventDefault();
    dragCounter.current++;
    setDragOver(true);
  }
  function onDragLeave() {
    dragCounter.current--;
    if (dragCounter.current === 0) setDragOver(false);
  }
  function onDragOver(e: React.DragEvent) { e.preventDefault(); }
  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    dragCounter.current = 0;
    setDragOver(false);
    if (e.dataTransfer.files.length) addFilesToPending(e.dataTransfer.files);
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  return (
    <div className={`app-shell${sidebarOpen ? ' sidebar-open' : ''}`}>
      <Sidebar
        sessions={sessions}
        currentSessionId={currentSessionId}
        user={{ ...session, name: displayName }}
        dark={dark}
        onNewChat={() => startNewChat()}
        onLoadSession={loadSessionById}
        onDeleteSession={handleDeleteSession}
        onLogout={handleLogout}
        onToggleTheme={toggleTheme}
        onClearAllChats={handleClearAllChats}
        onUpdateName={setDisplayName}
      />

      <div
        className="chat-wrapper"
        onDragEnter={onDragEnter}
        onDragLeave={onDragLeave}
        onDragOver={onDragOver}
        onDrop={onDrop}
      >
        {/* ── Header ── */}
        <div className="chat-header">
          <button
            className="icon-btn sidebar-toggle-btn"
            onClick={() => setSidebarOpen(o => !o)}
            title="Chat history"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"/>
            </svg>
          </button>

          <div className="avatar">
            <span>AI</span>
            <span className="status-dot" />
          </div>

          <div className="header-info">
            <h2>{headerTitle}</h2>
            <p>AI Assistant</p>
          </div>

          <div className="header-actions">
            <button
              className="icon-btn theme-toggle"
              onClick={toggleTheme}
              title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {dark ? (
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 7a5 5 0 1 0 0 10A5 5 0 0 0 12 7zm0-5a1 1 0 0 1 1 1V2a1 1 0 0 1-2 0v1a1 1 0 0 1 1-1zm0 18a1 1 0 0 1-1-1v1a1 1 0 0 1 2 0v-1a1 1 0 0 1-1 1zM4.22 5.64l1.42 1.42a1 1 0 1 1-1.42 1.42L2.8 7.06a1 1 0 0 1 1.42-1.42zm14.14 12.72-1.42-1.42a1 1 0 1 1 1.42-1.42l1.42 1.42a1 1 0 0 1-1.42 1.42zM3 12a1 1 0 0 1-1 1H1a1 1 0 0 1 0-2h1a1 1 0 0 1 1 1zm20 0a1 1 0 0 1-1-1h-1a1 1 0 0 1 0 2h1a1 1 0 0 1 1-1zM5.64 18.36 4.22 19.78a1 1 0 1 1-1.42-1.42l1.42-1.42a1 1 0 0 1 1.42 1.42zm12.72-14.14 1.42-1.42a1 1 0 1 1 1.42 1.42l-1.42 1.42a1 1 0 0 1-1.42-1.42z"/>
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z"/>
                </svg>
              )}
            </button>
            <button className="icon-btn" title="More options">&#8942;</button>
          </div>
        </div>

        {/* ── Body ── */}
        <div className="chat-body" ref={chatBodyRef}>
          {showWelcome ? (
            <WelcomeScreen onSelectPrompt={p => setInputText(p)} />
          ) : (
            <>
              {messages.map((msg, i) => <MessageBubble key={i} message={msg} />)}
              {isTyping && <TypingIndicator />}
            </>
          )}
        </div>

        {/* ── Attachment preview ── */}
        {pendingFiles.length > 0 && (
          <AttachPreview
            files={pendingFiles}
            onRemove={i => setPendingFiles(prev => prev.filter((_, idx) => idx !== i))}
          />
        )}

        {/* ── Footer ── */}
        <div className="chat-footer">
          <input
            type="file"
            ref={fileInputRef}
            multiple
            style={{ display: 'none' }}
            onChange={e => {
              if (e.target.files) addFilesToPending(e.target.files);
              e.target.value = '';
            }}
          />
          <button
            className="icon-btn attach-btn"
            title="Attach image or file"
            onClick={() => fileInputRef.current?.click()}
          >📎</button>

          <input
            type="text"
            value={inputText}
            onChange={e => setInputText(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Ask me anything…"
            autoComplete="off"
          />

          <button className="send-btn" title="Send" onClick={sendMessage}>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
              <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
            </svg>
          </button>
        </div>

        {/* ── Drop overlay ── */}
        <div className={`drop-overlay${dragOver ? ' active' : ''}`}>
          <span>Drop files here 📎</span>
        </div>
      </div>
    </div>
  );
}
