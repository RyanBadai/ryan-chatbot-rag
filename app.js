const API_URL = "https://ryanbadai-rag-rust-personal.hf.space/api/chat";

const messagesEl = document.getElementById("chat-messages");
const formEl = document.getElementById("chat-form");
const inputEl = document.getElementById("chat-input");
const sendBtn = document.getElementById("send-btn");
const suggestionsEl = document.getElementById("suggestions");

function appendMessage(text, role, sources = []) {
  const div = document.createElement("div");
  div.className = `msg ${role}`;
  div.textContent = text;

  if (sources.length > 0) {
    const srcSpan = document.createElement("span");
    srcSpan.className = "sources";
    srcSpan.textContent = `Sumber konteks: ${sources.join(", ")}`;
    div.appendChild(srcSpan);
  }

  messagesEl.appendChild(div);
  messagesEl.scrollTop = messagesEl.scrollHeight;
  return div;
}

async function sendMessage(text) {
  const message = text.trim();
  if (!message) return;

  appendMessage(message, "user");
  inputEl.value = "";
  inputEl.disabled = true;
  sendBtn.disabled = true;

  const loadingMsg = appendMessage("Mencari informasi...", "bot");

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message }),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    loadingMsg.remove();
    appendMessage(data.reply || "Tidak ada balasan.", "bot", data.sources || []);
  } catch (error) {
    loadingMsg.textContent =
      "Backend sedang bangun dari mode sleep (cold start) atau gagal terhubung. Silakan kirim ulang dalam beberapa detik.";
  } finally {
    inputEl.disabled = false;
    sendBtn.disabled = false;
    inputEl.focus();
  }
}

formEl.addEventListener("submit", (e) => {
  e.preventDefault();
  sendMessage(inputEl.value);
});

suggestionsEl.addEventListener("click", (e) => {
  if (e.target.classList.contains("chip")) {
    sendMessage(e.target.textContent);
  }
});