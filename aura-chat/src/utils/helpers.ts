import type { ChatSession } from '../types';

export function getTime(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024)        return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

export function getFileEmoji(name: string): string {
  const ext = name.split('.').pop()?.toLowerCase() ?? '';
  const map: Record<string, string> = {
    pdf: '📄', doc: '📝', docx: '📝', xls: '📊', xlsx: '📊', ppt: '📊', pptx: '📊',
    zip: '🗜️', rar: '🗜️', mp4: '🎬', mov: '🎬', mp3: '🎵', wav: '🎵',
    txt: '📃', csv: '📊', json: '📋', js: '📋', ts: '📋', html: '📋', css: '📋',
  };
  return map[ext] ?? '📎';
}

export function formatSessionDate(ts: number): string {
  const d   = new Date(ts);
  const now = new Date();
  if (d.toDateString() === now.toDateString()) {
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

export function groupSessionsByDate(sessions: ChatSession[]): Record<string, ChatSession[]> {
  const groups: Record<string, ChatSession[]> = {};
  const now = new Date();
  sessions.forEach(session => {
    const d    = new Date(session.createdAt);
    const diff = Math.floor((now.getTime() - d.getTime()) / 86400000);
    let key: string;
    if      (diff === 0)  key = 'Today';
    else if (diff === 1)  key = 'Yesterday';
    else if (diff <= 6)   key = 'Previous 7 days';
    else if (diff <= 29)  key = 'Previous 30 days';
    else                  key = d.toLocaleDateString([], { month: 'long', year: 'numeric' });
    if (!groups[key]) groups[key] = [];
    groups[key].push(session);
  });
  return groups;
}

export const autoReplies = [
  "That's interesting! Tell me more.",
  "Got it! I'm on it. 🚀",
  "Great question — let me think about that.",
  "Sure, I can help with that!",
  "I'm processing your request...",
  "Noted! Anything else I can do for you?",
];

export const fileReplies = [
  'Thanks for sharing that! 📎',
  "Got it — I'll take a look at that.",
  'File received! Reviewing it now. 👀',
  'Nice image! 📷',
  'Received! Anything else to share?',
];
