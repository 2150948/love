// ── Constants ──
const LOVE_START = new Date(2022, 9, 21); // Oct 21, 2022 — 1306 days before May 19, 2026
const BIRTHDAY_MONTH = 4;  // May (0-indexed)
const BIRTHDAY_DAY = 29;
const DB_NAME = 'LoveAppDB';
const DB_VERSION = 1;

// ── State ──
let currentTab = 'home';
let photos = [];
let notes = [];

// ── Database ──
function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('photos')) {
        db.createObjectStore('photos', { keyPath: 'id', autoIncrement: true });
      }
      if (!db.objectStoreNames.contains('notes')) {
        db.createObjectStore('notes', { keyPath: 'id', autoIncrement: true });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function loadPhotos() {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('photos', 'readonly');
    const store = tx.objectStore('photos');
    const req = store.getAll();
    req.onsuccess = () => {
      photos = req.result.sort((a, b) => b.timestamp - a.timestamp);
      resolve(photos);
    };
    req.onerror = () => reject(req.error);
  });
}

async function savePhoto(dataUrl) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('photos', 'readwrite');
    const store = tx.objectStore('photos');
    const req = store.add({
      dataUrl,
      timestamp: Date.now(),
      date: new Date().toLocaleDateString('zh-CN')
    });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function deletePhoto(id) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('photos', 'readwrite');
    const store = tx.objectStore('photos');
    const req = store.delete(id);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

async function loadNotes() {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('notes', 'readonly');
    const store = tx.objectStore('notes');
    const req = store.getAll();
    req.onsuccess = () => {
      notes = req.result.sort((a, b) => b.timestamp - a.timestamp);
      resolve(notes);
    };
    req.onerror = () => reject(req.error);
  });
}

async function saveNote(content) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('notes', 'readwrite');
    const store = tx.objectStore('notes');
    const req = store.add({
      content,
      timestamp: Date.now(),
      date: new Date().toLocaleDateString('zh-CN'),
      time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
    });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function deleteNote(id) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('notes', 'readwrite');
    const store = tx.objectStore('notes');
    const req = store.delete(id);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

// ── Duration Calculator ──
function getLoveDuration() {
  const now = new Date();
  const diff = now - LOVE_START;
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = now.getHours();
  const minutes = now.getMinutes();
  const seconds = now.getSeconds();
  return { days, hours, minutes, seconds };
}

function getBirthdayInfo() {
  const now = new Date();
  let birthday = new Date(now.getFullYear(), BIRTHDAY_MONTH, BIRTHDAY_DAY);

  // If birthday has passed this year, look to next year
  if (now > birthday) {
    birthday = new Date(now.getFullYear() + 1, BIRTHDAY_MONTH, BIRTHDAY_DAY);
  }

  const diff = birthday - now;
  const daysLeft = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hoursLeft = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

  const isToday = now.getMonth() === BIRTHDAY_MONTH && now.getDate() === BIRTHDAY_DAY;

  return { daysLeft, hoursLeft, isToday, date: `${birthday.getFullYear()}年5月29日` };
}

// ── Render: Home ──
function renderHome() {
  const { days, hours, minutes, seconds } = getLoveDuration();
  const bday = getBirthdayInfo();

  let bdayHTML;
  if (bday.isToday) {
    bdayHTML = `
      <div class="birthday-card">
        <div class="birthday-icon">🎂</div>
        <div class="birthday-title">今天是她的生日！</div>
        <div class="birthday-msg celebrating">
          🎉 亲爱的，生日快乐！🎉<br>
          愿你的每一天都如今天般灿烂美好，<br>
          我会一直陪在你身边 ❤️
        </div>
      </div>
    `;
  } else {
    bdayHTML = `
      <div class="birthday-card">
        <div class="birthday-icon">🎀</div>
        <div class="birthday-title">距离她的生日还有</div>
        <div class="birthday-countdown">${bday.daysLeft} <span style="font-size:16px;font-weight:400;">天</span></div>
        <div class="birthday-date">${bday.date}</div>
        <div class="birthday-msg">
          ${bday.daysLeft <= 7
            ? '💝 生日快到了，准备好惊喜了吗？'
            : bday.daysLeft <= 30
              ? '🎁 可以开始想想生日礼物啦~'
              : '💌 每一天都在期待那一天的到来'}
        </div>
      </div>
    `;
  }

  document.getElementById('page-home').innerHTML = `
    <div class="duration-card">
      <div class="duration-label">💕 我们已经相爱</div>
      <div class="duration-days">${days.toLocaleString()}<span>天</span></div>
      <div class="duration-sub">
        <span><em>${String(hours).padStart(2, '0')}</em> 时</span>
        <span><em>${String(minutes).padStart(2, '0')}</em> 分</span>
        <span><em>${String(seconds).padStart(2, '0')}</em> 秒</span>
      </div>
      <div class="start-date">从 2022年10月21日 开始</div>
    </div>

    ${bdayHTML}

    <div class="quick-actions">
      <button class="quick-action" onclick="switchTab('album')">
        <span class="qa-icon">📸</span>
        <span class="qa-label">我们的相册</span>
      </button>
      <button class="quick-action" onclick="switchTab('notes')">
        <span class="qa-icon">💌</span>
        <span class="qa-label">恋爱便签</span>
      </button>
      <button class="quick-action" onclick="switchTab('milestones')">
        <span class="qa-icon">📅</span>
        <span class="qa-label">纪念日</span>
      </button>
      <button class="quick-action" id="btn-confetti">
        <span class="qa-icon">🎉</span>
        <span class="qa-label">给她惊喜</span>
      </button>
    </div>

    <div class="quote-card">
      <div class="quote-text" id="daily-quote"></div>
      <div class="quote-author" id="quote-author"></div>
    </div>
  `;

  // Set random love quote
  const qt = getRandomQuote();
  document.getElementById('daily-quote').textContent = `"${qt.text}"`;
  document.getElementById('quote-author').textContent = `—— ${qt.author}`;

  // Confetti button
  document.getElementById('btn-confetti').addEventListener('click', triggerConfetti);
}

// ── Love Quotes ──
const quotes = [
  { text: '我行过许多地方的桥，看过许多次数的云，喝过许多种类的酒，却只爱过一个正当最好年龄的人。', author: '沈从文' },
  { text: '世间所有的相遇，都是久别重逢。', author: '《一代宗师》' },
  { text: '愿得一人心，白首不相离。', author: '卓文君' },
  { text: '山有木兮木有枝，心悦君兮君不知。', author: '《越人歌》' },
  { text: '余生请你指教。', author: '黄伟文' },
  { text: '春风十里不如你。', author: '冯唐' },
  { text: '不思量，自难忘。', author: '苏轼' },
  { text: '最美的不是下雨天，是曾与你躲过雨的屋檐。', author: '方文山' },
  { text: '你是年少的欢喜，这句话反过来也是你。', author: '佚名' },
  { text: '我见众生皆草木，唯有见你是青山。', author: '佚名' },
  { text: '入目无别人，四下皆是你。', author: '佚名' },
  { text: '既见君子，云胡不喜。', author: '《诗经》' },
  { text: '一屋两人，三餐四季。', author: '佚名' },
  { text: '海底月是天上月，眼前人是心上人。', author: '张爱玲' },
  { text: '你是我的半截的诗，不许别人更改一个字。', author: '海子' },
];

function getRandomQuote() {
  const idx = Math.floor(Math.random() * quotes.length);
  return quotes[idx];
}

// ── Render: Album ──
async function renderAlbum() {
  await loadPhotos();

  let gridHTML;
  if (photos.length === 0) {
    gridHTML = `
      <div class="empty-state">
        <span class="empty-icon">📷</span>
        <p>还没有照片哦~<br>点击下方按钮添加你们的甜蜜瞬间吧</p>
      </div>
    `;
  } else {
    gridHTML = `<div class="photo-grid">${photos.map(p => `
      <div class="photo-item" onclick="openLightbox(${p.id})">
        <img src="${p.dataUrl}" alt="回忆" loading="lazy">
        <div class="photo-date">${p.date}</div>
        <button class="delete-btn" onclick="event.stopPropagation();removePhoto(${p.id})">✕</button>
      </div>
    `).join('')}</div>`;
  }

  document.getElementById('page-album').innerHTML = `
    <div class="album-header">
      <div>
        <div class="album-title">📸 我们的相册</div>
        <div class="album-count">共 ${photos.length} 张照片</div>
      </div>
      <button class="add-photo-btn" onclick="document.getElementById('file-input').click()">
        ＋ 添加照片
      </button>
    </div>
    <input type="file" id="file-input" accept="image/*" capture="environment" onchange="handlePhotoUpload(event)">
    ${gridHTML}
  `;
}

// ── Photo Upload ──
function handlePhotoUpload(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = async () => {
    await savePhoto(reader.result);
    await renderAlbum();
    // Reset input so same file can be re-selected
    event.target.value = '';
  };
  reader.readAsDataURL(file);
}

async function removePhoto(id) {
  if (!confirm('确定要删除这张照片吗？')) return;
  await deletePhoto(id);
  await renderAlbum();
}

function openLightbox(id) {
  const photo = photos.find(p => p.id == id);
  if (!photo) return;

  const lb = document.createElement('div');
  lb.className = 'lightbox';
  lb.innerHTML = `
    <button class="lightbox-close" onclick="this.parentElement.remove()">✕</button>
    <img src="${photo.dataUrl}" alt="回忆">
    <div class="lightbox-date">${photo.date}</div>
  `;
  lb.addEventListener('click', (e) => {
    if (e.target === lb) lb.remove();
  });
  document.body.appendChild(lb);
}

// ── Render: Notes ──
async function renderNotes() {
  await loadNotes();

  let notesHTML;
  if (notes.length === 0) {
    notesHTML = `
      <div class="empty-state">
        <span class="empty-icon">💌</span>
        <p>还没有便签~<br>记录下想对TA说的话吧</p>
      </div>
    `;
  } else {
    notesHTML = notes.map(n => `
      <div class="note-card">
        <div class="note-content">${escapeHTML(n.content)}</div>
        <div class="note-time">
          <span>${n.date} ${n.time}</span>
          <button class="note-delete" onclick="removeNote(${n.id})">🗑️</button>
        </div>
      </div>
    `).join('');
  }

  document.getElementById('page-notes').innerHTML = `
    <div class="notes-header">
      <div class="notes-title">💌 恋爱便签</div>
      <button class="add-note-btn" onclick="toggleNoteForm()">＋ 写便签</button>
    </div>
    <div class="note-form" id="note-form">
      <textarea id="note-input" placeholder="写下你想对TA说的话..."></textarea>
      <div class="note-form-actions">
        <button class="btn-cancel" onclick="toggleNoteForm()">取消</button>
        <button class="btn-save" onclick="addNote()">保存</button>
      </div>
    </div>
    ${notesHTML}
  `;
}

function toggleNoteForm() {
  const form = document.getElementById('note-form');
  if (form) {
    form.classList.toggle('show');
    if (form.classList.contains('show')) {
      document.getElementById('note-input').focus();
    }
  }
}

async function addNote() {
  const input = document.getElementById('note-input');
  const content = input.value.trim();
  if (!content) return;

  await saveNote(content);
  input.value = '';
  toggleNoteForm();
  await renderNotes();
}

async function removeNote(id) {
  if (!confirm('确定要删除这条便签吗？')) return;
  await deleteNote(id);
  await renderNotes();
}

function escapeHTML(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// ── Render: Milestones ──
function renderMilestones() {
  document.getElementById('page-milestones').innerHTML = `
    <div class="milestones-title">📅 我们的纪念日</div>
    <div class="timeline">
      ${getMilestones().map((m, i) => `
        <div class="timeline-item">
          <div class="timeline-date">${m.date}</div>
          <div class="timeline-desc">${m.desc}</div>
        </div>
      `).join('')}
    </div>
  `;
}

function getMilestones() {
  const start = LOVE_START;
  const now = new Date();

  const items = [
    {
      date: '2022年10月21日',
      desc: '💕 我们在一起的第一天，从此世界多了一个你'
    },
    {
      date: formatDate(addDays(start, 100)),
      desc: '💯 相恋100天纪念日，爱情的小树苗正在茁壮成长'
    },
    {
      date: formatDate(addDays(start, 200)),
      desc: '🎀 相恋200天，越来越离不开彼此'
    },
    {
      date: formatDate(addDays(start, 365)),
      desc: '🎂 一周年纪念日！365天的甜蜜时光'
    },
    {
      date: formatDate(addDays(start, 520)),
      desc: '💝 520天！这个数字代表了一切'
    },
    {
      date: formatDate(addDays(start, 730)),
      desc: '🌹 两周年纪念日！730个日日夜夜的陪伴'
    },
    {
      date: formatDate(addDays(start, 999)),
      desc: '✨ 999天，长长久久，我们的故事还在继续'
    },
    {
      date: formatDate(addDays(start, 1000)),
      desc: '💎 1000天！从相识到相知，从相知到相守'
    },
    {
      date: formatDate(addDays(start, 1095)),
      desc: '🎉 三周年纪念日！三年的美好回忆'
    },
    {
      date: formatDate(addDays(start, 1306)),
      desc: '💖 1306天，今天！每一个明天都更加爱你'
    },
  ];

  return items;
}

function addDays(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function formatDate(date) {
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
}

// ── Confetti ──
function triggerConfetti() {
  const container = document.createElement('div');
  container.className = 'confetti-container';
  document.body.appendChild(container);

  const colors = ['#FF9AA2', '#FFB7B2', '#FFDAC1', '#B5EAD7', '#C7CEEA', '#FFD700', '#FF6B6B'];

  for (let i = 0; i < 60; i++) {
    const confetti = document.createElement('div');
    confetti.className = 'confetti';
    confetti.style.left = Math.random() * 100 + '%';
    confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    confetti.style.animationDuration = (Math.random() * 2 + 2) + 's';
    confetti.style.animationDelay = Math.random() * 1.5 + 's';
    confetti.style.width = (Math.random() * 8 + 6) + 'px';
    confetti.style.height = (Math.random() * 8 + 6) + 'px';
    container.appendChild(confetti);
  }

  setTimeout(() => container.remove(), 4000);
}

// ── Tab Navigation ──
function switchTab(tab) {
  currentTab = tab;

  // Update nav buttons
  document.querySelectorAll('nav button').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tab);
  });

  // Update pages
  document.querySelectorAll('.page').forEach(page => {
    page.classList.toggle('active', page.id === `page-${tab}`);
  });

  // Render page content
  if (tab === 'home') renderHome();
  else if (tab === 'album') renderAlbum();
  else if (tab === 'notes') renderNotes();
  else if (tab === 'milestones') renderMilestones();
}

// ── Live Duration Timer ──
function startDurationTimer() {
  setInterval(() => {
    if (currentTab !== 'home') return;
    const { days, hours, minutes, seconds } = getLoveDuration();

    const daysEl = document.querySelector('.duration-days');
    if (daysEl) {
      daysEl.innerHTML = `${days.toLocaleString()}<span>天</span>`;
    }

    const subEls = document.querySelectorAll('.duration-sub em');
    if (subEls.length === 3) {
      subEls[0].textContent = String(hours).padStart(2, '0');
      subEls[1].textContent = String(minutes).padStart(2, '0');
      subEls[2].textContent = String(seconds).padStart(2, '0');
    }
  }, 1000);
}

// ── SW Registration ──
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js').catch(() => {});
}

// ── Init ──
document.addEventListener('DOMContentLoaded', () => {
  // Tab buttons
  document.querySelectorAll('nav button').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  // Start on home
  switchTab('home');
  startDurationTimer();
});
