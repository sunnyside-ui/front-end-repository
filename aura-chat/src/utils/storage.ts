import type { ChatSession, Message, FileMessage } from '../types';

function storageKey(email: string): string {
  return 'chatSessions_' + email;
}

export function loadSessions(email: string): ChatSession[] {
  try { return JSON.parse(localStorage.getItem(storageKey(email)) || '[]'); }
  catch { return []; }
}

export function saveSessions(email: string, sessions: ChatSession[]): void {
  try { localStorage.setItem(storageKey(email), JSON.stringify(sessions)); }
  catch { /* quota exceeded */ }
}

export function createSession(email: string): string {
  const id = Date.now().toString();
  const sessions = loadSessions(email);
  sessions.unshift({ id, title: '', createdAt: Date.now(), messages: [] });
  saveSessions(email, sessions);
  return id;
}

export function deleteSession(email: string, id: string): void {
  const sessions = loadSessions(email).filter(s => s.id !== id);
  saveSessions(email, sessions);
}

/** Strip blob objectUrls before persisting (they expire after reload). */
export function toStorable(msg: Message): Message {
  if (msg.type === 'file' && msg.objectUrl) {
    const stored: FileMessage = {
      type: 'file', side: msg.side, time: msg.time,
      fileName: msg.fileName, fileSize: msg.fileSize, emoji: msg.emoji,
    };
    return stored;
  }
  return msg;
}
