/* Ryan AI — Offline Edition (improved)
   No API, no server, no external requests. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const messages = $('messages'), form = $('chatForm'), input = $('messageInput');
  const welcome = $('welcome'), sidebar = $('sidebar'), historyList = $('history');
  const newChatBtn = $('newChat'), openSidebarBtn = $('openSidebar');
  if (!messages || !form || !input) {
    console.error('Ryan AI: Expected #messages, #chatForm and #messageInput.');
    return;
  }

  const STORAGE_KEY = 'ryan-ai-offline-chats-v1';
  const modeNames = {
    general: 'General', coding: 'Coding', security: 'Cybersecurity',
    recovery: 'Account Recovery', phishing: 'Phishing', password: 'Password Help', wifi: 'Wi-Fi Help'
  };
  let chats = loadChats(), currentChatId = null, mode = 'general';
  let lastTopic = '';

  function loadChats() {
    try { const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); return Array.isArray(data) ? data : []; }
    catch { return []; }
  }
  function saveChats() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(chats)); } catch (e) { console.warn('Ryan AI: Could not save chats', e); } }
  function makeId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function currentChat() { return chats.find(c => c.id === currentChatId); }

  function addMessage(role, text) {
    const row = document.createElement('div'); row.className = `message ${role}`;
    const avatar = document.createElement('div'); avatar.className = 'message-avatar'; avatar.textContent = role === 'user' ? 'Y' : 'R';
    const body = document.createElement('div'); body.className = 'message-content'; body.textContent = text;
    row.append(avatar, body); messages.appendChild(row); messages.scrollTop = messages.scrollHeight;
  }
  function startChat() {
    currentChatId = makeId(); chats.unshift({ id: currentChatId, title: 'New chat', messages: [] });
    mode = 'general'; lastTopic = '';
    if (welcome) welcome.style.display = ''; messages.replaceChildren(); renderHistory(); input.focus();
    if (sidebar) sidebar.classList.remove('open');
  }
  function renderHistory() {
    if (!historyList) return;
    historyList.replaceChildren();
    chats.forEach(chat => {
      const item = document.createElement('div');
      item.style.display = 'flex'; item.style.alignItems = 'center'; item.style.gap = '6px';
      item.style.marginBottom = '6px';
      const openButton = document.createElement('button');
      openButton.type = 'button'; openButton.className = 'history-item';
      openButton.textContent = chat.title || 'New chat';
      openButton.style.flex = '1'; openButton.style.minWidth = '0';
      openButton.addEventListener('click', () => openChat(chat.id));
      const deleteButton = document.createElement('button');
      deleteButton.type = 'button'; deleteButton.textContent = '×';
      deleteButton.setAttribute('aria-label', 'Delete this conversation');
      deleteButton.title = 'Delete this conversation';
      deleteButton.style.minWidth = '36px'; deleteButton.style.minHeight = '36px';
      deleteButton.addEventListener('click', () => deleteChat(chat.id));
      item.append(openButton, deleteButton); historyList.appendChild(item);
    });
  }
  function deleteChat(id) {
    const chat = chats.find(c => c.id === id);
    if (!chat || !window.confirm(`Delete “${chat.title || 'this chat'}”?`)) return;
    chats = chats.filter(c => c.id !== id);
    if (currentChatId === id) {
      currentChatId = null;
      if (chats.length) openChat(chats[0].id); else startChat();
    }
    saveChats(); renderHistory();
  }
  function deleteAllHistory() {
    if (!chats.length) { window.alert('There is no chat history to delete.'); return; }
    if (!window.confirm('Delete ALL saved conversations? This cannot be undone.')) return;
    chats = []; currentChatId = null; mode = 'general'; lastTopic = '';
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) { console.warn('Ryan AI: Could not clear saved chats', e); }
    messages.replaceChildren(); if (welcome) welcome.style.display = '';
    renderHistory(); startChat();
  }
  function openChat(id) {
    const chat = chats.find(c => c.id === id); if (!chat) return;
    currentChatId = id; messages.replaceChildren(); if (welcome) welcome.style.display = chat.messages.length ? 'none' : '';
    chat.messages.forEach(m => addMessage(m.role, m.text)); if (sidebar) sidebar.classList.remove('open'); renderHistory();
  }
  function remember(role, text) {
    let chat = currentChat();
    if (!chat) { currentChatId = makeId(); chat = { id: currentChatId, title: 'New chat', messages: [] }; chats.unshift(chat); }
    chat.messages.push({ role, text });
    if (role === 'user' && chat.title === 'New chat') chat.title = text.slice(0, 30) || 'New chat';
    if (chat.messages.length > 100) chat.messages = chat.messages.slice(-100);
    saveChats(); renderHistory();
  }
  const matches = (q, re) => re.test(q);
  function replyTo(raw) {
    const q = raw.toLowerCase().replace(/[’']/g, "'").replace(/\s+/g, ' ').trim();
    if (/^(hi|hello|hey|yo|sup|good morning|good afternoon|good evening|kumusta|kamusta|maayong buntag|maayong gabii)\b/.test(q))
      return 'Hey bro! 👋 Kumusta? I’m Ryan AI Offline. Ask me about school, coding, technology, cybersecurity, or everyday questions.';
    if (matches(q, /\b(who are you|what are you|your name|kinsa ka)\b/))
      return 'I’m Ryan AI, your offline assistant. I use built-in answers and rules saved in this app. No API, no external server, and no live internet connection.';
    if (matches(q, /\b(what can you do|help|commands|features|unsa imo mahimo)\b/))
      return 'Here’s what I can help with offline:\n\n• School subjects and study tips\n• HTML, CSS and JavaScript basics\n• Cybersecurity and scam awareness\n• Account recovery guidance\n• Password and Wi-Fi troubleshooting\n• Simple English, Tagalog and Bisaya help\n\nModes: /coding, /security, /recovery, /phishing, /password, /wifi. Type /general to return to normal mode.';
    if (/^(thanks|thank you|salamat|daghang salamat|ty)\b/.test(q)) return 'You’re welcome, bro! 🤝 Naa ra ko diri kung naa kay pangutana.';
    if (/^(bye|goodbye|see you|good night|gn|amping)\b/.test(q)) return 'Take care, bro! Amping always. 👋';
    if (matches(q, /\b(are you real|are you ai|are you intelligent|are you smart)\b/))
      return 'I’m a rule-based offline assistant, bro. I can answer topics covered by my built-in knowledge, but I’m not a full AI model and may not know unfamiliar questions.';

    if (/^(why|how come|explain|more|tell me more|example|give example|unsa pasabot|ngano|unsaon)$/.test(q) && lastTopic) {
      const follow = {
        coding: 'Coding means writing instructions a computer can follow. HTML builds a page, CSS styles it, and JavaScript makes it interactive. Which part do you want an example for?',
        security: 'The main goal is to protect your accounts and devices: use unique passwords, enable 2-step verification, update apps, and never share OTP codes.',
        recovery: 'Account recovery proves that the account belongs to you, usually through its registered email, phone number, backup codes, or official identity checks.',
        school: 'Try active recall: study one idea, close your notes, explain it in your own words, then answer a practice question without looking.'
      };
      return follow[lastTopic] || 'Which exact part do you want me to explain? I’ll try to break it down simply.';
    }

    if (mode === 'coding' || matches(q, /\b(coding|programming|html|css|javascript|python|code|bug|error|website)\b/)) {
      lastTopic = 'coding';
      if (matches(q, /\b(html|webpage structure)\b/)) return 'HTML is the structure of a webpage. Example:\n\n<!doctype html>\n<html>\n<head><title>My page</title></head>\n<body><h1>Hello, bro!</h1><p>My first website.</p></body>\n</html>\n\nSave it as index.html and open it in your browser.';
      if (matches(q, /\b(css|style|design|color|layout)\b/)) return 'CSS controls how a webpage looks. Example:\n\nbody {\n  background: #111;\n  color: white;\n  font-family: Arial, sans-serif;\n  padding: 20px;\n}\n\nSave it in styles.css and link it from your HTML.';
      if (matches(q, /\b(javascript|java script|\bjs\b|button|click)\b/)) return 'JavaScript adds behavior to a webpage. Example:\n\ndocument.querySelector("button").addEventListener("click", () => {\n  alert("Hello, bro!");\n});\n\nMake sure your HTML contains a button before this script runs.';
      if (matches(q, /\b(python)\b/)) return 'Python is a beginner-friendly programming language. Example:\n\nname = "Ryan"\nprint("Hello, " + name)\n\nThis prints: Hello, Ryan.';
      if (matches(q, /\b(error|bug|not working|doesn't work|doesnt work)\b/)) return 'I can help debug it. Paste the exact error message and the small section of code around the problem. Tell me which file it is in: index.html, styles.css, or app.js. Remove passwords and private keys first.';
      return 'Coding mode is on. I can explain HTML (page structure), CSS (design), JavaScript (interactions), and Python basics. Which language are you using, and what are you trying to build?';
    }
    if (mode === 'security' || matches(q, /\b(cybersecurity|secure|hacked|hack|security|account stolen|na hack)\b/)) {
      lastTopic = 'security'; return 'Cybersecurity basics:\n\n1. Use a different, long password for every account.\n2. Turn on two-factor authentication.\n3. Never share OTPs or recovery codes.\n4. Install apps from trusted sources only.\n5. Keep your phone and apps updated.\n6. Check active sessions and sign out devices you don’t recognize.\n\nIf you suspect a compromise, use the service’s official app or website from a trusted device.';
    }
    if (mode === 'recovery' || matches(q, /\b(recover|recovery|forgot password|lost my account|account recovery|di ko ma access)\b/)) {
      lastTopic = 'recovery'; return 'Safe account recovery steps:\n\n1. Open the official app or type its official website yourself.\n2. Choose “Forgot password?” or “Can’t access your account?”.\n3. Use the email or phone number linked to your account.\n4. Follow the official verification steps.\n5. After recovery, change your password and review logged-in devices.\n\nWhich account is it: Google, Facebook, Instagram, TikTok, or another service? Never send me your password or OTP.';
    }
    if (mode === 'phishing' || matches(q, /\b(phishing|scam|suspicious link|fake link|na scam|scammer)\b/)) {
      lastTopic = 'phishing'; return 'Phishing and scam warning signs:\n\n• The message pressures you to act immediately.\n• The web address has misspellings or an unfamiliar domain.\n• It asks for your password, PIN, OTP, or payment.\n• It promises prizes or threatens to close your account.\n\nDon’t tap the link or download its attachment. Open the official app directly. If you already entered details, change your password through the official service.';
    }
    if (mode === 'password' || matches(q, /\b(password|passcode|otp|2fa|two.factor|strong password)\b/)) {
      lastTopic = 'password'; return 'Password safety:\n\n• Use a long, unique passphrase (16+ characters if possible).\n• Never reuse a password across accounts.\n• Use a reputable password manager.\n• Turn on two-factor authentication.\n• Never share OTPs or recovery codes.\n\nDon’t type your real password here. I can show you how to create a strong example instead.';
    }
    if (mode === 'wifi' || matches(q, /\b(wifi|wi-fi|internet|router|no connection|no internet)\b/)) {
      lastTopic = 'wifi'; return 'Try these Wi-Fi checks:\n\n1. Turn Wi-Fi off, wait 10 seconds, then turn it on.\n2. Check Airplane mode.\n3. Restart your phone.\n4. Restart the router if you own or manage it.\n5. Check whether another device can connect.\n6. Forget the network and reconnect with the correct password.\n\nAre you unable to connect, or connected but there’s no internet?';
    }
    if (matches(q, /\b(math|mathematics|algebra|equation|fraction|percentage|percent)\b/)) {
      lastTopic = 'school';
      if (matches(q, /\b(percentage|percent)\b/)) return 'To find a percentage: divide the part by the whole, then multiply by 100.\n\nExample: 20 out of 80 = (20 ÷ 80) × 100 = 25%.\n\nSend your exact problem and I’ll show the steps.';
      if (matches(q, /\b(algebra|equation|solve)\b/)) return 'Algebra uses letters (variables) to represent unknown numbers. Example: x + 3 = 7. Subtract 3 from both sides, so x = 4.\n\nSend your equation and I’ll try to solve it step by step.';
      return 'I can help with basic math. Send the exact problem and I’ll show the solution step by step. Topics include fractions, percentages, algebra, and simple equations.';
    }
    if (matches(q, /\b(science|biology|physics|chemistry|photosynthesis|gravity)\b/)) {
      lastTopic = 'school';
      if (matches(q, /\b(photosynthesis)\b/)) return 'Photosynthesis is how green plants use sunlight to make food. They take in water and carbon dioxide, then produce glucose (sugar) and release oxygen. It mainly happens in leaves, inside structures called chloroplasts.';
      if (matches(q, /\b(gravity)\b/)) return 'Gravity is the attraction between objects with mass. Earth’s gravity pulls objects toward its center, which is why things fall when dropped.';
      return 'I can explain basic science in simple words. Tell me the exact topic (biology, physics, chemistry, or another lesson) and your grade level.';
    }
    if (matches(q, /\b(grammar|noun|verb|adjective|pronoun|sentence)\b/)) {
      lastTopic = 'school'; return 'Quick grammar guide:\n\n• Noun: names a person, place, thing, or idea (student, school).\n• Verb: shows an action or state (run, is).\n• Adjective: describes a noun (beautiful, tall).\n• Pronoun: replaces a noun (he, she, they).\n\nSend me a sentence if you want me to check its grammar.';
    }
    if (matches(q, /\b(study|review|exam|quiz|senior high|homework|assignment)\b/)) {
      lastTopic = 'school'; return 'Study tip, bro: use active recall. Read a small section, close your notes, explain the idea in your own words, then answer practice questions without looking. Try focused 25-minute sessions with short breaks.\n\nWhat subject are you reviewing?';
    }
    if (matches(q, /\b(thailand|thai|sawasdee|khop khun)\b/)) {
      lastTopic = 'language'; return 'A few Thai phrases:\n\n• สวัสดี (sawasdee) — hello\n• ขอบคุณ (khop khun) — thank you\n• ฝันดี (fan dee) — sweet dreams / good night\n• ใช่ (chai) — yes\n• ไม่ใช่ (mai chai) — no / that’s not right\n\nSend a specific phrase if you want help understanding it.';
    }
    if (matches(q, /\b(translate|translation|meaning of|what does|unsa meaning|pasabot)\b/)) {
      lastTopic = 'language'; return 'Send me the exact word or sentence and tell me whether you want English, Tagalog, or Bisaya. I can help with common phrases, but slang and long passages may need more context.';
    }
    if (matches(q, /\b(love|crush|girlfriend|boyfriend|relationship|conversation starter|what should i say)\b/)) {
      lastTopic = 'conversation'; return 'Try a natural opener: “Hey, how’s your day going? Anything interesting happen today?” Then ask about something they enjoy and listen to their answer. Keep it relaxed and don’t force the conversation.';
    }
    if (matches(q, /\b(offline|internet|api|how do you work)\b/)) return 'I run inside your browser using JavaScript rules and built-in answers. I don’t send messages to an API or server. I can work offline, but I can’t understand every new question like a full online AI model.';
    lastTopic = 'general';
    return 'I want to help, bro, but I don’t have a full AI model connected. 😅 Try asking more specifically, or tell me the subject. I’m strongest at coding basics, school topics, cybersecurity, account recovery, passwords, Wi-Fi, and simple translations. Type “help” to see my features.';
  }

  // Add a Delete all button without requiring changes to index.html.
  if (historyList && !document.getElementById('deleteAllHistory')) {
    const clearButton = document.createElement('button');
    clearButton.id = 'deleteAllHistory'; clearButton.type = 'button';
    clearButton.textContent = 'Delete all history';
    clearButton.style.width = '100%'; clearButton.style.marginBottom = '8px';
    clearButton.addEventListener('click', deleteAllHistory);
    historyList.parentNode.insertBefore(clearButton, historyList);
  }

  function setMode(next) {
    if (!modeNames[next]) return; mode = next;
    addMessage('bot', `Ryan AI ${modeNames[mode]} mode is on. ${mode === 'general' ? 'Ask me what you need.' : 'What do you need help with?'}`);
  }
  form.addEventListener('submit', event => {
    event.preventDefault(); const text = input.value.trim(); if (!text) return;
    if (welcome) welcome.style.display = 'none';
    if (text.startsWith('/')) {
      const command = text.slice(1).trim().toLowerCase().split(/\s+/)[0];
      if (modeNames[command]) { input.value = ''; setMode(command); return; }
    }
    input.value = ''; addMessage('user', text); remember('user', text);
    const answer = replyTo(text); addMessage('bot', answer); remember('bot', answer);
  });
  if (newChatBtn) newChatBtn.addEventListener('click', startChat);
  if (openSidebarBtn && sidebar) openSidebarBtn.addEventListener('click', () => sidebar.classList.toggle('open'));
  document.querySelectorAll('[data-command], [data-prompt]').forEach(button => {
    button.addEventListener('click', () => {
      const command = button.getAttribute('data-command') || button.getAttribute('data-prompt') || '';
      const normalized = command.replace(/^\//, '').trim().toLowerCase();
      if (modeNames[normalized]) setMode(normalized); else { input.value = command; input.focus(); }
    });
  });
  renderHistory(); if (chats.length) openChat(chats[0].id); else startChat();
})();
