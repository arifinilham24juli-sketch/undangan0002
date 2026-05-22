/* ================================================================
   script.js — Main Application Logic
   Undangan Pernikahan Digital — Nanang & Endang
================================================================ */

'use strict';

// ── CONSTANTS ────────────────────────────────────────────────────
const WEDDING_DATE = new Date('2026-07-29T09:00:00+07:00');

// ── DOM HELPERS ──────────────────────────────────────────────────
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

// ── INIT ─────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  readGuestParam();
  initParticles();
  initCoverAOS();
});

/* ================================================================
   1. GUEST NAME FROM URL PARAM
   URL format: index.html?to=Bapak+Suyanto
================================================================ */
function readGuestParam() {
  const params = new URLSearchParams(window.location.search);
  const guestName = params.get('to') || params.get('nama');
  if (guestName) {
    const el = $('#guest-name');
    if (el) el.textContent = decodeURIComponent(guestName);
  }
}

/* ================================================================
   2. COVER AOS INIT (only cover animations before open)
================================================================ */
function initCoverAOS() {
  AOS.init({
    duration: 800,
    easing: 'ease-out-cubic',
    once: true,
    offset: 60,
  });
}

/* ================================================================
   3. OPEN INVITATION BUTTON
================================================================ */
const openBtn = $('#open-btn');
const cover = $('#cover');
const invitation = $('#invitation');
const musicBtn = $('#music-btn');
const scrollTopBtn = $('#scroll-top');

if (openBtn) {
  openBtn.addEventListener('click', () => {
    // Animate cover out
    cover.style.transition = 'opacity 0.7s ease, transform 0.7s ease';
    cover.style.opacity = '0';
    cover.style.transform = 'scale(0.96)';

    setTimeout(() => {
      cover.style.display = 'none';
      invitation.classList.remove('hidden');
      invitation.style.opacity = '0';
      invitation.style.transition = 'opacity 0.6s ease';

      // Show floating buttons
      musicBtn.style.display = 'flex';
      scrollTopBtn.style.display = 'flex';

      requestAnimationFrame(() => {
        invitation.style.opacity = '1';
        // Re-init AOS for full invitation
        AOS.refreshHard();
        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'instant' });
      });

      // Start countdown
      startCountdown();

      // Start background music
      tryPlayMusic();

      // Load wishes from Supabase
      loadWishes();

      // Setup wish form
      setupWishForm();

      // Setup realtime subscription
      setupRealtimeWishes();

    }, 700);
  });
}

/* ================================================================
   4. PARTICLES (floating golden dots)
================================================================ */
function initParticles() {
  const container = $('#particles');
  if (!container) return;

  const count = 20;
  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const size = Math.random() * 8 + 3;
    const left = Math.random() * 100;
    const delay = Math.random() * 8;
    const duration = Math.random() * 10 + 8;
    const opacity = Math.random() * 0.4 + 0.1;
    p.style.cssText = `
      width: ${size}px;
      height: ${size}px;
      left: ${left}%;
      bottom: -${size}px;
      animation-delay: ${delay}s;
      animation-duration: ${duration}s;
      opacity: ${opacity};
    `;
    container.appendChild(p);
  }
}

/* ================================================================
   5. COUNTDOWN TIMER
================================================================ */
function startCountdown() {
  function update() {
    const now = new Date();
    const diff = WEDDING_DATE - now;

    if (diff <= 0) {
      // Wedding day!
      $('#cd-days').textContent  = '00';
      $('#cd-hours').textContent = '00';
      $('#cd-mins').textContent  = '00';
      $('#cd-secs').textContent  = '00';
      const dateLabel = document.querySelector('.countdown-date-label');
      if (dateLabel) dateLabel.textContent = '🎉 Hari Pernikahan! 🎉';
      return;
    }

    const days  = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const mins  = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const secs  = Math.floor((diff % (1000 * 60)) / 1000);

    const fmt = (n) => String(n).padStart(2, '0');

    animateValue('#cd-days',  fmt(days));
    animateValue('#cd-hours', fmt(hours));
    animateValue('#cd-mins',  fmt(mins));
    animateValue('#cd-secs',  fmt(secs));
  }

  update();
  setInterval(update, 1000);
}

let lastValues = {};
function animateValue(selector, newVal) {
  const el = $(selector);
  if (!el || lastValues[selector] === newVal) return;
  lastValues[selector] = newVal;
  el.style.transform = 'translateY(-4px)';
  el.style.opacity   = '0.6';
  el.textContent     = newVal;
  setTimeout(() => {
    el.style.transition = 'transform 0.25s ease, opacity 0.25s ease';
    el.style.transform  = 'translateY(0)';
    el.style.opacity    = '1';
  }, 50);
}

/* ================================================================
   6. BACKGROUND MUSIC
================================================================ */
const bgMusic = $('#bg-music');

function tryPlayMusic() {
  if (!bgMusic) return;
  bgMusic.volume = 0.35;
  bgMusic.play()
    .then(() => { musicBtn.classList.add('playing'); })
    .catch(() => {
      // Autoplay blocked — user must click music button
      console.log('[Music] Autoplay diblokir. Tekan tombol musik.');
    });
}

if (musicBtn) {
  musicBtn.addEventListener('click', () => {
    if (!bgMusic) return;
    if (bgMusic.paused) {
      bgMusic.play();
      musicBtn.classList.add('playing');
    } else {
      bgMusic.pause();
      musicBtn.classList.remove('playing');
    }
  });
}

/* ================================================================
   7. SCROLL TO TOP BUTTON
================================================================ */
if (scrollTopBtn) {
  window.addEventListener('scroll', () => {
    if (window.scrollY > 400) {
      scrollTopBtn.style.opacity = '1';
      scrollTopBtn.style.pointerEvents = 'auto';
    } else {
      scrollTopBtn.style.opacity = '0';
      scrollTopBtn.style.pointerEvents = 'none';
    }
  });

  scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ================================================================
   8. WISHES / RSVP
================================================================ */
const supabaseReady = initSupabase(); // from supabase.js

async function loadWishes() {
  const list = $('#wishes-list');
  if (!list) return;

  if (!supabaseReady) {
    // Show demo wishes when Supabase not configured
    list.innerHTML = renderDemoWishes();
    return;
  }

  list.innerHTML = '<p class="wishes-loading"><i class="fa-solid fa-circle-notch fa-spin"></i>&nbsp; Memuat ucapan...</p>';

  const { data, error } = await fetchWishes();

  if (error) {
    list.innerHTML = `<p class="wishes-loading" style="color:var(--muted);">Gagal memuat ucapan. <small>${error.message || ''}</small></p>`;
    return;
  }

  if (!data || data.length === 0) {
    list.innerHTML = '<p class="wishes-loading">Belum ada ucapan. Jadilah yang pertama! 💌</p>';
    return;
  }

  list.innerHTML = data.map(renderWishCard).join('');
}

function renderWishCard(wish) {
  const avatar = (wish.name || 'A')[0].toUpperCase();
  const attendanceClass = wish.attendance === 'Hadir' ? 'hadir' : 'tidak-hadir';
  const timeAgo = formatTimeAgo(new Date(wish.created_at));

  return `
    <div class="wish-card">
      <div class="wish-header">
        <div class="wish-avatar">${avatar}</div>
        <div class="wish-meta">
          <div class="wish-name">${escHtml(wish.name)}</div>
          <span class="wish-attendance ${attendanceClass}">${escHtml(wish.attendance)} · ${timeAgo}</span>
        </div>
      </div>
      <p class="wish-text">${escHtml(wish.message)}</p>
    </div>
  `;
}

function renderDemoWishes() {
  const demos = [
    { name: 'Bagas & Sari', attendance: 'Hadir', message: 'Selamat menempuh hidup baru! Semoga menjadi keluarga yang sakinah mawaddah warahmah 🌸', created_at: new Date() },
    { name: 'Pak Eko', attendance: 'Hadir', message: 'Barakallahu laka wa baraka alaika wa jamaa bainakuma fi khair. Aamiin ya Rabb.', created_at: new Date(Date.now() - 3600000) },
  ];
  return demos.map(renderWishCard).join('');
}

async function setupWishForm() {
  const submitBtn = $('#wish-submit');
  if (!submitBtn) return;

  submitBtn.addEventListener('click', async () => {
    const name    = ($('#wish-name').value || '').trim();
    const message = ($('#wish-text').value || '').trim();
    const attend  = document.querySelector('input[name="attend"]:checked');
    const attendance = attend ? attend.value : 'Hadir';
    const statusEl = $('#wishes-status');

    // Validation
    if (!name) { showStatus('Mohon isi nama Anda.', 'error'); return; }
    if (!message) { showStatus('Mohon tuliskan ucapan Anda.', 'error'); return; }

    submitBtn.disabled = true;
    showStatus('<i class="fa-solid fa-circle-notch fa-spin"></i> Mengirim...', 'loading');

    if (!supabaseReady) {
      // Offline mode demo
      setTimeout(() => {
        const list = $('#wishes-list');
        if (list) {
          const newCard = document.createElement('div');
          newCard.innerHTML = renderWishCard({ name, message, attendance, created_at: new Date() });
          list.insertBefore(newCard.firstElementChild, list.firstChild);
        }
        showStatus('✔ Ucapan berhasil dikirim! (Mode demo)', 'success');
        $('#wish-name').value = '';
        $('#wish-text').value = '';
        submitBtn.disabled = false;
      }, 800);
      return;
    }

    const { error } = await saveWish({ name, message, attendance });

    submitBtn.disabled = false;

    if (error) {
      showStatus(`Gagal mengirim ucapan: ${error.message}`, 'error');
    } else {
      showStatus('✔ Ucapan berhasil dikirim! Terima kasih 💌', 'success');
      $('#wish-name').value = '';
      $('#wish-text').value = '';
    }
  });
}

function setupRealtimeWishes() {
  if (!supabaseReady) return;
  subscribeWishes((newWish) => {
    const list = $('#wishes-list');
    if (!list) return;
    // Remove "empty" message if present
    const emptyMsg = list.querySelector('.wishes-loading');
    if (emptyMsg) emptyMsg.remove();
    // Prepend new wish card
    const el = document.createElement('div');
    el.innerHTML = renderWishCard(newWish);
    list.insertBefore(el.firstElementChild, list.firstChild);
  });
}

function showStatus(html, type) {
  const el = $('#wishes-status');
  if (!el) return;
  el.innerHTML = html;
  el.className = type;
  el.style.display = 'block';
  if (type === 'success') {
    setTimeout(() => { el.style.display = 'none'; }, 4000);
  }
}

/* ================================================================
   9. UTILS
================================================================ */
function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function formatTimeAgo(date) {
  const diff = (Date.now() - date) / 1000;
  if (diff < 60)   return 'Baru saja';
  if (diff < 3600) return `${Math.floor(diff/60)} menit lalu`;
  if (diff < 86400) return `${Math.floor(diff/3600)} jam lalu`;
  return `${Math.floor(diff/86400)} hari lalu`;
}
