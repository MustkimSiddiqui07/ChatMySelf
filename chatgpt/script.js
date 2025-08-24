const form = document.getElementById('chat-form');
const input = document.getElementById('message');
const chat = document.getElementById('chat');

function appendMessage(text, who = 'bot'){
  const el = document.createElement('div');
  el.className = `message ${who}`;
  el.innerHTML = `<div class="meta">${who === 'user' ? 'You' : 'Assistant'}</div><div class="content">${escapeHtml(text)}</div>`;
  chat.appendChild(el);
  chat.scrollTop = chat.scrollHeight;
}

function escapeHtml(unsafe){
  return unsafe
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const message = input.value.trim();
  if (!message) return;

  appendMessage(message, 'user');
  input.value = '';

  // show a temporary "typing" indicator
  const typingEl = document.createElement('div');
  typingEl.className = 'message bot';
  typingEl.id = 'typing';
  typingEl.innerHTML = `<div class="meta">Assistant</div><div class="content">Thinking...</div>`;
  chat.appendChild(typingEl);
  chat.scrollTop = chat.scrollHeight;

  try {
    const resp = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message })
    });

    const data = await resp.json();
    document.getElementById('typing')?.remove();

    if (!resp.ok) {
      appendMessage('Error: ' + (data.error?.message || JSON.stringify(data.error)), 'bot');
      return;
    }

    appendMessage(data.reply, 'bot');
  } catch (err) {
    document.getElementById('typing')?.remove();
    appendMessage('Network error — could not reach server', 'bot');
    console.error(err);
  }
});