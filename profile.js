/* ==========================================================================
   AURA STUDIO — PROFILE PAGE LOGIC
   Public AI Influencer Profile: Kira
   ========================================================================== */

// ─── CONSTANTS ───────────────────────────────────────────────────────────────
const API_BASE     = '';   // empty = relative to current host (Flask server)
const OFFLINE_MODE = false;

const FEED_EMOJIS  = ['☕', '💻', '🌿', '✨', '🎧', '📱', '🖥️', '📸', '🕶️'];

// Sample feed captions for visual placeholders
const FEED_PLACEHOLDERS = [
  { emoji: '☕', label: 'Morning Setup',   sub: '2.1K likes' },
  { emoji: '💻', label: 'Code & Coffee',   sub: '3.4K likes' },
  { emoji: '✨', label: 'Aesthetic Vibes', sub: '1.8K likes' },
  { emoji: '🎧', label: 'Study Session',   sub: '2.7K likes' },
  { emoji: '📱', label: 'Tech Review',     sub: '4.2K likes' },
  { emoji: '🌿', label: 'Minimal Desk',    sub: '3.1K likes' },
  { emoji: '🕶️', label: 'Street Style',   sub: '5.6K likes' },
  { emoji: '📸', label: 'BTS Studio',      sub: '2.9K likes' },
  { emoji: '🖥️', label: 'New Setup',      sub: '6.0K likes' },
];

// ─── STATE ────────────────────────────────────────────────────────────────────
let persona       = null;
let chatOpen      = false;
let feedItems     = [...FEED_PLACEHOLDERS];
let generatedPost = null;

// ─── DOM REFS ─────────────────────────────────────────────────────────────────
const $  = id => document.getElementById(id);
const $$ = sel => document.querySelectorAll(sel);

// ─── INIT ─────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  spawnParticles();
  animateStats();
  renderFeedGrid();
  loadPersona();
  initChat();
  initNavActions();
  initScrollFade();
});

// ─────────────────────────────────────────────────────────────────────────────
// 1. BACKGROUND PARTICLES
// ─────────────────────────────────────────────────────────────────────────────
function spawnParticles() {
  const container = $('bg-particles');
  const colors    = ['#8b5cf6', '#ec4899', '#06b6d4', '#14b8a6'];
  const count     = 30;

  for (let i = 0; i < count; i++) {
    const el      = document.createElement('div');
    el.className  = 'particle';
    const size    = Math.random() * 4 + 2;
    const color   = colors[Math.floor(Math.random() * colors.length)];
    const left    = Math.random() * 100;
    const delay   = Math.random() * 20;
    const dur     = Math.random() * 15 + 12;

    Object.assign(el.style, {
      width:            `${size}px`,
      height:           `${size}px`,
      left:             `${left}%`,
      background:       color,
      animationDelay:   `${delay}s`,
      animationDuration:`${dur}s`,
      boxShadow:        `0 0 ${size * 3}px ${color}`,
    });

    container.appendChild(el);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 2. LOAD PERSONA FROM SERVER
// ─────────────────────────────────────────────────────────────────────────────
async function loadPersona() {
  try {
    const res  = await fetch(`${API_BASE}/api/persona`);
    if (!res.ok) throw new Error('offline');
    persona    = await res.json();
    applyPersonaToUI(persona);
  } catch {
    // Offline fallback defaults
    persona = {
      name:          'Kira',
      age:           21,
      location:      'Bandung, Indonesia',
      niche:         'Tech & Aesthetic Lifestyle',
      style:         'Casual Streetwear & Minimalist Tech',
      backstory:     'Seorang mahasiswi desain komunikasi visual yang terobsesi dengan setup meja minimalis, gadget estetik, dan kopi susu gula aren. Selalu mencari harmoni antara seni dan teknologi.',
      talking_style: 'Santai, bersahabat, campuran Indonesia-Inggris, emoji ✨, ☕.',
    };
    applyPersonaToUI(persona);
  }
}

function applyPersonaToUI(p) {
  // Names & handles
  const firstName = p.name.split(' ')[0];
  const handle    = firstName.toLowerCase() + '.aura';

  $('hero-name').textContent          = p.name;
  $('hero-handle-text').textContent   = handle;
  $('chat-panel-name').textContent    = p.name;
  $('trigger-name').textContent       = `Chat dengan ${firstName}`;
  $('result-influencer-name').textContent = p.name;

  // Tagline from backstory
  if (p.backstory) {
    $('hero-tagline').textContent = p.backstory + ' ✨';
  }

  // Bio cards
  if (p.backstory) $('bio-backstory').textContent = p.backstory;
  if (p.style)     $('bio-style').textContent     = p.style + ' — percaya bahwa tampil simpel bukan berarti membosankan.';
  if (p.niche)     $('bio-niche').textContent     = p.niche + ' — review gadget, setup meja, outfit of the day, dan rekomendasi spot kopi estetik.';

  const city = (p.location || 'Indonesia').split(',')[0];
  $('bio-location').textContent = `Berbasis di ${p.location}. Aktif di komunitas desainer muda dan tech enthusiast. Terbuka untuk kolaborasi brand.`;

  // Niche tags
  buildNicheTags(p.niche || '');

  // Welcome chat message
  injectWelcomeMessage(p.name, city);
}

function buildNicheTags(niche) {
  const container = $('niche-tags');
  const keywords  = niche.split(/[&,]/);
  const classes   = ['purple', 'pink', 'cyan'];
  const icons     = ['fa-microchip', 'fa-sparkles', 'fa-mug-hot'];

  container.innerHTML = '';
  keywords.slice(0, 3).forEach((kw, i) => {
    const span = document.createElement('span');
    span.className = `niche-tag ${classes[i % classes.length]}`;
    span.innerHTML = `<i class="fa-solid ${icons[i % icons.length]}"></i> ${kw.trim()}`;
    container.appendChild(span);
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// 3. ANIMATED STAT COUNTERS
// ─────────────────────────────────────────────────────────────────────────────
function animateStats() {
  animateCounter('stat-followers', 0, 12400, 1800, formatFollowers);
  animateCounter('stat-posts',     0, 89,    1200, v => v.toString());
  animateEngagement();
}

function animateCounter(id, from, to, duration, formatter) {
  const el      = $(id);
  if (!el) return;
  const start   = performance.now();

  function step(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased    = 1 - Math.pow(1 - progress, 3);
    const value    = Math.round(from + (to - from) * eased);
    el.textContent = formatter(value);
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

function animateEngagement() {
  const el  = $('stat-engagement');
  let val   = 0;
  const target = 4.8;
  const step   = () => {
    val = Math.min(val + 0.1, target);
    el.textContent = val.toFixed(1) + '%';
    if (val < target) setTimeout(step, 25);
  };
  setTimeout(step, 600);
}

function formatFollowers(n) {
  if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
  return n.toString();
}

// ─────────────────────────────────────────────────────────────────────────────
// 4. FEED GRID
// ─────────────────────────────────────────────────────────────────────────────
function renderFeedGrid() {
  const grid  = $('feed-grid');
  grid.innerHTML = '';

  feedItems.slice(0, 9).forEach((item, idx) => {
    const div = document.createElement('div');
    div.className = 'feed-item';
    div.setAttribute('data-index', idx);

    if (item.imageUrl) {
      div.innerHTML = `
        <img src="${item.imageUrl}" alt="Feed ${idx+1}" class="feed-content-bg"
             onerror="this.parentElement.innerHTML = getFeedPlaceholderHTML('${item.emoji||'✨'}', '${(item.label||'').replace(/'/g,"\\'")}', '${item.sub||''}')">
        <div class="feed-overlay">
          <div class="feed-overlay-text">${item.caption || ''}</div>
          <div class="feed-overlay-stats">
            <span><i class="fa-solid fa-heart"></i> ${item.sub || ''}</span>
            <span><i class="fa-regular fa-comment"></i> ${Math.floor(Math.random()*200+50)}</span>
          </div>
        </div>
      `;
    } else {
      div.innerHTML = getFeedPlaceholderHTML(item.emoji, item.label, item.sub);
    }

    // Add hover caption for placeholder items
    if (!item.imageUrl) {
      const overlay = document.createElement('div');
      overlay.className = 'feed-overlay';
      overlay.innerHTML = `
        <div class="feed-overlay-text">${item.label}</div>
        <div class="feed-overlay-stats">
          <span><i class="fa-solid fa-heart"></i> ${item.sub}</span>
          <span><i class="fa-regular fa-comment"></i> ${Math.floor(Math.random()*200+50)}</span>
        </div>
      `;
      div.appendChild(overlay);
    }

    grid.appendChild(div);
  });
}

function getFeedPlaceholderHTML(emoji, label, sub) {
  return `
    <div class="feed-placeholder">
      <div class="feed-placeholder-icon">${emoji || '✨'}</div>
      <div style="font-size:0.75rem; font-weight:600; color: var(--text-secondary)">${label || 'Konten'}</div>
      <div style="font-size:0.68rem; color: var(--text-muted)">${sub || ''}</div>
    </div>
  `;
}



// ─────────────────────────────────────────────────────────────────────────────
// 6. CHAT WIDGET
// ─────────────────────────────────────────────────────────────────────────────
function initChat() {
  const trigger  = $('chat-widget-trigger');
  const panel    = $('chat-panel');
  const closeBtn = $('chat-panel-close');
  const sendBtn  = $('chat-send-btn');
  const input    = $('chat-input-field');

  trigger.addEventListener('click',  toggleChat);
  closeBtn.addEventListener('click', () => setChat(false));
  sendBtn.addEventListener('click',  sendChatMessage);
  input.addEventListener('keydown',  e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendChatMessage(); } });

  // Nav chat buttons
  $('nav-chat-btn') && $('nav-chat-btn').addEventListener('click', () => { setChat(true); panel.scrollIntoView({ behavior: 'smooth' }); });
  $('cta-chat')     && $('cta-chat').addEventListener('click',     () => { setChat(true); });
  $('cta-feed')     && $('cta-feed').addEventListener('click',     () => { $('feed-section').scrollIntoView({ behavior: 'smooth' }); });
}

let chatHistory = JSON.parse(localStorage.getItem('auraChatHistory')) || [];

function saveChatHistory() {
  localStorage.setItem('auraChatHistory', JSON.stringify(chatHistory));
}

function injectWelcomeMessage(name, city) {
  const msgs     = $('chat-messages');
  msgs.innerHTML = '';

  if (chatHistory.length > 0) {
    // Load from local storage
    chatHistory.forEach(msg => {
      addChatMsg(msg.text, msg.sender === 'ai' ? 'incoming' : 'outgoing');
    });
  } else {
    // First time greeting
    const greetings = [
      `Heyy! 👋 Aku ${name} — nice to meet you! Lagi santai di ${city} sambil ngulik setup baru nih ✨ Ada yang bisa aku bantu?`,
      `Hai hai! 🌿 Kenalin aku ${name}! Lagi seru-serunya explore konten aesthetic nih. Kalian lagi bikin konten apa hari ini? ☕`,
      `Holo! ✨ ${name} di sini. Makasih udah mampir ke profile aku! Ada yang mau ditanyain atau ngobrol asik? 💻`,
    ];
    addChatMsg(greetings[Math.floor(Math.random() * greetings.length)], 'incoming');
  }
}

function toggleChat() { setChat(!chatOpen); }

function setChat(open) {
  chatOpen = open;
  const panel = $('chat-panel');
  panel.classList.toggle('open', open);
  if (open) {
    setTimeout(() => $('chat-input-field').focus(), 300);
  }
}



async function sendChatMessage() {
  const input = $('chat-input-field');
  const text  = input.value.trim();
  if (!text) return;

  addChatMsg(text, 'outgoing');
  chatHistory.push({ sender: 'user', text: text });
  saveChatHistory();
  
  input.value = '';
  $('chat-messages').scrollTop = $('chat-messages').scrollHeight;

  // Typing indicator
  const typingId = showTyping();

  try {
    const res = await fetch(`${API_BASE}/api/chat`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ message: text, history: chatHistory }),
    });

    if (!res.ok) throw new Error('offline');
    const data = await res.json();
    removeTyping(typingId);

    if (data.reply) {
      chatHistory.push({ sender: 'ai', text: data.reply });
      saveChatHistory();
      addChatMsg(data.reply, 'incoming');
    } else {
      const fallback = generateOfflineReply(text);
      chatHistory.push({ sender: 'ai', text: fallback });
      saveChatHistory();
      addChatMsg(fallback, 'incoming');
    }

  } catch {
    removeTyping(typingId);
    const fallback = generateOfflineReply(text);
    chatHistory.push({ sender: 'ai', text: fallback });
    saveChatHistory();
    addChatMsg(fallback, 'incoming');
  }

  $('chat-messages').scrollTop = $('chat-messages').scrollHeight;
}

function addChatMsg(text, type) {
  const msgs  = $('chat-messages');
  const div   = document.createElement('div');
  div.className = `chat-msg ${type}`;

  const avatarSrc = 'kira_avatar.png';
  const fallback  = 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=100&auto=format&fit=crop';
  const name      = persona ? persona.name : 'Kira';

  if (type === 'incoming') {
    div.innerHTML = `
      <img src="${avatarSrc}" alt="${name}" class="msg-avatar-small"
           onerror="this.src='${fallback}'">
      <div class="msg-bubble">${escapeHTML(text)}</div>
    `;
  } else {
    div.innerHTML = `
      <div class="msg-bubble">${escapeHTML(text)}</div>
      <div class="msg-avatar-small" style="background:var(--gradient-primary); border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:0.8rem;">
        <i class="fa-solid fa-user" style="color:white;"></i>
      </div>
    `;
  }

  msgs.appendChild(div);
  msgs.scrollTop = msgs.scrollHeight;
}

function showTyping() {
  const msgs  = $('chat-messages');
  const id    = 'typing-' + Date.now();
  const div   = document.createElement('div');
  div.className = 'chat-msg incoming';
  div.id = id;
  const name  = persona ? persona.name : 'Kira';
  div.innerHTML = `
    <img src="kira_avatar.png" alt="${name}" class="msg-avatar-small"
         onerror="this.src='https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=100&auto=format&fit=crop'">
    <div class="msg-bubble typing-bubble">
      <div class="typing-dot"></div>
      <div class="typing-dot"></div>
      <div class="typing-dot"></div>
    </div>
  `;
  msgs.appendChild(div);
  msgs.scrollTop = msgs.scrollHeight;
  return id;
}

function removeTyping(id) {
  const el = document.getElementById(id);
  if (el) el.remove();
}

function generateOfflineReply(text) {
  const t    = text.toLowerCase();
  const p    = persona || { name: 'Kira', age: 21, location: 'Bandung', niche: 'Tech & Aesthetic', style: 'Minimalist' };
  const city = (p.location || 'Bandung').split(',')[0];

  if (t.includes('halo') || t.includes('hi') || t.includes('hey') || t.includes('hei'))
    return `Hiii! ✨ Makasih udah mampir ke profile aku! Lagi santai di ${city} nih ☕ Ada yang bisa aku bantu?`;
  if (t.includes('siapa') || t.includes('kamu siapa') || t.includes('kenalan'))
    return `Kenalin, aku ${p.name}! ${p.age} tahun, tinggal di ${p.location}. Fokus aku di konten ${p.niche} — suka banget bikin hal-hal estetik yang juga fungsional ✨`;
  if (t.includes('konten') || t.includes('post') || t.includes('ide'))
    return `Oh soal konten! Aku lagi suka banget eksplorasi ${p.niche} nih. Biasanya aku mulai dari topik yang relate sama daily life, terus dikemas aesthetic 📸 Kalian tertarik konten tentang apa?`;
  if (t.includes('setup') || t.includes('meja') || t.includes('workspace'))
    return `Setup meja itu passion aku banget! 🖥️ Aku tim minimalis — less is more tapi semua harus fungsional. Di ${city} aku suka hunting barang-barang unik buat dekorasi desk ✨`;
  if (t.includes('kopi') || t.includes('cafe') || t.includes('coffee'))
    return `Kopi susu gula aren adalah ritual wajib aku setiap pagi ☕ Di ${city} banyak spot keren yang aesthetic banget! Nanti aku bikin konten rekomendasi cafe deh 🌿`;
  if (t.includes('gaya') || t.includes('fashion') || t.includes('style') || t.includes('baju'))
    return `Gaya aku tuh \"${p.style}\" — basically comfort is key tapi tetep ada unsur estetiknya 🕶️ Favorit aku oversized pieces yang clean dan monochrome ✨`;
  if (t.includes('kolaborasi') || t.includes('brand') || t.includes('endorse'))
    return `Wah tertarik collab? ✨ Aku terbuka banget untuk brand yang align sama value aku di dunia tech dan aesthetic lifestyle. Feel free to reach out ya! 📩`;

  return `Hmm, menarik banget obrolannya! ✨ Sebagai kreator ${p.niche}, aku selalu percaya semua bisa dikemas jadi konten yang menarik kalau pendekatannya tepat. Di ${city} ini juga banyak banget inspirasi yang bisa dieksplor ☕💻`;
}

// ─────────────────────────────────────────────────────────────────────────────
// 7. NAV ACTIONS
// ─────────────────────────────────────────────────────────────────────────────
function initNavActions() {
  // Nothing extra needed — hrefs handle navigation
}

// ─────────────────────────────────────────────────────────────────────────────
// 8. SCROLL-BASED FADE FOR NAV
// ─────────────────────────────────────────────────────────────────────────────
function initScrollFade() {
  const nav = $('main-nav');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 60) {
      nav.style.background = 'rgba(8, 11, 20, 0.95)';
    } else {
      nav.style.background = 'rgba(8, 11, 20, 0.7)';
    }
  }, { passive: true });
}

// ─────────────────────────────────────────────────────────────────────────────
// 9. TOAST NOTIFICATIONS
// ─────────────────────────────────────────────────────────────────────────────
function showToast(message, type = 'info') {
  const container = $('toast-container');
  const toast     = document.createElement('div');
  toast.className = `toast toast-${type}`;

  const icons = { success: 'fa-circle-check', info: 'fa-circle-info', error: 'fa-triangle-exclamation' };
  toast.innerHTML = `<i class="fa-solid ${icons[type] || icons.info}"></i> <span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = 'toastIn 0.3s reverse forwards';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// ─────────────────────────────────────────────────────────────────────────────
// 10. UTILITY
// ─────────────────────────────────────────────────────────────────────────────
function escapeHTML(str) {
  return String(str)
    .replace(/&/g,  '&amp;')
    .replace(/</g,  '&lt;')
    .replace(/>/g,  '&gt;')
    .replace(/"/g,  '&quot;')
    .replace(/'/g,  '&#039;');
}
