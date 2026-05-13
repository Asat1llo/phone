/* ==========================================================================
   Phone Frenzy! - Cartoon Player
   Plays scenes in sequence with simple Web Audio sound effects.
   ========================================================================== */

const scenes = [
  { id: 'title', label: 'Title',                duration: 3500 },
  { id: '1',     label: 'Scene 1 - The Walk',   duration: 4500 },
  { id: '2',     label: 'Scene 2 - DING!!',     duration: 4500 },
  { id: '3',     label: 'Scene 3 - Alive!',     duration: 4500 },
  { id: '4',     label: 'Scene 4 - The Chase',  duration: 5000 },
  { id: '5',     label: 'Scene 5 - The Slip',   duration: 4000 },
  { id: '6',     label: 'Scene 6 - Friends',    duration: 5500 },
];

const playBtn   = document.getElementById('playBtn');
const replayBtn = document.getElementById('replayBtn');
const muteBtn   = document.getElementById('muteBtn');
const sceneLabel = document.getElementById('sceneLabel');

let currentTimer = null;
let isPlaying = false;
let audioCtx = null;
let muted = false;

/* ----------------- Sound effects (Web Audio synth) ----------------- */
function ensureAudio() {
  if (!audioCtx) {
    try {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {
      audioCtx = null;
    }
  }
  return audioCtx;
}

function beep({ freq = 440, duration = 0.15, type = 'sine', volume = 0.2, slide = 0 }) {
  if (muted) return;
  const ctx = ensureAudio();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  if (slide) {
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(50, freq + slide),
      ctx.currentTime + duration
    );
  }
  gain.gain.setValueAtTime(volume, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + duration);
}

const sfx = {
  ding: () => {
    beep({ freq: 1200, duration: 0.12, type: 'square', volume: 0.18 });
    setTimeout(() => beep({ freq: 1600, duration: 0.18, type: 'square', volume: 0.18 }), 90);
  },
  pop: () => beep({ freq: 700, duration: 0.1, type: 'triangle', slide: -300, volume: 0.2 }),
  zap: () => beep({ freq: 200, duration: 0.4, type: 'sawtooth', slide: 800, volume: 0.15 }),
  whoosh: () => beep({ freq: 800, duration: 0.3, type: 'sawtooth', slide: -600, volume: 0.12 }),
  splat: () => {
    beep({ freq: 120, duration: 0.25, type: 'square', volume: 0.25 });
    setTimeout(() => beep({ freq: 80, duration: 0.3, type: 'sawtooth', volume: 0.2 }), 120);
  },
  jingle: () => {
    [523, 659, 784, 1047].forEach((f, i) => {
      setTimeout(() => beep({ freq: f, duration: 0.2, type: 'triangle', volume: 0.18 }), i * 120);
    });
  },
  walk: () => beep({ freq: 200, duration: 0.05, type: 'square', volume: 0.08 }),
};

/* ----------------- Scene playback ----------------- */
function showScene(id) {
  document.querySelectorAll('.scene').forEach(s => s.classList.remove('active'));
  const target = document.querySelector(`.scene[data-scene="${id}"]`);
  if (target) target.classList.add('active');

  // play scene-specific sound cue
  switch (id) {
    case 'title': sfx.jingle(); break;
    case '1':
      // a few footsteps
      [0, 350, 700, 1050, 1400].forEach(t => setTimeout(sfx.walk, t));
      break;
    case '2':
      sfx.ding();
      setTimeout(sfx.ding, 350);
      setTimeout(sfx.ding, 700);
      setTimeout(sfx.ding, 1050);
      break;
    case '3':
      sfx.zap();
      setTimeout(sfx.pop, 500);
      break;
    case '4':
      sfx.whoosh();
      [0, 250, 500, 750, 1000, 1250].forEach(t => setTimeout(sfx.walk, t + 200));
      break;
    case '5':
      sfx.whoosh();
      setTimeout(sfx.splat, 600);
      break;
    case '6':
      sfx.jingle();
      break;
  }
}

function playFromIndex(i) {
  if (i >= scenes.length) {
    isPlaying = false;
    playBtn.textContent = '▶ PLAY';
    sceneLabel.textContent = 'Done! Click REPLAY';
    return;
  }
  const scene = scenes[i];
  sceneLabel.textContent = scene.label;
  showScene(scene.id);

  currentTimer = setTimeout(() => playFromIndex(i + 1), scene.duration);
}

function play() {
  if (isPlaying) return;
  isPlaying = true;
  playBtn.textContent = '⏸ PLAYING';
  ensureAudio(); // user gesture unlocks audio
  playFromIndex(0);
}

function stop() {
  if (currentTimer) clearTimeout(currentTimer);
  currentTimer = null;
  isPlaying = false;
  playBtn.textContent = '▶ PLAY';
}

function replay() {
  stop();
  setTimeout(play, 100);
}

/* ----------------- Wire up controls ----------------- */
playBtn.addEventListener('click', () => {
  if (isPlaying) {
    stop();
  } else {
    play();
  }
});

replayBtn.addEventListener('click', replay);

muteBtn.addEventListener('click', () => {
  muted = !muted;
  muteBtn.textContent = muted ? '🔇 SOUND OFF' : '🔊 SOUND ON';
});

// auto-show title on load
showScene('title');
sceneLabel.textContent = 'Title';
