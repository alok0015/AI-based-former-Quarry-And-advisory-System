// main.js

(function () {
  // --------------------------------------
  // AUTH GUARD (Strengthen protection)
  // --------------------------------------
  function isPublicPage() {
    const pathname = window.location.pathname.toLowerCase();
    return pathname.includes("login.html") || 
           pathname.includes("signup.html") || 
           pathname.includes("index.html");
  }

  if (!isPublicPage()) {
    if (localStorage.getItem("loggedIn") !== "true" || !localStorage.getItem("authToken")) {
      window.location.href = "login.html";
    }
  }

  // --------------------------------------
  // SIDEBAR + BACKDROP
  // --------------------------------------
  const menuBtn = document.getElementById("menu-btn");
  const sidebar = document.getElementById("sidebar");
  const closeBtn = document.getElementById("close-btn");
  const backdrop = document.getElementById("backdrop");

  function openSidebar() {
    if (!sidebar || !backdrop) return;
    sidebar.style.right = "0";
    backdrop.style.display = "block";
  }

  function closeSidebar() {
    if (!sidebar || !backdrop) return;
    sidebar.style.right = "-260px";
    backdrop.style.display = "none";
  }

  if (menuBtn) menuBtn.addEventListener("click", openSidebar);
  if (closeBtn) closeBtn.addEventListener("click", closeSidebar);
  if (backdrop) backdrop.addEventListener("click", closeSidebar);

  // Smooth scroll
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener("click", e => {
      const href = a.getAttribute("href");
      if (!href || href === "#") return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: "smooth" });
      closeSidebar();
    });
  });

  // --------------------------------------
  // LOGOUT
  // --------------------------------------
  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.onclick = () => {
      localStorage.removeItem("loggedIn");
      window.location.href = "login.html";
    };
  }

  // --------------------------------------
  // CLOCK + GREETING
  // --------------------------------------
  const greetingTitle = document.getElementById("greetingTitle");
  const currentTimeEl = document.getElementById("currentTime");

  function getProfileName() {
    const profile = JSON.parse(localStorage.getItem("profile") || "null");
    const user = JSON.parse(localStorage.getItem("user") || "null");
    if (profile && profile.name) return profile.name;
    if (user && user.name) return user.name;
    return "Farmer";
  }

  function updateGreeting() {
    if (!greetingTitle) return;
    const hour = new Date().getHours();
    const name = getProfileName();
    let text;
    if (hour < 12) text = `Good Morning, ${name}`;
    else if (hour < 17) text = `Good Afternoon, ${name}`;
    else text = `Good Evening, ${name}`;
    greetingTitle.textContent = text;
  }

  function updateClock() {
    if (!currentTimeEl) return;
    currentTimeEl.textContent = new Date().toLocaleTimeString();
  }

  updateGreeting();
  updateClock();
  setInterval(updateClock, 1000);

  // Update location from profile dynamically
  const locationEl = document.getElementById("location");
  function updateLocation() {
    if (!locationEl) return;
    const profile = JSON.parse(localStorage.getItem("profile") || "null");
    const location = (profile && profile.location) ? profile.location : "Location not set";
    locationEl.textContent = location;
  }
  updateLocation();

  // --------------------------------------
  // DARK MODE
  // --------------------------------------
  const darkToggle = document.getElementById("darkToggle");

  function applyTheme() {
    const theme = localStorage.getItem("theme") || "light";
    document.body.className = theme;
    if (darkToggle) {
      darkToggle.textContent = theme === "dark" ? "☀️" : "🌙";
    }
  }

  if (darkToggle) {
    darkToggle.addEventListener("click", () => {
      const current = localStorage.getItem("theme") || "light";
      const next = current === "light" ? "dark" : "light";
      localStorage.setItem("theme", next);
      applyTheme();
    });
  }

  applyTheme();

  // --------------------------------------
  // MULTI LANGUAGE (partial)
  // --------------------------------------
  const translations = {
    en: { features: "Features", tasks: "Today's Tasks", recent: "Recent Activity", greetingSub: "Welcome back to your farm dashboard. Here's what's happening today.", aiTitle: "Quick AI Assistant" },
    hi: { features: "विशेषताएँ", tasks: "आज के कार्य", recent: "हाल की गतिविधियाँ", greetingSub: "अपने फार्म डैशबोर्ड में वापस आपका स्वागत है।", aiTitle: "त्वरित AI सहायक" },
    bn: { features: "বৈশিষ্ট্য", tasks: "আজকের কাজ", recent: "সাম্প্রতিক কার্যক্রম", greetingSub: "আপনার ফার্ম ড্যাশবোর্ডে ফিরে আসার জন্য স্বাগতম।", aiTitle: "দ্রুত AI সহকারী" },
    mr: { features: "वैशिष्ट्ये", tasks: "आजची कामे", recent: "अलीकडील क्रियाकलाप", greetingSub: "तुमच्या फार्म डॅशबोर्डवर तुमचे स्वागत आहे.", aiTitle: "जलद AI सहाय्यक" },
    gu: { features: "વિશેષતાઓ", tasks: "આજના કાર્યો", recent: "તાજેતરની પ્રવૃત્તિ", greetingSub: "તમારા ફાર્મ ડેશબોર્ડ પર પરત સ્વાગત છે.", aiTitle: "ઝડપી AI સહાયક" },
    ta: { features: "அம்சங்கள்", tasks: "இன்றைய பணிகள்", recent: "சமீபத்திய செயல்பாடுகள்", greetingSub: "உங்கள் பண்ணை டாஷ்போர்டுக்கு மீண்டும் வருக!", aiTitle: "விரைவு AI உதவியாளர்" },
    te: { features: "ఫీచర్లు", tasks: "ఈరోజు పనులు", recent: "తాజా కార్యకలాపాలు", greetingSub: "మీ ఫార్మ్ డాష్‌బోర్డ్కి తిరిగి స్వాగతం.", aiTitle: "త్వరిత AI సహాయకుడు" },
    kn: { features: "ವೈಶಿಷ್ಟ್ಯಗಳು", tasks: "ಇಂದಿನ ಕಾರ್ಯಗಳು", recent: "ಇತ್ತೀಚಿನ ಚಟುವಟಿಕೆ", greetingSub: "ನಿಮ್ಮ ಫಾರ್ಮ್ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ಗೆ ಮತ್ತೆ ಸ್ವಾಗತ.", aiTitle: "ವೇಗದ AI ಸಹಾಯಕ" },
    pa: { features: "ਵਿਸ਼ੇਸ਼ਤਾਵਾਂ", tasks: "ਅੱਜ ਦੇ ਕੰਮ", recent: "ਤਾਜ਼ਾ ਸਰਗਰਮੀ", greetingSub: "ਆਪਣੇ ਫਾਰਮ ਡੈਸ਼ਬੋਰਡ 'ਤੇ ਵਾਪਸ ਸੁਆਗਤ ਹੈ।", aiTitle: "ਤੁਰੰਤ AI ਸਹਾਇਕ" },
    ml: { features: "സവിശേഷതകൾ", tasks: "ഇന്നത്തെ ജോലികൾ", recent: "സമീപകാല പ്രവർത്തനം", greetingSub: "നിങ്ങളുടെ ഫാം ഡാഷ്ബോർഡിലേക്ക് സ്വാഗതം.", aiTitle: "വേഗത്തിലുള്ള AI സഹായി" },
    or: { features: "ବିଶେଷତା", tasks: "ଆଜିର କାମ", recent: "ସମ୍ପ୍ରତି କାର୍ଯ୍ୟ", greetingSub: "ଆପଣଙ୍କର ଫାର୍ମ ଡାଶବୋର୍ଡକୁ ସ୍ୱାଗତ।", aiTitle: "ଦ୍ରୁତ AI ସହାୟକ" },
    ur: { features: "خصوصیات", tasks: "آج کے کام", recent: "حال کی سرگرمیاں", greetingSub: "اپنے فارم ڈیش بورڈ میں خوش آمدید۔", aiTitle: "فوری AI معاون" },
    ne: { features: "विशेषताहरू", tasks: "आजका काम", recent: "हालको गतिविधि", greetingSub: "फार्म ड्यासबोर्डमा स्वागत छ।", aiTitle: "छिटो AI सहायक" },
    si: { features: "විශේෂාංග", tasks: "අද කටයුතු", recent: "මෑත කාලීන ක්‍රියාකාරකම්", greetingSub: "ඔබගේ ගොවිතැන ඩෑෂ්බෝර්ඩ් වෙත සාදරයෙන් පිළිගනිමු.", aiTitle: "ඉක්මන් AI උදව්කරු" },
    fr: { features: "Fonctionnalités", tasks: "Tâches du jour", recent: "Activités récentes", greetingSub: "Bienvenue sur votre tableau de bord agricole.", aiTitle: "Assistant IA rapide" },
    es: { features: "Funciones", tasks: "Tareas de hoy", recent: "Actividad reciente", greetingSub: "Bienvenido de nuevo a tu panel agrícola.", aiTitle: "Asistente de IA rápido" },
    de: { features: "Funktionen", tasks: "Heutige Aufgaben", recent: "Aktuelle Aktivitäten", greetingSub: "Willkommen zurück auf Ihrem Farm-Dashboard.", aiTitle: "Schneller KI-Assistent" },
    ar: { features: "الميزات", tasks: "مهام اليوم", recent: "النشاطات الأخيرة", greetingSub: "مرحبًا بعودتك إلى لوحة مزرعتك.", aiTitle: "مساعد ذكاء اصطناعي سريع" },
    ru: { features: "Функции", tasks: "Задачи на сегодня", recent: "Недавняя активность", greetingSub: "Добро пожаловать на панель вашей фермы.", aiTitle: "Быстрый ИИ-помощник" },
    zh: { features: "功能", tasks: "今日任务", recent: "最新活动", greetingSub: "欢迎回到您的农场仪表板。", aiTitle: "快速 AI 助手" },
  };

  const languageSelect = document.getElementById("languageSelect");

  function applyLanguage(lang) {
    const t = translations[lang] || translations["en"];
    const featHeading = document.querySelector("#features h1");
    const tasksHeading = document.querySelector(".tasks-header h2");
    const activityHeading = document.querySelector(".activity-header h2");
    const greetingSub = document.getElementById("greetingSub");
    const aiTitle = document.getElementById("aiTitle");

    if (featHeading) featHeading.textContent = t.features;
    if (tasksHeading) tasksHeading.textContent = t.tasks;
    if (activityHeading) activityHeading.textContent = t.recent;
    if (greetingSub) greetingSub.textContent = t.greetingSub;
    if (aiTitle) aiTitle.textContent = t.aiTitle;
  }

  if (languageSelect) {
    languageSelect.addEventListener("change", () => {
      const lang = languageSelect.value;
      localStorage.setItem("lang", lang);
      applyLanguage(lang);
    });
    const savedLang = localStorage.getItem("lang") || "en";
    languageSelect.value = savedLang;
    applyLanguage(savedLang);
  }

  // --------------------------------------
  // AI QUICK ASSISTANT + VOICE
  // --------------------------------------
  const aiForm = document.getElementById("aiForm");
  const aiQuery = document.getElementById("aiQuery");
  const aiResponseEl = document.getElementById("aiResponse");
  const queryButtons = document.querySelectorAll(".query-btn");

  function handleAIQuery(text) {
    if (!aiResponseEl) return;
    aiResponseEl.style.display = "block";
    aiResponseEl.textContent = "You asked: " + text + "\n(This is a demo response. Connect this to your real AI backend.)";
    speakText("You asked: " + text + ". This is a demo response from your farm assistant.");
  }

  if (aiForm && aiQuery) {
    aiForm.addEventListener("submit", e => {
      e.preventDefault();
      const q = aiQuery.value.trim();
      if (!q) return;
      handleAIQuery(q);
    });
  }

  if (queryButtons && aiQuery) {
    queryButtons.forEach(btn => {
      btn.addEventListener("click", () => {
        const text = btn.textContent.trim();
        aiQuery.value = text;
        handleAIQuery(text);
      });
    });
  }

  // VOICE ASSISTANT
  const vaMic = document.getElementById("va-mic");
  const vaStatus = document.getElementById("va-status");

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  let recognition = null;
  let isListening = false;

  if (SpeechRecognition) {
    recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    
    // Set language dynamically based on language selector
    function setVoiceLanguage() {
      const langMap = {
        en: "en-US", hi: "hi-IN", bn: "bn-IN", mr: "mr-IN", gu: "gu-IN",
        ta: "ta-IN", te: "te-IN", kn: "kn-IN", pa: "pa-IN", ml: "ml-IN",
        or: "or-IN", ur: "ur-PK", ne: "ne-NP", si: "si-LK", fr: "fr-FR",
        es: "es-ES", de: "de-DE", ar: "ar-SA", ru: "ru-RU", zh: "zh-CN"
      };
      const selectedLang = localStorage.getItem("lang") || "en";
      recognition.lang = langMap[selectedLang] || "en-US";
    }
    
    setVoiceLanguage();
    
    // Update voice language when language changes
    if (languageSelect) {
      languageSelect.addEventListener("change", setVoiceLanguage);
    }

    recognition.onstart = () => {
      isListening = true;
      if (vaStatus) vaStatus.textContent = "Listening... speak now";
    };

    recognition.onend = () => {
      isListening = false;
      if (vaStatus) vaStatus.textContent = "Tap the mic and speak";
    };

    recognition.onerror = () => {
      isListening = false;
      if (vaStatus) vaStatus.textContent = "Could not hear you. Try again.";
    };

    recognition.onresult = e => {
      const transcript = e.results[0][0].transcript;
      if (aiQuery) aiQuery.value = transcript;
      handleAIQuery(transcript);
    };
  } else {
    if (vaStatus) vaStatus.textContent = "Voice not supported in this browser";
  }

  function speakText(text) {
    if (!("speechSynthesis" in window)) return;
    const utter = new SpeechSynthesisUtterance(text);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utter);
  }

  if (vaMic && recognition) {
    vaMic.addEventListener("click", () => {
      if (!recognition) return;
      if (!isListening) recognition.start();
      else recognition.stop();
    });
  }

  // --------------------------------------
  // TASKS
  // --------------------------------------
  const tasks = [
    {
      title: "Apply NPK Fertilizer",
      description: "Apply NPK fertilizer to wheat crop in Field A.",
      time: "09:00 AM",
      location: "Field A",
      duration: "2 hours",
      completed: false,
    },
    {
      title: "Equipment Maintenance",
      description: "Service and clean the spraying equipment.",
      time: "02:00 PM",
      location: "Equipment Shed",
      duration: "1.5 hours",
      completed: false,
    },
    {
      title: "Pest Control Spray",
      description: "Apply organic pesticide to cotton crop.",
      time: "05:00 PM",
      location: "Field C",
      duration: "2 hours",
      completed: false,
    },
    {
      title: "Water Rice Field",
      description: "Irrigation completed for rice field.",
      completed: true,
      completedAt: "07:30 AM",
    },
  ];

  const taskContainer = document.getElementById("tasksContainer");
  const completedContainer = document.getElementById("completedTasks");
  const progressText = document.getElementById("taskProgressText");
  const progressBar = document.getElementById("taskProgress");
  const completedCount = document.getElementById("completedCount");

  function renderTasks() {
    if (!taskContainer || !completedContainer || !progressText || !progressBar || !completedCount) return;

    const active = tasks.filter(t => !t.completed);
    const completed = tasks.filter(t => t.completed);

    const percent = tasks.length ? (completed.length / tasks.length) * 100 : 0;
    progressBar.style.width = percent + "%";
    progressText.textContent = `${completed.length}/${tasks.length} completed`;
    completedCount.textContent = completed.length;

    taskContainer.innerHTML = active.map(t => `
      <div class="task-card" data-title="${t.title}">
        <div class="task-left">
          <h3>${t.title}</h3>
          <p class="task-info">${t.time || ""} ${t.location ? " | " + t.location : ""}</p>
          <p class="task-desc">${t.description || ""}</p>
        </div>
        <input type="checkbox" class="task-check">
      </div>
    `).join("");

    completedContainer.innerHTML = completed.map(t => `
      <div class="completed-task">
        <span>${t.title}</span>
        <span class="tick">✔</span>
      </div>
    `).join("");

    document.querySelectorAll(".task-card").forEach(card => {
      card.addEventListener("click", e => {
        const title = card.getAttribute("data-title");
        const task = tasks.find(t => t.title === title);
        if (!task) return;
        task.completed = true;
        task.completedAt = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
        renderTasks();
      });
    });
  }

  renderTasks();

  // --------------------------------------
  // RECENT ACTIVITY
  // --------------------------------------
  const activities = [
    { title: "Expert Consultation Completed", description: "Call with Dr. Sharma regarding wheat rust.", timeMin: 15 },
    { title: "Wheat Disease Detected", description: "Possible fungal infection detected in crop images.", timeMin: 120 },
    { title: "AI Query: Soil Health", description: "Asked about improving soil organic matter.", timeMin: 240 },
    { title: "Heavy Rain Alert", description: "Rain expected in your region within 6 hours.", timeMin: 360 },
    { title: "Market Price Update", description: "Wheat market price increased by 7%.", timeMin: 720 },
    { title: "Task Completed", description: "Fertilizer application finished for Field 2.", timeMin: 1440 },
  ];

  const activityContainer = document.getElementById("activityContainer");
  const viewAllBtn = document.getElementById("viewAllBtn");
  let expanded = false;

  function formatAgo(minutes) {
    if (minutes < 60) return `${minutes}m ago`;
    const h = Math.floor(minutes / 60);
    if (h < 24) return `${h}h ago`;
    const d = Math.floor(h / 24);
    return `${d}d ago`;
  }

  function renderActivities() {
    if (!activityContainer || !viewAllBtn) return;
    const list = expanded ? activities : activities.slice(0, 4);

    activityContainer.innerHTML = list.map(a => `
      <div class="activity-card">
        <div class="activity-icon">📌</div>
        <div class="activity-content">
          <h3>${a.title}</h3>
          <p>${a.description}</p>
          <span class="activity-time">${formatAgo(a.timeMin)}</span>
        </div>
      </div>
    `).join("");

    viewAllBtn.textContent = expanded ? "Show Less ▲" : "View All Activities ▼";
  }

  if (viewAllBtn) {
    viewAllBtn.addEventListener("click", () => {
      expanded = !expanded;
      renderActivities();
    });
  }

  renderActivities();

  // --------------------------------------
  // NOTIFICATION CENTER
  // --------------------------------------
  const notifBell = document.getElementById("notifBell");
  const notifPanel = document.getElementById("notifPanel");
  const notifBadge = document.getElementById("notifBadge");
  const notifList = document.getElementById("notifList");
  const notifContainer = document.querySelector(".notif-container");

  // Notifications - Update badge dynamically
  const notifications = [
    { text: "🌧 Rain expected in 3 hours. Secure your crops.", time: "Just now" },
    { text: "🧪 Disease detected in cotton crop.", time: "20 mins ago" },
    { text: "💰 Wheat market price increased by 7%.", time: "1 hour ago" },
  ];

  function renderNotifications() {
    if (!notifList) return;
    notifList.innerHTML = notifications.map(n => `
      <div class="notif-item">
        <p>${n.text}</p>
        <small>${n.time}</small>
      </div>
    `).join("");
    
    // Update badge count dynamically
    if (notifBadge) {
      notifBadge.textContent = notifications.length;
    }
  }

  renderNotifications();

  if (notifBell && notifPanel && notifBadge) {
    notifBell.onclick = () => {
      notifPanel.classList.toggle("show");
      notifBadge.style.display = "none";
    };

    document.addEventListener("click", e => {
      if (!notifContainer) return;
      if (!notifContainer.contains(e.target)) {
        notifPanel.classList.remove("show");
      }
    });
  }

})();
