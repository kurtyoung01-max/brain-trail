/* =========================================================
   Girlfriend Prize Wheel — app logic
   Vanilla JS, no build step. Everything lives in this file:
   prize data, wheel rendering, throw physics, monthly lock,
   confetti, sound hooks, and the hidden admin/test panel.
   ========================================================= */

/* ---------------------------------------------------------
   1. PRIZE DATA
   Edit this array to change what's on the wheel. `short` is
   the label drawn on the wheel slice (keep it brief), `name`
   is the full prize shown on the ticket, `line` is the funny
   fine-print under the prize name.
   --------------------------------------------------------- */
const PRIZES = [
  { id: "fish-movie", name: "Home Date Night with Fish & a Movie", short: "Fish & Movie Night", color: "#ffd3e0", line: "The fish will judge our movie choice. He always does." },
  { id: "dinner-movie-out", name: "Dinner and a Movie (Away From Home)", short: "Dinner & Movie", color: "#c9e4ff", line: "Popcorn tax may apply." },
  { id: "picnic-surprise", name: "Picnic at a Surprise Location", short: "Surprise Picnic", color: "#d9f2d0", line: "Weather, ducks, and snack quality not guaranteed." },
  { id: "surprise-present", name: "Surprise Present", short: "Surprise Gift", color: "#ffe7b3", line: "No refunds, no receipts, just vibes." },
  { id: "night-away", name: "A Night Away", short: "Night Away", color: "#e5d4ff", line: "Pack light. Bring snacks. Leave the to-do list." },
  { id: "massages", name: "3 Free Massages", short: "3 Massages", color: "#ffd3e0", line: "Terms and conditions: I may complain, but I will still do it." },
  { id: "breakfast-bed", name: "Breakfast in Bed", short: "Breakfast in Bed", color: "#c9e4ff", line: "Crumbs in the sheets included at no extra charge." },
  { id: "coffee-walk", name: "Coffee Walk Date", short: "Coffee Walk", color: "#d9f2d0", line: "Caffeine and cuteness — a dangerous combo." },
  { id: "no-phone-dinner", name: "No-Phone Dinner Night", short: "No-Phone Dinner", color: "#ffe7b3", line: "Withdrawal symptoms may include eye contact." },
  { id: "you-pick-movie", name: "You Pick the Movie, No Complaints", short: "You Pick Movie", color: "#e5d4ff", line: "Even if it's that one. Yes, that one." },
  { id: "cocktail-night", name: "Homemade Cocktail Night", short: "Cocktail Night", color: "#ffd3e0", line: "Bartender has questionable but enthusiastic skills." },
  { id: "beach-sunset", name: "Beach Sunset Date", short: "Beach Sunset", color: "#c9e4ff", line: "Sand in weird places, memories in good ones." },
  { id: "lazy-sunday", name: "Lazy Sunday Adventure", short: "Lazy Sunday", color: "#d9f2d0", line: "An adventure that mostly happens on the couch." },
  { id: "blanket-fort", name: "Takeaway & Blanket Fort Night", short: "Blanket Fort", color: "#ffe7b3", line: "Structural integrity of fort not guaranteed past 9pm." },
  { id: "mystery-trip", name: "Mystery Day Trip", short: "Mystery Trip", color: "#e5d4ff", line: "Destination classified. Snacks are not." },
  { id: "dessert-run", name: "Fancy Dessert Run", short: "Fancy Dessert", color: "#ffd3e0", line: "Calories do not count on prize wheel days." },
  { id: "chore-free-day", name: "One Full Chore-Free Day", short: "Chore-Free Day", color: "#c9e4ff", line: "I will do the dishes. Eventually. Today though? No." },
  { id: "homemade-dinner", name: "Homemade Dinner Cooked For You", short: "Homemade Dinner", color: "#d9f2d0", line: "Smoke alarm cameo not included, hopefully." },
  { id: "spa-home", name: "Spa Night at Home", short: "Home Spa Night", color: "#ffe7b3", line: "Face masks, candles, and me pretending to know what I'm doing." },
  { id: "yes-day", name: "One “Yes Day” (Within Reason)", short: "Yes Day", color: "#e5d4ff", line: "“Within reason” is doing a lot of work in that sentence." },
  { id: "handwritten-letter", name: "Cute Handwritten Letter", short: "Handwritten Letter", color: "#ffd3e0", line: "My handwriting is a crime, but my heart's in the right place." },
  { id: "surprise-flowers", name: "Surprise Flowers", short: "Surprise Flowers", color: "#c9e4ff", line: "No occasion required. That's the whole point." },
  { id: "weekend-brunch", name: "Weekend Walk & Brunch", short: "Walk & Brunch", color: "#d9f2d0", line: "Steps earned, avocado toast deserved." },
  { id: "stargazing", name: "Stargazing Date", short: "Stargazing", color: "#ffe7b3", line: "I will pretend to know constellations. Just go with it." },
  { id: "board-game", name: "Board Game & Snacks Night", short: "Board Games", color: "#e5d4ff", line: "Competitive spirit not included. Just kidding, it absolutely is." },
];

/* ---------------------------------------------------------
   2. STORAGE KEYS + STATE
   --------------------------------------------------------- */
const KEYS = {
  lastSpinDate: "gpw_lastSpinDate",
  lastPrize: "gpw_lastPrize",
  testMode: "gpw_testMode",
  history: "gpw_history",
};

const ADMIN_PASSWORD = "Jukian84!";
const SPIN_DURATION_MS = 4600;

const state = {
  isDragging: false,
  isFlying: false,
  isSpinning: false,
  currentRotation: 0,
  pendingTargetIndex: 0,
  originX: 0,
  originY: 0,
  titleTapCount: 0,
  titleTapTimer: null,
  audioCtx: null,
};

/* ---------------------------------------------------------
   3. DOM REFS (filled in on init)
   --------------------------------------------------------- */
let dom = {};

function cacheDom() {
  dom = {
    appTitle: document.getElementById("appTitle"),
    wheelStage: document.getElementById("wheelStage"),
    wheelCanvas: document.getElementById("wheelCanvas"),
    throwZone: document.getElementById("throwZone"),
    throwHint: document.getElementById("throwHint"),
    character: document.getElementById("character"),
    lockedPanel: document.getElementById("lockedPanel"),
    lockedPrizeName: document.getElementById("lockedPrizeName"),
    lockedNextDate: document.getElementById("lockedNextDate"),
    ticketOverlay: document.getElementById("ticketOverlay"),
    ticketPrizeName: document.getElementById("ticketPrizeName"),
    ticketFunnyLine: document.getElementById("ticketFunnyLine"),
    claimBtn: document.getElementById("claimBtn"),
    historyBtn: document.getElementById("historyBtn"),
    historyOverlay: document.getElementById("historyOverlay"),
    historyList: document.getElementById("historyList"),
    historyEmpty: document.getElementById("historyEmpty"),
    closeHistoryBtn: document.getElementById("closeHistoryBtn"),
    adminOverlay: document.getElementById("adminOverlay"),
    adminPasswordInput: document.getElementById("adminPasswordInput"),
    adminSubmitBtn: document.getElementById("adminSubmitBtn"),
    adminError: document.getElementById("adminError"),
    closeAdminBtn: document.getElementById("closeAdminBtn"),
    testPanel: document.getElementById("testPanel"),
    resetSpinBtn: document.getElementById("resetSpinBtn"),
    forceSpinBtn: document.getElementById("forceSpinBtn"),
    exitTestBtn: document.getElementById("exitTestBtn"),
    confettiCanvas: document.getElementById("confettiCanvas"),
  };
}

/* ---------------------------------------------------------
   4. WHEEL RENDERING
   --------------------------------------------------------- */
function drawWheel() {
  const canvas = dom.wheelCanvas;
  const ctx = canvas.getContext("2d");
  const size = canvas.width;
  const cx = size / 2;
  const cy = size / 2;
  const radius = size / 2 - 6;
  const sliceAngle = (Math.PI * 2) / PRIZES.length;

  ctx.clearRect(0, 0, size, size);

  PRIZES.forEach((prize, i) => {
    const start = -Math.PI / 2 + i * sliceAngle;
    const end = start + sliceAngle;

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius, start, end);
    ctx.closePath();
    ctx.fillStyle = prize.color;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#ffffff";
    ctx.stroke();

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(start + sliceAngle / 2);
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#3a2b3d";
    ctx.font = "700 19px Quicksand, sans-serif";
    ctx.fillText(prize.short, radius - 16, 6);
    ctx.restore();
  });
}

/* Rotate the wheel (via CSS transform) so it lands on `targetIndex`. */
function spinToIndex(targetIndex) {
  const sliceAngle = 360 / PRIZES.length;
  const middleAngle = targetIndex * sliceAngle + sliceAngle / 2;
  const targetMod = (360 - middleAngle + 360) % 360;
  const currentMod = ((state.currentRotation % 360) + 360) % 360;
  const delta = (targetMod - currentMod + 360) % 360;

  const extraSpins = 6 + Math.floor(Math.random() * 3); // 6-8 extra full turns
  const jitterMax = Math.max(2, sliceAngle / 2 - 3);
  const jitter = (Math.random() * 2 - 1) * jitterMax;

  state.currentRotation += extraSpins * 360 + delta + jitter;
  state.pendingTargetIndex = targetIndex;

  dom.wheelCanvas.style.transition = `transform ${SPIN_DURATION_MS}ms cubic-bezier(0.12, 0.67, 0.14, 1)`;
  requestAnimationFrame(() => {
    dom.wheelCanvas.style.transform = `rotate(${state.currentRotation}deg)`;
  });
}

/* ---------------------------------------------------------
   5. SOUND HOOKS (Web Audio, fails silently if blocked)
   --------------------------------------------------------- */
function ensureAudioCtx() {
  if (state.audioCtx) return state.audioCtx;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    state.audioCtx = new Ctx();
  } catch (e) {
    state.audioCtx = null;
  }
  return state.audioCtx;
}

function playTone(freq, duration, delay = 0, type = "sine") {
  const ctx = state.audioCtx;
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    const startAt = ctx.currentTime + delay;
    gain.gain.setValueAtTime(0.0001, startAt);
    gain.gain.exponentialRampToValueAtTime(0.18, startAt + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start(startAt);
    osc.stop(startAt + duration + 0.05);
  } catch (e) {
    /* audio unavailable — app stays fully usable without it */
  }
}

function playHitSound() {
  playTone(440, 0.12, 0, "triangle");
}

function playMissSound() {
  playTone(180, 0.25, 0, "sawtooth");
}

function playWinChime() {
  playTone(523.25, 0.18, 0);
  playTone(659.25, 0.18, 0.12);
  playTone(783.99, 0.3, 0.24);
}

/* ---------------------------------------------------------
   6. HAPTICS
   --------------------------------------------------------- */
function vibrate(pattern) {
  if (navigator.vibrate) {
    try {
      navigator.vibrate(pattern);
    } catch (e) {
      /* ignore unsupported devices */
    }
  }
}

/* ---------------------------------------------------------
   7. CONFETTI
   --------------------------------------------------------- */
let confettiParticles = [];
let confettiRunning = false;

function resizeConfetti() {
  dom.confettiCanvas.width = window.innerWidth;
  dom.confettiCanvas.height = window.innerHeight;
}

function launchConfetti() {
  const colors = ["#ff6fa5", "#ffd3e0", "#c9e4ff", "#d9f2d0", "#ffe7b3", "#e5d4ff"];
  const count = 90;
  confettiParticles = Array.from({ length: count }, () => ({
    x: window.innerWidth / 2 + (Math.random() * 200 - 100),
    y: window.innerHeight * 0.35,
    vx: Math.random() * 8 - 4,
    vy: Math.random() * -8 - 4,
    size: Math.random() * 8 + 4,
    color: colors[Math.floor(Math.random() * colors.length)],
    rotation: Math.random() * 360,
    spin: Math.random() * 12 - 6,
    shape: Math.random() > 0.5 ? "rect" : "heart",
    life: 0,
  }));

  if (!confettiRunning) {
    confettiRunning = true;
    requestAnimationFrame(runConfetti);
  }
}

function runConfetti() {
  const ctx = dom.confettiCanvas.getContext("2d");
  ctx.clearRect(0, 0, dom.confettiCanvas.width, dom.confettiCanvas.height);

  let anyAlive = false;
  const gravity = 0.28;

  confettiParticles.forEach((p) => {
    p.life += 1;
    if (p.life > 220) return;
    anyAlive = true;
    p.vy += gravity;
    p.x += p.vx;
    p.y += p.vy;
    p.rotation += p.spin;

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate((p.rotation * Math.PI) / 180);
    ctx.fillStyle = p.color;
    if (p.shape === "rect") {
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
    } else {
      ctx.font = `${p.size + 6}px serif`;
      ctx.fillText("♥", -p.size / 2, p.size / 2);
    }
    ctx.restore();
  });

  if (anyAlive) {
    requestAnimationFrame(runConfetti);
  } else {
    confettiRunning = false;
    ctx.clearRect(0, 0, dom.confettiCanvas.width, dom.confettiCanvas.height);
  }
}

/* ---------------------------------------------------------
   8. MONTHLY LOCK
   --------------------------------------------------------- */
function getLastSpinDate() {
  const raw = localStorage.getItem(KEYS.lastSpinDate);
  return raw ? new Date(raw) : null;
}

function isSameMonth(a, b) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

function getTestMode() {
  return localStorage.getItem(KEYS.testMode) === "true";
}

function setTestMode(value) {
  localStorage.setItem(KEYS.testMode, value ? "true" : "false");
}

function isSpinLocked() {
  if (getTestMode()) return false;
  const last = getLastSpinDate();
  if (!last) return false;
  return isSameMonth(last, new Date());
}

function nextAvailableDate() {
  const last = getLastSpinDate() || new Date();
  return new Date(last.getFullYear(), last.getMonth() + 1, 1);
}

function formatDate(d) {
  return d.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
}

function getHistory() {
  try {
    return JSON.parse(localStorage.getItem(KEYS.history)) || [];
  } catch (e) {
    return [];
  }
}

function recordSpin(prize) {
  const now = new Date();
  localStorage.setItem(KEYS.lastSpinDate, now.toISOString());
  localStorage.setItem(KEYS.lastPrize, JSON.stringify({ name: prize.name, date: now.toISOString() }));

  const history = getHistory();
  history.unshift({ name: prize.name, line: prize.line, date: now.toISOString() });
  localStorage.setItem(KEYS.history, JSON.stringify(history.slice(0, 50)));
}

function refreshLockUI() {
  const locked = isSpinLocked();

  dom.lockedPanel.classList.toggle("hidden", !locked);
  dom.throwHint.classList.toggle("hidden", locked);
  dom.character.style.opacity = locked ? "0.35" : "1";
  dom.character.style.pointerEvents = locked ? "none" : "auto";

  if (locked) {
    const raw = localStorage.getItem(KEYS.lastPrize);
    if (raw) {
      try {
        dom.lockedPrizeName.textContent = JSON.parse(raw).name;
      } catch (e) {
        dom.lockedPrizeName.textContent = "—";
      }
    }
    dom.lockedNextDate.textContent = formatDate(nextAvailableDate());
  }
}

/* ---------------------------------------------------------
   9. HISTORY OVERLAY
   --------------------------------------------------------- */
function renderHistory() {
  const history = getHistory();
  dom.historyList.innerHTML = "";
  dom.historyEmpty.classList.toggle("hidden", history.length > 0);

  history.forEach((entry) => {
    const li = document.createElement("li");
    const date = new Date(entry.date);
    li.innerHTML = `<span class="history-date">${formatDate(date)}</span>${entry.name}`;
    dom.historyList.appendChild(li);
  });
}

/* ---------------------------------------------------------
   10. TICKET REVEAL
   --------------------------------------------------------- */
function revealPrize(prize) {
  state.isSpinning = false;
  recordSpin(prize);

  dom.ticketPrizeName.textContent = prize.name;
  dom.ticketFunnyLine.textContent = prize.line;
  dom.claimBtn.textContent = "Claim Ticket 💌";
  dom.claimBtn.classList.remove("claimed");
  dom.ticketOverlay.classList.remove("hidden");

  launchConfetti();
  vibrate([0, 40, 60, 40]);
  playWinChime();
  refreshLockUI();
}

function closeTicket() {
  dom.ticketOverlay.classList.add("hidden");
}

/* ---------------------------------------------------------
   11. CHARACTER DRAG + THROW PHYSICS
   --------------------------------------------------------- */
const THROW_MIN_SPEED = 0.35; // px/ms, below this it's just a weak nudge
const GRAVITY = 0.0009; // px/ms^2
const FRICTION = 0.999;
const HIT_PADDING = 14;
const FLIGHT_TIMEOUT_MS = 3000;

let dragHistory = [];
let dragOffset = { x: 0, y: 0 };
let flightRafId = null;

function layoutCharacter() {
  const zoneRect = dom.throwZone.getBoundingClientRect();
  const half = dom.character.offsetWidth / 2;
  state.originX = zoneRect.left + zoneRect.width / 2;
  state.originY = zoneRect.bottom - half - 26;
  setCharacterPos(state.originX, state.originY);
}

function setCharacterPos(cx, cy) {
  const half = dom.character.offsetWidth / 2;
  dom.character.style.left = `${cx - half}px`;
  dom.character.style.top = `${cy - half}px`;
}

function getWheelCircle() {
  const rect = dom.wheelStage.getBoundingClientRect();
  return { cx: rect.left + rect.width / 2, cy: rect.top + rect.height / 2, r: rect.width / 2 };
}

function bindCharacterEvents() {
  dom.character.addEventListener("pointerdown", onPointerDown);
  dom.character.addEventListener("pointermove", onPointerMove);
  dom.character.addEventListener("pointerup", onPointerUp);
  dom.character.addEventListener("pointercancel", onPointerUp);
}

function onPointerDown(e) {
  if (isSpinLocked() || state.isFlying || state.isSpinning) return;
  ensureAudioCtx();
  state.isDragging = true;
  dom.character.setPointerCapture(e.pointerId);
  dom.character.classList.add("dragging");
  dragOffset = { x: e.clientX, y: e.clientY };
  dragHistory = [{ x: e.clientX, y: e.clientY, t: performance.now() }];
}

function onPointerMove(e) {
  if (!state.isDragging) return;
  const dx = e.clientX - dragOffset.x;
  const dy = e.clientY - dragOffset.y;
  setCharacterPos(state.originX + dx, state.originY + dy);

  dragHistory.push({ x: e.clientX, y: e.clientY, t: performance.now() });
  if (dragHistory.length > 6) dragHistory.shift();
}

function onPointerUp(e) {
  if (!state.isDragging) return;
  state.isDragging = false;
  dom.character.classList.remove("dragging");

  const now = performance.now();
  const recent = dragHistory.filter((p) => now - p.t < 120);
  const first = recent[0] || dragHistory[0];
  const last = dragHistory[dragHistory.length - 1];
  const dt = Math.max(last.t - first.t, 16);
  const vx = ((last.x - first.x) / dt) * 14;
  const vy = ((last.y - first.y) / dt) * 14;
  const speed = Math.hypot(vx, vy);

  const startPos = {
    x: parseFloat(dom.character.style.left) + dom.character.offsetWidth / 2,
    y: parseFloat(dom.character.style.top) + dom.character.offsetHeight / 2,
  };

  if (speed < THROW_MIN_SPEED) {
    animateReturnToOrigin();
    return;
  }

  startFlight(startPos.x, startPos.y, vx, vy);
}

function startFlight(x, y, vx, vy) {
  state.isFlying = true;
  dom.character.classList.add("flying");
  const startTime = performance.now();
  let lastTime = startTime;

  function step(now) {
    const dt = now - lastTime;
    lastTime = now;

    vy += GRAVITY * dt;
    vx *= FRICTION;
    x += vx * (dt / 16.7);
    y += vy * (dt / 16.7);
    setCharacterPos(x, y);

    const wheel = getWheelCircle();
    const dist = Math.hypot(x - wheel.cx, y - wheel.cy);

    if (dist <= wheel.r + HIT_PADDING) {
      onHit();
      return;
    }

    const offscreen = x < -80 || x > window.innerWidth + 80 || y < -80;
    const fellPast = y > wheel.cy + wheel.r + 260 && vy > 0;
    const timedOut = now - startTime > FLIGHT_TIMEOUT_MS;

    if (offscreen || fellPast || timedOut) {
      onMiss();
      return;
    }

    flightRafId = requestAnimationFrame(step);
  }

  flightRafId = requestAnimationFrame(step);
}

function onHit() {
  state.isFlying = false;
  if (flightRafId) cancelAnimationFrame(flightRafId);
  dom.character.classList.remove("flying");
  dom.character.classList.add("hit");
  vibrate(40);
  playHitSound();

  if (!state.isSpinning && !isSpinLocked()) {
    state.isSpinning = true;
    const targetIndex = Math.floor(Math.random() * PRIZES.length);
    spinToIndex(targetIndex);
  }

  setTimeout(() => {
    dom.character.classList.remove("hit");
    animateReturnToOrigin();
  }, 550);
}

function onMiss() {
  state.isFlying = false;
  if (flightRafId) cancelAnimationFrame(flightRafId);
  dom.character.classList.remove("flying");
  dom.character.classList.add("miss");
  vibrate(15);
  playMissSound();

  setTimeout(() => {
    dom.character.classList.remove("miss");
    animateReturnToOrigin();
  }, 650);
}

function animateReturnToOrigin() {
  dom.character.classList.add("resetting");
  setCharacterPos(state.originX, state.originY);
  setTimeout(() => dom.character.classList.remove("resetting"), 520);
}

/* ---------------------------------------------------------
   12. WHEEL SPIN COMPLETION -> REVEAL
   --------------------------------------------------------- */
function bindWheelTransitionEnd() {
  dom.wheelCanvas.addEventListener("transitionend", (e) => {
    if (e.propertyName !== "transform") return;
    if (!state.isSpinning) return;
    revealPrize(PRIZES[state.pendingTargetIndex]);
  });
}

/* ---------------------------------------------------------
   13. ADMIN / TEST MODE
   --------------------------------------------------------- */
function bindAdminGesture() {
  dom.appTitle.addEventListener("click", () => {
    state.titleTapCount += 1;
    clearTimeout(state.titleTapTimer);
    state.titleTapTimer = setTimeout(() => {
      state.titleTapCount = 0;
    }, 2500);

    if (state.titleTapCount >= 5) {
      state.titleTapCount = 0;
      if (getTestMode()) {
        showTestPanel();
      } else {
        openAdminOverlay();
      }
    }
  });
}

function openAdminOverlay() {
  dom.adminOverlay.classList.remove("hidden");
  dom.adminError.classList.add("hidden");
  dom.adminPasswordInput.value = "";
  dom.adminPasswordInput.focus();
}

function closeAdminOverlay() {
  dom.adminOverlay.classList.add("hidden");
}

function submitAdminPassword() {
  if (dom.adminPasswordInput.value === ADMIN_PASSWORD) {
    setTestMode(true);
    closeAdminOverlay();
    showTestPanel();
    refreshLockUI();
  } else {
    dom.adminError.classList.remove("hidden");
  }
}

function showTestPanel() {
  dom.testPanel.classList.remove("hidden");
}

function hideTestPanel() {
  dom.testPanel.classList.add("hidden");
}

function bindTestPanel() {
  dom.resetSpinBtn.addEventListener("click", () => {
    localStorage.removeItem(KEYS.lastSpinDate);
    localStorage.removeItem(KEYS.lastPrize);
    refreshLockUI();
  });

  dom.forceSpinBtn.addEventListener("click", () => {
    const last = getLastSpinDate();
    if (last) {
      const forced = new Date(last);
      forced.setMonth(forced.getMonth() - 1);
      localStorage.setItem(KEYS.lastSpinDate, forced.toISOString());
    }
    refreshLockUI();
  });

  dom.exitTestBtn.addEventListener("click", () => {
    setTestMode(false);
    hideTestPanel();
    refreshLockUI();
  });
}

/* ---------------------------------------------------------
   14. GENERAL UI BINDINGS
   --------------------------------------------------------- */
function bindUIEvents() {
  dom.claimBtn.addEventListener("click", () => {
    dom.claimBtn.textContent = "Claimed! ✓";
    dom.claimBtn.classList.add("claimed");
    setTimeout(closeTicket, 700);
  });

  dom.historyBtn.addEventListener("click", () => {
    renderHistory();
    dom.historyOverlay.classList.remove("hidden");
  });

  dom.closeHistoryBtn.addEventListener("click", () => {
    dom.historyOverlay.classList.add("hidden");
  });

  dom.adminSubmitBtn.addEventListener("click", submitAdminPassword);
  dom.adminPasswordInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") submitAdminPassword();
  });
  dom.closeAdminBtn.addEventListener("click", closeAdminOverlay);

  bindTestPanel();
}

/* ---------------------------------------------------------
   15. SERVICE WORKER (PWA, best-effort)
   --------------------------------------------------------- */
function registerServiceWorker() {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").catch(() => {
      /* offline support is a bonus, app still works without it */
    });
  }
}

/* ---------------------------------------------------------
   16. INIT
   --------------------------------------------------------- */
function init() {
  cacheDom();
  drawWheel();
  layoutCharacter();
  resizeConfetti();
  bindCharacterEvents();
  bindWheelTransitionEnd();
  bindAdminGesture();
  bindUIEvents();
  refreshLockUI();

  if (getTestMode()) showTestPanel();

  window.addEventListener("resize", () => {
    drawWheel();
    layoutCharacter();
    resizeConfetti();
  });

  registerServiceWorker();
}

document.addEventListener("DOMContentLoaded", init);
