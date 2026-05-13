import type { User, UserSession } from '../types';

const USERS_KEY   = 'aiChatUsers';
const SESSION_KEY = 'aiChatSession';

export function getUsers(): Record<string, User> {
  try { return JSON.parse(localStorage.getItem(USERS_KEY) || '{}'); }
  catch { return {}; }
}

export function saveUsers(users: Record<string, User>): void {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function getSession(): UserSession | null {
  try {
    const s = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
    return s && s.email ? (s as UserSession) : null;
  } catch { return null; }
}

export function setSession(user: User): void {
  localStorage.setItem(SESSION_KEY, JSON.stringify({ email: user.email, name: user.name }));
}

export function clearSession(): void {
  localStorage.removeItem(SESSION_KEY);
}

export function seedAdmin(): void {
  const users = getUsers();
  if (!users['admin@gmail.com']) {
    users['admin@gmail.com'] = { email: 'admin@gmail.com', name: 'Admin', password: '123456' };
  }
  if (!users['admin5@gmail.com']) {
    users['admin5@gmail.com'] = { email: 'admin5@gmail.com', name: 'Group 5', password: '123456' };
  }
  saveUsers(users);
}
