// ── Auth guard (chat.html only) ──
const _currentUser = (function () {
  try { return JSON.parse(localStorage.getItem('aiChatSession') || 'null'); }
  catch { return null; }
})();
if (!_currentUser || !_currentUser.email) {
  window.location.href = 'index.html';
}

// ── Populate sidebar user strip ──
(function populateUser() {
  const nameEl   = document.getElementById('sidebarUserName');
  const emailEl  = document.getElementById('sidebarUserEmail');
  const avatarEl = document.getElementById('sidebarUserAvatar');
  if (_currentUser) {
    if (nameEl)   nameEl.textContent   = _currentUser.name  || 'User';
    if (emailEl)  emailEl.textContent  = _currentUser.email || '';
    if (avatarEl) avatarEl.textContent = (_currentUser.name || 'U')[0].toUpperCase();
  }

  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      localStorage.removeItem('aiChatSession');
      window.location.href = 'index.html';
    });
  }
})();

// ── Per-user session key ──
const SESSIONS_KEY = 'chatSessions_' + (_currentUser ? _currentUser.email : 'guest');

const chatBody      = document.getElementById('chatBody');
const input         = document.getElementById('messageInput');
const sendBtn       = document.getElementById('sendBtn');
const themeToggle   = document.getElementById('themeToggle');
const moonIcon      = document.getElementById('moonIcon');
const sunIcon       = document.getElementById('sunIcon');
const attachBtn     = document.getElementById('attachBtn');
const fileInput     = document.getElementById('fileInput');
const attachPreview = document.getElementById('attachPreview');
const chatWrapper   = document.querySelector('.chat-wrapper');
const dropOverlay   = document.getElementById('dropOverlay');
const sidebarToggle = document.getElementById('sidebarToggle');
const settingsBtn   = document.getElementById('settingsBtn');
const chatList      = document.getElementById('chatList');
const appShell      = document.getElementById('appShell');

// ── Dark / Light toggle ──
themeToggle.addEventListener('click', () => {
  const isDark = document.body.classList.toggle('dark');
  moonIcon.style.display = isDark ? 'none'  : 'block';
  sunIcon.style.display  = isDark ? 'block' : 'none';
  themeToggle.title = isDark ? 'Switch to light mode' : 'Switch to dark mode';
});

// ── Sidebar toggle ──
sidebarToggle.addEventListener('click', () => {
  appShell.classList.toggle('sidebar-open');
});

// Settings button — UI placeholder (back-end to be wired up later)
settingsBtn.addEventListener('click', () => {
  alert('Settings coming soon!');
});

// ── Pending attachments ──
let pendingFiles = [];

attachBtn.addEventListener('click', () => fileInput.click());

fileInput.addEventListener('change', () => {
  addFilesToPending(fileInput.files);
  fileInput.value = '';
});

function addFilesToPending(fileList) {
  Array.from(fileList).forEach(file => {
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        pendingFiles.push({ file, dataUrl: e.target.result });
        renderPreviews();
      };
      reader.readAsDataURL(file);
    } else {
      pendingFiles.push({ file, dataUrl: null });
      renderPreviews();
    }
  });
}

function renderPreviews() {
  if (pendingFiles.length === 0) {
    attachPreview.style.display = 'none';
    attachPreview.innerHTML = '';
    return;
  }
  attachPreview.style.display = 'flex';
  attachPreview.innerHTML = '';
  pendingFiles.forEach((entry, i) => {
    const item = document.createElement('div');
    item.classList.add('preview-item');
    if (entry.dataUrl) {
      const img = document.createElement('img');
      img.src = entry.dataUrl;
      item.appendChild(img);
    } else {
      const icon = document.createElement('div');
      icon.classList.add('preview-file-icon');
      icon.textContent = getFileEmoji(entry.file.name);
      const name = document.createElement('div');
      name.classList.add('preview-file-name');
      name.textContent = entry.file.name;
      item.appendChild(icon);
      item.appendChild(name);
    }
    const removeBtn = document.createElement('button');
    removeBtn.classList.add('preview-remove');
    removeBtn.innerHTML = '&times;';
    removeBtn.title = 'Remove';
    removeBtn.addEventListener('click', () => {
      pendingFiles.splice(i, 1);
      renderPreviews();
    });
    item.appendChild(removeBtn);
    attachPreview.appendChild(item);
  });
}

// ── Drag & Drop ──
let dragCounter = 0;
chatWrapper.addEventListener('dragenter', (e) => {
  e.preventDefault();
  dragCounter++;
  dropOverlay.classList.add('active');
});
chatWrapper.addEventListener('dragleave', () => {
  dragCounter--;
  if (dragCounter === 0) dropOverlay.classList.remove('active');
});
chatWrapper.addEventListener('dragover', (e) => e.preventDefault());
chatWrapper.addEventListener('drop', (e) => {
  e.preventDefault();
  dragCounter = 0;
  dropOverlay.classList.remove('active');
  if (e.dataTransfer.files.length) addFilesToPending(e.dataTransfer.files);
});

// ── Session Management ──
const STORAGE_KEY    = SESSIONS_KEY;
let currentSessionId = null;
let currentMessages  = [];

function loadSessions() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); }
  catch { return []; }
}

function saveSessions(sessions) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions)); }
  catch { /* quota exceeded */ }
}

const chatHeaderTitle = document.getElementById('chatHeaderTitle');

function updateHeaderTitle(title) {
  chatHeaderTitle.style.opacity = '0';
  setTimeout(() => {
    chatHeaderTitle.textContent = title || 'New Chat';
    chatHeaderTitle.style.opacity = '1';
  }, 150);
}

function showWelcomeScreen() {
  chatBody.innerHTML = '';
  const screen = document.createElement('div');
  screen.classList.add('welcome-screen');
  screen.id = 'welcomeScreen';

  screen.innerHTML = `
    <div class="welcome-logo">✦</div>
    <div class="welcome-text">
      <h3>How can I help you today?</h3>
      <p>Ask me anything — I can write, explain,<br>generate ideas, and much more.</p>
    </div>
    <div class="welcome-suggestions">
      <button class="suggestion-chip" data-prompt="Write a professional email for me">
        <span class="chip-icon">✉️</span>
        <span>Write an email</span>
        <span class="chip-label">Draft a professional message</span>
      </button>
      <button class="suggestion-chip" data-prompt="Explain a concept to me in simple terms">
        <span class="chip-icon">💡</span>
        <span>Explain a concept</span>
        <span class="chip-label">Break it down simply</span>
      </button>
      <button class="suggestion-chip" data-prompt="Help me brainstorm creative ideas for">
        <span class="chip-icon">🧠</span>
        <span>Brainstorm ideas</span>
        <span class="chip-label">Generate creative suggestions</span>
      </button>
      <button class="suggestion-chip" data-prompt="Summarize and analyze this for me:">
        <span class="chip-icon">📊</span>
        <span>Analyze something</span>
        <span class="chip-label">Summarize &amp; break it down</span>
      </button>
    </div>
  `;

  screen.querySelectorAll('.suggestion-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      input.value = btn.dataset.prompt;
      input.focus();
    });
  });

  chatBody.appendChild(screen);
}

function saveCurrentSession() {
  if (!currentSessionId) return;
  const sessions = loadSessions();
  const idx = sessions.findIndex(s => s.id === currentSessionId);
  if (idx === -1) return;
  sessions[idx].messages = currentMessages.slice();
  if (!sessions[idx].title) {
    const first = currentMessages.find(m => m.side === 'right');
    if (first) {
      sessions[idx].title = (first.content || first.fileName || 'Attachment').slice(0, 45);
      updateHeaderTitle(sessions[idx].title);
    }
  }
  saveSessions(sessions);
  renderSidebar();
}

function createSessionRecord() {
  const id = Date.now().toString();
  const sessions = loadSessions();
  sessions.unshift({ id, title: '', createdAt: Date.now(), messages: [] });
  saveSessions(sessions);
  return id;
}

function startNewChat() {
  saveCurrentSession();
  pendingFiles = [];
  renderPreviews();
  currentMessages  = [];
  currentSessionId = createSessionRecord();
  updateHeaderTitle('New Chat');
  showWelcomeScreen();
  renderSidebar();
}

function loadSession(id) {
  saveCurrentSession();
  const sessions = loadSessions();
  const session  = sessions.find(s => s.id === id);
  if (!session) return;
  pendingFiles     = [];
  renderPreviews();
  chatBody.innerHTML = '';
  currentMessages  = [];
  currentSessionId = id;
  updateHeaderTitle(session.title || 'New Chat');
  if (session.messages.length === 0) {
    showWelcomeScreen();
  } else {
    session.messages.forEach(msg => {
      currentMessages.push(msg);
      renderStoredMessage(msg);
    });
    scrollToBottom();
  }
  renderSidebar();
}

function deleteSession(id) {
  let sessions = loadSessions().filter(s => s.id !== id);
  saveSessions(sessions);
  if (currentSessionId === id) {
    chatBody.innerHTML = '';
    currentMessages  = [];
    currentSessionId = null;
    if (sessions.length > 0) loadSession(sessions[0].id);
    else startNewChat();
  } else {
    renderSidebar();
  }
}

function renderStoredMessage(msg) {
  if (msg.type === 'text')       _appendTextBubble(msg.content, msg.side, msg.time);
  else if (msg.type === 'image') _appendImageBubble(msg.content, msg.fileName, msg.side, msg.time);
  else if (msg.type === 'file')  _appendFileBubble(msg.fileName, msg.fileSize, msg.emoji, msg.side, msg.time, null);
}

function renderSidebar() {
  const sessions = loadSessions();
  chatList.innerHTML = '';

  // New chat pill at top
  const pill = document.createElement('button');
  pill.classList.add('new-chat-pill');
  pill.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M19 11h-6V5h-2v6H5v2h6v6h2v-6h6z"/></svg> New Chat`;
  pill.addEventListener('click', startNewChat);
  chatList.appendChild(pill);

  if (sessions.length === 0) {
    const empty = document.createElement('div');
    empty.classList.add('chat-list-empty');
    empty.textContent = 'No saved chats yet.';
    chatList.appendChild(empty);
    return;
  }

  // Group sessions by relative date
  const groups = {};
  const now    = new Date();
  sessions.forEach(session => {
    const d    = new Date(session.createdAt);
    const diff = Math.floor((now - d) / 86400000);
    let   key;
    if (diff === 0)       key = 'Today';
    else if (diff === 1)  key = 'Yesterday';
    else if (diff <= 6)   key = 'Previous 7 days';
    else if (diff <= 29)  key = 'Previous 30 days';
    else                  key = d.toLocaleDateString([], { month: 'long', year: 'numeric' });
    if (!groups[key]) groups[key] = [];
    groups[key].push(session);
  });

  Object.entries(groups).forEach(([label, list]) => {
    const groupLabel = document.createElement('div');
    groupLabel.classList.add('chat-group-label');
    groupLabel.textContent = label;
    chatList.appendChild(groupLabel);

    list.forEach(session => {
      const item = document.createElement('div');
      item.classList.add('chat-list-item');
      if (session.id === currentSessionId) item.classList.add('active');

      const info = document.createElement('div');
      info.classList.add('chat-item-info');

      const titleEl = document.createElement('div');
      titleEl.classList.add('chat-item-title');
      titleEl.textContent = session.title || 'New Chat';

      const dateEl = document.createElement('div');
      dateEl.classList.add('chat-item-date');
      dateEl.textContent = formatSessionDate(session.createdAt);

      info.appendChild(titleEl);
      info.appendChild(dateEl);

      const del = document.createElement('button');
      del.classList.add('chat-item-delete');
      del.innerHTML = '&times;';
      del.title = 'Delete chat';
      del.addEventListener('click', (e) => { e.stopPropagation(); deleteSession(session.id); });

      item.appendChild(info);
      item.appendChild(del);
      item.addEventListener('click', () => loadSession(session.id));
      chatList.appendChild(item);
    });
  });
}

function formatSessionDate(ts) {
  const d   = new Date(ts);
  const now = new Date();
  if (d.toDateString() === now.toDateString()) {
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

// ── Replies ──
const autoReplies = [
  "That's interesting! Tell me more.",
  "Got it! I'm on it. 🚀",
  "Great question — let me think about that.",
  "Sure, I can help with that!",
  "I'm processing your request...",
  "Noted! Anything else I can do for you?",
];

const fileReplies = [
  'Thanks for sharing that! 📎',
  "Got it — I'll take a look at that.",
  'File received! Reviewing it now. 👀',
  'Nice image! 📷',
  'Received! Anything else to share?',
];

// ── Helpers ──
function getTime() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function formatBytes(bytes) {
  if (bytes < 1024)          return bytes + ' B';
  if (bytes < 1024 * 1024)   return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

function getFileEmoji(name) {
  const ext = name.split('.').pop().toLowerCase();
  const map = {
    pdf:'📄', doc:'📝', docx:'📝', xls:'📊', xlsx:'📊', ppt:'📊', pptx:'📊',
    zip:'🗜️', rar:'🗜️', mp4:'🎬', mov:'🎬', mp3:'🎵', wav:'🎵',
    txt:'📃', csv:'📊', json:'📋', js:'📋', ts:'📋', html:'📋', css:'📋',
  };
  return map[ext] || '📎';
}

// ── DOM builders ──
function _appendTextBubble(text, side, time) {
  const group = document.createElement('div');
  group.classList.add('message-group', side);
  const bubble = document.createElement('div');
  bubble.classList.add('bubble');
  bubble.textContent = text;
  const timeEl = document.createElement('span');
  timeEl.classList.add('timestamp');
  timeEl.textContent = time;
  group.appendChild(bubble);
  group.appendChild(timeEl);
  chatBody.appendChild(group);
}

function _appendImageBubble(dataUrl, fileName, side, time) {
  const group = document.createElement('div');
  group.classList.add('message-group', side);
  const bubble = document.createElement('div');
  bubble.classList.add('bubble', 'bubble-image');
  const img = document.createElement('img');
  img.src   = dataUrl;
  img.alt   = fileName;
  img.title = 'Click to expand';
  img.addEventListener('click', () => window.open(dataUrl, '_blank'));
  bubble.appendChild(img);
  const timeEl = document.createElement('span');
  timeEl.classList.add('timestamp');
  timeEl.textContent = time;
  group.appendChild(bubble);
  group.appendChild(timeEl);
  chatBody.appendChild(group);
}

function _appendFileBubble(fileName, fileSize, emoji, side, time, objectUrl) {
  const group = document.createElement('div');
  group.classList.add('message-group', side);
  const el = objectUrl ? document.createElement('a') : document.createElement('div');
  if (objectUrl) {
    el.href     = objectUrl;
    el.download = fileName;
    el.title    = `Download ${fileName}`;
  }
  el.classList.add('bubble', 'bubble-file');
  if (!objectUrl) el.style.opacity = '0.75';

  const iconEl = document.createElement('span');
  iconEl.classList.add('file-icon');
  iconEl.textContent = emoji;

  const infoEl = document.createElement('div');
  infoEl.classList.add('file-info');

  const nameEl = document.createElement('div');
  nameEl.classList.add('file-name');
  nameEl.textContent = fileName;

  const sizeEl = document.createElement('div');
  sizeEl.classList.add('file-size');
  sizeEl.textContent = objectUrl ? fileSize : fileSize + ' · not downloadable';

  infoEl.appendChild(nameEl);
  infoEl.appendChild(sizeEl);
  el.appendChild(iconEl);
  el.appendChild(infoEl);

  const timeEl = document.createElement('span');
  timeEl.classList.add('timestamp');
  timeEl.textContent = time;
  group.appendChild(el);
  group.appendChild(timeEl);
  chatBody.appendChild(group);
}

// ── Public message appenders (track + render) ──
function appendMessage(text, side) {
  const time = getTime();
  currentMessages.push({ type: 'text', side, content: text, time });
  _appendTextBubble(text, side, time);
  scrollToBottom();
}

function appendImageMessage(dataUrl, fileName, side) {
  const time = getTime();
  currentMessages.push({ type: 'image', side, content: dataUrl, fileName, time });
  _appendImageBubble(dataUrl, fileName, side, time);
  scrollToBottom();
}

function appendFileMessage(file, side) {
  const objectUrl = URL.createObjectURL(file);
  const time      = getTime();
  const emoji     = getFileEmoji(file.name);
  const fileSize  = formatBytes(file.size);
  currentMessages.push({ type: 'file', side, time, fileName: file.name, fileSize, emoji });
  _appendFileBubble(file.name, fileSize, emoji, side, time, objectUrl);
  scrollToBottom();
}

// ── Typing indicator ──
function showTyping() {
  const group = document.createElement('div');
  group.classList.add('message-group', 'left', 'typing-indicator');
  group.id = 'typingIndicator';
  const bubble = document.createElement('div');
  bubble.classList.add('bubble');
  for (let i = 0; i < 3; i++) {
    const dot = document.createElement('span');
    dot.classList.add('dot');
    bubble.appendChild(dot);
  }
  group.appendChild(bubble);
  chatBody.appendChild(group);
  scrollToBottom();
}

function removeTyping() {
  const el = document.getElementById('typingIndicator');
  if (el) el.remove();
}

function scrollToBottom() {
  chatBody.scrollTop = chatBody.scrollHeight;
}

// ── Send ──
function sendMessage() {
  const text     = input.value.trim();
  const hasFiles = pendingFiles.length > 0;
  if (!text && !hasFiles) return;

  // Dismiss welcome screen on first message
  const welcome = document.getElementById('welcomeScreen');
  if (welcome) welcome.remove();

  const filesToSend = [...pendingFiles];
  pendingFiles = [];
  renderPreviews();

  filesToSend.forEach(entry => {
    if (entry.dataUrl) appendImageMessage(entry.dataUrl, entry.file.name, 'right');
    else               appendFileMessage(entry.file, 'right');
  });

  if (text) {
    appendMessage(text, 'right');
    input.value = '';
  }

  showTyping();
  setTimeout(() => {
    removeTyping();
    const pool  = hasFiles ? fileReplies : autoReplies;
    const reply = pool[Math.floor(Math.random() * pool.length)];
    appendMessage(reply, 'left');
    saveCurrentSession();
  }, 1200 + Math.random() * 800);
}

sendBtn.addEventListener('click', sendMessage);

input.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
});

// ── Boot ──
(function init() {
  const sessions = loadSessions();
  if (sessions.length > 0) loadSession(sessions[0].id);
  else startNewChat();
})();
