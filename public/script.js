const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

// Initialize markdown-it
const md = window.markdownit();

/**
 * Appends a new message to the chat box.
 * @param {string} sender - The sender of the message ('user' or 'bot').
 * @param {string} text - The message content.
 * @returns {HTMLElement} The created message element.
 */
function appendMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);

  if (sender === 'bot') {
    msg.innerHTML = text;
  } else {
    msg.textContent = text;
  }

  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg; // Return the element to allow modification
}

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  // 1. Add the user's message to the chat box.
  appendMessage('user', userMessage);
  input.value = '';

  // 2. Show a temporary loading animation.
  const botMessageElement = appendMessage('bot', '<div class="loader"><div class="dot"></div><div class="dot"></div><div class="dot"></div></div>');

  try {
    // 3. Send the user's message to the backend API.
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages: [{ role: 'user', content: userMessage }],
      }),
    });

    if (!response.ok) {
      // Handle HTTP errors (e.g., 500 Internal Server Error).
      throw new Error(`Server responded with status: ${response.status}`);
    }

    const data = await response.json();

    // 4. Replace "Thinking..." with the AI's reply or a specific message if no result.
    botMessageElement.innerHTML = md.render(data.result || 'Sorry, no response received.');
  } catch (error) {
    console.error('Failed to get response:', error);
    // 5. Show a generic error message if the fetch fails or an error is thrown.
    botMessageElement.innerHTML = 'Failed to get response from server.';
  } finally {
    // Ensure the chat box is scrolled to the bottom after the final message is set.
    chatBox.scrollTop = chatBox.scrollHeight;
  }
});
