const $ = (s) => document.querySelector(s);
const messages = $("#messages"), input = $("#messageInput"), welcome = $("#welcome");
let mode = "general";
const modeNames = {general:"General assistant",coding:"Coding assistant",recovery:"Account recovery",security:"Cybersecurity"};
const API_BASE_URL = ""; // Set this to your deployed backend URL, e.g. https://api.example.com

function setMode(next){
  mode = next; $("#modeLabel").textContent = modeNames[mode] || modeNames.general;
  document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.mode===mode));
  closeMenu();
}
function closeMenu(){ $("#sidebar").classList.remove("open"); $("#scrim").classList.remove("show"); }
function addMessage(role,text){
  welcome.style.display="none";
  const row=document.createElement("div"); row.className=`message ${role}`;
  const avatar=document.createElement("div"); avatar.className="avatar"; avatar.textContent=role==="user"?"Y":"R";
  const bubble=document.createElement("div"); bubble.className="bubble"; bubble.textContent=text;
  row.append(avatar,bubble); messages.append(row); $("#chatArea").scrollTop=$("#chatArea").scrollHeight;
  return bubble;
}
function demoReply(text){
  const t=text.toLowerCase();
  if(mode==="recovery" || /hacked|hack(ed)?|recover.*account|account.*recover/.test(t)){
    return "I can guide you through legitimate account recovery.\n\n1. Use the platform's official compromised-account or account-recovery page. Open it by typing the platform's address yourself.\n2. Secure the email account linked to the profile first. Change its password and enable two-factor authentication.\n3. Use the platform's official process to reset the password and review recent login sessions. Sign out devices you don't recognize.\n4. Check recovery email, phone number, connected apps, and recent account changes.\n5. Warn friends about suspicious messages sent from the account.\n\nNever share your password, one-time code, backup code, or identity documents in this chat. I can't bypass platform security or access accounts for you. Which platform are you trying to recover?";
  }
  if(mode==="security" || /phish|scam|suspicious link|malware|security/.test(t)){
    return "Let's approach this safely.\n\n• Don't open unexpected links or attachments.\n• Check the sender and domain carefully; look for misspellings and urgent threats.\n• Never enter passwords or verification codes after following a message link.\n• Open the service's official app or type its known address yourself.\n• Turn on two-factor authentication and update your device and browser.\n\nIf you want help assessing a message, paste its text here after removing names, email addresses, phone numbers, codes, and other personal details. Don't paste a live malicious link.";
  }
  if(mode==="coding" || /code|debug|javascript|python|html|css|kotlin|error|program/.test(t)){
    return "I'd be happy to help you code! Please share:\n\n1. The programming language or framework.\n2. What you want the code to do.\n3. The relevant code snippet and exact error message (remove API keys, passwords, and private data).\n\nI can explain the issue, suggest a fix, and walk you through it step by step.\n\nNote: this starter is currently in DEMO MODE. Connect a secure AI backend to get live AI-generated coding answers.";
  }
  return "Hi! I'm Ryan AI, your coding and cybersecurity companion.\n\nI can help you with:\n• Coding — write, explain, and debug code.\n• Account recovery — follow official recovery steps for accounts you own.\n• Cybersecurity — learn to spot phishing, scams, and unsafe practices.\n\nWhat would you like to work on?";
}
async function send(text){
  const clean=text.trim(); if(!clean) return;
  addMessage("user",clean); input.value=""; input.style.height="auto";
  const replyBubble=addMessage("assistant","Ryan AI is thinking…");
  if(API_BASE_URL){
    try{
      const res=await fetch(`${API_BASE_URL}/api/chat`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message:clean,mode})});
      if(!res.ok) throw new Error("Server returned "+res.status);
      const data=await res.json(); replyBubble.textContent=data.reply || "I couldn't create a response.";
    }catch(e){replyBubble.textContent="I couldn't reach the AI service. Check your connection or try again later. ("+e.message+")";}
  }else{
    await new Promise(r=>setTimeout(r,550));
    replyBubble.textContent=demoReply(clean);
  }
  $("#chatArea").scrollTop=$("#chatArea").scrollHeight;
}
$("#chatForm").addEventListener("submit",e=>{e.preventDefault();send(input.value)});
input.addEventListener("input",()=>{input.style.height="auto";input.style.height=Math.min(input.scrollHeight,130)+"px"});
input.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();$("#chatForm").requestSubmit()}});
document.querySelectorAll(".nav-item").forEach(b=>b.addEventListener("click",()=>setMode(b.dataset.mode)));
document.querySelectorAll(".quick-card").forEach(b=>b.addEventListener("click",()=>send(b.dataset.prompt)));
$("#newChatBtn").addEventListener("click",()=>{messages.innerHTML="";welcome.style.display="";closeMenu()});
$("#clearBtn").addEventListener("click",()=>{messages.innerHTML="";welcome.style.display=""});
$("#menuBtn").addEventListener("click",()=>{$("#sidebar").classList.add("open");$("#scrim").classList.add("show")});
$("#scrim").addEventListener("click",closeMenu);
if("serviceWorker" in navigator && location.protocol.startsWith("http")) window.addEventListener("load",()=>navigator.serviceWorker.register("/sw.js").catch(()=>{}));
