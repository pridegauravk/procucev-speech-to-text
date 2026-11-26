/* Speech to Text — live transcription with the browser Web Speech API.
   Finished (final) results are POSTed to the Spring Boot backend, which
   stores them in the database. The dashboard below is the saved history. */

const API = '/api/transcriptions';

const micBtn = document.getElementById('micBtn');
const saveBtn = document.getElementById('saveBtn');
const langSelect = document.getElementById('langSelect');
const statusEl = document.getElementById('status');
const liveTextEl = document.getElementById('liveText');
const historyBody = document.getElementById('historyBody');
const searchInput = document.getElementById('searchInput');
const clearBtn = document.getElementById('clearBtn');
const countBadge = document.getElementById('countBadge');

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition = null;
let recording = false;
let finalText = '';   // confirmed text, already sent (or queued) to the backend
let interimText = ''; // in-progress words, shown greyed out

function setStatus(msg, live) {
  statusEl.textContent = msg;
  statusEl.classList.toggle('live', !!live);
}

function renderLive() {
  const shown = finalText
    + (interimText ? (finalText ? ' ' : '') + '<span class="interim">' + escapeHtml(interimText) + '</span>' : '');
  liveTextEl.innerHTML = shown || '<span class="interim">Your live transcription will appear here…</span>';
  saveBtn.disabled = !finalText.trim();
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function languageLabel(code) {
  return code === 'hi-IN' ? 'Hindi' : 'English';
}

async function saveTranscription(text, language) {
  const res = await fetch(API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, language })
  });
  if (!res.ok) throw new Error('Save failed: ' + res.status);
  await loadHistory();
}

function startRecognition() {
  if (!SpeechRecognition) {
    setStatus('Sorry — live speech recognition is not supported in this browser. Please use Chrome.', false);
    return;
  }
  recognition = new SpeechRecognition();
  recognition.lang = langSelect.value;
  recognition.continuous = true;
  recognition.interimResults = true;

  recognition.onresult = async (event) => {
    interimText = '';
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const result = event.results[i];
      if (result.isFinal) {
        const spoken = result[0].transcript.trim();
        if (spoken) {
          finalText = finalText ? finalText + ' ' + spoken : spoken;
          try {
            await saveTranscription(spoken, recognition.lang);
          } catch (e) {
            setStatus('Saved locally, but the server could not store it: ' + e.message, true);
          }
        }
      } else {
        interimText += result[0].transcript;
      }
    }
    renderLive();
  };

  recognition.onerror = (event) => {
    if (event.error === 'not-allowed') {
      setStatus('Microphone access was blocked. Allow the microphone and try again.', false);
      stopRecognition();
    } else if (event.error !== 'no-speech') {
      setStatus('Recognition error: ' + event.error, false);
    }
  };

  recognition.onend = () => {
    // Chrome stops the recogniser after a pause; restart it while recording.
    if (recording) {
      try { recognition.start(); } catch (e) { /* already started */ }
    }
  };

  try {
    recognition.start();
    recording = true;
    micBtn.textContent = '■ Stop';
    micBtn.classList.add('recording');
    setStatus('Listening… speak now (' + langSelect.options[langSelect.selectedIndex].text + ').', true);
  } catch (e) {
    setStatus('Could not start the microphone: ' + e.message, false);
  }
}

function stopRecognition() {
  recording = false;
  if (recognition) recognition.stop();
  micBtn.textContent = '🎙 Start speaking';
  micBtn.classList.remove('recording');
  setStatus(finalText ? 'Stopped. Your sentences are saved below.' : 'Stopped.', false);
}

micBtn.addEventListener('click', () => (recording ? stopRecognition() : startRecognition()));

langSelect.addEventListener('change', () => {
  if (recording && recognition) {
    recognition.lang = langSelect.value;
    setStatus('Listening… speak now (' + langSelect.options[langSelect.selectedIndex].text + ').', true);
  }
});

saveBtn.addEventListener('click', async () => {
  if (!finalText.trim()) return;
  try {
    await saveTranscription(finalText.trim(), langSelect.value);
    finalText = '';
    interimText = '';
    renderLive();
    setStatus('Saved.', recording);
  } catch (e) {
    setStatus('Save failed: ' + e.message, recording);
  }
});

/* ---------- Dashboard: history with search / edit / delete ---------- */

async function loadHistory() {
  const q = searchInput.value.trim();
  const url = q ? API + '?search=' + encodeURIComponent(q) : API;
  const res = await fetch(url);
  const items = await res.json();
  countBadge.textContent = items.length + ' saved';
  if (!items.length) {
    historyBody.innerHTML = '<tr><td colspan="4" class="empty">No transcriptions yet. Speak something above!</td></tr>';
    return;
  }
  historyBody.innerHTML = '';
  for (const item of items) {
    const tr = document.createElement('tr');
    const date = new Date(item.createdAt);
    tr.innerHTML =
      '<td class="text-cell">' + escapeHtml(item.text) + '</td>' +
      '<td><span class="badge">' + escapeHtml(languageLabel(item.language)) + '</span></td>' +
      '<td><span class="meta">' + date.toLocaleString() + '</span></td>' +
      '<td><div class="actions">' +
      '<button class="btn-ghost btn-small edit-btn">Edit</button>' +
      '<button class="btn-danger btn-small delete-btn">Delete</button>' +
      '</div></td>';
    tr.querySelector('.edit-btn').addEventListener('click', () => startEdit(tr, item));
    tr.querySelector('.delete-btn').addEventListener('click', async () => {
      if (!confirm('Delete this transcription?')) return;
      await fetch(API + '/' + item.id, { method: 'DELETE' });
      loadHistory();
    });
    historyBody.appendChild(tr);
  }
}

function startEdit(tr, item) {
  const cell = tr.querySelector('.text-cell');
  cell.innerHTML = '<input type="text" class="edit-input" value="' + escapeHtml(item.text).replace(/"/g, '&quot;') + '">';
  const input = cell.querySelector('input');
  input.focus();
  input.select();
  const finish = async (save) => {
    if (save && input.value.trim() && input.value.trim() !== item.text) {
      await fetch(API + '/' + item.id, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: input.value.trim() })
      });
    }
    loadHistory();
  };
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') finish(true);
    if (e.key === 'Escape') finish(false);
  });
  input.addEventListener('blur', () => finish(true));
}

let searchTimer;
searchInput.addEventListener('input', () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(loadHistory, 300);
});

clearBtn.addEventListener('click', async () => {
  if (!confirm('Delete ALL transcriptions? This cannot be undone.')) return;
  await fetch(API, { method: 'DELETE' });
  loadHistory();
});

loadHistory();
