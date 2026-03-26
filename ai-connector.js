// ai-connector.js
// Connects the Quick AI Assistant on `index.html` to the shared chat helpers.
(function () {
  function $(sel) { return document.querySelector(sel); }
  function $all(sel) { return Array.from(document.querySelectorAll(sel)); }

  document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('aiForm');
    const input = document.getElementById('aiQuery');
    const response = document.getElementById('aiResponse');
    const queries = $all('.query-btn');

    if (!form || !input || !response) return;

    response.style.whiteSpace = 'pre-wrap';

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const q = (input.value || '').trim();
      if (!q) return;
      response.style.display = 'block';
      response.textContent = 'Thinking...';

      try {
        let ans = '';
        if (window.askGemini && typeof window.askGemini === 'function') {
          ans = await window.askGemini(q);
        } else {
          // Graceful fallback when helper isn't available
          ans = `Unable to process query. Please ensure:\n- API key is configured in the Full AI Assistant\n- You have an active internet connection\n\nClick "Full AI Assistant" to configure and try again.`;
        }
        response.textContent = ans;
      } catch (err) {
        response.textContent = 'Error: ' + (err && err.message ? err.message : String(err)) + '\n\nPlease check your API configuration or try again later.';
      }
    });

    // quick query buttons
    queries.forEach(btn => {
      btn.addEventListener('click', () => {
        input.value = btn.textContent.trim();
        // submit form programmatically
        form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
      });
    });

    // expose a simple helper to programmatically set the response (optional)
    window.showAiResponse = (text) => {
      if (!response) return;
      response.style.display = 'block';
      response.textContent = text;
    };

    // Ensure Explore links open the dedicated chat page. Some anchors may be
    // intercepted elsewhere — make sure clicking an AI "Explore" button reliably
    // navigates to the full assistant page in the same tab.
    const cardLinks = Array.from(document.querySelectorAll('.card-btn'));
    cardLinks.forEach(a => {
      try {
        const href = a.getAttribute('href') || '';
        if (href && href.includes('index2.html')) {
          // normalize target to local index2.html (handles /frontend/index2.html and frontend/index2.html)
          const target = 'index2.html';
          a.addEventListener('click', (ev) => {
            ev.preventDefault();
            window.location.href = target;
          });
        }
      } catch (e) {
        // ignore malformed anchors
      }
    });
  });
})();
