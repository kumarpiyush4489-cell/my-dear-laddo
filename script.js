/* ---------- CONFIG ---------- */
const PASSWORD = "LADDO"; // change to your secret (case-sensitive)

/* ---------- LOCK & UNLOCK ---------- */
const unlockBtn = document.getElementById('unlockBtn');
const passwordEl = document.getElementById('password');
const errorEl = document.getElementById('error');
const lockScreen = document.getElementById('lock-screen');
const mainApp = document.getElementById('main');
const bgm = document.getElementById('bgm');
const audioToggle = document.getElementById('audioToggle');

/* Unlock behavior */
function unlock() {
  const val = passwordEl.value.trim();
  if (val === PASSWORD) {
    // hide lock, show app
    lockScreen.style.display = 'none';
    mainApp.style.display = 'block';
    mainApp.setAttribute('aria-hidden', 'false');

    // try to play music (user interaction present)
    bgm.play().catch(() => { /* ignored if blocked */ });

    // initialize animations after small delay
    setTimeout(initLetterAnimations, 200);
  } else {
    errorEl.textContent = "Wrong password 💔";
    // small shake animation
    lockScreen.classList.remove('shake');
    void lockScreen.offsetWidth;
    lockScreen.classList.add('shake');
  }
}

/* bind unlock button + Enter key */
unlockBtn.addEventListener('click', unlock);
passwordEl.addEventListener('keydown', (e) => { if (e.key === 'Enter') unlock(); });

/* ---------- AUDIO CONTROL ---------- */
audioToggle.addEventListener('click', () => {
  if (bgm.paused) {
    bgm.play().catch(()=>{});
    audioToggle.textContent = '🔊';
  } else {
    bgm.pause();
    audioToggle.textContent = '🔈';
  }
});

/* ---------- LETTER ANIMATION (staggered + scroll trigger) ---------- */
function initLetterAnimations() {
  const letters = Array.from(document.querySelectorAll('.letter'));
  if (!letters.length) return;

  // IntersectionObserver to animate when photos section visible
  const photosSection = document.getElementById('photos');
  const obs = new IntersectionObserver((entries, o) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        letters.forEach((el, idx) => {
          setTimeout(()=> el.classList.add('visible'), idx * 260);
        });
        o.disconnect();
      }
    });
  }, {threshold: 0.15});
  obs.observe(photosSection);
}

/* ---------- IMAGE MODAL (click to enlarge) ---------- */
const modal = document.getElementById('modal');
const modalImg = document.getElementById('modalImg');
const modalClose = document.getElementById('modalClose');

document.addEventListener('click', (e) => {
  const letter = e.target.closest('.letter img');
  if (letter && e.target.classList.contains('rose') === false) {
    // open modal with clicked image
    modalImg.src = e.target.src;
    modal.classList.add('show');
    modal.setAttribute('aria-hidden', 'false');
  }
});
modalClose.addEventListener('click', ()=> {
  modal.classList.remove('show');
  modal.setAttribute('aria-hidden', 'true');
});
modal.addEventListener('click', (e)=> {
  if (e.target === modal) { modal.classList.remove('show'); modal.setAttribute('aria-hidden', 'true'); }
});

/* ---------- VIDEO: ensure responsive and playability ---------- */
document.querySelectorAll('.video-gallery video').forEach(video => {
  // On mobile, unmute and allow controls only on user play (best-effort)
  video.addEventListener('play', () => {
    // pause background music to avoid double audio
    try { if (!bgm.paused) bgm.pause(); } catch(e){}
  });
});

/* ---------- SAFETY: fallback for auto animations if user unlocked then navigated away --- */
window.addEventListener('load', () => {
  // if main already visible (rare), init animations
  if (getComputedStyle(mainApp).display !== 'none') {
    initLetterAnimations();
  }
});
