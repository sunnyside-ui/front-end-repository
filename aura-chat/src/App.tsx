import { useState, useEffect } from 'react';
import { seedAdmin, getSession } from './utils/auth';
import AuthPage from './components/AuthPage';
import ChatPage from './components/ChatPage';
import type { UserSession } from './types';

seedAdmin();

export default function App() {
  const [session, setSession] = useState<UserSession | null>(() => getSession());

  useEffect(() => {
    const theme = localStorage.getItem('orbitChatTheme');
    if (theme === 'dark') document.body.classList.add('dark');
  }, []);

  return session
    ? <ChatPage session={session} onLogout={() => setSession(null)} />
    : <AuthPage onLogin={setSession} />;
}
