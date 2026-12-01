
const chat = document.getElementById("chat");
const form = document.getElementById("chat-form");
const input = document.getElementById("message");
const welcome = document.getElementById("welcome");

const sidebar = document.getElementById("sidebar");

function addMessage(text, sender) {
  const message = document.createElement("div");
  message.className = "message " + sender;

  if (sender === "assistant") {
    const avatar = document.createElement("div");
    avatar.className = "bot-avatar";
    avatar.textContent = "R";

    const content = document.createElement("div");
    content.textContent = text;

    message.append(avatar, content);
  } else {
    message.textContent = text;
  }

  chat.appendChild(message);
  chat.scrollTop = chat.scrollHeight;
}

function replyTo(text) {
  const message = text.toLowerCase();

  if (message.includes("hello") || message.includes("hi")) {
    return "Hello! Welcome to Ryan AI. What can I help you with today?";
  }

  if (message.includes("password")) {
    return "Use unique, long passwords and a trusted password manager. Enable multifactor authentication on your important accounts.";
  }

  if (message.includes("phishing") || message.includes("scam")) {
    return "Never trust suspicious links. Check the sender and domain, and never share your password or verification codes.";
  }

  if (message.includes("hacked") || message.includes("recovery")) {
    return "Use the official recovery page of the service. Secure your email, change reused passwords, sign out unknown sessions, and enable MFA.";
  }

  if (message.includes("wifi")) {
    return "Use WPA2 or WPA3, change the router's default administrator password, and update its firmware.";
  }

  if (message.includes("malware") || message.includes("virus")) {
    return "Update your device, use trusted security software, and scan for suspicious applications. Avoid unknown downloads.";
  }

  return "I'm Ryan AI, your cybersecurity learning assistant. Ask me about password safety, account protection, phishing, malware prevention, or Wi-Fi security.";
}

form.addEventListener("submit", event => {
  event.preventDefault();

  const text = input.value.trim();
  if (!text) return;

  welcome.style.display = "none";

  addMessage(text, "user");
  input.value = "";

  setTimeout(() => {
    addMessage(replyTo(text), "assistant");
  }, 400);
});

document.getElementById("new-chat").addEventListener("click", () => {
  chat.innerHTML = "";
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
      .catch(error => console.error(error));
  });
}
