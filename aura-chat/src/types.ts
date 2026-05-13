// ── User & Auth ──
export interface User {
  email: string;
  name: string;
  password: string;
}

export interface UserSession {
  email: string;
  name: string;
}

// ── Messages ──
export type MessageSide = 'left' | 'right';

export interface TextMessage {
  type: 'text';
  side: MessageSide;
  content: string;
  time: string;
}

export interface ImageMessage {
  type: 'image';
  side: MessageSide;
  content: string; // dataUrl
  fileName: string;
  time: string;
}

export interface FileMessage {
  type: 'file';
  side: MessageSide;
  fileName: string;
  fileSize: string;
  emoji: string;
  time: string;
  objectUrl?: string; // blob URL — not persisted to localStorage
}

export type Message = TextMessage | ImageMessage | FileMessage;

// ── Sessions ──
export interface ChatSession {
  id: string;
  title: string;
  createdAt: number;
  messages: Message[];
}

// ── Pending attachments ──
export interface PendingFile {
  file: File;
  dataUrl: string | null; // null = non-image file
}
