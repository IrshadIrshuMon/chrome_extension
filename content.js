// Function to inject "AI Help" button into problem page
function injectAIButton() {
  // Check if already exists
  if (document.getElementById("az-ai-help-btn")) return;

  // Create button
  let btn = document.createElement("button");
  btn.innerText = "AI Help";
  btn.id = "az-ai-help-btn";
  btn.className = "az-ai-button";

  // Append to header/problem section
  let target = document.querySelector("h1") || document.body;
  target.parentNode.insertBefore(btn, target.nextSibling);

  // On click, open chatbox
  btn.addEventListener("click", () => {
    let chatbox = document.getElementById("az-ai-chatbox");
    if (!chatbox) createChatbox();
    else chatbox.style.display = "block";
  });
}

// MutationObserver for SPA navigation
const observer = new MutationObserver(() => {
  injectAIButton();
});
observer.observe(document.body, { childList: true, subtree: true });

// Function to create chatbox UI
function createChatbox() {
  let box = document.createElement("div");
  box.id = "az-ai-chatbox";
  box.innerHTML = `
    <div class="az-chat-header">
      Algozenith AI Assistant
      <span id="az-close-btn">✖</span>
    </div>
    <div id="az-chat-messages"></div>
    <div class="az-chat-input">
      <input id="az-user-input" type="text" placeholder="Ask AI..." />
      <button id="az-send-btn">Send</button>
    </div>
  `;
  document.body.appendChild(box);

  document.getElementById("az-close-btn").onclick = () => {
    box.style.display = "none";
  };

  document.getElementById("az-send-btn").onclick = sendMessage;
  document.getElementById("az-user-input").addEventListener("keypress", (e) => {
    if (e.key === "Enter") sendMessage();
  });
}

// Send message to AI
async function sendMessage() {
  let input = document.getElementById("az-user-input");
  let text = input.value.trim();
  if (!text) return;

  appendMessage("user", text);
  input.value = "";

  // Extract problem context
  let problem = document.querySelector("h1")?.innerText || "Unknown problem";

  appendMessage("ai", "Thinking...");

  try {
    let res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "" // <- your ALP is
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: "You are a helpful coding assistant." },
          { role: "user", content: `Problem: ${problem}\nUser Question: ${text}` }
        ]
      })
    });

    let data = await res.json();
    let reply = data.choices[0].message.content;
    replaceLastAIMessage(reply);
  } catch (err) {
    replaceLastAIMessage("Error: " + err.message);
  }
}

// Append message to chat
function appendMessage(sender, text) {
  let msgBox = document.getElementById("az-chat-messages");
  let msg = document.createElement("div");
  msg.className = sender === "user" ? "az-user-msg" : "az-ai-msg";
  msg.innerText = text;
  msgBox.appendChild(msg);
  msgBox.scrollTop = msgBox.scrollHeight;
}

// Replace last AI placeholder
function replaceLastAIMessage(text) {
  let msgs = document.querySelectorAll(".az-ai-msg");
  let last = msgs[msgs.length - 1];
  if (last) last.innerText = text;
}
