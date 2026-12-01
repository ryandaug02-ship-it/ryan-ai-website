
const chat = document.getElementById("chat");
const form = document.getElementById("chat-form");
const input = document.getElementById("message");
const welcome = document.getElementById("welcome");
const sidebar = document.getElementById("sidebar");

let conversation = [];

let currentMode = "general";
let isThinking = false;

function addMessage(text, sender) {
  const message = document.createElement("div");
  message.className = "message " + sender;

  if (sender === "assistant") {
    const avatar = document.createElement("div");
    avatar.className = "bot-avatar";
    avatar.textContent = "R";

    const content = document.createElement("div");
    content.className = "message-content";
    content.textContent = text;

    message.append(avatar, content);
  } else {
    message.textContent = text;
  }

  chat.appendChild(message);
  chat.scrollTop = chat.scrollHeight;

  return message;
}

function showThinking() {
  const message = document.createElement("div");
  message.className = "message assistant";
  message.textContent = "Ryan AI is thinking...";
  chat.appendChild(message);
  chat.scrollTop = chat.scrollHeight;
  return message;
}

function activateMode(mode) {
  currentMode = mode;

  const names = {
    general: "General AI",
    coding: "Coding Assistant",
    security: "Cybersecurity Assistant",
    recovery: "Account Recovery Assistant",
    phishing: "Phishing Safety Assistant",
    password: "Password Security Assistant",
    wifi: "Wi-Fi Security Assistant"
  };

  addMessage("Switched to " + names[mode] + ".", "assistant");
}

function detectMode(text) {
  const command = text.trim().toLowerCase();

  const modes = [
    "/coding",
    "/security",
    "/recovery",
    "/phishing",
    "/password",
    "/wifi"
  ];

  if (!modes.includes(command)) return false;

  activateMode(command.substring(1));
  return true;
}

async function sendMessage(text) {
  if (isThinking || !text.trim()) return;

  if (detectMode(text)) return;

  welcome.style.display = "none";

  addMessage(text, "user");

  conversation.push({
    role: "user",
    content: text
  });

  input.value = "";
  isThinking = true;

  const loading = showThinking();

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        message: text,
        history: conversation.slice(-20),
        mode: currentMode
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "AI connection failed.");
    }

    const reply = data.reply || "I couldn't generate a response.";

    loading.remove();

    addMessage(reply, "assistant");

    conversation.push({
      role: "assistant",
      content: reply
    });

  } catch (error) {
    loading.remove();

    addMessage(
      "I couldn't connect to the AI server. Please check your connection or try again.",
      "assistant"
    );

    console.error("Ryan AI error:", error);

    conversation.pop();

  } finally {
    isThinking = false;
    input.focus();
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const text = input.value.trim();

  if (!text) return;

  sendMessage(text);
});

document.getElementById("new-chat").addEventListener("click", () => {
  chat.innerHTML = "";
  conversation = [];
  currentMode = "general";
  welcome.style.display = "block";
  input.value = "";
  sidebar.classList.remove("open");
});

document.getElementById("open-sidebar").addEventListener("click", () => {
  sidebar.classList.add("open");
});

document.getElementById("close-sidebar").addEventListener("click", () => {
  sidebar.classList.remove("open");
});

document.querySelectorAll("[data-prompt]").forEach(button => {
  button.addEventListener("click", () => {
    input.value = button.dataset.prompt;
    sidebar.classList.remove("open");
    form.requestSubmit();
  });
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js")
      .catch(error => console.error("Service worker error:", error));
  });
}
