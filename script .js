document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements
  const doorsOverlay = document.getElementById('doors-overlay');
  const topBar = document.getElementById('top-bar');
  const timeButtons = document.querySelectorAll('.time-btn');
  const swatchButtons = document.querySelectorAll('.swatch-btn');
  const langToggle = document.getElementById('lang-toggle');
  const soundToggle = document.getElementById('sound-toggle');
  const contrastToggle = document.getElementById('contrast-toggle');
  const replayBtn = document.getElementById('replay-btn');

  const giftWrapper = document.getElementById('gift-wrapper');
  const giftBox = document.getElementById('gift-box');
  const giftHint = document.getElementById('gift-hint');
  const envelopeCard = document.getElementById('envelope-card');

  const storyModal = document.getElementById('story-modal');
  const modalBackdrop = document.getElementById('modal-backdrop');
  const letterView = document.getElementById('letter-view');
  const hoodieView = document.getElementById('hoodie-view');
  const pressHereBtn = document.getElementById('press-here-btn');
  const backBtn = document.getElementById('back-btn');
  const hoodieBackBtn = document.getElementById('hoodie-back-btn');

  // State
  let currentLang = 'en';
  let contrastLevel = 0; // 0 = normal, 1 = high, 2 = soft
  let giftOpened = false;
  let audioCtx = null;
  let soundEnabled = false;
  let chimeInterval = null;

  // Translations (EN & RU)
  const i18n = {
    en: {
      plaqueMain: 'Flip your phone over for a better experience',
      plaqueSub: 'Tap either door to enter the winter forest',
      rotateHint: 'Flip your phone over for a better experience',
      replay: 'Replay',
      giftHint: 'Tap the gift ✨',
      envelopeLabel: 'For Ken',
      greeting: 'To one of my dearest friends, Ken',
      body: "I don't know how we became friends, but I love having you around and I hope our friendship lasts a very long time. Thank you for everything. Don't pay attention to what people say, Ken. Your life is important, and you are important, and no matter what difficulties we face, we will overcome them. It's not like You will forget... but use those memories as stepping stones to a better life. I wish you the best life in the world, endless happiness, and beautiful cats like you.",
      pressHere: 'Press here',
      back: 'Back',
      dedicationLine1: 'To one of my dearest friends, Ken',
      dedicationLine2: 'From ur online friend',
      dedicationSig: 'Sama',
      dedicationEnd: 'Hope u like it (⁠◕⁠ᴗ⁠◕⁠✿⁠)'
    },
    ru: {
      plaqueMain: 'Переверните телефон горизонтально для лучшего просмотра',
      plaqueSub: 'Нажмите на любую дверь, чтобы войти в зимний лес',
      rotateHint: 'Переверните телефон горизонтально для лучшего просмотра',
      replay: 'Повтор',
      giftHint: 'Нажми на подарок ✨',
      envelopeLabel: 'Для Кена',
      greeting: 'Одному из моих самых дорогих друзей, Кену',
      body: 'Я не знаю, как мы стали друзьями, но мне очень нравится, что ты рядом, и я надеюсь, что наша дружба продлится очень долго. Спасибо тебе за всё. Не обращай внимания на то, что говорят люди, Кен. Твоя жизнь важна, и ты сам важен, и с какими бы трудностями мы ни столкнулись, мы их преодолеем. Ты не забудешь прошлое... но используй эти воспоминания как ступеньки к лучшей жизни. Я желаю тебе самой лучшей жизни на свете, бесконечного счастья и таких же прекрасных котиков, как ты.',
      pressHere: 'Нажми сюда',
      back: 'Назад',
      dedicationLine1: 'Одному из моих самых дорогих друзей, Кену',
      dedicationLine2: 'От твоего онлайн-друга',
      dedicationSig: 'Sama',
      dedicationEnd: 'Надеюсь, тебе понравится (⁠◕⁠ᴗ⁠◕⁠✿⁠)'
    }
  };

  function applyLanguage(lang) {
    const t = i18n[lang];
    document.getElementById('plaque-main-text').textContent = t.plaqueMain;
    document.getElementById('plaque-sub-text').textContent = t.plaqueSub;
    document.getElementById('rotate-text').textContent = t.rotateHint;
    document.getElementById('replay-label').textContent = t.replay;
    giftHint.textContent = t.giftHint;
    document.getElementById('envelope-label').textContent = t.envelopeLabel;
    document.getElementById('letter-greeting').textContent = t.greeting;
    document.getElementById('letter-body').textContent = t.body;
    pressHereBtn.textContent = t.pressHere;
    backBtn.textContent = t.back;
    hoodieBackBtn.textContent = t.back;

    const dedLines = document.querySelectorAll('.dedication-line');
    if (dedLines.length >= 2) {
      dedLines[0].textContent = t.dedicationLine1;
      dedLines[1].textContent = t.dedicationLine2;
    }
    document.querySelector('.dedication-signature').textContent = t.dedicationSig;
    document.querySelector('.dedication-kaomoji').textContent = t.dedicationEnd;
    langToggle.textContent = lang.toUpperCase();
  }

  // Generate Midground Pine Trees
  function populateMidgroundTrees() {
    const container = document.getElementById('midground-trees');
    const positions = [4, 14, 24, 34, 65, 76, 86, 94];
    positions.forEach((leftPct, idx) => {
      const scale = 0.72 + (idx % 3) * 0.18;
      const tree = document.createElement('div');
      tree.className = 'mid-tree';
      tree.style.left = `${leftPct}%`;
      tree.style.transform = `translateX(-50%) scale(${scale})`;
      tree.innerHTML = `
        <svg viewBox="0 0 120 180">
          <rect x="52" y="145" width="16" height="35" fill="#2d1a0e" />
          <polygon points="60,10 20,75 100,75" fill="#163c2d" />
          <polygon points="60,10 38,46 60,40 82,46" fill="#f1f5f9" />
          <polygon points="60,50 12,120 108,120" fill="#1b4937" />
          <polygon points="60,50 34,90 60,82 86,90" fill="#e2e8f0" />
          <polygon points="60,92 6,155 114,155" fill="#205540" />
        </svg>
      `;
      container.appendChild(tree);
    });
  }

  // Web Audio API Winter Chimes & Warm Pad
  function playChimeNote(freq, duration = 1.6) {
    if (!soundEnabled) return;
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.065, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  function startWinterMusic() {
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.5, 783.99, 659.25, 587.33];
    let step = 0;
    playChimeNote(notes[0], 2.0);
    chimeInterval = setInterval(() => {
      if (!soundEnabled) return;
      step = (step + 1) % notes.length;
      playChimeNote(notes[step], 1.8);
    }, 1150);
  }

  function stopWinterMusic() {
    if (chimeInterval) {
      clearInterval(chimeInterval);
      chimeInterval = null;
    }
  }

  // Door Open & Replay Logic
  function openDoors() {
    if (doorsOverlay.classList.contains('opened')) return;
    doorsOverlay.classList.add('opened');
    topBar.classList.remove('hidden-bar');
    if (soundEnabled) {
      playChimeNote(523.25, 1.5);
      setTimeout(() => playChimeNote(659.25, 1.8), 180);
      setTimeout(() => playChimeNote(783.99, 2.2), 360);
    }
  }

  function replayDoors() {
    // Close modals and reset gift
    storyModal.classList.add('hidden');
    letterView.classList.remove('hidden');
    hoodieView.classList.add('hidden');
    giftOpened = false;
    giftBox.classList.remove('opened');
    envelopeCard.classList.add('hidden');
    giftHint.style.opacity = '1';

    topBar.classList.add('hidden-bar');
    doorsOverlay.classList.remove('opened');
  }

  doorsOverlay.addEventListener('click', openDoors);
  doorsOverlay.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') openDoors();
  });
  replayBtn.addEventListener('click', replayDoors);

  // Time of Day Switcher
  timeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      timeButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const theme = btn.dataset.time;
      document.body.className = `theme-${theme}`;
    });
  });

  // Gift Color Switcher
  swatchButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      swatchButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const color = btn.dataset.color;
      giftBox.classList.remove('color-crimson', 'color-navy', 'color-emerald', 'color-plum');
      giftBox.classList.add(`color-${color}`);
      if (giftOpened) {
        giftBox.classList.add('opened');
      }
    });
  });

  // Language Toggle (EN <-> RU)
  langToggle.addEventListener('click', () => {
    currentLang = currentLang === 'en' ? 'ru' : 'en';
    applyLanguage(currentLang);
  });

  // Sound Toggle
  soundToggle.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    soundToggle.textContent = soundEnabled ? '🔊' : '🔇';
    if (soundEnabled) {
      startWinterMusic();
    } else {
      stopWinterMusic();
    }
  });

  // Contrast Toggle
  contrastToggle.addEventListener('click', () => {
    contrastLevel = (contrastLevel + 1) % 3;
    const root = document.documentElement;
    if (contrastLevel === 0) {
      root.style.setProperty('--scene-contrast', '1');
      root.style.setProperty('--scene-saturate', '1.05');
    } else if (contrastLevel === 1) {
      root.style.setProperty('--scene-contrast', '1.16');
      root.style.setProperty('--scene-saturate', '1.22');
    } else {
      root.style.setProperty('--scene-contrast', '0.9');
      root.style.setProperty('--scene-saturate', '0.92');
    }
  });

  // Gift & Envelope Interaction
  giftWrapper.addEventListener('click', (e) => {
    if (e.target.closest('#envelope-card')) return;
    if (!giftOpened) {
      giftOpened = true;
      giftBox.classList.add('opened');
      giftHint.style.opacity = '0';
      if (soundEnabled) {
        playChimeNote(659.25, 1.2);
        setTimeout(() => playChimeNote(880, 1.5), 140);
      }
      setTimeout(() => {
        envelopeCard.classList.remove('hidden');
      }, 320);
    } else {
      openLetterModal();
    }
  });

  function openLetterModal() {
    letterView.classList.remove('hidden');
    hoodieView.classList.add('hidden');
    storyModal.classList.remove('hidden');
    if (soundEnabled) playChimeNote(783.99, 1.4);
  }

  envelopeCard.addEventListener('click', (e) => {
    e.stopPropagation();
    openLetterModal();
  });

  pressHereBtn.addEventListener('click', () => {
    letterView.classList.add('hidden');
    hoodieView.classList.remove('hidden');
    if (soundEnabled) {
      playChimeNote(523.25, 1.2);
      setTimeout(() => playChimeNote(659.25, 1.2), 120);
      setTimeout(() => playChimeNote(783.99, 1.4), 240);
      setTimeout(() => playChimeNote(1046.5, 2.0), 360);
    }
  });

  backBtn.addEventListener('click', () => {
    storyModal.classList.add('hidden');
  });

  hoodieBackBtn.addEventListener('click', () => {
    hoodieView.classList.add('hidden');
    letterView.classList.remove('hidden');
  });

  modalBackdrop.addEventListener('click', () => {
    storyModal.classList.add('hidden');
  });

  // Gentle Snowfall Canvas Animation
  const canvas = document.getElementById('snow-canvas');
  const ctx = canvas.getContext('2d');
  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  const flakes = Array.from({ length: 120 }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    r: Math.random() * 3.2 + 1.2,
    speedY: Math.random() * 1.1 + 0.45,
    drift: Math.random() * 0.6 - 0.3,
    phase: Math.random() * Math.PI * 2
  }));

  function animateSnow() {
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.beginPath();
    for (const f of flakes) {
      f.y += f.speedY;
      f.phase += 0.015;
      f.x += Math.sin(f.phase) * 0.45 + f.drift;

      if (f.y > height + 5) {
        f.y = -5;
        f.x = Math.random() * width;
      }
      if (f.x > width + 5) f.x = -5;
      if (f.x < -5) f.x = width + 5;

      ctx.moveTo(f.x, f.y);
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    }
    ctx.fill();
    requestAnimationFrame(animateSnow);
  }

  populateMidgroundTrees();
  applyLanguage('en');
  animateSnow();
});
