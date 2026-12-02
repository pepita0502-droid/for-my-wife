// =========================================
// CONFIGURACIÓN Y VARIABLES PRINCIPALES
// =========================================
const MAX_SECONDS = 5 * 3600;     // Máximo 5 horas (18,000 segundos)
const INTERVAL_15_MIN = 15 * 60;  // Cambio de mensaje cada 15 minutos (900 segundos)

// Mensajes románticos que irán rotando durante su estudio
const LOVE_MESSAGES = [
  "Eres la mejor mi princesa, te amo 💙",
  "Eres la más inteligente, I love u",
  "Me encanta que sigas así, te amo mucho 🌸",
  "Estoy muy orgullosa de ti mi princesa",
  "Sigue así amorcita, te amoooooo",
  "Vas super bien amorcito :)",
  "Qué bonita te ves concentrada jsjsj te amo 💙",
  "Cada minuto es muy importante, sigue así princesa te amuu ",
];

let totalSeconds = 3600;     // Tiempo inicial: 1 hora
let remainingSeconds = 3600;
let timerInterval = null;
let isRunning = false;
let soundEnabled = true;
let currentMessageIndex = 0;
let lastBlockNumber = 0;

// =========================================
// REFERENCIAS A ELEMENTOS DEL HTML (DOM)
// =========================================
const timerDisplay = document.getElementById('timerDisplay');
const progressBar = document.getElementById('progressBar');
const statusBadge = document.getElementById('statusBadge');
const loveMessageText = document.getElementById('loveMessageText');
const blockIndicator = document.getElementById('blockIndicator');
const nextQuoteBtn = document.getElementById('nextQuoteBtn');

const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const resetBtn = document.getElementById('resetBtn');

const presetButtons = document.querySelectorAll('.preset-btn');
const customHoursInput = document.getElementById('customHours');
const customMinutesInput = document.getElementById('customMinutes');
const applyCustomBtn = document.getElementById('applyCustomBtn');

const soundToggleBtn = document.getElementById('soundToggleBtn');
const soundIcon = document.getElementById('soundIcon');
const soundText = document.getElementById('soundText');

// Expresiones faciales de Cinnamoroll
const expressions = {
  idle: document.getElementById('expr-idle'),
  studying: document.getElementById('expr-studying'),
  paused: document.getElementById('expr-paused'),
  finished: document.getElementById('expr-finished')
};

// =========================================
// FUNCIONES DE ACTUALIZACIÓN VISUAL
// =========================================

// Muestra el mensaje romántico con una transición suave
function renderLoveMessage(text, badgeText = null) {
  loveMessageText.classList.remove('msg-animate');
  void loveMessageText.offsetWidth; // Reinicia animación CSS
  loveMessageText.textContent = text;
  loveMessageText.classList.add('msg-animate');

  if (badgeText) {
    blockIndicator.textContent = badgeText;
  }
}

// Revisa si ya pasaron 15 minutos o 1 hora completa para cambiar el mensaje
function checkTimeMilestone() {
  const elapsedSeconds = totalSeconds - remainingSeconds;
  if (elapsedSeconds <= 0) return;

  const currentBlock15 = Math.floor(elapsedSeconds / INTERVAL_15_MIN);

  if (currentBlock15 > lastBlockNumber) {
    lastBlockNumber = currentBlock15;
    currentMessageIndex = currentBlock15 % LOVE_MESSAGES.length;

    // Si cumplió una hora exacta (1h, 2h, 3h, etc.)
    if (elapsedSeconds % 3600 === 0) {
      const hoursDone = elapsedSeconds / 3600;
      const hourLabel = hoursDone === 1 ? '1 hora completada' : `¡${hoursDone} horitass completadas`;
      renderLoveMessage(
        `${hourLabel} Eres increíble mi princesa, te amo 💙`,
        `✨ ${hourLabel}`
      );
    } else {
      const minsDone = currentBlock15 * 15;
      renderLoveMessage(
        LOVE_MESSAGES[currentMessageIndex],
        `♡ Llevas ${minsDone} min de estudio`
      );
    }
  }
}

// Cambia la carita de Cinnamoroll y el estado superior
function setCinnaState(state) {
  Object.keys(expressions).forEach((key) => {
    expressions[key].classList.toggle('hidden', key !== state);
  });

  statusBadge.className = `status-badge status-${state}`;

  if (state === 'idle') {
    statusBadge.innerHTML = '<span class="status-dot"></span> Ready para la batalla xd';
  } else if (state === 'studying') {
    statusBadge.innerHTML = '<span class="status-dot"></span> Stu(dying) jsjsj';
  } else if (state === 'paused') {
    statusBadge.innerHTML = '<span class="status-dot"></span> En pausita';
  } else if (state === 'finished') {
    statusBadge.innerHTML = '<span class="status-dot"></span> Lo lograste mi pinguina🐧';
  }
}

// Formatea los segundos en HH:MM:SS y actualiza la barra de progreso
function updateDisplay() {
  const hrs = Math.floor(remainingSeconds / 3600);
  const mins = Math.floor((remainingSeconds % 3600) / 60);
  const secs = remainingSeconds % 60;

  const formatted = [
    String(hrs).padStart(2, '0'),
    String(mins).padStart(2, '0'),
    String(secs).padStart(2, '0')
  ].join(':');

  timerDisplay.textContent = formatted;
  document.title = `(${formatted}) Estudio con Cinnamoroll :)`;

  const percentage = totalSeconds > 0 ? (remainingSeconds / totalSeconds) * 100 : 0;
  progressBar.style.width = `${Math.max(0, Math.min(100, percentage))}%`;
}

// Melodía dulce sin archivos de audio externos
function playKawaiiChime() {
  if (!soundEnabled) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99, 1046.50]; // Do, Mi, Sol, Do alto

    notes.forEach((freq, index) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + index * 0.18);

      gain.gain.setValueAtTime(0.001, ctx.currentTime + index * 0.18);
      gain.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + index * 0.18 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + index * 0.18 + 0.55);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(ctx.currentTime + index * 0.18);
      osc.stop(ctx.currentTime + index * 0.18 + 0.6);
    });
  } catch (e) {
    // Silenciar si el navegador bloquea el audio
  }
}

// =========================================
// CONTROLES DEL CRONÓMETRO
// =========================================

function setDuration(seconds) {
  pauseTimer();
  const clamped = Math.max(60, Math.min(MAX_SECONDS, seconds));
  totalSeconds = clamped;
  remainingSeconds = clamped;
  lastBlockNumber = 0;

  customHoursInput.value = Math.floor(clamped / 3600);
  customMinutesInput.value = Math.floor((clamped % 3600) / 60);

  setCinnaState('idle');
  startBtn.disabled = false;
  pauseBtn.disabled = true;
  renderLoveMessage(LOVE_MESSAGES[currentMessageIndex], '♡ Mensaje cada 15 min');
  updateDisplay();
}

function startTimer() {
  if (isRunning || remainingSeconds <= 0) return;

  isRunning = true;
  startBtn.disabled = true;
  pauseBtn.disabled = false;
  setCinnaState('studying');

  timerInterval = setInterval(() => {
    if (remainingSeconds > 0) {
      remainingSeconds--;
      updateDisplay();
      checkTimeMilestone();
    } else {
      finishTimer();
    }
  }, 1000);
}

function pauseTimer() {
  if (!isRunning) return;
  isRunning = false;
  clearInterval(timerInterval);
  timerInterval = null;

  startBtn.disabled = false;
  pauseBtn.disabled = true;
  setCinnaState('paused');
}

function resetTimer() {
  isRunning = false;
  clearInterval(timerInterval);
  timerInterval = null;

  remainingSeconds = totalSeconds;
  lastBlockNumber = 0;
  startBtn.disabled = false;
  pauseBtn.disabled = true;
  setCinnaState('idle');
  renderLoveMessage(LOVE_MESSAGES[0], '♡ Mensaje cada 15 min');
  updateDisplay();
}

function finishTimer() {
  isRunning = false;
  clearInterval(timerInterval);
  timerInterval = null;

  startBtn.disabled = true;
  pauseBtn.disabled = true;
  setCinnaState('finished');
  renderLoveMessage('Listo amorcita eres la mejor, te amo 💙', ' you finish');
  playKawaiiChime();
}

// =========================================
// EVENTOS DE BOTONES
// =========================================
startBtn.addEventListener('click', startTimer);
pauseBtn.addEventListener('click', pauseTimer);
resetBtn.addEventListener('click', resetTimer);

nextQuoteBtn.addEventListener('click', () => {
  currentMessageIndex = (currentMessageIndex + 1) % LOVE_MESSAGES.length;
  renderLoveMessage(LOVE_MESSAGES[currentMessageIndex]);
});

presetButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    presetButtons.forEach((b) => b.classList.remove('preset-active'));
    btn.classList.add('preset-active');

    const secs = parseInt(btn.getAttribute('data-seconds'), 10);
    setDuration(secs);
  });
});

applyCustomBtn.addEventListener('click', () => {
  let h = Math.max(0, Math.min(5, parseInt(customHoursInput.value, 10) || 0));
  let m = Math.max(0, Math.min(59, parseInt(customMinutesInput.value, 10) || 0));

  let total = h * 3600 + m * 60;
  if (total > MAX_SECONDS) total = MAX_SECONDS;
  if (total < 60) total = 60;

  presetButtons.forEach((b) => b.classList.remove('preset-active'));
  setDuration(total);
});

soundToggleBtn.addEventListener('click', () => {
  soundEnabled = !soundEnabled;
  soundIcon.textContent = soundEnabled ? '🔔' : '🔕';
  soundText.textContent = soundEnabled ? 'Sonido ON' : 'Silencio';
  if (soundEnabled) playKawaiiChime();
});

// Inicializar reloj al cargar la página
updateDisplay();