// style2.js
// Robust chat script compatible with `index.html` chat markup.
(function () {
  const STORAGE_KEY = 'kisan_mitra_gemini_key_v1';

  const els = {
    apiKey: document.getElementById('apiKey'),
    saveKey: document.getElementById('saveKey'),
    clearKey: document.getElementById('clearKey'),
    keyNotice: document.getElementById('keyNotice'),
    resetChat: document.getElementById('resetChat'),
    suggestions: document.getElementById('suggestions'),
    // support either `messages` or `chatMessages` ids used in different pages
    messages: document.getElementById('messages') || document.getElementById('chatMessages'),
    userInput: document.getElementById('userInput'),
    sendBtn: document.getElementById('sendBtn') || document.querySelector('.send-btn'),
    imageUpload: document.getElementById('imageUpload'),
    voiceBtn: document.getElementById('voiceBtn')
  };

  const safeText = (s) => (s === null || s === undefined) ? '' : String(s);
  // speech recognition instance (scoped to this IIFE)
  let _speechRecognition = null;

  function loadApiKey() {
    if (!els.apiKey) return;
    const key = localStorage.getItem(STORAGE_KEY) || '';
    els.apiKey.value = key ? '••••-saved-••••' : '';
    if (els.keyNotice) els.keyNotice.textContent = key ? 'API key saved locally in this browser.' : 'API key is required and stored only in your browser (localStorage).';
  }

  function saveApiKey() {
    if (!els.apiKey) return;
    const val = (els.apiKey.value || '').trim();
    if (!val) return;
    localStorage.setItem(STORAGE_KEY, val);
    loadApiKey();
  }

  function clearApiKey() {
    localStorage.removeItem(STORAGE_KEY);
    if (els.apiKey) els.apiKey.value = '';
    if (els.keyNotice) els.keyNotice.textContent = 'API key cleared. Paste a valid key to use the bot.';
  }

  function getApiKey() {
    if (els.apiKey) {
      const current = (els.apiKey.value || '').trim();
      if (current && current !== '••••-saved-••••') return current;
    }
    return localStorage.getItem(STORAGE_KEY) || '';
  }

  function addMessage(role, text) {
    if (!els.messages) {
      // fallback to console if there's no container in the current page
      // eslint-disable-next-line no-console
      console.log(`[${role}] ${text}`);
      return;
    }

    const wrap = document.createElement('div');
    // match the markup used in index.html: `message bot` or `message user`
    wrap.className = `message ${role === 'user' ? 'user' : 'bot'}`;
    wrap.textContent = safeText(text);

    els.messages.appendChild(wrap);
    els.messages.scrollTop = els.messages.scrollHeight;
  }

  function setLoading(isLoading) {
    if (!els.sendBtn) return;
    els.sendBtn.disabled = isLoading;
    els.sendBtn.textContent = isLoading ? 'Sending…' : 'Send';
  }

  function isFarmingRelated(text) {
    const t = (text || '').toLowerCase();
    const keywords = [
      'kheti','kisan','fasal','beej','miti','mitti','soil','paani','sinchayi','irrigation','fertilizer','pesticide','keet','insect','tractor','harvester','krishi','mandi','bazaar','msp','subsidy','yojana','crop','seed','sowing','harvest','yield','weather','mausam','monsoon','wheat','paddy','rice','cotton','onion','tomato','dairy','poultry','kharif','rabi','nursery','compost','organic','vermi','drip','sprinkler','ph','micronutrient'
    ];
    return keywords.some(k => t.includes(k));
  }

  function refusalMessage() {
    return 'Maaf kijiye, main sirf farming se jude sawaalon ka jawab de sakta hoon. Kripya kheti-badi, fasal, mitti, paani, keet niyantran, bazaar, ya sarkari yojana se related prashna poochiye.';
  }

  async function askGemini(question) {
    const apiKey = getApiKey();
    const systemInstructions = [
      'You are Kisan Mitra, a helpful farming assistant for Indian farmers.',
      'Answer ONLY agriculture/farming related queries (crops, soil, water/irrigation, pests/diseases, fertilizers, organic practices, agri-machinery, weather, mandi/bazaar rates, government schemes).',
      'If a query is not related to farming, briefly refuse: "Main sirf farming se jude sawaalon ka jawab de sakta hoon." and ask for a farming topic.',
      'Style: Hinglish (mix simple Hindi + English), clear, friendly, practical. Use short steps or bullet points when useful.',
      'Prefer metric units. Add safety cautions for chemicals. Ask 1 clarifying question if location/variety is crucial.'
    ].join('\n');

    const payloadText = `${systemInstructions}\n\nUser question: ${question}`;

    if (!apiKey) {
      // No API key — return a simulated helpful reply so chat still works.
      return `Simulated reply (no API key):\n- ${question}\n\nProvide a valid Gemini API key to enable real responses.`;
    }

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
    const body = {
      contents: [
        { role: 'user', parts: [{ text: payloadText }] }
      ]
    };

    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });

    if (!resp.ok) {
      const text = await resp.text().catch(() => '');
      throw new Error(`Gemini error: ${resp.status} ${text}`);
    }

    const data = await resp.json();
    const out = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    return out.trim() || 'Mujhe sahi jawaab nahi mila. Kripya sawaal ko thoda aur saaf tarike se likhiye.';
  }

  async function handleSend() {
    if (!els.userInput) return;
    const q = els.userInput.value.trim();
    if (!q) return;
    addMessage('user', q);
    els.userInput.value = '';
    setLoading(true);

    try {
      if (!isFarmingRelated(q)) {
        addMessage('bot', refusalMessage());
        return;
      }
      const answer = await askGemini(q);
      addMessage('bot', answer);
    } catch (e) {
      const msg = (e && e.message) ? e.message : String(e);
      addMessage('bot', `Error: ${msg}\n\nTips:\n- API key sahi dalein (Google Gemini v1beta).\n- Thodi der baad try karein.`);
    } finally {
      setLoading(false);
    }
  }

  function resetChat() {
    if (!els.messages) return;
    els.messages.innerHTML = '';
    addMessage('bot', 'Namaste! Main Kisan Mitra hoon. Aap apne farming se jude sawaal puchh sakte hain – jaise fasal ka beej, mitti ki taiyari, keet/disease control, irrigation, ya mandi/bazaar ke baare me. Main Hinglish me seedhe-se jawaab dunga.');
  }

  function wireEvents() {
    if (els.saveKey) els.saveKey.addEventListener('click', saveApiKey);
    if (els.clearKey) els.clearKey.addEventListener('click', clearApiKey);
    if (els.sendBtn) els.sendBtn.addEventListener('click', handleSend);
    if (els.userInput) {
      els.userInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          handleSend();
        }
      });
    }
    if (els.resetChat) els.resetChat.addEventListener('click', resetChat);
    if (els.suggestions) els.suggestions.addEventListener('click', (e) => {
      const t = e.target;
      if (t && t.classList.contains('chip')) {
        if (els.userInput) els.userInput.value = t.textContent.trim();
        handleSend();
      }
    });
    if (els.imageUpload) {
      els.imageUpload.addEventListener('change', (e) => {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
          addMessage('user', ev.target.result);
          setTimeout(() => addMessage('bot', '📷 (AI) Image received, analyzing...'), 800);
        };
        reader.readAsDataURL(f);
      });
    }
    if (els.voiceBtn) {
      els.voiceBtn.addEventListener('click', startVoice);
    }

    // expose legacy globals for inline handlers
    window.sendMessage = handleSend;
    window.startVoice = startVoice;
    window.addMessage = addMessage;
  }

  // voice input
  function startVoice() {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition || null;
    if (!SpeechRec) {
      addMessage('bot', 'Voice input is not supported in this browser.');
      return;
    }

    // If recognition is already active, stop it (toggle behavior)
    if (_speechRecognition && _speechRecognition._running) {
      try { _speechRecognition.stop(); } catch (e) { /* ignore */ }
      return;
    }

    try {
      const recognition = new SpeechRec();
      recognition.lang = 'hi-IN';
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;
      recognition._running = false;

      let finalTranscript = '';

      recognition.onstart = () => {
        recognition._running = true;
        if (els.voiceBtn) { els.voiceBtn.disabled = true; els.voiceBtn.textContent = 'Listening…'; }
      };

      recognition.onresult = (event) => {
        // collect transcripts
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const res = event.results[i];
          const txt = (res[0] && res[0].transcript) ? res[0].transcript : '';
          if (res.isFinal) {
            finalTranscript += (finalTranscript ? ' ' : '') + txt.trim();
          } else {
            interim += txt;
          }
        }

        // show interim in the input, but don't overwrite any existing non-voice text
        if (els.userInput) {
          const base = finalTranscript ? finalTranscript : '';
          els.userInput.value = (base + (interim ? (base ? ' ' : '') + interim : '')).trim();
        }

        // if the last result is final, submit
        const last = event.results[event.results.length - 1];
        if (last && last.isFinal) {
          const voiceText = (finalTranscript || '').trim();
          if (voiceText && els.userInput) {
            els.userInput.value = voiceText;
            // small delay to allow UI update
            setTimeout(() => handleSend(), 50);
          }
        }
      };

      recognition.onerror = (ev) => {
        console.error('Speech recognition error', ev);
        addMessage('bot', 'Voice recognition error: ' + (ev && ev.error ? ev.error : 'unknown'));
      };

      recognition.onend = () => {
        recognition._running = false;
        if (els.voiceBtn) { els.voiceBtn.disabled = false; els.voiceBtn.textContent = '🎤'; }
        // if we have a final transcript but it wasn't handled (some browsers fire onend before final), handle it
        if (finalTranscript && els.userInput && els.userInput.value.trim() === finalTranscript.trim()) {
          // already handled in onresult final branch; nothing to do
        }
      };

      _speechRecognition = recognition;
      recognition.start();
    } catch (err) {
      console.error('Speech recognition setup failed', err);
      addMessage('bot', 'Unable to start voice recognition.');
      if (els.voiceBtn) { els.voiceBtn.disabled = false; els.voiceBtn.textContent = '🎤'; }
    }
  }

  // initialize
  loadApiKey();
  wireEvents();
  // if messages container exists and is empty, seed a welcome message
  if (els.messages && els.messages.children.length === 0) {
    addMessage('bot', 'Namaste! Main Kisan Mitra hoon. Aap apne farming se jude sawaal puchh sakte hain.');
  }

  // expose additional helpers for integration with the main page
  window.askGemini = askGemini;
  window.getApiKey = getApiKey;
  window.saveApiKey = saveApiKey;
})();
