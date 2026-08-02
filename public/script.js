const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

// Array untuk menyimpan riwayat percakapan
let conversationHistory = [];

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  // 1. Tampilkan pesan user di layar
  appendMessage('user', userMessage);
  input.value = '';

  // 2. Simpan pesan user ke riwayat
  conversationHistory.push({ role: 'user', text: userMessage });

  // 3. Tampilkan pesan loading sementara
  const botMessageElement = appendMessage('bot', 'Gemini sedang memikirkan jawaban...');

  try {
    // 4. Kirim request ke backend Express
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ conversation: conversationHistory }),
    });

    const data = await response.json();

    if (response.ok && data.result) {
      // Ganti teks loading dengan balasan dari Gemini
      botMessageElement.textContent = data.result;
      // Simpan balasan bot ke riwayat
      conversationHistory.push({ role: 'model', text: data.result });
    } else {
      // Tampilkan pesan error spesifik dari server di layar
      botMessageElement.textContent = `Server Error: ${data.message || 'Gagal memproses'}`;
    }
  } catch (error) {
    console.error('Error:', error);
    botMessageElement.textContent = 'Gagal terhubung ke server.';
  }
});

function appendMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  msg.textContent = text;
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg;
}