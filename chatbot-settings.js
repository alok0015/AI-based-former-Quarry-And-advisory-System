// index2-settings.js
// small UI logic to let you set API config (OpenAI or custom) from the page
(function () {
  function $id(id) { return document.getElementById(id); }

  document.addEventListener('DOMContentLoaded', () => {
    const toggle = $id('apiSettingsToggle');
    const panel = $id('apiSettingsPanel');
    const typeSel = $id('apiType');
    const openaiKey = $id('openaiKey');
    const openaiModel = $id('openaiModel');
    const customUrl = $id('customUrl');
    const customMethod = $id('customMethod');
    const customHeaders = $id('customHeaders');
    const saveBtn = $id('apiSave');
    const status = $id('apiStatus');

    function showPanel(show) { panel.style.display = show ? 'block' : 'none'; }
    showPanel(false);

    if (toggle) toggle.addEventListener('click', () => showPanel(panel.style.display !== 'block'));

    // populate from saved config
    try {
      const cfg = window.index2GetApiConfig && window.index2GetApiConfig('api');
      if (cfg) {
        typeSel.value = cfg.type || 'openai';
        openaiKey.value = cfg.key || '';
        openaiModel.value = cfg.model || 'gpt-3.5-turbo';
        customUrl.value = cfg.url || '';
        customMethod.value = cfg.method || 'POST';
        customHeaders.value = cfg.headers ? JSON.stringify(cfg.headers, null, 2) : '{"Content-Type":"application/json"}';
      }
    } catch (e) { /* ignore */ }

    function applyConfigAndRegister(cfg) {
      try {
        window.index2SetApiConfig && window.index2SetApiConfig('api', cfg);
      } catch (e) { console.warn('save cfg failed', e); }

      // register immediately
      if (cfg.type === 'openai' && cfg.key) {
        try { window.registerOpenAI && window.registerOpenAI(cfg.key, cfg.model); status.textContent = 'Registered OpenAI'; } catch (e) { status.textContent = 'Register failed: ' + e.message; }
      } else if (cfg.type === 'custom' && cfg.url) {
        let headersObj = {};
        try { headersObj = JSON.parse(cfg.headers || '{}'); } catch (e) { headersObj = { 'Content-Type': 'application/json' }; }
        try {
          window.registerFetchApi && window.registerFetchApi({ url: cfg.url, method: cfg.method || 'POST', headers: headersObj });
          status.textContent = 'Registered Custom API';
        } catch (e) { status.textContent = 'Register failed: ' + e.message; }
      } else {
        status.textContent = 'Saved (no registration performed)';
      }

      setTimeout(() => { status.textContent = ''; }, 3000);
    }

    if (saveBtn) saveBtn.addEventListener('click', () => {
      const type = typeSel.value;
      const cfg = { type };
      if (type === 'openai') {
        cfg.key = openaiKey.value.trim();
        cfg.model = openaiModel.value.trim() || 'gpt-3.5-turbo';
      } else {
        cfg.url = customUrl.value.trim();
        cfg.method = customMethod.value.trim() || 'POST';
        cfg.headers = customHeaders.value.trim() || '{"Content-Type":"application/json"}';
      }
      applyConfigAndRegister(cfg);
    });

    // toggle visibility of OpenAI vs Custom inputs
    function updateInputs() {
      const isOpenAI = typeSel.value === 'openai';
      $id('openaiGroup').style.display = isOpenAI ? 'block' : 'none';
      $id('customGroup').style.display = isOpenAI ? 'none' : 'block';
    }
    typeSel.addEventListener('change', updateInputs);
    updateInputs();
  });
})();
