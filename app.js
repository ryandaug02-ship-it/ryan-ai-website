/* Ryan AI — Offline Edition
   No API key, no server, no external requests. */
(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const messages = $('messages');
  const form = $('chatForm');
  const input = $('messageInput');
  const welcome = $('welcome');
  const sidebar = $('sidebar');
  const historyList = $('history');
  const newChatBtn = $('newChat');
  const openSidebarBtn = $('openSidebar');

  if (!messages || !form || !input) {
    console.error('Ryan AI: Required chat elements not found. Expected #messages, #chatForm, and #messageInput.');
    return;
  }

  const STORAGE_KEY = 'ryan-ai-offline-chats-v1';
  let chats = loadChats();
  let currentChatId = null;
  let mode = 'general';

  const modeNames = {
    general: 'General', coding: 'Coding', security: 'Cybersecurity',
    recovery: 'Account Recovery', phishing: 'Phishing', password: 'Password Help', wifi: 'Wi-Fi Help'
  };

  function loadChats() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); }
    catch { return []; }
  }
  function saveChats() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(chats)); }
    catch (e) { console.warn('Could not save chat history:', e); }
  }
  function makeId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function currentChat() { return chats.find(c => c.id === currentChatId); }

  function addMessage(role, text) {
    const row = document.createElement('div');
    row.className = `message ${role}`;
    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.textContent = role === 'user' ? 'Y' : 'R';
    const body = document.createElement('div');
    body.className = 'message-content';
    body.textContent = text;
    row.append(avatar, body);
    messages.appendChild(row);
    messages.scrollTop = messages.scrollHeight;
  }

  function startChat() {
    currentChatId = makeId();
    chats.unshift({ id: currentChatId, title: 'New chat', messages: [] });
    if (welcome) welcome.style.display = '';
    messages.replaceChildren();
    renderHistory();
    input.focus();
  }

  function renderHistory() {
    if (!historyList) return;
    historyList.replaceChildren();
    chats.forEach(chat => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'history-item';
      button.textContent = chat.title || 'New chat';
      button.addEventListener('click', () => openChat(chat.id));
      historyList.appendChild(button);
    });
  }

  function openChat(id) {
    const chat = chats.find(c => c.id === id);
    if (!chat) return;
    currentChatId = id;
    messages.replaceChildren();
    if (welcome) welcome.style.display = chat.messages.length ? 'none' : '';
    chat.messages.forEach(m => addMessage(m.role, m.text));
    if (sidebar) sidebar.classList.remove('open');
    renderHistory();
  }

  function remember(role, text) {
    let chat = currentChat();
    if (!chat) {
      currentChatId = makeId();
      chat = { id: currentChatId, title: 'New chat', messages: [] };
      chats.unshift(chat);
    }
    chat.messages.push({ role, text });
    if (role === 'user' && chat.title === 'New chat') {
      chat.title = text.slice(0, 30) || 'New chat';
    }
    saveChats();
    renderHistory();
  }

  function replyTo(raw) {
    const text = raw.trim();
    const q = text.toLowerCase();
    if (/^(hi|hello|hey|yo|good morning|good afternoon|good evening)\b/.test(q))
      return 'Hey bro! 👋 I’m Ryan AI, running in offline mode. What do you want to talk about?';
    if (/\b(who are you|what are you|your name)\b/.test(q))
      return 'I’m Ryan AI — your offline assistant. I can help with basic coding, cybersecurity awareness, account recovery steps, and everyday questions. I don’t connect to an online AI service.';
    if (/\b(what can you do|help|commands|features)\b/.test(q))
      return 'Here’s what I can help with offline:\n• Coding basics: /coding\n• Cybersecurity: /security\n• Account recovery: /recovery\n• Phishing awareness: /phishing\n• Password safety: /password\n• Wi-Fi troubleshooting: /wifi\n\nAsk a question or type one of those commands.';
    if (/\b(thank you|thanks|salamat)\b/.test(q)) return 'You’re welcome, bro! 🤝';
    if (/\b(bye|goodbye|see you)\b/.test(q)) return 'See you, bro! Ryan AI is here whenever you need help. 👋';

    if (mode === 'coding' || /^\/(coding|code)\b/.test(q)) {
      if (/html/.test(q)) return 'HTML builds the structure of a webpage. Example:\n\n<!doctype html>\n<html>\n<head><title>My page</title></head>\n<body><h1>Hello, world!</h1></body>\n</html>\n\nSave it as index.html and open it in your browser.';
      if (/css/.test(q)) return 'CSS styles a webpage. Example:\n\nbody {\n  background: #111;\n  color: white;\n  font-family: Arial, sans-serif;\n}\n\nPut this in your styles.css file.';
      if (/javascript|\bjs\b/.test(q)) return 'JavaScript makes a webpage interactive. Example:\n\ndocument.querySelector("button").addEventListener("click", () => {\n  alert("Hello!");\n});\n\nMake sure your button exists in the HTML first.';
      return 'Coding mode is on. I can give basic HTML, CSS, and JavaScript examples offline. Tell me which language or paste the error message you want help understanding.';
    }

    if (mode === 'security' || /\b(cybersecurity|secure|hacked|hack|security)\b/.test(q))
      return 'Basic cybersecurity checklist:\n1. Use a unique password for every account.\n2. Turn on two-factor authentication.\n3. Never share verification codes.\n4. Keep your phone and apps updated.\n5. Avoid unknown links and APK files.\n\nIf you think an account is compromised, change its password from the official app or website and sign out other sessions.';

    if (mode === 'recovery' || /\b(recover|recovery|forgot password|lost my account)\b/.test(q))
      return 'For account recovery:\n1. Open the service’s official app or website.\n2. Choose “Forgot password?” or “Can’t access your account?”.\n3. Use your registered email or phone number.\n4. Follow the official verification steps.\n5. Never give anyone your recovery code or password.\n\nWhich account are you trying to recover (Google, Facebook, Instagram, or another one)?';

    if (mode === 'phishing' || /\b(phishing|scam|suspicious link|fake link)\b/.test(q))
      return 'Phishing warning signs:\n• A message pressures you to act immediately.\n• The sender address or website spelling looks unusual.\n• It asks for your password, PIN, or OTP.\n• It promises prizes or threatens account closure.\n\nDon’t open the link. Visit the official app or type the official website address yourself.';

    if (mode === 'password' || /\b(password|passcode|otp|2fa|two.factor)\b/.test(q))
      return 'Password safety tips:\n• Use a long passphrase (ideally 12–16+ characters) with several unrelated words, plus unique characters if supported.\n• Never reuse passwords.\n• Use a trusted password manager.\n• Enable two-factor authentication.\n• Never share OTPs or recovery codes.\n\nI can explain how to make a strong password, but don’t send me your real password.';

    if (mode === 'wifi' || /\b(wifi|wi-fi|internet|router)\b/.test(q))
      return 'Try these Wi-Fi checks:\n1. Turn Wi-Fi off and on.\n2. Restart your phone.\n3. Restart the router if you manage it.\n4. Check whether other devices can connect.\n5. Forget the network and reconnect using the correct password.\n\nAre you connected but have no internet, or can’t connect at all?';

    if (/\b(thailand|thai language|translate|meaning of)\b/.test(q))
      return 'I can help with a few basic Thai phrases offline:\n• สวัสดี (sawasdee) — hello\n• ขอบคุณ (khop khun) — thank you\n• ฝันดี (fan dee) — sweet dreams / good night\n\nFor accurate song translations or longer text, I’d need the actual text and may not know every expression.';

    if (/\b(offline|internet|api)\b/.test(q))
      return 'I’m running locally in your browser. No API key or internet connection is needed for these built-in replies. My knowledge is limited compared with an online AI model.';

    return 'I’m in offline mode, bro, so my answers come from built-in knowledge rather than a live AI model. Try asking about coding basics, account recovery, phishing, passwords, or Wi-Fi. Type “help” to see what I can do.';
  }

  function setMode(nextMode) {
    if (!modeNames[nextMode]) return;
    mode = nextMode;
    addMessage('bot', `Ryan AI ${modeNames[mode]} mode is on. What do you need help with?`);
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    if (welcome) welcome.style.display = 'none';
    if (text.startsWith('/')) {
      const command = text.slice(1).trim().toLowerCase().split(/\s+/)[0];
      if (modeNames[command]) {
        input.value = '';
        setMode(command);
        return;
      }
    }
    input.value = '';
    addMessage('user', text);
    remember('user', text);
    const answer = replyTo(text);
    addMessage('bot', answer);
    remember('bot', answer);
  });

  if (newChatBtn) newChatBtn.addEventListener('click', startChat);
  if (openSidebarBtn && sidebar) openSidebarBtn.addEventListener('click', () => sidebar.classList.toggle('open'));
  document.querySelectorAll('[data-command], [data-prompt]').forEach(button => {
    button.addEventListener('click', () => {
      const command = button.getAttribute('data-command') || button.getAttribute('data-prompt') || '';
      const normalized = command.replace(/^\//, '').trim().toLowerCase();
      if (modeNames[normalized]) setMode(normalized);
      else { input.value = command; input.focus(); }
    });
  });

  renderHistory();
  if (chats.length) openChat(chats[0].id);
  else startChat();
  // Offline edition deliberately does not call fetch(), register a service worker,
  // or contact any API. The browser can still cache this site if a PWA service worker
  // is already configured in the project.
})();
