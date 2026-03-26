// index2-bridge.js
// Bridge for `index2.html` to enforce farming-only queries, provide a pluggable
// API handler, and cooperate with `style2.js` globals (addMessage, askGemini, startVoice).
(function () {
  // replication of farming keyword check (keeps behavior local to this page)
  function isFarmingRelated(text) {
    const t = (text || '').toLowerCase();
    const keywords = [
      // core farming words (Hindi / Hinglish / English)
      'kheti','kisan','annadata','farm','farmer','farming','krishi','krishi vigyan',

      // crops and common names (grains, cereals)
      'fasal','crop','wheat','gehun','paddy','rice','chawal','bhaat','bhat','maize','corn','jowar','bajra','millet','ragi','raagi','sorghum','bajra','barley',
      // pulses / daal
      'daal','dal','masoor','masoor dal','moong','moong dal','mung','urad','urad dal','arhar','toor','toor dal','tur','tur dal','toor dal','chana','chana dal','rajma','lobia','urad','gram','besan','pulse','lentil',
      // cash crops / others
      'soybean','groundnut','peanut','peanuts','sugarcane','gur','jaggery','cotton',

      // vegetables / fruits (common Hindi/Hinglish names)
      'onion','pyaz','tomato','potato','aloo','banana','mango','apple','fruit','vegetable','sabji','sabzi','sabjee','sabje','gobi','gobhi','cauliflower','cabbage','brinjal','baingan','eggplant','bhindi','okra','ladyfinger','ladies finger','okra','okra bhindi','lauki','bottle gourd','tinda','turai','ridge gourd','lauki','kaddu','pumpkin','mooli','radish','methi','fenugreek','palak','spinach','sarson','mustard','karela','bitter gourd','cucumber','cucurbit','bhatura',

      // inputs and soil
      'beej','seed','seedling','miti','mitti','soil','soil test','ph','soil pH','fertilizer','fertiliser','chemical fertilizer','organic fertilizer','urea','dap','ssp','npk','manure','compost','vermicompost','vermi','biofertilizer','seed treatment',

      // water and irrigation
      'paani','pani','sinchayi','sinchai','sichai','irrigation','drip','drip irrigation','sprinkler','water','rain','monsoon','rainfall','canal','borewell','well','tubewell',

      // pests, diseases, protection
      'pesticide','insect','keet','keeda','keede','pest','pests','disease','rog','bimari','blight','rust','blast','fungus','viral','bacterial','nematode','aphid','locust','weevil','borer','jassid','mite','whitefly',

      // operations and timings
      'sowing','planting','transplant','nursery','nursery management','mulching','weeding','spray','spraying','spray schedule','application','dose','dosing','harvest','harvesting','threshing','storage','cold storage','post harvest','post-harvest',

      // machinery & logistics
      'tractor','harvester','combine','tractor hire','machinery','transport','truck','packing','packing material','cool chain',

      // markets & finance
      'mandi','bazaar','market price','mandi rate','msp','MSP','market','price','rate','kg','kilogram','quintal','tonne','ton','acre','hectare','per acre','per hectare',
      'subsidy','yojana','pmkisan','pm kisan','pradhan mantri','loan','credit','kisan credit card','kcc','insurance','crop insurance','bank loan','interest rate',

      // nutrients & measurement
      'nitrogen','phosphorus','potash','n','p','k','micronutrient','zn','zinc','boron','boron','dosage','kg/ha','ppm','ec','ec value',

      // weather & environment
      'weather','mausam','temperature','temp','humidity','wind','forecast','climate','frost','heat','drought','flood','hail','hailstorm',

      // local practices & misc
      'nursery','mulch','organic practice','organic farming','bio pesticide','vermiculture','vermi','yield','productivity','variety','hybrid','local variety','seed rate','seed rate per acre','irrigation timing'
    ];
    return keywords.some(k => t.includes(k));
  }

  function refusalMessage() {
    return 'Maaf kijiye — main sirf kheti/badi se jude sawaalon ka jawab de sakta hoon. Kripya farming-related question puchhiye (Hindi/English/Hinglish).';
  }

  // minimal safe accessors for globals created by style2.js
  const addMessage = window.addMessage || function (r, t) { console.log('[' + r + ']', t); };
  const originalAskGemini = window.askGemini || null;

  // API handler hook: user can register any async function(question) -> answer string
  window.registerApi = function (fn) {
    if (typeof fn !== 'function') throw new Error('registerApi requires a function');
    window._index2_apiHandler = fn;
  };

  // helper to register a fetch-based API quickly. Accepts an options object:
  // { url, method='POST', headers={}, buildBody: (q, cfg) => body, extract: async (respJson)=>string }
  window.registerFetchApi = function (options) {
    if (!options || !options.url) throw new Error('registerFetchApi requires options.url');
    const method = options.method || 'POST';
    const headers = options.headers || { 'Content-Type': 'application/json' };
    const buildBody = options.buildBody || ((q) => JSON.stringify({ prompt: q }));
    const extract = options.extract || (async (json) => JSON.stringify(json));

    window._index2_apiHandler = async function (q) {
      const body = buildBody(q, options);
      const res = await fetch(options.url, { method, headers, body });
      if (!res.ok) {
        const txt = await res.text().catch(() => '');
        throw new Error('API error: ' + res.status + ' ' + txt);
      }
      const j = await res.json().catch(() => null);
      return await extract(j, q);
    };
  };

  // small utility to save API config to localStorage (optional)
  window.index2SetApiConfig = function (key, value) {
    try {
      const cfg = JSON.parse(localStorage.getItem('index2_api_cfg') || '{}');
      cfg[key] = value;
      localStorage.setItem('index2_api_cfg', JSON.stringify(cfg));
    } catch (e) { /* ignore */ }
  };

  window.index2GetApiConfig = function (key) {
    try {
      const cfg = JSON.parse(localStorage.getItem('index2_api_cfg') || '{}');
      return cfg[key];
    } catch (e) { return null; }
  };

  // override sendMessage used by the page (this will replace window.sendMessage exported
  // by style2.js so that we can enforce the farming-only rule and use the pluggable API)
  (function installSendWrapper() {
    const input = document.getElementById('userInput');
    if (!input) return;

    const origSend = window.sendMessage;
    window._index2_origSend = origSend;

    window.sendMessage = async function () {
      const q = (input.value || '').trim();
      if (!q) return;
      // show user message in chat (use style2's addMessage)
      addMessage('user', q);
      input.value = '';

      // enforce farming-only
      if (!isFarmingRelated(q)) {
        addMessage('bot', refusalMessage());
        return;
      }

      // choose handler: registered API -> registeredAskGemini -> original askGemini -> fallback
      try {
        let answer = null;
        if (window._index2_apiHandler) {
          answer = await window._index2_apiHandler(q);
        } else if (originalAskGemini) {
          answer = await originalAskGemini(q);
        } else if (origSend) {
          // if style2 provided sendMessage but not askGemini, call original
          // (some versions may have internal logic). We call it and return.
          try {
            origSend();
            return;
          } catch (e) {
            // continue to fallback
          }
        }

        if (typeof answer === 'string') {
          addMessage('bot', answer);
        } else if (answer && typeof answer === 'object' && answer.text) {
          addMessage('bot', answer.text);
        } else {
          addMessage('bot', 'Kshama kijiye — mujhe sahi jawaab nahi mila.');
        }
      } catch (err) {
        addMessage('bot', 'Error: ' + (err && err.message ? err.message : String(err)));
      }
    };
  })();

  // expose a small helper to register a simple OpenAI-compatible API easily
  window.registerOpenAI = function (apiKey, model = 'gpt-3.5-turbo') {
    if (!apiKey) throw new Error('API key required');
    window.registerFetchApi({
      url: 'https://api.openai.com/v1/chat/completions',
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + apiKey },
      buildBody: (q) => JSON.stringify({ model, messages: [{ role: 'user', content: q }], max_tokens: 800 }),
      extract: async (json) => {
        try { return json.choices?.[0]?.message?.content || JSON.stringify(json); } catch (e) { return JSON.stringify(json); }
      }
    });
  };

  // keep startVoice from style2.js intact (we do not override it)
})();

// Auto-register API from saved config (if present)
(function autoRegisterFromConfig() {
  try {
    const cfg = window.index2GetApiConfig && window.index2GetApiConfig('api');
    if (!cfg) return;
    // cfg expected shape: { type: 'openai'|'custom', key, model, url, method, headers }
    if (cfg.type === 'openai' && cfg.key) {
      // register OpenAI helper
      if (window.registerOpenAI) {
        try { window.registerOpenAI(cfg.key, cfg.model || undefined); } catch (e) { console.warn('registerOpenAI failed', e); }
      }
    } else if (cfg.type === 'custom' && cfg.url) {
      const options = {
        url: cfg.url,
        method: cfg.method || 'POST',
        headers: cfg.headers || { 'Content-Type': 'application/json' },
        buildBody: cfg.buildBody ? new Function('q,cfg', cfg.buildBody) : undefined,
        extract: cfg.extract ? new Function('json,q', cfg.extract) : undefined
      };
      try { window.registerFetchApi(options); } catch (e) { console.warn('registerFetchApi failed', e); }
    }
  } catch (e) {
    // ignore
  }
})();
