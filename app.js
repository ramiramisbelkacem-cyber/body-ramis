/* ============================================================
   BODY RAMIS — Daily Body System (Offline-First SPA)
   Zero dependencies · LocalStorage persistence · Web Audio API
   ============================================================ */
(() => {
  "use strict";

  const STORAGE_KEY = "body_ramis_state_v1";
  const PHOTO_MAX_DIM = 820;
  const PHOTO_QUALITY = 0.72;
  const RING_CIRC_POSTURE = 2 * Math.PI * 96; // 603.19
  const RING_CIRC_MACRO = 2 * Math.PI * 54;   // 339.29

  /* ---------------- Static Domain Data ---------------- */
  const POSTURE_WEEKS = [
    {
      week: 1,
      title: "Foundation",
      desc: "Smooth control and neutral lower back. Light wall contact, zero wrist or right-hand loading.",
      workSec: 35,
      restSec: 30,
      exercises: [
        { id: "wall_slides", name: "Wall Slides", sets: 2, reps: "8–10 reps", cue: "Back & ribs flat against the wall. Slide forearms up gently without shrugging or arching lower back." },
        { id: "glute_bridges", name: "Glute Bridges", sets: 2, reps: "10 reps", cue: "Tuck pelvis slightly first (posterior tilt). Squeeze glutes to neutral hip line — never arch the lower back." },
        { id: "dead_bugs", name: "Dead Bugs", sets: 2, reps: "6 / side", cue: "Press lower back gently into the floor. Extend opposite leg slowly; keep right hand relaxed and neutral." }
      ]
    },
    {
      week: 2,
      title: "Control",
      desc: "Same safe movement patterns with slightly longer time under tension and calmer breathing.",
      workSec: 40,
      restSec: 30,
      exercises: [
        { id: "wall_slides", name: "Wall Slides", sets: 2, reps: "10–12 reps", cue: "Exhale as forearms glide upward. Keep head stacked directly above wide shoulders, chin gently tucked." },
        { id: "glute_bridges", name: "Glute Bridges", sets: 2, reps: "12 reps", cue: "Pause 1 second at the top with glutes squeezed and ribs down. Lower slowly over 2 seconds." },
        { id: "dead_bugs", name: "Dead Bugs", sets: 2, reps: "8 / side", cue: "Exhale firmly as you reach out so your lower back never lifts off the floor." }
      ]
    },
    {
      week: 3,
      title: "Volume",
      desc: "Stepping up to 3 sets per movement — around 10 solid minutes of daily alignment.",
      workSec: 40,
      restSec: 30,
      exercises: [
        { id: "wall_slides", name: "Wall Slides", sets: 3, reps: "8–10 reps", cue: "Keep elbows close to the wall as far as pain-free. Zero lumbar arch as arms rise." },
        { id: "glute_bridges", name: "Glute Bridges", sets: 3, reps: "10 reps", cue: "Drive through heels, knees aligned with hips. Feel glutes and hamstrings — not your lower back." },
        { id: "dead_bugs", name: "Dead Bugs", sets: 3, reps: "6 / side", cue: "Slow 3-second lowering phase. If your back arches, reduce leg range slightly." }
      ]
    },
    {
      week: 4,
      title: "Alignment",
      desc: "Shorter rest and cleaner pelvic positioning to carry upright posture into BAC study sessions.",
      workSec: 45,
      restSec: 25,
      exercises: [
        { id: "wall_slides", name: "Wall Slides", sets: 3, reps: "10 reps", cue: "Hold top reach for 1 second with shoulder blades gliding up and ribs softly down." },
        { id: "glute_bridges", name: "Glute Bridges", sets: 3, reps: "12 reps", cue: "Hold 2 seconds at top. Notice pelvis tilting under cleanly without tension in the low back." },
        { id: "dead_bugs", name: "Dead Bugs", sets: 3, reps: "8 / side", cue: "Steady diaphragmatic breaths. Arms stay relaxed — core handles 100% of the work." }
      ]
    },
    {
      week: 5,
      title: "Stability",
      desc: "Adding intentional 2-second isometric holds for deep core & hip endurance.",
      workSec: 45,
      restSec: 25,
      exercises: [
        { id: "wall_slides", name: "Wall Slides", sets: 3, reps: "10 reps · 2s hold", cue: "Pause 2 seconds at peak comfortable height while keeping neck relaxed and chin tucked." },
        { id: "glute_bridges", name: "Glute Bridges", sets: 3, reps: "12 reps · 2s hold", cue: "2-second top squeeze per rep. Keep weight evenly distributed across both heels." },
        { id: "dead_bugs", name: "Dead Bugs", sets: 3, reps: "8 / side · 2s hold", cue: "Hold extended position for 2 seconds with lower back glued to the mat." }
      ]
    },
    {
      week: 6,
      title: "Endurance",
      desc: "Higher rep capacity with crisp breathing — building fatigue-proof posture while sitting.",
      workSec: 50,
      restSec: 25,
      exercises: [
        { id: "wall_slides", name: "Wall Slides", sets: 3, reps: "12 reps", cue: "Maintain wide-shoulder opening with calm scapular control from rep 1 through 12." },
        { id: "glute_bridges", name: "Glute Bridges", sets: 3, reps: "14 reps", cue: "Smooth rhythmic tempo — tuck, squeeze, lower with full control." },
        { id: "dead_bugs", name: "Dead Bugs", sets: 3, reps: "10 / side", cue: "Focus on pelvic stillness: nothing twists or rocks side to side." }
      ]
    },
    {
      week: 7,
      title: "Control+",
      desc: "3-second holds and trimmed 20-second rests for deeper spinal & hip ownership.",
      workSec: 50,
      restSec: 20,
      exercises: [
        { id: "wall_slides", name: "Wall Slides", sets: 3, reps: "12 reps · 3s hold", cue: "Three calm seconds at top reach. Exhale fully to drop flared ribs down." },
        { id: "glute_bridges", name: "Glute Bridges", sets: 3, reps: "12 reps · 3s hold", cue: "Three-second glute lock at neutral hip extension. Zero low-back pinching." },
        { id: "dead_bugs", name: "Dead Bugs", sets: 3, reps: "10 / side · 3s hold", cue: "Slowly hover heel inches above floor while low back stays anchored." }
      ]
    },
    {
      week: 8,
      title: "BAC Ready",
      desc: "Full 4-set mastery cadence. Built to protect your back and wide-shouldered frame through exams.",
      workSec: 45,
      restSec: 20,
      exercises: [
        { id: "wall_slides", name: "Wall Slides", sets: 4, reps: "10 reps slow", cue: "3s up, 2s hold, 3s down. Effortless vertical stacking from pelvis to crown." },
        { id: "glute_bridges", name: "Glute Bridges", sets: 4, reps: "12 reps slow", cue: "Deliberate posterior tilt initiation every single rep. Strong glutes, calm spine." },
        { id: "dead_bugs", name: "Dead Bugs", sets: 4, reps: "8 / side slow", cue: "Total anti-extension control. Right hand completely neutral and unloaded." }
      ]
    }
  ];

  const DEFAULT_QUICK_MEALS = [
    { id: "qm_eggs", name: "3 Eggs + Khobz", kcal: 390, protein: 23 },
    { id: "qm_chicken_rice", name: "Chicken & Rice", kcal: 560, protein: 46 },
    { id: "qm_tuna", name: "Tuna Sandwich", kcal: 420, protein: 32 },
    { id: "qm_sardines", name: "Sardines & Potato", kcal: 460, protein: 30 },
    { id: "qm_lentils", name: "Lentils + 2 Eggs", kcal: 490, protein: 28 },
    { id: "qm_yogurt", name: "Yogurt / Raib + Oats", kcal: 320, protein: 16 },
    { id: "qm_peanuts", name: "Peanuts (half bag)", kcal: 210, protein: 9 },
    { id: "qm_shake", name: "Protein Shake + Milk", kcal: 260, protein: 32 }
  ];

  const DIET_RULES = [
    { id: "protein_anchor", label: "Protein anchor each meal" },
    { id: "planned_snack", label: "One planned snack" },
    { id: "soda_water", label: "Soda → Water" },
    { id: "peanuts_half", label: "Peanuts: half bag max" }
  ];

  const PRAYER_ITEMS = [
    { id: "arrive_phone", title: "Phone down on arrival", sub: "Break the scroll habit immediately" },
    { id: "wudu", title: "Make wudu", sub: "Reset mind and body" },
    { id: "pray", title: "Pray first (on time)", sub: "Anchor before study or food" },
    { id: "change_water", title: "Change clothes & drink water", sub: "1 full glass after prayer" }
  ];

  const SLEEP_ITEMS = [
    { id: "study_closed", title: "Close BAC books & notes", sub: "Stop mentally looping at 20:15" },
    { id: "phone_away", title: "Screens dimmed / phone away", sub: "Charge out of arm's reach" },
    { id: "room_ready", title: "Room cool, dark & quiet", sub: "Support deep recovery" }
  ];

  /* ---------------- Local Date Helpers ---------------- */
  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function dateKeyFromDate(d) {
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  }

  function todayKey() {
    return dateKeyFromDate(new Date());
  }

  function parseDateKey(key) {
    const [y, m, d] = key.split("-").map(Number);
    return new Date(y, m - 1, d);
  }

  function addDays(key, delta) {
    const d = parseDateKey(key);
    d.setDate(d.getDate() + delta);
    return dateKeyFromDate(d);
  }

  function diffDays(startKey, endKey) {
    const a = parseDateKey(startKey);
    const b = parseDateKey(endKey);
    a.setHours(0, 0, 0, 0);
    b.setHours(0, 0, 0, 0);
    return Math.round((b - a) / 86400000);
  }

  function formatClock(sec) {
    const s = Math.max(0, Math.ceil(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${pad2(m)}:${pad2(r)}`;
  }

  function formatShortDate(key) {
    const d = parseDateKey(key);
    return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  }

  function formatMonthTitle(year, monthIdx) {
    const d = new Date(year, monthIdx, 1);
    return d.toLocaleDateString(undefined, { month: "short", year: "numeric" });
  }

  function formatLongMonth(monthKey) {
    const [y, m] = monthKey.split("-").map(Number);
    return new Date(y, m - 1, 1).toLocaleDateString(undefined, { month: "long", year: "numeric" });
  }

  function nowHM() {
    const n = new Date();
    return `${pad2(n.getHours())}:${pad2(n.getMinutes())}`;
  }

  function minutesNow() {
    const n = new Date();
    return n.getHours() * 60 + n.getMinutes();
  }

  function uid(prefix = "id") {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  /* ---------------- Default State ---------------- */
  function emptyDay() {
    return {
      energy: null,
      postureDone: false,
      postureWeek: null,
      studyResets: 0,
      walkDone: false,
      walkMin: 0,
      boxingDone: false,
      boxingRounds: 0,
      doses: {
        morning: { taken: false, time: null },
        evening: { taken: false, time: null }
      },
      prayer: {},
      sleepItems: {},
      sleepProtected: false,
      meals: [],
      water: 0,
      rules: {}
    };
  }

  function defaultState() {
    return {
      version: 1,
      settings: {
        startDate: todayKey(),
        weekOverride: "auto",
        soundEnabled: true,
        autoAdvance: true,
        kcalMin: 2100,
        kcalMax: 2300,
        proteinTarget: 140,
        waterTarget: 10,
        doseAmLabel: "Morning dose",
        dosePmLabel: "Evening dose",
        baselineWeight: 77.0,
        installDismissed: false,
        notifsEnabled: false,
        voiceEnabled: true
      },
      trainer: {
        lastPain: {}, // { wall_slides: 0..3, glute_bridges: 0..3, dead_bugs: 0..3 }
        history: []
      },
      quickMeals: DEFAULT_QUICK_MEALS.map((m) => ({ ...m })),
      days: {},
      weights: [], // { id, date, kg }
      photos: []   // { id, date, angle, dataUrl }
    };
  }

  let state = loadState();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      const base = defaultState();
      return {
        ...base,
        ...parsed,
        settings: { ...base.settings, ...(parsed.settings || {}) },
        trainer: {
          lastPain: { ...(parsed.trainer?.lastPain || {}) },
          history: Array.isArray(parsed.trainer?.history) ? parsed.trainer.history : []
        },
        quickMeals: Array.isArray(parsed.quickMeals) && parsed.quickMeals.length ? parsed.quickMeals : base.quickMeals,
        days: parsed.days && typeof parsed.days === "object" ? parsed.days : {},
        weights: Array.isArray(parsed.weights) ? parsed.weights : [],
        photos: Array.isArray(parsed.photos) ? parsed.photos : []
      };
    } catch (err) {
      console.warn("Failed to load state:", err);
      return defaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (err) {
      console.error("Storage save failed:", err);
      showToast("Storage full — remove old photos or export backup.");
      return false;
    }
  }

  function getDay(key = todayKey(), create = false) {
    if (!state.days[key]) {
      if (!create) return emptyDay();
      state.days[key] = emptyDay();
    }
    const d = state.days[key];
    if (!d.doses) d.doses = { morning: { taken: false, time: null }, evening: { taken: false, time: null } };
    if (!d.doses.morning) d.doses.morning = { taken: false, time: null };
    if (!d.doses.evening) d.doses.evening = { taken: false, time: null };
    if (!d.prayer) d.prayer = {};
    if (!d.sleepItems) d.sleepItems = {};
    if (!d.rules) d.rules = {};
    if (!Array.isArray(d.meals)) d.meals = [];
    return d;
  }

  function getStorageMB() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || "";
      const bytes = new Blob([raw]).size;
      return (bytes / (1024 * 1024)).toFixed(2);
    } catch {
      return "0.00";
    }
  }

  /* ---------------- Audio Engine (Web Audio API) ---------------- */
  let audioCtx = null;

  function ensureAudio() {
    if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, duration = 0.12, type = "sine", volume = 0.16, delay = 0) {
    if (!state.settings.soundEnabled) return;
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  function soundTick() {
    playTone(620, 0.07, "triangle", 0.12);
  }

  function soundBeep() {
    playTone(880, 0.14, "sine", 0.18, 0);
    playTone(1046, 0.18, "sine", 0.15, 0.14);
  }

  function soundRestEnd() {
    playTone(740, 0.12, "triangle", 0.16, 0);
    playTone(987, 0.22, "triangle", 0.18, 0.13);
  }

  function soundComplete() {
    playTone(523.25, 0.18, "sine", 0.16, 0);
    playTone(659.25, 0.18, "sine", 0.16, 0.12);
    playTone(783.99, 0.34, "sine", 0.18, 0.24);
    try { navigator.vibrate?.([120, 60, 120]); } catch {}
  }

  function soundBoxingBell(strikes = 3) {
    if (!state.settings.soundEnabled) return;
    const ctx = ensureAudio();
    if (!ctx) return;
    for (let i = 0; i < strikes; i++) {
      const start = ctx.currentTime + i * 0.26;
      const freqs = [1180, 1775, 2410, 3120];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(f, start);
        const peak = 0.12 / (idx + 1);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(peak, start + 0.005);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.85);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.9);
      });
    }
    try { navigator.vibrate?.([180, 80, 180]); } catch {}
  }

  function soundClapper() {
    playTone(1200, 0.05, "square", 0.1, 0);
    playTone(1200, 0.05, "square", 0.1, 0.12);
  }

  /* ---------------- Wake Lock & Notifications ---------------- */
  let wakeLock = null;
  async function requestWakeLock() {
    if ("wakeLock" in navigator && !wakeLock) {
      try {
        wakeLock = await navigator.wakeLock.request("screen");
        wakeLock.addEventListener("release", () => { wakeLock = null; });
      } catch {}
    }
  }
  function releaseWakeLock() {
    if (wakeLock) {
      wakeLock.release().catch(() => {});
      wakeLock = null;
    }
  }

  function sendNotification(title, body) {
    if (!state.settings.notifsEnabled) return;
    if ("Notification" in window && Notification.permission === "granted") {
      try {
        new Notification(title, { body, icon: "./icons/icon-192.png", tag: "body-ramis-" + title });
      } catch {}
    }
  }

  /* ---------------- Toast with Undo ---------------- */
  let toastTimer = null;
  let toastUndoFn = null;
  const toastEl = document.getElementById("toast");
  const toastMsgEl = document.getElementById("toast-msg");
  const toastUndoBtn = document.getElementById("toast-undo");

  function showToast(msg, undoFn = null) {
    clearTimeout(toastTimer);
    toastMsgEl.textContent = msg;
    toastUndoFn = undoFn;
    if (undoFn) {
      toastUndoBtn.hidden = false;
    } else {
      toastUndoBtn.hidden = true;
    }
    toastEl.classList.add("is-visible");
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("is-visible");
      toastUndoFn = null;
    }, undoFn ? 4500 : 2600);
  }

  toastUndoBtn.addEventListener("click", () => {
    if (typeof toastUndoFn === "function") {
      toastUndoFn();
    }
    toastEl.classList.remove("is-visible");
    toastUndoFn = null;
  });

  /* ---------------- Progression Helper ---------------- */
  function getUnlockedWeek() {
    if (state.settings.weekOverride && state.settings.weekOverride !== "auto") {
      return Math.min(8, Math.max(1, Number(state.settings.weekOverride) || 1));
    }
    const elapsed = Math.max(0, diffDays(state.settings.startDate, todayKey()));
    return Math.min(8, Math.floor(elapsed / 7) + 1);
  }

  function daysUntilWeek(weekNum) {
    const targetDay = (weekNum - 1) * 7;
    const elapsed = diffDays(state.settings.startDate, todayKey());
    return Math.max(0, targetDay - elapsed);
  }

  /* ---------------- Scoring (No-guilt, energy-aware) ---------------- */
  function computeDayTotals(day) {
    let kcal = 0;
    let protein = 0;
    for (const m of (day.meals || [])) {
      kcal += Number(m.kcal) || 0;
      protein += Number(m.protein) || 0;
    }
    return { kcal: Math.round(kcal), protein: Math.round(protein) };
  }

  function hasAnyData(day) {
    if (!day) return false;
    const { kcal } = computeDayTotals(day);
    return Boolean(
      day.energy !== null ||
      day.postureDone ||
      day.walkDone ||
      day.boxingDone ||
      day.doses?.morning?.taken ||
      day.doses?.evening?.taken ||
      Object.values(day.prayer || {}).some(Boolean) ||
      day.sleepProtected ||
      kcal > 0 ||
      (day.water || 0) > 0 ||
      (day.studyResets || 0) > 0 ||
      Object.values(day.rules || {}).some(Boolean)
    );
  }

  function computeDayScore(day) {
    if (!hasAnyData(day)) return { score: 0, tier: "none" };
    const e = day.energy;
    const dosesCount = (day.doses?.morning?.taken ? 1 : 0) + (day.doses?.evening?.taken ? 1 : 0);
    const { protein } = computeDayTotals(day);
    const prayerCount = PRAYER_ITEMS.filter((i) => day.prayer?.[i.id]).length;
    const prayed = Boolean(day.prayer?.pray || prayerCount >= 3);
    const proteinHit = protein >= state.settings.proteinTarget * 0.85;
    const waterHit = (day.water || 0) >= Math.ceil(state.settings.waterTarget * 0.7);

    // Low energy mode: walk alone counts as a real win!
    if (e !== null && e <= 2) {
      let score = 0;
      if (day.walkDone) score += 50;
      if (dosesCount === 2) score += 25;
      else if (dosesCount === 1) score += 12;
      if (day.sleepProtected) score += 15;
      if (prayed) score += 10;
      if (day.postureDone) score += 10;
      score = Math.min(100, score);
      if (day.walkDone) return { score: Math.max(score, 75), tier: "low-win" };
      if (score >= 40) return { score, tier: "data" };
      return { score, tier: "data" };
    }

    // Standard / Strong day scoring
    let score = 0;
    if (day.postureDone) score += 22;
    if (day.walkDone || day.boxingDone) score += 18;
    if (dosesCount === 2) score += 20;
    else if (dosesCount === 1) score += 10;
    if (proteinHit) score += 16;
    else if (protein >= state.settings.proteinTarget * 0.5) score += 8;
    if (day.sleepProtected) score += 12;
    if (prayed) score += 8;
    if (waterHit) score += 4;

    score = Math.min(100, score);
    if (score >= 78) return { score, tier: "strong" };
    if (score >= 48) return { score, tier: "solid" };
    return { score, tier: "data" };
  }

  function scoreToGrade(avg) {
    if (avg === null) return "—";
    if (avg >= 82) return "A";
    if (avg >= 66) return "B";
    if (avg >= 48) return "C";
    return "D";
  }

  /* ---------------- Navigation ---------------- */
  let activeView = "today";

  function switchView(viewName) {
    activeView = viewName;
    document.querySelectorAll(".view").forEach((el) => {
      el.classList.toggle("is-active", el.id === `view-${viewName}`);
    });
    document.querySelectorAll(".nav-item").forEach((btn) => {
      const isActive = btn.dataset.nav === viewName;
      btn.classList.toggle("is-active", isActive);
      if (isActive) btn.setAttribute("aria-current", "page");
      else btn.removeAttribute("aria-current");
    });
    window.scrollTo({ top: 0, behavior: "instant" });
    if (viewName === "progress") renderProgress();
    if (viewName === "diet") renderDiet();
    if (viewName === "posture") {
      ensureTrainer3D();
      if (trainer3d) trainer3d.setVisible(true);
      renderPosture();
    } else if (trainer3d) {
      trainer3d.setVisible(false);
    }
    if (viewName === "today") renderToday();
  }

  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.nav));
  });

  document.getElementById("btn-launch-trainer").addEventListener("click", () => {
    switchView("posture");
    setTimeout(() => document.getElementById("card-posture-routine").scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  });

  document.getElementById("snap-posture").addEventListener("click", () => switchView("posture"));
  document.getElementById("snap-protein").addEventListener("click", () => switchView("diet"));
  document.getElementById("snap-water").addEventListener("click", () => {
    switchView("diet");
    setTimeout(() => document.getElementById("water-grid").scrollIntoView({ behavior: "smooth", block: "center" }), 60);
  });

  /* ---------------- Modals ---------------- */
  function openModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.hidden = false;
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.hidden = true;
  }

  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => closeModal(btn.dataset.closeModal));
  });

  document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop && backdrop.id !== "modal-study-alert") {
        backdrop.hidden = true;
      }
    });
  });

  /* ---------------- Header & Sound Toggle ---------------- */
  function renderHeader() {
    const now = new Date();
    document.getElementById("header-date").textContent = now.toLocaleDateString(undefined, {
      weekday: "short",
      month: "short",
      day: "numeric"
    });
    const unlocked = getUnlockedWeek();
    document.getElementById("header-week-chip").textContent = `Wk ${unlocked}`;

    const soundOn = Boolean(state.settings.soundEnabled);
    const iconOn = document.getElementById("icon-sound-on");
    const iconOff = document.getElementById("icon-sound-off");
    iconOn.style.display = soundOn ? "" : "none";
    iconOff.style.display = soundOn ? "none" : "";
    iconOn.toggleAttribute("hidden", !soundOn);
    iconOff.toggleAttribute("hidden", soundOn);
    document.getElementById("btn-sound-toggle").classList.toggle("is-active", soundOn);
  }

  document.getElementById("btn-sound-toggle").addEventListener("click", () => {
    state.settings.soundEnabled = !state.settings.soundEnabled;
    saveState();
    renderHeader();
    if (state.settings.soundEnabled) soundTick();
    showToast(state.settings.soundEnabled ? "Sound cues on" : "Sound cues muted");
  });

  /* ---------------- Global Reminder Banner ---------------- */
  let lastNotifStamp = {};

  function updateGlobalReminders() {
    const day = getDay(todayKey());
    const mins = minutesNow();
    const banner = document.getElementById("global-banner");
    const titleEl = document.getElementById("global-banner-title");
    const subEl = document.getElementById("global-banner-sub");
    const btnEl = document.getElementById("global-banner-btn");
    const dot = document.getElementById("nav-dot-today");

    const morningDue = mins >= 8 * 60 && !day.doses.morning.taken;
    const eveningDue = mins >= 19 * 60 + 30 && !day.doses.evening.taken;
    const sleepActive = mins >= 20 * 60 + 15 && mins < 21 * 60 && !day.sleepProtected;
    const sleepSoon = mins >= 20 * 60 && mins < 20 * 60 + 15 && !day.sleepProtected;

    banner.classList.remove("is-sleep", "is-low-energy");
    dot.hidden = !(morningDue || eveningDue || sleepActive);

    const today = todayKey();
    if (sleepActive) {
      banner.hidden = false;
      banner.classList.add("is-sleep");
      titleEl.textContent = "Sleep window active (20:15–21:00)";
      const left = 21 * 60 - mins;
      subEl.textContent = `Lights out in ${left} min — protect recovery.`;
      btnEl.textContent = "Protected";
      btnEl.onclick = () => {
        const d = getDay(todayKey(), true);
        d.sleepProtected = true;
        saveState();
        soundComplete();
        renderAll();
        showToast("Sleep window marked protected.");
      };
      if (lastNotifStamp.sleep !== today) {
        lastNotifStamp.sleep = today;
        sendNotification("Body Ramis — Sleep Window", "20:15 wind-down started. Lights out before 21:00.");
      }
    } else if (eveningDue) {
      banner.hidden = false;
      titleEl.textContent = "19:30 Dose Due";
      subEl.textContent = state.settings.dosePmLabel || "Evening dose";
      btnEl.textContent = "Take now";
      btnEl.onclick = () => toggleDose("evening");
      if (lastNotifStamp.evening !== today) {
        lastNotifStamp.evening = today;
        sendNotification("Body Ramis — 19:30 Dose", state.settings.dosePmLabel || "Evening dose reminder");
      }
    } else if (morningDue && mins < 19 * 60 + 30) {
      banner.hidden = false;
      titleEl.textContent = "08:00 Dose Due";
      subEl.textContent = state.settings.doseAmLabel || "Morning dose";
      btnEl.textContent = "Take now";
      btnEl.onclick = () => toggleDose("morning");
      if (lastNotifStamp.morning !== today && mins < 12 * 60) {
        lastNotifStamp.morning = today;
        sendNotification("Body Ramis — 08:00 Dose", state.settings.doseAmLabel || "Morning dose reminder");
      }
    } else if (sleepSoon) {
      banner.hidden = false;
      banner.classList.add("is-sleep");
      titleEl.textContent = `Wind-down starts in ${20 * 60 + 15 - mins}m`;
      subEl.textContent = "Start wrapping up BAC notes before 20:15.";
      btnEl.textContent = "View";
      btnEl.onclick = () => {
        switchView("today");
        document.getElementById("card-sleep").scrollIntoView({ behavior: "smooth" });
      };
    } else {
      banner.hidden = true;
    }

    // Also refresh sleep countdown text when visible
    const sleepCd = document.getElementById("sleep-countdown");
    if (sleepCd) {
      if (day.sleepProtected) {
        sleepCd.textContent = "Locked in";
      } else if (mins < 20 * 60 + 15) {
        const diff = 20 * 60 + 15 - mins;
        const h = Math.floor(diff / 60);
        const m = diff % 60;
        sleepCd.textContent = h > 0 ? `Starts in ${h}h ${m}m` : `Starts in ${m}m`;
      } else if (mins < 21 * 60) {
        sleepCd.textContent = `Active · ${21 * 60 - mins}m left`;
      } else {
        sleepCd.textContent = "Past 21:00 — sleep now";
      }
    }
  }

  /* ============================================================
     MODULE 3: TODAY (DAY SYSTEM)
     ============================================================ */
  function toggleDose(slot) {
    const day = getDay(todayKey(), true);
    const cur = day.doses[slot];
    cur.taken = !cur.taken;
    cur.time = cur.taken ? nowHM() : null;
    saveState();
    if (cur.taken) soundBeep();
    renderToday();
    updateGlobalReminders();
    showToast(cur.taken ? `${slot === "morning" ? "08:00" : "19:30"} dose logged` : "Dose unchecked");
  }

  document.getElementById("btn-dose-morning").addEventListener("click", () => toggleDose("morning"));
  document.getElementById("btn-dose-evening").addEventListener("click", () => toggleDose("evening"));

  document.querySelectorAll(".energy-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const val = Number(btn.dataset.energy);
      const day = getDay(todayKey(), true);
      day.energy = val;
      saveState();
      soundTick();
      renderToday();
      if (!pRunning && !pComplete) {
        resetPostureSession(true);
      }
      if (val <= 2) {
        showToast("Floor Edition active — 1 set, walk counts.");
      } else if (val >= 4) {
        showToast(`Energy ${val}/5 — Challenge mode unlocked!`);
      } else {
        showToast(`Energy set to ${val}/5`);
      }
    });
  });

  document.getElementById("btn-sleep-confirm").addEventListener("click", () => {
    const day = getDay(todayKey(), true);
    day.sleepProtected = !day.sleepProtected;
    saveState();
    if (day.sleepProtected) soundComplete();
    renderToday();
    updateGlobalReminders();
    showToast(day.sleepProtected ? "Sleep window protected." : "Unchecked sleep window");
  });

  function renderToday() {
    const day = getDay(todayKey());
    const totals = computeDayTotals(day);
    const e = day.energy;
    renderTrainerMessage();

    // Energy buttons
    document.querySelectorAll(".energy-btn").forEach((btn) => {
      const val = Number(btn.dataset.energy);
      const selected = e === val;
      btn.classList.toggle("is-selected", selected);
      btn.setAttribute("aria-checked", String(selected));
    });

    const badge = document.getElementById("energy-mode-badge");
    const guidance = document.getElementById("energy-guidance");
    const postureCard = document.getElementById("card-posture-routine");
    badge.className = "status-label";

    if (e === null) {
      badge.textContent = "Not set";
      guidance.innerHTML = `Tap 1–5 to calibrate today. On low-energy days (1–2), trainer switches to <strong>Floor Edition (1 set)</strong> and walk only counts as a win.`;
      postureCard.classList.remove("card-dimmed");
    } else if (e <= 2) {
      badge.textContent = "Floor Edition";
      badge.classList.add("is-water");
      guidance.innerHTML = `<strong>Recovery day active.</strong> Trainer shrunk Posture to <strong>1 easy set</strong> (Floor Edition). A walk + doses + sleep window is a complete win today.`;
      postureCard.classList.remove("card-dimmed");
    } else if (e === 3) {
      badge.textContent = "Standard Plan";
      badge.classList.add("is-active");
      guidance.innerHTML = `<strong>Steady day.</strong> Standard posture session, walk, protein target, doses, and protect 20:15–21:00 sleep.`;
      postureCard.classList.remove("card-dimmed");
    } else {
      badge.textContent = e === 5 ? "Peak Challenge" : "Full + Challenge";
      badge.classList.add("is-done");
      guidance.innerHTML = `<strong>High energy.</strong> Trainer unlocked the <strong>full session + extra hold challenge</strong>. Stay sharp on BAC blocks and protect sleep.`;
      postureCard.classList.remove("card-dimmed");
    }

    // Snapshot tiles
    document.getElementById("snap-posture-val").textContent = day.postureDone ? "Done" : (e !== null && e <= 2 ? "Optional" : "Todo");
    document.getElementById("snap-posture-bar").style.width = day.postureDone ? "100%" : "0%";
    document.getElementById("snap-posture-bar").className = "snapshot-bar-fill" + (day.postureDone ? " is-sage" : "");

    const pPct = Math.min(100, Math.round((totals.protein / state.settings.proteinTarget) * 100));
    document.getElementById("snap-protein-val").textContent = `${totals.protein}/${state.settings.proteinTarget}g`;
    document.getElementById("snap-protein-bar").style.width = `${pPct}%`;

    const wPct = Math.min(100, Math.round(((day.water || 0) / state.settings.waterTarget) * 100));
    document.getElementById("snap-water-val").textContent = `${day.water || 0}/${state.settings.waterTarget}`;
    document.getElementById("snap-water-bar").style.width = `${wPct}%`;

    // Doses
    const mins = minutesNow();
    const amBtn = document.getElementById("btn-dose-morning");
    const pmBtn = document.getElementById("btn-dose-evening");
    const amMeta = document.getElementById("dose-morning-meta");
    const pmMeta = document.getElementById("dose-evening-meta");
    const amTaken = day.doses.morning.taken;
    const pmTaken = day.doses.evening.taken;

    amBtn.classList.toggle("is-taken", amTaken);
    amBtn.classList.toggle("is-due", !amTaken && mins >= 8 * 60);
    amMeta.textContent = amTaken
      ? `Taken at ${day.doses.morning.time || "—"}`
      : mins >= 8 * 60
        ? `Due · ${state.settings.doseAmLabel}`
        : state.settings.doseAmLabel;

    pmBtn.classList.toggle("is-taken", pmTaken);
    pmBtn.classList.toggle("is-due", !pmTaken && mins >= 19 * 60 + 30);
    pmMeta.textContent = pmTaken
      ? `Taken at ${day.doses.evening.time || "—"}`
      : mins >= 19 * 60 + 30
        ? `Due · ${state.settings.dosePmLabel}`
        : state.settings.dosePmLabel;

    const doseCount = (amTaken ? 1 : 0) + (pmTaken ? 1 : 0);
    const doseBadge = document.getElementById("dose-status-badge");
    doseBadge.textContent = `${doseCount} / 2`;
    doseBadge.className = "status-label" + (doseCount === 2 ? " is-done" : "");

    // Movement badge
    const moveBadge = document.getElementById("movement-status-badge");
    if (day.walkDone && day.boxingDone) {
      moveBadge.textContent = "Walk + Boxing";
      moveBadge.className = "status-label is-done";
    } else if (day.walkDone) {
      moveBadge.textContent = `Walk ${day.walkMin || ""}m done`;
      moveBadge.className = "status-label is-done";
    } else if (day.boxingDone) {
      moveBadge.textContent = `Boxing ${day.boxingRounds || ""} rd`;
      moveBadge.className = "status-label is-done";
    } else {
      moveBadge.textContent = "Ready";
      moveBadge.className = "status-label";
    }

    const walkManualBtn = document.getElementById("btn-walk-log-manual");
    walkManualBtn.textContent = day.walkDone ? "Walk logged today (tap to undo)" : "Mark walk done without timer";

    // Low energy boxing tab hint
    const boxingTab = document.getElementById("tab-boxing-mode");
    boxingTab.textContent = (e !== null && e <= 2) ? "Boxing (opt.)" : "Boxing 5m";

    // Prayer first checklist
    const prayerList = document.getElementById("prayer-checklist");
    let prayerDoneCount = 0;
    prayerList.innerHTML = "";
    PRAYER_ITEMS.forEach((item) => {
      const checked = Boolean(day.prayer[item.id]);
      if (checked) prayerDoneCount++;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "check-item" + (checked ? " is-checked" : "");
      btn.innerHTML = `
        <span class="check-box" aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
        </span>
        <span class="check-text">
          <span class="check-title">${item.title}</span>
          <span class="check-sub">${item.sub}</span>
        </span>
      `;
      btn.addEventListener("click", () => {
        const d = getDay(todayKey(), true);
        d.prayer[item.id] = !d.prayer[item.id];
        saveState();
        if (d.prayer[item.id]) soundTick();
        renderToday();
      });
      prayerList.appendChild(btn);
    });
    const prayerBadge = document.getElementById("prayer-status-badge");
    prayerBadge.textContent = `${prayerDoneCount} / ${PRAYER_ITEMS.length}`;
    prayerBadge.className = "status-label" + (prayerDoneCount === PRAYER_ITEMS.length ? " is-done" : "");

    // Sleep checklist
    const sleepList = document.getElementById("sleep-checklist");
    sleepList.innerHTML = "";
    SLEEP_ITEMS.forEach((item) => {
      const checked = Boolean(day.sleepItems[item.id]);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "check-item" + (checked ? " is-checked" : "");
      btn.innerHTML = `
        <span class="check-box" aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
        </span>
        <span class="check-text">
          <span class="check-title">${item.title}</span>
          <span class="check-sub">${item.sub}</span>
        </span>
      `;
      btn.addEventListener("click", () => {
        const d = getDay(todayKey(), true);
        d.sleepItems[item.id] = !d.sleepItems[item.id];
        saveState();
        if (d.sleepItems[item.id]) soundTick();
        renderToday();
      });
      sleepList.appendChild(btn);
    });

    const sleepBadge = document.getElementById("sleep-status-badge");
    const sleepBtn = document.getElementById("btn-sleep-confirm");
    if (day.sleepProtected) {
      sleepBadge.textContent = "Protected";
      sleepBadge.className = "status-label is-done";
      sleepBtn.textContent = "Sleep Window Protected (Undo)";
      sleepBtn.className = "btn btn-sage btn-block";
    } else {
      sleepBadge.textContent = "Protect";
      sleepBadge.className = "status-label is-sleep";
      sleepBtn.textContent = "Mark Sleep Window Protected";
      sleepBtn.className = "btn btn-secondary btn-block";
    }

    updateGlobalReminders();
  }

  /* ---------------- Walk & Boxing Timers ---------------- */
  const walkTabBtn = document.getElementById("tab-walk-mode");
  const boxingTabBtn = document.getElementById("tab-boxing-mode");
  const panelWalk = document.getElementById("panel-walk-timer");
  const panelBoxing = document.getElementById("panel-boxing-timer");

  walkTabBtn.addEventListener("click", () => {
    walkTabBtn.classList.add("is-active");
    walkTabBtn.setAttribute("aria-selected", "true");
    boxingTabBtn.classList.remove("is-active");
    boxingTabBtn.setAttribute("aria-selected", "false");
    panelWalk.hidden = false;
    panelBoxing.hidden = true;
  });

  boxingTabBtn.addEventListener("click", () => {
    boxingTabBtn.classList.add("is-active");
    boxingTabBtn.setAttribute("aria-selected", "true");
    walkTabBtn.classList.remove("is-active");
    walkTabBtn.setAttribute("aria-selected", "false");
    panelBoxing.hidden = false;
    panelWalk.hidden = true;
  });

  // Walk Timer State
  let walkPresetMin = 20;
  let walkRemain = 20 * 60;
  let walkRunning = false;
  let walkEndAt = null;
  let walkInterval = null;

  function renderWalkTimer() {
    document.getElementById("walk-clock").textContent = formatClock(walkRemain);
    document.getElementById("btn-walk-start").textContent = walkRunning ? "Pause Walk" : (walkRemain < walkPresetMin * 60 && walkRemain > 0 ? "Resume Walk" : "Start Walk");
    const phase = document.getElementById("walk-phase");
    if (walkRemain <= 0) {
      phase.textContent = "WALK COMPLETE";
      phase.className = "mini-timer-phase is-done";
    } else if (walkRunning) {
      phase.textContent = "WALKING";
      phase.className = "mini-timer-phase";
    } else {
      phase.textContent = "DAILY WALK";
      phase.className = "mini-timer-phase";
    }
  }

  document.querySelectorAll("[data-walk-min]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (walkRunning) return;
      walkPresetMin = Number(btn.dataset.walkMin);
      walkRemain = walkPresetMin * 60;
      document.querySelectorAll("[data-walk-min]").forEach((b) => b.classList.toggle("is-active", b === btn));
      renderWalkTimer();
    });
  });

  document.getElementById("btn-walk-start").addEventListener("click", () => {
    ensureAudio();
    if (walkRunning) {
      walkRunning = false;
      clearInterval(walkInterval);
      releaseWakeLock();
      renderWalkTimer();
      return;
    }
    if (walkRemain <= 0) walkRemain = walkPresetMin * 60;
    walkRunning = true;
    walkEndAt = Date.now() + walkRemain * 1000;
    requestWakeLock();
    soundTick();
    renderWalkTimer();
    walkInterval = setInterval(() => {
      walkRemain = Math.max(0, (walkEndAt - Date.now()) / 1000);
      renderWalkTimer();
      if (walkRemain <= 0) {
        walkRunning = false;
        clearInterval(walkInterval);
        releaseWakeLock();
        const d = getDay(todayKey(), true);
        d.walkDone = true;
        d.walkMin = Math.max(d.walkMin || 0, walkPresetMin);
        saveState();
        soundComplete();
        sendNotification("Walk Complete", `${walkPresetMin} min walk logged — solid win.`);
        renderToday();
        renderWalkTimer();
        showToast(`${walkPresetMin}m walk logged!`);
      }
    }, 250);
  });

  document.getElementById("btn-walk-reset").addEventListener("click", () => {
    walkRunning = false;
    clearInterval(walkInterval);
    releaseWakeLock();
    walkRemain = walkPresetMin * 60;
    renderWalkTimer();
  });

  document.getElementById("btn-walk-log-manual").addEventListener("click", () => {
    const d = getDay(todayKey(), true);
    d.walkDone = !d.walkDone;
    d.walkMin = d.walkDone ? walkPresetMin : 0;
    saveState();
    if (d.walkDone) soundBeep();
    renderToday();
    showToast(d.walkDone ? "Walk marked complete!" : "Walk unchecked");
  });

  // Boxing 5-min Round Timer State
  const BOXING_WORK_SEC = 5 * 60;
  const BOXING_REST_SEC = 60;
  let boxingTotalRounds = 3;
  let boxingCurRound = 1;
  let boxingIsRest = false;
  let boxingDone = false;
  let boxingRemain = BOXING_WORK_SEC;
  let boxingRunning = false;
  let boxingEndAt = null;
  let boxingInterval = null;
  let boxingWarned10 = false;

  function renderBoxingTimer() {
    document.getElementById("boxing-clock").textContent = formatClock(boxingRemain);
    const phaseEl = document.getElementById("boxing-phase");
    const subEl = document.getElementById("boxing-sub");
    if (boxingDone) {
      phaseEl.textContent = "SESSION COMPLETE";
      phaseEl.className = "mini-timer-phase is-done";
      subEl.textContent = `${boxingTotalRounds} × 5 min logged`;
    } else if (boxingIsRest) {
      phaseEl.textContent = `REST · NEXT RD ${boxingCurRound}`;
      phaseEl.className = "mini-timer-phase is-rest";
      subEl.textContent = "Deep nose breaths · shake out shoulders";
    } else {
      phaseEl.textContent = `ROUND ${boxingCurRound} OF ${boxingTotalRounds}`;
      phaseEl.className = "mini-timer-phase";
      subEl.textContent = "5:00 work · 1:00 rest · bell on start/end";
    }
    document.getElementById("btn-boxing-start").textContent = boxingRunning
      ? "Pause"
      : (boxingDone ? "Restart" : "Start Bell");
  }

  function advanceBoxingPhase() {
    if (!boxingIsRest) {
      soundBoxingBell(3);
      if (boxingCurRound >= boxingTotalRounds) {
        boxingRunning = false;
        boxingDone = true;
        boxingRemain = 0;
        clearInterval(boxingInterval);
        releaseWakeLock();
        const d = getDay(todayKey(), true);
        d.boxingDone = true;
        d.boxingRounds = Math.max(d.boxingRounds || 0, boxingTotalRounds);
        saveState();
        sendNotification("Boxing Complete", `${boxingTotalRounds} × 5 min rounds done.`);
        renderToday();
        renderBoxingTimer();
        showToast("Boxing session logged!");
        return;
      }
      boxingCurRound++;
      boxingIsRest = true;
      boxingRemain = BOXING_REST_SEC;
      boxingWarned10 = false;
      boxingEndAt = Date.now() + boxingRemain * 1000;
    } else {
      boxingIsRest = false;
      boxingRemain = BOXING_WORK_SEC;
      boxingWarned10 = false;
      boxingEndAt = Date.now() + boxingRemain * 1000;
      soundBoxingBell(1);
    }
    renderBoxingTimer();
  }

  document.querySelectorAll("[data-rounds]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (boxingRunning) return;
      boxingTotalRounds = Number(btn.dataset.rounds);
      boxingCurRound = 1;
      boxingIsRest = false;
      boxingDone = false;
      boxingRemain = BOXING_WORK_SEC;
      boxingWarned10 = false;
      document.querySelectorAll("[data-rounds]").forEach((b) => b.classList.toggle("is-active", b === btn));
      renderBoxingTimer();
    });
  });

  document.getElementById("btn-boxing-start").addEventListener("click", () => {
    ensureAudio();
    if (boxingRunning) {
      boxingRunning = false;
      clearInterval(boxingInterval);
      releaseWakeLock();
      renderBoxingTimer();
      return;
    }
    if (boxingDone) {
      boxingDone = false;
      boxingCurRound = 1;
      boxingIsRest = false;
      boxingRemain = BOXING_WORK_SEC;
    }
    const startingFresh = !boxingIsRest && boxingRemain === BOXING_WORK_SEC;
    boxingRunning = true;
    boxingEndAt = Date.now() + boxingRemain * 1000;
    boxingWarned10 = boxingRemain <= 10;
    requestWakeLock();
    if (startingFresh) soundBoxingBell(1);
    else soundTick();
    renderBoxingTimer();
    boxingInterval = setInterval(() => {
      boxingRemain = Math.max(0, (boxingEndAt - Date.now()) / 1000);
      if (!boxingIsRest && !boxingWarned10 && boxingRemain <= 10 && boxingRemain > 0) {
        boxingWarned10 = true;
        soundClapper();
      }
      renderBoxingTimer();
      if (boxingRemain <= 0) {
        advanceBoxingPhase();
      }
    }, 250);
  });

  document.getElementById("btn-boxing-skip").addEventListener("click", () => {
    ensureAudio();
    if (boxingDone) return;
    advanceBoxingPhase();
  });

  document.getElementById("btn-boxing-reset").addEventListener("click", () => {
    boxingRunning = false;
    clearInterval(boxingInterval);
    releaseWakeLock();
    boxingCurRound = 1;
    boxingIsRest = false;
    boxingDone = false;
    boxingRemain = BOXING_WORK_SEC;
    boxingWarned10 = false;
    renderBoxingTimer();
  });

  /* ============================================================
     MODULE 1: PERSONAL TRAINER, 3D POSTURE STUDIO & STUDY TIMER
     ============================================================ */
  const TRAINER_META = {
    wall_slides: {
      voiceName: "Wall slides",
      defaultReps: 8,
      holdRatio: 0.14,
      introCue: "Back flat against the wall, ribs down. Keep your right hand light and relaxed.",
      formCues: ["ribs down", "slow control", "no shrugging", "chin tucked", "slide smooth"],
      muscles: [
        { label: "Upper Back", color: "#e5a93b" },
        { label: "Deep Core", color: "#38c993" },
        { label: "Neutral Spine", color: "#38c993" },
        { label: "Right Wrist Safe", color: "#e5a93b" }
      ],
      fallbackDesc: "Stand back flat to wall · glide elbows W → Y smoothly · zero wrist load."
    },
    glute_bridges: {
      voiceName: "Glute bridges",
      defaultReps: 10,
      holdRatio: 0.24,
      introCue: "Feet flat, tuck pelvis slightly first. Drive through heels to a straight line — never arch the lower back.",
      formCues: ["squeeze glutes", "ribs down", "slow lower", "neutral line", "heels down"],
      muscles: [
        { label: "Glutes", color: "#e5a93b" },
        { label: "Deep Core", color: "#38c993" },
        { label: "Neutral Spine", color: "#38c993" }
      ],
      fallbackDesc: "Lie flat, knees bent · tuck pelvis, lift hips to straight line · hold & lower slowly."
    },
    dead_bugs: {
      voiceName: "Dead bugs",
      defaultReps: 8,
      holdRatio: 0.18,
      introCue: "Press lower back gently into the mat. Reach slowly opposite arm and leg with right hand relaxed.",
      formCues: ["back flat", "slow control", "exhale long", "ribs down", "right hand relaxed"],
      muscles: [
        { label: "Deep Core", color: "#38c993" },
        { label: "Neutral Spine", color: "#38c993" },
        { label: "Right Wrist Safe", color: "#e5a93b" }
      ],
      fallbackDesc: "Lie flat, knees at 90° · slowly extend opposite arm & leg · keep lower back flat."
    }
  };

  /* ---------------- Voice Coach (Web Speech API) ---------------- */
  let speechVoice = null;
  function loadBestVoice() {
    if (!("speechSynthesis" in window)) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    speechVoice =
      voices.find((v) => /en[-_]US/i.test(v.lang) && /Google|Samantha|Aaron|Daniel|Natural|Enhanced/i.test(v.name)) ||
      voices.find((v) => /en[-_]/i.test(v.lang)) ||
      voices[0] ||
      null;
    return speechVoice;
  }
  if ("speechSynthesis" in window) {
    loadBestVoice();
    window.speechSynthesis.addEventListener?.("voiceschanged", loadBestVoice);
  }

  function cancelSpeech() {
    try {
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    } catch {}
  }

  function speakCue(text, opts = {}) {
    if (!opts.force && (!state.settings.voiceEnabled || !state.settings.soundEnabled)) return;
    if (!("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") return;
    try {
      if (opts.interrupt) window.speechSynthesis.cancel();
      const utt = new SpeechSynthesisUtterance(String(text));
      if (!speechVoice) loadBestVoice();
      if (speechVoice) utt.voice = speechVoice;
      utt.lang = speechVoice?.lang || "en-US";
      utt.rate = opts.rate ?? 1.02;
      utt.pitch = opts.pitch ?? 1.0;
      utt.volume = opts.volume ?? 0.95;
      window.speechSynthesis.speak(utt);
    } catch {}
  }

  /* ---------------- 3D Engine Instance ---------------- */
  let trainer3d = null;
  let trainer3dView = "side";
  let trainer3dSlowMo = false;
  let trainer3dDemoPlaying = true;
  let trainer3dUnavailable = false;

  function render3DFallback(reason) {
    trainer3dUnavailable = true;
    const host = document.getElementById("stage3d-canvas");
    const plan = getAdaptivePlan();
    const ex = plan.exercises[pExIdx] || plan.exercises[0];
    const meta = TRAINER_META[ex.id] || TRAINER_META.wall_slides;
    host.innerHTML = `
      <div class="stage3d-fallback">
        <strong style="color:var(--text);font-size:0.95rem;">${escapeHtml(ex.name)}</strong>
        <span>${escapeHtml(meta.fallbackDesc)}</span>
        <span style="font-size:0.72rem;color:var(--text-muted);">${escapeHtml(reason || "3D view unavailable")}</span>
      </div>
    `;
  }

  function ensureTrainer3D() {
    if (trainer3d || trainer3dUnavailable) return trainer3d;
    const host = document.getElementById("stage3d-canvas");
    if (!host || !window.BodyRamis3D) return null;
    trainer3d = new window.BodyRamis3D(host, {
      onFallback: render3DFallback
    });
    if (!trainer3d.supported) {
      trainer3d = null;
    } else {
      trainer3d.setView(trainer3dView);
      trainer3d.setSlowMo(trainer3dSlowMo);
      trainer3d.setPlaying(trainer3dDemoPlaying);
      sync3DToCurrentExercise();
    }
    return trainer3d;
  }

  /* ---------------- Daily Trainer Message (No-guilt, Yesterday-aware) ---------------- */
  function renderTrainerMessage() {
    const card = document.getElementById("trainer-msg-card");
    const eyebrow = document.getElementById("trainer-msg-eyebrow");
    const badge = document.getElementById("trainer-msg-badge");
    const text = document.getElementById("trainer-msg-text");
    const sub = document.getElementById("trainer-msg-sub");
    if (!card) return;

    const today = todayKey();
    const yKey = addDays(today, -1);
    const yDay = state.days[yKey];
    const tDay = getDay(today);
    const painMap = state.trainer?.lastPain || {};
    const maxPain = Math.max(0, ...Object.values(painMap).map((v) => Number(v) || 0));
    const historyKeys = Object.keys(state.days).filter((k) => k < today && hasAnyData(state.days[k]));

    card.className = "trainer-msg-card";
    badge.className = "status-label";

    if (maxPain >= 3) {
      card.classList.add("is-warning");
      eyebrow.textContent = "Coach Alert · Lower Back";
      eyebrow.style.color = "var(--danger)";
      badge.textContent = "Pain Flag 3/3";
      badge.classList.add("is-active");
      text.textContent = "Sharp lower-back pain was flagged in your last check. Skip that movement today, focus on calm breathing or a light walk, and clear the flag only when pain-free.";
      sub.textContent = "Safety first · Zero pressure";
      return;
    }

    if (maxPain === 2) {
      card.classList.add("is-recovery");
      eyebrow.textContent = "Coach Ramis · Gentle Mode";
      eyebrow.style.color = "var(--water)";
      badge.textContent = "Ease Back";
      badge.classList.add("is-water");
      text.textContent = "Your lower back had mild discomfort last session. Today I shortened the hold and softened range cues — slow exhales, zero forcing.";
      sub.textContent = "Adaptive 3D cues active";
      return;
    }

    eyebrow.style.color = "var(--amber)";
    if (historyKeys.length === 0) {
      eyebrow.textContent = "Coach Ramis · Day 1";
      badge.textContent = "Fresh Start";
      badge.classList.add("is-active");
      text.textContent = "Welcome, Ramis. Short 3D-guided session, smooth ribs-down control, right hand relaxed. Let's build a rock-solid base for BAC season.";
      sub.textContent = "3D trainer & voice cues ready";
    } else if (!yDay || !hasAnyData(yDay)) {
      eyebrow.textContent = "Coach Ramis · Clean Slate";
      badge.textContent = "No Guilt";
      text.textContent = "Yesterday is just data — no lost streak, no guilt. Open today with one easy win: check energy, take your walk, or run a short 3D set.";
      sub.textContent = tDay.energy && tDay.energy <= 2 ? "Floor Edition ready (1 set)" : "10-min 3D session waiting";
    } else {
      const yScore = computeDayScore(yDay);
      if (yDay.energy !== null && yDay.energy <= 2 && yDay.walkDone) {
        card.classList.add("is-recovery");
        eyebrow.textContent = "Coach Ramis · Smart Pacing";
        eyebrow.style.color = "var(--water)";
        badge.textContent = `Yday E${yDay.energy}`;
        badge.classList.add("is-water");
        text.textContent = "Smart call yesterday — energy was low and you still got your walk done. That protects consistency. Check how you feel today before pushing.";
        sub.textContent = "Low-energy win counted";
      } else if (yScore.score >= 78) {
        card.classList.add("is-strong");
        eyebrow.textContent = "Coach Ramis · Momentum";
        eyebrow.style.color = "var(--sage)";
        badge.textContent = `Yday ${yScore.score}`;
        badge.classList.add("is-done");
        text.textContent = `Strong day yesterday (energy ${yDay.energy ?? "—"}, ${yDay.postureDone ? "posture done" : "solid effort"}). Today, keep it boring and repeatable — smooth reps beat rushing.`;
        sub.textContent = tDay.energy >= 4 ? "Progression challenge unlocked" : "3D form coach standing by";
      } else {
        eyebrow.textContent = "Coach Ramis · Daily Brief";
        badge.textContent = `Yday ${yScore.score}`;
        badge.classList.add("is-active");
        text.textContent = `Good data yesterday (${yDay.walkDone ? "walk hit" : "light day"}${yDay.postureDone ? ", posture done" : ""}). Today just focus on smooth ribs-down control and hit your protein anchor.`;
        sub.textContent = "Adaptive plan synced to energy";
      }
    }
  }

  /* ---------------- Adaptive Session Engine ---------------- */
  let selectedPostureWeek = getUnlockedWeek();

  function parseTargetReps(repsStr, fallback) {
    const m = String(repsStr || "").match(/(\d+)/);
    return m ? Math.max(4, Math.min(16, Number(m[1]))) : fallback;
  }

  function getAdaptivePlan() {
    const base = POSTURE_WEEKS[Math.min(8, Math.max(1, selectedPostureWeek)) - 1];
    const day = getDay(todayKey());
    const e = day.energy;
    const lastPain = state.trainer?.lastPain || {};

    let mode = "standard"; // "floor" | "standard" | "challenge"
    let modeLabel = "Standard session";
    let modeDesc = "Normal unlocked week volume. Tap energy on Today to auto-adapt.";
    let setDelta = 0;
    let workDelta = 0;
    let extraHold = 0;

    if (e !== null && e <= 2) {
      mode = "floor";
      modeLabel = "Floor Edition · 1 set";
      modeDesc = "Low energy detected — shrunk to 1 calm set per exercise. Walk only counts as a win.";
      workDelta = -5;
    } else if (e !== null && e >= 4) {
      mode = "challenge";
      modeLabel = e === 5 ? "Peak Challenge" : "Full + Challenge";
      modeDesc = "High energy — full sets plus +1s top hold challenge & slower eccentric control.";
      workDelta = 5;
      extraHold = 0.08;
    }

    const exercises = base.exercises.map((ex) => {
      const meta = TRAINER_META[ex.id] || TRAINER_META.wall_slides;
      const pain = Number(lastPain[ex.id] || 0);
      let sets = mode === "floor" ? 1 : Math.max(1, ex.sets + setDelta);
      let workSec = Math.max(25, base.workSec + workDelta);
      let restSec = mode === "floor" ? Math.max(20, base.restSec - 5) : base.restSec;
      let repsLabel = ex.reps;
      let cue = ex.cue;
      let targetReps = parseTargetReps(ex.reps, meta.defaultReps);

      if (mode === "challenge") {
        repsLabel = ex.reps.includes("hold") ? ex.reps : `${ex.reps} · +1s hold`;
      }
      if (mode === "floor") {
        repsLabel = `${Math.max(5, targetReps - 2)} gentle reps`;
        targetReps = Math.max(5, targetReps - 2);
      }

      if (pain >= 3) {
        cue = "STOP WARNING: Sharp lower-back pain was logged on this exercise. Skip it today and rest until pain-free.";
      } else if (pain === 2) {
        sets = Math.min(sets, 2);
        workSec = Math.max(25, workSec - 5);
        cue = `Adjusted for lower-back comfort (pain 2 last time): smaller range, exhale long, zero arching. ${ex.cue}`;
      }

      const repDurationSec = Math.max(2.8, workSec / Math.max(1, targetReps));
      const holdRatio = Math.min(0.32, meta.holdRatio + extraHold);

      return {
        ...ex,
        sets,
        workSec,
        restSec,
        reps: repsLabel,
        targetReps,
        repDurationSec,
        holdRatio,
        cue,
        lastPain: pain,
        meta
      };
    });

    return {
      ...base,
      mode,
      modeLabel,
      modeDesc,
      exercises
    };
  }

  /* ---------------- Posture Timer & Trainer Sync State ---------------- */
  let pExIdx = 0;
  let pSetNum = 1;
  let pIsRest = false;
  let pComplete = false;
  let pRunning = false;
  let pTotalDur = getAdaptivePlan().exercises[0].workSec;
  let pRemain = pTotalDur;
  let pEndAt = null;
  let pInterval = null;
  let pLastCountdownBeep = null;
  let pLastSpokenRep = 0;
  let pLastRestBeep = null;
  let pCurrentCueText = "Back flat against wall";
  let pPendingPainEx = null;
  let pPendingAdvanceCtx = null;
  let pSelectedPain = 0;
  let pSelectedFormTag = "Smooth";

  function sync3DToCurrentExercise() {
    if (!trainer3d) return;
    const plan = getAdaptivePlan();
    const ex = plan.exercises[pExIdx] || plan.exercises[0];
    trainer3d.setExercise(ex.id, {
      holdRatio: ex.holdRatio,
      repDurationSec: ex.repDurationSec
    });
    trainer3d.setRestMode(pIsRest || pComplete);
    if (pRunning && !pIsRest && !pComplete) {
      const elapsed = Math.max(0, pTotalDur - pRemain);
      trainer3d.setSyncedPhase(elapsed / ex.repDurationSec);
    } else {
      trainer3d.setSyncedPhase(null);
    }
  }

  function resetPostureSession(keepWeek = true) {
    pRunning = false;
    clearInterval(pInterval);
    cancelSpeech();
    releaseWakeLock();
    if (!keepWeek) selectedPostureWeek = getUnlockedWeek();
    const plan = getAdaptivePlan();
    pExIdx = 0;
    pSetNum = 1;
    pIsRest = false;
    pComplete = false;
    const ex = plan.exercises[0];
    pTotalDur = ex.workSec;
    pRemain = ex.workSec;
    pLastCountdownBeep = null;
    pLastSpokenRep = 0;
    pLastRestBeep = null;
    pCurrentCueText = ex.meta.formCues[0] || "Ribs down";
    sync3DToCurrentExercise();
    renderPosture();
  }

  function finishPostureRoutine() {
    const plan = getAdaptivePlan();
    pRunning = false;
    pComplete = true;
    pRemain = 0;
    clearInterval(pInterval);
    releaseWakeLock();
    const d = getDay(todayKey(), true);
    d.postureDone = true;
    d.postureWeek = plan.week;
    saveState();
    soundComplete();
    speakCue(`Session complete. Great work, Ramis. Tall posture, strong recovery.`, { interrupt: true });
    sendNotification("Posture Complete", `Week ${plan.week} (${plan.title}) done.`);
    sync3DToCurrentExercise();
    renderPosture();
    renderToday();
    showToast(`Week ${plan.week} posture routine done!`);
  }

  function openPainCheckModal(ex, isLastExercise) {
    pRunning = false;
    clearInterval(pInterval);
    releaseWakeLock();
    pPendingPainEx = ex;
    pPendingAdvanceCtx = { isLastExercise };
    pSelectedPain = 0;
    pSelectedFormTag = "Smooth";

    document.getElementById("pain-check-eyebrow").textContent = `After ${ex.name}`;
    document.getElementById("pain-check-title").textContent = "Lower back pain? (0–3)";
    document.getElementById("pain-check-sub").textContent = isLastExercise
      ? "Final check before finishing today's session."
      : "Quick form check — your next session adapts automatically.";
    document.getElementById("pain-stop-warning").hidden = true;
    document.getElementById("btn-pain-stop-session").hidden = true;
    document.getElementById("btn-pain-continue").textContent = isLastExercise ? "Save & Finish" : "Save & Next Exercise";

    document.querySelectorAll(".pain-btn").forEach((b) => {
      const sel = Number(b.dataset.pain) === 0;
      b.classList.toggle("is-selected", sel);
      b.setAttribute("aria-checked", String(sel));
    });
    document.querySelectorAll("#pain-form-chips .chip").forEach((c) => {
      c.classList.toggle("is-active", c.dataset.formTag === "Smooth");
    });

    openModal("modal-pain-check");
    speakCue(`${ex.name} complete. Check in: any lower back pain from zero to three?`, { interrupt: true });
  }

  document.querySelectorAll(".pain-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      pSelectedPain = Number(btn.dataset.pain);
      document.querySelectorAll(".pain-btn").forEach((b) => {
        const sel = Number(b.dataset.pain) === pSelectedPain;
        b.classList.toggle("is-selected", sel);
        b.setAttribute("aria-checked", String(sel));
      });
      const isSharp = pSelectedPain >= 3;
      document.getElementById("pain-stop-warning").hidden = !isSharp;
      document.getElementById("btn-pain-stop-session").hidden = !isSharp;
      document.getElementById("btn-pain-continue").textContent = isSharp
        ? "Log Flag & Rest"
        : (pPendingAdvanceCtx?.isLastExercise ? "Save & Finish" : "Save & Next Exercise");
      if (isSharp) {
        speakCue("Stop immediately. Sharp lower back pain means rest today.", { interrupt: true });
      }
    });
  });

  document.querySelectorAll("#pain-form-chips .chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      pSelectedFormTag = chip.dataset.formTag;
      document.querySelectorAll("#pain-form-chips .chip").forEach((c) => c.classList.toggle("is-active", c === chip));
    });
  });

  function savePainCheckAndProceed(stopSession = false) {
    if (pPendingPainEx) {
      const exId = pPendingPainEx.id;
      const d = getDay(todayKey(), true);
      if (!d.exerciseChecks) d.exerciseChecks = {};
      d.exerciseChecks[exId] = {
        pain: pSelectedPain,
        form: pSelectedFormTag,
        time: nowHM()
      };
      if (!state.trainer) state.trainer = { lastPain: {}, history: [] };
      state.trainer.lastPain[exId] = pSelectedPain;
      state.trainer.history.unshift({
        date: todayKey(),
        exerciseId: exId,
        pain: pSelectedPain,
        form: pSelectedFormTag
      });
      state.trainer.history = state.trainer.history.slice(0, 60);
      saveState();
    }

    const wasLast = Boolean(pPendingAdvanceCtx?.isLastExercise);
    const painLogged = pSelectedPain;
    pPendingPainEx = null;
    pPendingAdvanceCtx = null;
    closeModal("modal-pain-check");

    if (stopSession || painLogged >= 3) {
      showToast("Sharp pain flagged — session stopped safely.");
      renderToday();
      renderPosture();
      return;
    }

    if (painLogged === 2) {
      showToast("Discomfort logged — next session adjusted gently.");
    }

    if (wasLast) {
      finishPostureRoutine();
    } else {
      const plan = getAdaptivePlan();
      pExIdx = Math.min(plan.exercises.length - 1, pExIdx + 1);
      pSetNum = 1;
      pIsRest = false;
      const nextEx = plan.exercises[pExIdx];
      pTotalDur = nextEx.workSec;
      pRemain = nextEx.workSec;
      pLastCountdownBeep = null;
      pLastSpokenRep = 0;
      pCurrentCueText = nextEx.meta.formCues[0] || "Ribs down";
      sync3DToCurrentExercise();
      renderPosture();
      startPostureInterval(true);
    }
  }

  document.getElementById("btn-pain-continue").addEventListener("click", () => savePainCheckAndProceed(false));
  document.getElementById("btn-pain-stop-session").addEventListener("click", () => savePainCheckAndProceed(true));

  function advancePostureStep(manualSkip = false) {
    const plan = getAdaptivePlan();
    const ex = plan.exercises[pExIdx];

    if (pComplete) return;

    if (!pIsRest) {
      if (!manualSkip) soundBeep();

      const moreSets = pSetNum < ex.sets;
      const moreExercises = pExIdx < plan.exercises.length - 1;

      if (!moreSets && !moreExercises) {
        if (!manualSkip) {
          openPainCheckModal(ex, true);
        } else {
          finishPostureRoutine();
        }
        return;
      }

      if (!moreSets && moreExercises && !manualSkip) {
        openPainCheckModal(ex, false);
        return;
      }

      if (manualSkip) {
        if (moreSets) {
          pSetNum++;
        } else {
          pExIdx++;
          pSetNum = 1;
        }
        pIsRest = false;
        const nextEx = plan.exercises[pExIdx];
        pTotalDur = nextEx.workSec;
        pRemain = nextEx.workSec;
        pLastCountdownBeep = null;
        pLastSpokenRep = 0;
        pCurrentCueText = nextEx.meta.formCues[0] || "Ribs down";
        if (pRunning) pEndAt = Date.now() + pRemain * 1000;
      } else {
        // Enter rest timer
        pIsRest = true;
        pTotalDur = ex.restSec;
        pRemain = ex.restSec;
        pLastCountdownBeep = null;
        pLastRestBeep = null;
        pCurrentCueText = "Shake out & breathe";
        speakCue(`Nice control, Ramis. Set complete. Rest ${ex.restSec} seconds.`, { interrupt: true });
        if (state.settings.autoAdvance && pRunning) {
          pEndAt = Date.now() + pRemain * 1000;
        } else {
          pRunning = false;
          clearInterval(pInterval);
        }
      }
    } else {
      // Rest finished -> advance to next set or exercise
      if (!manualSkip) soundRestEnd();
      const moreSets = pSetNum < ex.sets;
      if (moreSets) {
        pSetNum++;
      } else {
        pExIdx++;
        pSetNum = 1;
      }
      pIsRest = false;
      const nextEx = plan.exercises[pExIdx];
      pTotalDur = nextEx.workSec;
      pRemain = nextEx.workSec;
      pLastCountdownBeep = null;
      pLastSpokenRep = 0;
      pCurrentCueText = nextEx.meta.formCues[0] || "Ribs down";
      speakCue(`Set ${pSetNum}, ${nextEx.meta.voiceName}. Begin.`, { interrupt: true });
      if (state.settings.autoAdvance && pRunning) {
        pEndAt = Date.now() + pRemain * 1000;
      } else if (!state.settings.autoAdvance) {
        pRunning = false;
        clearInterval(pInterval);
      }
    }
    sync3DToCurrentExercise();
    renderPosture();
  }

  function startPostureInterval(announceExercise = false) {
    const plan = getAdaptivePlan();
    const ex = plan.exercises[pExIdx];
    pRunning = true;
    pEndAt = Date.now() + pRemain * 1000;
    requestWakeLock();
    soundTick();
    if (announceExercise && !pIsRest) {
      speakCue(`${ex.meta.voiceName}. ${ex.meta.introCue}`, { interrupt: true });
      pLastSpokenRep = 0;
    }
    sync3DToCurrentExercise();
    renderPosture();
    clearInterval(pInterval);
    pInterval = setInterval(() => {
      pRemain = Math.max(0, (pEndAt - Date.now()) / 1000);
      const secInt = Math.ceil(pRemain);
      const curPlan = getAdaptivePlan();
      const curEx = curPlan.exercises[pExIdx];

      if (!pIsRest && !pComplete) {
        const elapsed = Math.max(0, pTotalDur - pRemain);
        const curRepFloat = elapsed / curEx.repDurationSec;
        const curRep = Math.min(curEx.targetReps, Math.floor(curRepFloat) + 1);
        if (trainer3d) trainer3d.setSyncedPhase(curRepFloat);

        // Speak rep count + occasional crisp form reminder synced to rep start!
        if (curRep > pLastSpokenRep && pRemain > 3) {
          pLastSpokenRep = curRep;
          const cueIdx = (curRep - 1) % curEx.meta.formCues.length;
          const formCue = curEx.meta.formCues[cueIdx];
          pCurrentCueText = formCue.charAt(0).toUpperCase() + formCue.slice(1);
          if (curRep === 1 && announceExercise && elapsed < 1.2) {
            // Avoid interrupting intro sentence on very first second
          } else if (curRep % 2 === 0) {
            speakCue(`${curRep}. ${formCue}`);
          } else {
            speakCue(`${curRep}`);
          }
        }
      } else if (pIsRest) {
        if (secInt === 10 && pLastRestBeep !== 10) {
          pLastRestBeep = 10;
          speakCue("Ten seconds.");
        }
      }

      if (secInt <= 3 && secInt >= 1 && pLastCountdownBeep !== secInt) {
        pLastCountdownBeep = secInt;
        soundTick();
        if (pIsRest) speakCue(`${secInt}`, { interrupt: true });
      }

      renderPosture();
      if (pRemain <= 0) {
        advancePostureStep(false);
      }
    }, 100);
  }

  function renderPosture() {
    const unlocked = getUnlockedWeek();
    if (selectedPostureWeek > unlocked) selectedPostureWeek = unlocked;
    const plan = getAdaptivePlan();
    const ex = plan.exercises[pExIdx] || plan.exercises[0];
    const day = getDay(todayKey());

    // Header & week strip
    document.getElementById("posture-week-title").textContent = `Week ${plan.week} — ${plan.title}`;
    document.getElementById("posture-week-desc").textContent = plan.desc;
    const wkStatus = document.getElementById("posture-week-status");
    wkStatus.textContent = plan.week === unlocked ? "Current Level" : "Unlocked";

    const strip = document.getElementById("week-strip");
    strip.innerHTML = "";
    POSTURE_WEEKS.forEach((wk) => {
      const isLocked = wk.week > unlocked;
      const isSelected = wk.week === selectedPostureWeek;
      const daysLeft = daysUntilWeek(wk.week);
      const pill = document.createElement("button");
      pill.type = "button";
      pill.className = "week-pill" + (isSelected ? " is-selected" : "") + (isLocked ? " is-locked" : "");
      pill.setAttribute("role", "option");
      pill.setAttribute("aria-selected", String(isSelected));
      pill.innerHTML = `
        <span class="week-pill-num">Wk ${wk.week}</span>
        <span class="week-pill-meta">${isLocked ? `${daysLeft}d` : `${wk.exercises[0].sets} sets`}</span>
      `;
      pill.addEventListener("click", () => {
        if (isLocked) {
          showToast(`Week ${wk.week} unlocks in ${daysLeft} day${daysLeft === 1 ? "" : "s"}`);
          return;
        }
        selectedPostureWeek = wk.week;
        resetPostureSession(true);
      });
      strip.appendChild(pill);
    });

    // Adaptive / Pain Strip
    const adaptStrip = document.getElementById("adaptive-strip");
    const adaptText = document.getElementById("adaptive-strip-text");
    const clearPainBtn = document.getElementById("btn-clear-pain-flag");
    adaptStrip.className = "adaptive-strip";
    if (ex.lastPain >= 3) {
      adaptStrip.classList.add("is-pain-stop");
      adaptText.innerHTML = `<strong>STOP warning on ${escapeHtml(ex.name)}.</strong> Sharp pain (3/3) flagged last time. Skip or rest until pain-free.`;
      clearPainBtn.hidden = false;
    } else if (ex.lastPain === 2) {
      adaptStrip.classList.add("is-floor");
      adaptText.innerHTML = `<strong>Gentle adjustment.</strong> Lower-back discomfort (2/3) logged last time — smaller range &amp; shorter work.`;
      clearPainBtn.hidden = false;
    } else if (plan.mode === "floor") {
      adaptStrip.classList.add("is-floor");
      adaptText.innerHTML = `<strong>${plan.modeLabel}.</strong> ${plan.modeDesc}`;
      clearPainBtn.hidden = true;
    } else if (plan.mode === "challenge") {
      adaptStrip.classList.add("is-challenge");
      adaptText.innerHTML = `<strong>${plan.modeLabel}.</strong> ${plan.modeDesc}`;
      clearPainBtn.hidden = true;
    } else {
      adaptText.innerHTML = `<strong>${plan.modeLabel}.</strong> ${plan.modeDesc}`;
      clearPainBtn.hidden = true;
    }

    // Done badge
    const doneBadge = document.getElementById("posture-done-badge");
    doneBadge.textContent = day.postureDone ? "Done today" : "Not done";
    doneBadge.className = "status-label" + (day.postureDone ? " is-done" : "");
    document.getElementById("btn-posture-mark-done").textContent = day.postureDone ? "Undo today's completion" : "Mark today's routine done";

    // Sync 3D viewport HUD & legend
    if (activeView === "posture") {
      ensureTrainer3D();
    }
    sync3DToCurrentExercise();

    const cueOverlay = document.getElementById("stage3d-cue-overlay");
    cueOverlay.textContent = pComplete ? "Session complete" : pCurrentCueText;
    cueOverlay.className = "stage3d-cue-overlay" + (pIsRest ? " is-rest" : "");

    const repBadge = document.getElementById("stage3d-rep-badge");
    if (pRunning && !pIsRest && !pComplete) {
      const elapsed = Math.max(0, pTotalDur - pRemain);
      const repNum = Math.min(ex.targetReps, Math.floor(elapsed / ex.repDurationSec) + 1);
      repBadge.textContent = `Rep ${repNum}/${ex.targetReps}${trainer3dSlowMo ? " · 0.5×" : ""}`;
    } else if (pIsRest) {
      repBadge.textContent = `Rest · ${Math.ceil(pRemain)}s`;
    } else {
      repBadge.textContent = trainer3dSlowMo ? "Demo · 0.5×" : "Demo · 1×";
    }

    // 3D control buttons state
    document.getElementById("btn-view-side").classList.toggle("is-active", trainer3dView === "side");
    document.getElementById("btn-view-front").classList.toggle("is-active", trainer3dView === "front");
    document.getElementById("btn-slowmo").classList.toggle("is-active", trainer3dSlowMo);
    document.getElementById("btn-demo-pause").textContent = trainer3dDemoPlaying ? "Pause Demo" : "Play Demo";
    document.getElementById("btn-demo-pause").classList.toggle("is-active", !trainer3dDemoPlaying);

    const voiceBtn = document.getElementById("btn-voice-toggle");
    const voiceOn = Boolean(state.settings.voiceEnabled);
    voiceBtn.textContent = voiceOn ? "Voice On" : "Voice Off";
    voiceBtn.classList.toggle("is-voice-on", voiceOn);
    voiceBtn.setAttribute("aria-pressed", String(voiceOn));

    // Muscle legend
    const legendEl = document.getElementById("muscle-legend");
    legendEl.innerHTML = ex.meta.muscles.map((m) => `
      <span class="muscle-pill"><span class="muscle-swatch" style="background:${m.color};"></span>${escapeHtml(m.label)}</span>
    `).join("");

    // Compact synced ring visual
    const ring = document.getElementById("posture-ring");
    const frac = pTotalDur > 0 ? Math.max(0, Math.min(1, pRemain / pTotalDur)) : 0;
    const offset = RING_CIRC_POSTURE * (pComplete ? 0 : (1 - frac));
    ring.style.strokeDashoffset = offset.toFixed(2);
    ring.setAttribute("class", "ring-progress" + (pComplete ? " is-done" : (pIsRest ? " is-rest" : "")));

    const phaseEl = document.getElementById("posture-phase");
    const repCounterEl = document.getElementById("posture-rep-counter");
    if (pComplete) {
      phaseEl.textContent = "COMPLETE";
      phaseEl.className = "trainer-phase-tag is-done";
      document.getElementById("posture-clock").textContent = "DONE";
      repCounterEl.textContent = "All sets complete";
      document.getElementById("posture-set-meta").textContent = `Week ${plan.week} · ${plan.modeLabel}`;
      document.getElementById("posture-ex-name").textContent = "Great alignment work";
      document.getElementById("posture-ex-cue").textContent = "Notice how tall and open your shoulders feel. Keep ribs soft and feet flat.";
    } else if (pIsRest) {
      phaseEl.textContent = "REST";
      phaseEl.className = "trainer-phase-tag is-rest";
      document.getElementById("posture-clock").textContent = formatClock(pRemain);
      const nextIsSame = pSetNum < ex.sets;
      const nextName = nextIsSame ? ex.name : (plan.exercises[pExIdx + 1]?.name || ex.name);
      repCounterEl.textContent = `Next: ${nextName}`;
      document.getElementById("posture-set-meta").textContent = "Shake out & breathe slowly";
      document.getElementById("posture-ex-name").textContent = "Recovery breath";
      document.getElementById("posture-ex-cue").textContent = "Slow exhale through the mouth. Reset neutral pelvis before next set.";
    } else {
      phaseEl.textContent = pRunning ? "WORK" : "READY";
      phaseEl.className = "trainer-phase-tag";
      document.getElementById("posture-clock").textContent = formatClock(pRemain);
      if (pRunning) {
        const elapsed = Math.max(0, pTotalDur - pRemain);
        const repNum = Math.min(ex.targetReps, Math.floor(elapsed / ex.repDurationSec) + 1);
        repCounterEl.textContent = `Rep ${repNum} / ${ex.targetReps}`;
      } else {
        repCounterEl.textContent = ex.name;
      }
      document.getElementById("posture-set-meta").textContent = `Set ${pSetNum} / ${ex.sets} · ${ex.reps}`;
      document.getElementById("posture-ex-name").textContent = ex.name;
      document.getElementById("posture-ex-cue").textContent = ex.cue;
    }

    document.getElementById("btn-posture-start").textContent = pRunning
      ? "Pause"
      : (pComplete ? "Run Again" : (pRemain < pTotalDur ? "Resume" : "Start Trainer"));

    // Exercise list
    const listEl = document.getElementById("posture-exercise-list");
    listEl.innerHTML = "";
    plan.exercises.forEach((item, idx) => {
      const isDone = pComplete || idx < pExIdx;
      const isCurrent = !pComplete && idx === pExIdx;
      const painTag = item.lastPain >= 3
        ? " · ⚠ Pain 3"
        : (item.lastPain === 2 ? " · Gentle" : "");
      const row = document.createElement("button");
      row.type = "button";
      row.className = "exercise-row" + (isCurrent ? " is-current" : "") + (isDone ? " is-done" : "");
      row.innerHTML = `
        <span class="exercise-row-idx">${isDone ? "✓" : idx + 1}</span>
        <span class="exercise-row-info">
          <span class="exercise-row-name">${item.name}${painTag}</span>
          <span class="exercise-row-prescription">${item.sets} set${item.sets === 1 ? "" : "s"} × ${item.reps} · ${item.workSec}s / ${item.restSec}s</span>
        </span>
      `;
      row.addEventListener("click", () => {
        pExIdx = idx;
        pSetNum = 1;
        pIsRest = false;
        pComplete = false;
        pTotalDur = item.workSec;
        pRemain = item.workSec;
        pLastCountdownBeep = null;
        pLastSpokenRep = 0;
        pCurrentCueText = item.meta.formCues[0] || "Ribs down";
        if (pRunning) pEndAt = Date.now() + pRemain * 1000;
        sync3DToCurrentExercise();
        renderPosture();
      });
      listEl.appendChild(row);
    });

    // Auto-advance switch
    const sw = document.getElementById("switch-auto-advance");
    sw.classList.toggle("is-on", Boolean(state.settings.autoAdvance));
    sw.setAttribute("aria-checked", String(Boolean(state.settings.autoAdvance)));

    // Study resets count
    document.getElementById("study-count-badge").textContent = `${day.studyResets || 0} reset${day.studyResets === 1 ? "" : "s"}`;
    renderStudyTimer();
  }

  /* 3D & Voice Control Listeners */
  document.getElementById("btn-view-side").addEventListener("click", () => {
    trainer3dView = "side";
    if (trainer3d) trainer3d.setView("side");
    renderPosture();
  });
  document.getElementById("btn-view-front").addEventListener("click", () => {
    trainer3dView = "front";
    if (trainer3d) trainer3d.setView("front");
    renderPosture();
  });
  document.getElementById("btn-slowmo").addEventListener("click", () => {
    trainer3dSlowMo = !trainer3dSlowMo;
    if (trainer3d) trainer3d.setSlowMo(trainer3dSlowMo);
    renderPosture();
  });
  document.getElementById("btn-demo-pause").addEventListener("click", () => {
    trainer3dDemoPlaying = !trainer3dDemoPlaying;
    if (trainer3d) trainer3d.setPlaying(trainer3dDemoPlaying);
    renderPosture();
  });
  document.getElementById("btn-cam-reset").addEventListener("click", () => {
    if (trainer3d) trainer3d.resetCamera();
    showToast("Camera reset");
  });
  document.getElementById("btn-voice-toggle").addEventListener("click", () => {
    state.settings.voiceEnabled = !state.settings.voiceEnabled;
    saveState();
    if (!state.settings.voiceEnabled) cancelSpeech();
    else speakCue("Trainer voice on", { force: true, interrupt: true });
    renderPosture();
  });
  document.getElementById("btn-clear-pain-flag").addEventListener("click", () => {
    const plan = getAdaptivePlan();
    const ex = plan.exercises[pExIdx];
    if (state.trainer?.lastPain) {
      delete state.trainer.lastPain[ex.id];
      saveState();
    }
    showToast(`Cleared pain flag for ${ex.name}`);
    resetPostureSession(true);
    renderToday();
  });

  document.getElementById("btn-posture-start").addEventListener("click", () => {
    ensureAudio();
    if (pRunning) {
      pRunning = false;
      clearInterval(pInterval);
      cancelSpeech();
      releaseWakeLock();
      sync3DToCurrentExercise();
      renderPosture();
      return;
    }
    if (pComplete) {
      resetPostureSession(true);
    }
    const plan = getAdaptivePlan();
    const ex = plan.exercises[pExIdx];
    if (ex.lastPain >= 3) {
      showToast("Sharp pain flagged — clear flag only when pain-free.");
      speakCue("Stop warning active. Please skip this exercise until pain-free.", { interrupt: true });
      return;
    }
    const isFresh = pRemain >= pTotalDur - 0.5 && !pIsRest;
    startPostureInterval(isFresh);
  });

  document.getElementById("btn-posture-skip").addEventListener("click", () => {
    ensureAudio();
    advancePostureStep(true);
  });

  document.getElementById("btn-posture-reset").addEventListener("click", () => {
    resetPostureSession(true);
  });

  document.getElementById("switch-auto-advance").addEventListener("click", () => {
    state.settings.autoAdvance = !state.settings.autoAdvance;
    saveState();
    renderPosture();
  });

  document.getElementById("btn-posture-mark-done").addEventListener("click", () => {
    const d = getDay(todayKey(), true);
    d.postureDone = !d.postureDone;
    if (d.postureDone) {
      d.postureWeek = selectedPostureWeek;
      soundComplete();
    }
    saveState();
    renderPosture();
    renderToday();
    showToast(d.postureDone ? "Posture routine marked done!" : "Posture unmarked");
  });

  // Study Posture Reminder (25 min default)
  let studyPresetMin = 25;
  let studyRemain = 25 * 60;
  let studyRunning = false;
  let studyEndAt = null;
  let studyInterval = null;

  function renderStudyTimer() {
    document.getElementById("study-clock").textContent = formatClock(studyRemain);
    document.getElementById("btn-study-start").textContent = studyRunning
      ? "Pause Study Block"
      : (studyRemain < studyPresetMin * 60 && studyRemain > 0 ? "Resume Study Block" : "Start Study Block");
    const phase = document.getElementById("study-phase");
    if (studyRunning) {
      phase.textContent = "FOCUSING — BAC";
      phase.className = "mini-timer-phase";
    } else if (studyRemain <= 0) {
      phase.textContent = "RESET POSTURE";
      phase.className = "mini-timer-phase is-done";
    } else {
      phase.textContent = "STUDY BLOCK";
      phase.className = "mini-timer-phase";
    }
  }

  function startStudyBlock() {
    ensureAudio();
    if (studyRemain <= 0) studyRemain = studyPresetMin * 60;
    studyRunning = true;
    studyEndAt = Date.now() + studyRemain * 1000;
    soundTick();
    renderStudyTimer();
    clearInterval(studyInterval);
    studyInterval = setInterval(() => {
      studyRemain = Math.max(0, (studyEndAt - Date.now()) / 1000);
      renderStudyTimer();
      if (studyRemain <= 0) {
        studyRunning = false;
        clearInterval(studyInterval);
        soundComplete();
        sendNotification("Posture Reset — 25 min up!", "Stand & walk 60s, feet flat, book raised eye-level.");
        openModal("modal-study-alert");
        renderStudyTimer();
      }
    }, 250);
  }

  document.querySelectorAll("[data-study-min]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (studyRunning) return;
      studyPresetMin = Number(btn.dataset.studyMin);
      studyRemain = studyPresetMin * 60;
      document.querySelectorAll("[data-study-min]").forEach((b) => b.classList.toggle("is-active", b === btn));
      renderStudyTimer();
    });
  });

  document.getElementById("btn-study-start").addEventListener("click", () => {
    if (studyRunning) {
      studyRunning = false;
      clearInterval(studyInterval);
      renderStudyTimer();
      return;
    }
    startStudyBlock();
  });

  document.getElementById("btn-study-reset").addEventListener("click", () => {
    studyRunning = false;
    clearInterval(studyInterval);
    studyRemain = studyPresetMin * 60;
    renderStudyTimer();
  });

  document.getElementById("btn-study-alert-dismiss").addEventListener("click", () => {
    const d = getDay(todayKey(), true);
    d.studyResets = (d.studyResets || 0) + 1;
    saveState();
    studyRemain = studyPresetMin * 60;
    closeModal("modal-study-alert");
    renderPosture();
  });

  document.getElementById("btn-study-alert-next").addEventListener("click", () => {
    const d = getDay(todayKey(), true);
    d.studyResets = (d.studyResets || 0) + 1;
    saveState();
    studyRemain = studyPresetMin * 60;
    closeModal("modal-study-alert");
    renderPosture();
    startStudyBlock();
  });

  /* ============================================================
     MODULE 2: DIET
     ============================================================ */
  function addMeal(name, kcal, protein) {
    const d = getDay(todayKey(), true);
    const meal = {
      id: uid("m"),
      name: name.trim(),
      kcal: Math.max(0, Math.round(Number(kcal) || 0)),
      protein: Math.max(0, Math.round(Number(protein) || 0)),
      time: nowHM()
    };
    d.meals.unshift(meal);
    saveState();
    soundTick();
    renderDiet();
    renderToday();
    showToast(`Logged ${meal.name} (+${meal.protein}g P)`, () => {
      const dd = getDay(todayKey(), true);
      dd.meals = dd.meals.filter((x) => x.id !== meal.id);
      saveState();
      renderDiet();
      renderToday();
    });
  }

  function renderDiet() {
    const day = getDay(todayKey());
    const { kcal, protein } = computeDayTotals(day);
    const minK = Number(state.settings.kcalMin) || 2100;
    const maxK = Number(state.settings.kcalMax) || 2300;
    const pGoal = Number(state.settings.proteinTarget) || 140;
    const wGoal = Number(state.settings.waterTarget) || 10;

    // Calorie ring (scale max = maxK + 200)
    const kcalScale = maxK + 200;
    const kFrac = Math.min(1, kcal / kcalScale);
    const kFill = document.getElementById("ring-kcal-fill");
    kFill.style.strokeDashoffset = (RING_CIRC_MACRO * (1 - kFrac)).toFixed(2);
    kFill.setAttribute("class", "macro-ring-fill");
    const zoneBadge = document.getElementById("diet-zone-badge");
    zoneBadge.className = "status-label";

    if (kcal >= minK && kcal <= maxK) {
      kFill.classList.add("is-in-zone");
      zoneBadge.textContent = "In target zone";
      zoneBadge.classList.add("is-done");
    } else if (kcal > maxK) {
      kFill.classList.add("is-over");
      zoneBadge.textContent = `+${kcal - maxK} over`;
      zoneBadge.classList.add("is-active");
    } else {
      zoneBadge.textContent = `${minK - kcal} kcal to min`;
    }

    document.getElementById("diet-kcal-val").textContent = kcal;
    document.getElementById("diet-kcal-caption").textContent =
      kcal < minK ? `Goal: ${minK}–${maxK}` : (kcal <= maxK ? `Hit (${minK}–${maxK})` : `Above ${maxK} kcal`);

    // Protein ring
    const pFrac = Math.min(1, protein / pGoal);
    const pFill = document.getElementById("ring-protein-fill");
    pFill.style.strokeDashoffset = (RING_CIRC_MACRO * (1 - pFrac)).toFixed(2);
    document.getElementById("diet-protein-val").textContent = `${protein}g`;
    document.getElementById("diet-protein-caption").textContent =
      protein >= pGoal ? `Target hit (+${protein - pGoal}g)` : `${pGoal - protein}g left`;

    // Rules
    const rulesGrid = document.getElementById("diet-rules-grid");
    rulesGrid.innerHTML = "";
    let ruleDoneCount = 0;
    DIET_RULES.forEach((rule) => {
      const done = Boolean(day.rules[rule.id]);
      if (done) ruleDoneCount++;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "rule-pill" + (done ? " is-done" : "");
      btn.innerHTML = `
        <span class="rule-dot" aria-hidden="true">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
        </span>
        <span>${rule.label}</span>
      `;
      btn.addEventListener("click", () => {
        const d = getDay(todayKey(), true);
        d.rules[rule.id] = !d.rules[rule.id];
        saveState();
        if (d.rules[rule.id]) soundTick();
        renderDiet();
      });
      rulesGrid.appendChild(btn);
    });
    const rBadge = document.getElementById("rules-status-badge");
    rBadge.textContent = `${ruleDoneCount} / ${DIET_RULES.length}`;
    rBadge.className = "status-label" + (ruleDoneCount === DIET_RULES.length ? " is-done" : "");

    // Water tracker
    const glasses = day.water || 0;
    const liters = (glasses * 0.25).toFixed(2).replace(/\.00$/, "");
    document.getElementById("water-header-val").textContent = `${glasses} / ${wGoal} (${liters}L)`;
    const waterGrid = document.getElementById("water-grid");
    waterGrid.innerHTML = "";
    for (let i = 1; i <= wGoal; i++) {
      const filled = i <= glasses;
      const gBtn = document.createElement("button");
      gBtn.type = "button";
      gBtn.className = "glass-btn" + (filled ? " is-filled" : "");
      gBtn.setAttribute("aria-label", `Set water to ${i} glasses`);
      gBtn.innerHTML = `
        <svg width="18" height="18" viewBox="0 0 24 24" fill="${filled ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"></path></svg>
        <span>${i}</span>
      `;
      gBtn.addEventListener("click", () => {
        const d = getDay(todayKey(), true);
        d.water = (d.water === i) ? i - 1 : i;
        saveState();
        soundTick();
        renderDiet();
        renderToday();
      });
      waterGrid.appendChild(gBtn);
    }

    // Quick-add meals
    const qGrid = document.getElementById("quick-meals-grid");
    qGrid.innerHTML = "";
    state.quickMeals.forEach((qm) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "quick-meal-btn";
      btn.innerHTML = `
        <span class="quick-meal-name">${escapeHtml(qm.name)}</span>
        <span class="quick-meal-macros">${qm.kcal} kcal · <span>${qm.protein}g P</span></span>
      `;
      btn.addEventListener("click", () => addMeal(qm.name, qm.kcal, qm.protein));
      qGrid.appendChild(btn);
    });

    // Logged meals list
    const logList = document.getElementById("meal-log-list");
    document.getElementById("meal-count-badge").textContent = `${day.meals.length} meal${day.meals.length === 1 ? "" : "s"}`;
    logList.innerHTML = "";
    if (day.meals.length === 0) {
      logList.innerHTML = `<div class="empty-state">No meals logged yet today. Tap any quick-add card above.</div>`;
    } else {
      day.meals.forEach((m) => {
        const row = document.createElement("div");
        row.className = "meal-log-item";
        row.innerHTML = `
          <div class="meal-log-info">
            <span class="meal-log-name">${escapeHtml(m.name)}</span>
            <span class="meal-log-meta">${m.time || ""} · ${m.kcal} kcal · <strong>${m.protein}g protein</strong></span>
          </div>
          <button class="icon-btn" type="button" aria-label="Delete ${escapeHtml(m.name)}" style="width:38px;height:38px;color:var(--text-muted);">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14H6L5 6"></path><path d="M10 11v6"></path><path d="M14 11v6"></path></svg>
          </button>
        `;
        row.querySelector("button").addEventListener("click", () => {
          const d = getDay(todayKey(), true);
          const idx = d.meals.findIndex((x) => x.id === m.id);
          if (idx === -1) return;
          const removed = d.meals.splice(idx, 1)[0];
          saveState();
          renderDiet();
          renderToday();
          showToast(`Removed ${removed.name}`, () => {
            const dd = getDay(todayKey(), true);
            dd.meals.splice(Math.min(idx, dd.meals.length), 0, removed);
            saveState();
            renderDiet();
            renderToday();
          });
        });
        logList.appendChild(row);
      });
    }
  }

  document.getElementById("btn-water-plus").addEventListener("click", () => {
    const d = getDay(todayKey(), true);
    d.water = Math.min(30, (d.water || 0) + 1);
    saveState();
    soundTick();
    renderDiet();
    renderToday();
  });

  document.getElementById("btn-water-minus").addEventListener("click", () => {
    const d = getDay(todayKey(), true);
    d.water = Math.max(0, (d.water || 0) - 1);
    saveState();
    renderDiet();
    renderToday();
  });

  document.getElementById("btn-open-custom-meal").addEventListener("click", () => {
    document.getElementById("custom-meal-form").reset();
    openModal("modal-meal");
    setTimeout(() => document.getElementById("meal-name-input").focus(), 120);
  });

  document.getElementById("custom-meal-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("meal-name-input").value.trim();
    const kcal = Number(document.getElementById("meal-kcal-input").value);
    const protein = Number(document.getElementById("meal-protein-input").value);
    const saveQuick = document.getElementById("meal-save-quick").checked;
    if (!name) return;
    if (saveQuick) {
      state.quickMeals.push({ id: uid("qm"), name, kcal: Math.round(kcal), protein: Math.round(protein) });
      saveState();
    }
    addMeal(name, kcal, protein);
    closeModal("modal-meal");
  });

  /* ============================================================
     MODULE 4: PROGRESS
     ============================================================ */
  const nowDate = new Date();
  let calYear = nowDate.getFullYear();
  let calMonth = nowDate.getMonth();
  let compareMode = "side"; // "side" | "slider"
  let compareIdA = null;
  let compareIdB = null;

  document.getElementById("btn-cal-prev").addEventListener("click", () => {
    calMonth--;
    if (calMonth < 0) {
      calMonth = 11;
      calYear--;
    }
    renderCalendar();
  });

  document.getElementById("btn-cal-next").addEventListener("click", () => {
    calMonth++;
    if (calMonth > 11) {
      calMonth = 0;
      calYear++;
    }
    renderCalendar();
  });

  function computeStreaks() {
    const activeKeys = Object.keys(state.days)
      .filter((k) => {
        const res = computeDayScore(state.days[k]);
        return res.tier !== "none";
      })
      .sort();

    if (activeKeys.length === 0) return { current: 0, best: 0 };

    // Best run
    let best = 1;
    let run = 1;
    for (let i = 1; i < activeKeys.length; i++) {
      if (diffDays(activeKeys[i - 1], activeKeys[i]) === 1) {
        run++;
        if (run > best) best = run;
      } else {
        run = 1;
      }
    }

    // Current run (allows today not yet logged if yesterday was logged)
    const today = todayKey();
    const lastSet = new Set(activeKeys);
    let cursor = lastSet.has(today) ? today : addDays(today, -1);
    let current = 0;
    while (lastSet.has(cursor)) {
      current++;
      cursor = addDays(cursor, -1);
    }

    return { current, best };
  }

  function renderCalendar() {
    document.getElementById("cal-month-label").textContent = formatMonthTitle(calYear, calMonth);
    const grid = document.getElementById("cal-grid");
    grid.innerHTML = "";

    const first = new Date(calYear, calMonth, 1);
    const startOffset = (first.getDay() + 6) % 7; // Monday = 0
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    const today = todayKey();

    let loggedCount = 0;
    let energySum = 0;
    let energyCount = 0;

    for (let i = 0; i < startOffset; i++) {
      const empty = document.createElement("div");
      empty.className = "cal-cell is-empty";
      grid.appendChild(empty);
    }

    for (let dNum = 1; dNum <= daysInMonth; dNum++) {
      const key = `${calYear}-${pad2(calMonth + 1)}-${pad2(dNum)}`;
      const day = state.days[key];
      const { tier } = computeDayScore(day);
      const isFuture = key > today;
      const isToday = key === today;

      if (day && hasAnyData(day)) {
        loggedCount++;
        if (day.energy !== null) {
          energySum += day.energy;
          energyCount++;
        }
      }

      const cell = document.createElement("button");
      cell.type = "button";
      cell.className = "cal-cell" +
        (tier !== "none" ? ` tier-${tier}` : "") +
        (isToday ? " is-today" : "") +
        (isFuture ? " is-future" : "");
      cell.setAttribute("aria-label", `Open ${key}`);

      const dots = [];
      if (day?.postureDone) dots.push('<span class="cal-dot" title="Posture"></span>');
      if (day?.walkDone || day?.boxingDone) dots.push('<span class="cal-dot" title="Move"></span>');
      if (day?.doses?.morning?.taken && day?.doses?.evening?.taken) dots.push('<span class="cal-dot" title="Doses"></span>');

      cell.innerHTML = `<span>${dNum}</span>${dots.length ? `<span class="cal-dots">${dots.join("")}</span>` : ""}`;
      cell.addEventListener("click", () => openDayModal(key));
      grid.appendChild(cell);
    }

    const { current, best } = computeStreaks();
    document.getElementById("stat-month-days").textContent = loggedCount;
    document.getElementById("stat-streak-cur").textContent = current;
    document.getElementById("stat-streak-best").textContent = best;
    document.getElementById("stat-avg-energy").textContent = energyCount > 0 ? (energySum / energyCount).toFixed(1) : "—";
    document.getElementById("progress-momentum-pill").textContent = `${current}d run`;
  }

  function openDayModal(key) {
    const day = getDay(key, false);
    const { kcal, protein } = computeDayTotals(day);
    const { score, tier } = computeDayScore(day);
    const title = parseDateKey(key).toLocaleDateString(undefined, { weekday: "short", month: "long", day: "numeric" });
    document.getElementById("modal-day-title").textContent = title;

    const body = document.getElementById("modal-day-body");
    const tierLabel = tier === "strong" ? "Strong day" : (tier === "solid" ? "Solid day" : (tier === "low-win" ? "Low-energy win" : (tier === "data" ? "Logged data" : "No entry (just data)")));

    body.innerHTML = `
      <div class="stats-row" style="margin-bottom:4px;">
        <div class="stat-box"><div class="stat-val">${day.energy ?? "—"}</div><div class="stat-lbl">Energy</div></div>
        <div class="stat-box"><div class="stat-val">${score || "—"}</div><div class="stat-lbl">Score</div></div>
        <div class="stat-box"><div class="stat-val">${kcal}</div><div class="stat-lbl">Kcal</div></div>
        <div class="stat-box"><div class="stat-val">${protein}g</div><div class="stat-lbl">Protein</div></div>
      </div>
      <div class="card-sub" style="text-align:center;margin-bottom:6px;">${tierLabel} · Water: ${day.water || 0} glasses · Study resets: ${day.studyResets || 0}</div>
      <div class="check-list">
        <button type="button" class="check-item ${day.postureDone ? "is-checked" : ""}" data-edit-field="postureDone">
          <span class="check-box"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"></polyline></svg></span>
          <span class="check-text"><span class="check-title">Posture routine</span></span>
        </button>
        <button type="button" class="check-item ${day.walkDone ? "is-checked" : ""}" data-edit-field="walkDone">
          <span class="check-box"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"></polyline></svg></span>
          <span class="check-text"><span class="check-title">Daily walk</span></span>
        </button>
        <button type="button" class="check-item ${day.sleepProtected ? "is-checked" : ""}" data-edit-field="sleepProtected">
          <span class="check-box"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"></polyline></svg></span>
          <span class="check-text"><span class="check-title">Sleep window protected</span></span>
        </button>
      </div>
    `;
    body.querySelectorAll("[data-edit-field]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const field = btn.dataset.editField;
        const d = getDay(key, true);
        d[field] = !d[field];
        saveState();
        openDayModal(key);
        renderCalendar();
        renderGrades();
        if (key === todayKey()) renderToday();
      });
    });
    openModal("modal-day");
  }

  function renderGrades() {
    const list = document.getElementById("grades-list");
    list.innerHTML = "";
    const monthMap = {};

    // Always include current month
    const curMonthKey = todayKey().slice(0, 7);
    monthMap[curMonthKey] = [];

    Object.entries(state.days).forEach(([dateKey, day]) => {
      if (!hasAnyData(day)) return;
      const mKey = dateKey.slice(0, 7);
      if (!monthMap[mKey]) monthMap[mKey] = [];
      monthMap[mKey].push({ key: dateKey, day });
    });

    const keys = Object.keys(monthMap).sort().reverse();
    keys.forEach((mKey) => {
      const entries = monthMap[mKey];
      const card = document.createElement("div");
      card.className = "grade-card";

      if (entries.length === 0) {
        card.innerHTML = `
          <div class="grade-badge">—</div>
          <div class="grade-info">
            <div class="grade-month-row">
              <span class="grade-month">${formatLongMonth(mKey)}</span>
              <span class="grade-days">0 days logged</span>
            </div>
            <div class="grade-metrics">Start logging energy, walk, or meals to build this month's grade.</div>
          </div>
        `;
      } else {
        let sumScore = 0;
        let postureCnt = 0;
        let proteinCnt = 0;
        let doseHit = 0;
        let sleepCnt = 0;

        entries.forEach(({ day }) => {
          sumScore += computeDayScore(day).score;
          if (day.postureDone) postureCnt++;
          if (computeDayTotals(day).protein >= state.settings.proteinTarget * 0.85) proteinCnt++;
          if (day.doses?.morning?.taken && day.doses?.evening?.taken) doseHit++;
          if (day.sleepProtected) sleepCnt++;
        });

        const avg = sumScore / entries.length;
        const grade = scoreToGrade(avg);
        const pct = (n) => Math.round((n / entries.length) * 100);

        card.innerHTML = `
          <div class="grade-badge grade-${grade}">${grade}</div>
          <div class="grade-info">
            <div class="grade-month-row">
              <span class="grade-month">${formatLongMonth(mKey)}</span>
              <span class="grade-days">${entries.length} logged · avg ${Math.round(avg)}</span>
            </div>
            <div class="grade-metrics">
              <span>Posture ${pct(postureCnt)}%</span>
              <span>Protein ${pct(proteinCnt)}%</span>
              <span>Doses ${pct(doseHit)}%</span>
              <span>Sleep ${pct(sleepCnt)}%</span>
            </div>
          </div>
        `;
      }
      list.appendChild(card);
    });
  }

  /* ---------------- Weekly Weight ---------------- */
  function renderWeight() {
    const entries = [...state.weights].sort((a, b) => a.date.localeCompare(b.date));
    const baseline = Number(state.settings.baselineWeight) || 77.0;
    document.getElementById("weight-count-badge").textContent = `${entries.length} entr${entries.length === 1 ? "y" : "ies"}`;

    if (entries.length === 0) {
      document.getElementById("weight-current").textContent = `${baseline.toFixed(1)} kg`;
      document.getElementById("weight-delta").textContent = "Baseline ~77.0 kg";
    } else {
      const latest = entries[entries.length - 1];
      const delta = latest.kg - baseline;
      const sign = delta > 0 ? "+" : "";
      document.getElementById("weight-current").textContent = `${latest.kg.toFixed(1)} kg`;
      document.getElementById("weight-delta").textContent = `${sign}${delta.toFixed(1)} kg vs ${baseline.toFixed(1)}`;
    }

    // Inline SVG Line Chart
    const wrap = document.getElementById("weight-chart-wrap");
    if (entries.length < 2) {
      wrap.innerHTML = `<div class="empty-state" style="padding:18px 8px;">Log 2+ weekly entries to see your trend curve.</div>`;
    } else {
      const w = 360;
      const h = 140;
      const padL = 36;
      const padR = 14;
      const padT = 14;
      const padB = 26;
      const vals = entries.map((e) => e.kg);
      const minV = Math.min(...vals, baseline) - 0.8;
      const maxV = Math.max(...vals, baseline) + 0.8;
      const range = Math.max(0.5, maxV - minV);

      const xPos = (i) => padL + (i / (entries.length - 1)) * (w - padL - padR);
      const yPos = (v) => padT + ((maxV - v) / range) * (h - padT - padB);

      const points = entries.map((e, i) => `${xPos(i).toFixed(1)},${yPos(e.kg).toFixed(1)}`).join(" ");
      const baseLineY = yPos(baseline).toFixed(1);

      const areaPath = `M ${xPos(0).toFixed(1)},${h - padB} L ${entries.map((e, i) => `${xPos(i).toFixed(1)},${yPos(e.kg).toFixed(1)}`).join(" L ")} L ${xPos(entries.length - 1).toFixed(1)},${h - padB} Z`;

      const dots = entries.map((e, i) => `
        <circle cx="${xPos(i).toFixed(1)}" cy="${yPos(e.kg).toFixed(1)}" r="4" fill="#e5a93b" stroke="#121519" stroke-width="2"></circle>
      `).join("");

      const firstLbl = formatShortDate(entries[0].date);
      const lastLbl = formatShortDate(entries[entries.length - 1].date);

      wrap.innerHTML = `
        <svg viewBox="0 0 ${w} ${h}" width="100%" height="140" role="img" aria-label="Weight trend chart">
          <defs>
            <linearGradient id="wtGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#e5a93b" stop-opacity="0.25"/>
              <stop offset="100%" stop-color="#e5a93b" stop-opacity="0"/>
            </linearGradient>
          </defs>
          <line x1="${padL}" y1="${baseLineY}" x2="${w - padR}" y2="${baseLineY}" stroke="rgba(255,255,255,0.14)" stroke-dasharray="4 4" stroke-width="1"/>
          <text x="2" y="${Number(baseLineY) + 4}" font-size="9" fill="#6b7380">${baseline.toFixed(0)}</text>
          <text x="2" y="${padT + 4}" font-size="9" fill="#6b7380">${maxV.toFixed(1)}</text>
          <text x="2" y="${h - padB + 2}" font-size="9" fill="#6b7380">${minV.toFixed(1)}</text>
          <path d="${areaPath}" fill="url(#wtGrad)"></path>
          <polyline points="${points}" fill="none" stroke="#e5a93b" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"></polyline>
          ${dots}
          <text x="${padL}" y="${h - 6}" font-size="9" fill="#a1a8b3">${firstLbl}</text>
          <text x="${w - padR}" y="${h - 6}" font-size="9" fill="#a1a8b3" text-anchor="end">${lastLbl}</text>
        </svg>
      `;
    }

    // Recent entries list
    const list = document.getElementById("weight-entries");
    list.innerHTML = "";
    [...entries].reverse().slice(0, 8).forEach((entry) => {
      const row = document.createElement("div");
      row.className = "weight-entry-row";
      row.innerHTML = `
        <span>${formatShortDate(entry.date)}</span>
        <div style="display:flex;align-items:center;gap:10px;">
          <strong>${entry.kg.toFixed(1)} kg</strong>
          <button class="icon-btn" type="button" aria-label="Delete weight entry" style="width:30px;height:30px;color:var(--text-muted);">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>
      `;
      row.querySelector("button").addEventListener("click", () => {
        state.weights = state.weights.filter((x) => x.id !== entry.id);
        saveState();
        renderWeight();
        showToast("Weight entry removed");
      });
      list.appendChild(row);
    });
  }

  document.getElementById("weight-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.getElementById("weight-input");
    const kg = parseFloat(input.value);
    if (!Number.isFinite(kg) || kg < 35 || kg > 200) return;
    state.weights.push({ id: uid("w"), date: todayKey(), kg: Math.round(kg * 10) / 10 });
    saveState();
    input.value = "";
    soundTick();
    renderWeight();
    showToast(`Logged ${kg.toFixed(1)} kg`);
  });

  /* ---------------- Posture Photo Check ---------------- */
  function compressImage(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => {
        const img = new Image();
        img.onerror = reject;
        img.onload = () => {
          let { width, height } = img;
          const scale = Math.min(1, PHOTO_MAX_DIM / Math.max(width, height));
          width = Math.round(width * scale);
          height = Math.round(height * scale);
          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL("image/jpeg", PHOTO_QUALITY));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  document.getElementById("photo-file-input").addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const angle = document.getElementById("photo-angle-select").value;
    try {
      const dataUrl = await compressImage(file);
      const entry = { id: uid("ph"), date: todayKey(), angle, dataUrl };
      state.photos.push(entry);
      if (!saveState()) {
        state.photos.pop();
        return;
      }
      soundBeep();
      renderPhotos();
      showToast("Posture photo saved locally");
    } catch {
      showToast("Could not process image file");
    } finally {
      e.target.value = "";
    }
  });

  document.getElementById("btn-compare-side").addEventListener("click", () => {
    compareMode = "side";
    document.getElementById("btn-compare-side").classList.add("is-active");
    document.getElementById("btn-compare-slider").classList.remove("is-active");
    renderCompareView();
  });

  document.getElementById("btn-compare-slider").addEventListener("click", () => {
    compareMode = "slider";
    document.getElementById("btn-compare-slider").classList.add("is-active");
    document.getElementById("btn-compare-side").classList.remove("is-active");
    renderCompareView();
  });

  document.getElementById("compare-select-a").addEventListener("change", (e) => {
    compareIdA = e.target.value;
    renderCompareView();
  });
  document.getElementById("compare-select-b").addEventListener("change", (e) => {
    compareIdB = e.target.value;
    renderCompareView();
  });

  function renderCompareView() {
    const container = document.getElementById("compare-view-container");
    const a = state.photos.find((p) => p.id === compareIdA);
    const b = state.photos.find((p) => p.id === compareIdB);
    if (!a || !b) {
      container.innerHTML = "";
      return;
    }

    if (compareMode === "side") {
      container.innerHTML = `
        <div class="photo-compare-grid">
          <div class="photo-slot">
            <img src="${a.dataUrl}" alt="Before posture check ${a.date}" />
            <div class="photo-slot-meta"><span>${formatShortDate(a.date)}</span><span>${a.angle}</span></div>
          </div>
          <div class="photo-slot">
            <img src="${b.dataUrl}" alt="After posture check ${b.date}" />
            <div class="photo-slot-meta"><span>${formatShortDate(b.date)}</span><span>${b.angle}</span></div>
          </div>
        </div>
      `;
    } else {
      container.innerHTML = `
        <div class="compare-slider-wrap">
          <img src="${b.dataUrl}" alt="After posture check ${b.date}" />
          <div class="compare-before-clip" id="compare-clip">
            <img src="${a.dataUrl}" alt="Before posture check ${a.date}" />
          </div>
          <div class="compare-handle" id="compare-handle"></div>
          <span class="compare-tag is-left">${formatShortDate(a.date)}</span>
          <span class="compare-tag is-right">${formatShortDate(b.date)}</span>
          <input class="compare-range" id="compare-range-input" type="range" min="0" max="100" value="50" aria-label="Drag to compare before and after photos" />
        </div>
      `;
      const range = document.getElementById("compare-range-input");
      const clip = document.getElementById("compare-clip");
      const handle = document.getElementById("compare-handle");
      range.addEventListener("input", () => {
        const val = Number(range.value);
        clip.style.clipPath = `inset(0 ${100 - val}% 0 0)`;
        handle.style.left = `${val}%`;
      });
    }
  }

  function renderPhotos() {
    document.getElementById("storage-usage").textContent = `${getStorageMB()} MB`;
    const photos = [...state.photos].sort((a, b) => a.date.localeCompare(b.date));
    const badge = document.getElementById("photo-next-badge");
    badge.className = "status-label";

    if (photos.length === 0) {
      badge.textContent = "Due now";
      badge.classList.add("is-active");
    } else {
      const last = photos[photos.length - 1];
      const daysSince = Math.max(0, diffDays(last.date, todayKey()));
      const daysLeft = 14 - daysSince;
      if (daysLeft <= 0) {
        badge.textContent = "Check due";
        badge.classList.add("is-active");
      } else {
        badge.textContent = `Next in ${daysLeft}d`;
        badge.classList.add("is-done");
      }
    }

    const compareSec = document.getElementById("photo-compare-section");
    if (photos.length >= 2) {
      compareSec.hidden = false;
      if (!compareIdA || !photos.some((p) => p.id === compareIdA)) compareIdA = photos[0].id;
      if (!compareIdB || !photos.some((p) => p.id === compareIdB)) compareIdB = photos[photos.length - 1].id;

      const selA = document.getElementById("compare-select-a");
      const selB = document.getElementById("compare-select-b");
      const optsHtml = photos.map((p) => `<option value="${p.id}">${formatShortDate(p.date)} · ${p.angle}</option>`).join("");
      selA.innerHTML = optsHtml;
      selB.innerHTML = optsHtml;
      selA.value = compareIdA;
      selB.value = compareIdB;
      renderCompareView();
    } else {
      compareSec.hidden = true;
    }

    const thumbs = document.getElementById("photo-thumbs");
    thumbs.innerHTML = "";
    if (photos.length === 0) {
      thumbs.innerHTML = `<div class="empty-state" style="width:100%;padding:12px;">Upload your Day 1 side profile to compare every 2 weeks.</div>`;
    } else {
      photos.forEach((p) => {
        const card = document.createElement("div");
        card.className = "photo-thumb-card";
        card.innerHTML = `
          <img src="${p.dataUrl}" alt="Posture photo ${p.date} ${p.angle}" />
          <div class="photo-thumb-date">${formatShortDate(p.date)} · ${p.angle}</div>
          <button class="photo-thumb-del" type="button" aria-label="Delete photo">×</button>
        `;
        card.querySelector(".photo-thumb-del").addEventListener("click", () => {
          state.photos = state.photos.filter((x) => x.id !== p.id);
          saveState();
          renderPhotos();
          showToast("Photo removed");
        });
        thumbs.appendChild(card);
      });
    }
  }

  function renderProgress() {
    renderCalendar();
    renderGrades();
    renderWeight();
    renderPhotos();
  }

  /* ============================================================
     SETTINGS, BACKUP & DEMO DATA
     ============================================================ */
  function openSettings() {
    document.getElementById("set-kcal-min").value = state.settings.kcalMin;
    document.getElementById("set-kcal-max").value = state.settings.kcalMax;
    document.getElementById("set-protein").value = state.settings.proteinTarget;
    document.getElementById("set-water").value = state.settings.waterTarget;
    document.getElementById("set-dose-am").value = state.settings.doseAmLabel;
    document.getElementById("set-dose-pm").value = state.settings.dosePmLabel;
    document.getElementById("set-start-date").value = state.settings.startDate;
    document.getElementById("set-week-override").value = String(state.settings.weekOverride || "auto");
    const notifBtn = document.getElementById("btn-enable-notifs");
    if (!("Notification" in window)) {
      notifBtn.textContent = "Notifications not supported here";
      notifBtn.disabled = true;
    } else if (Notification.permission === "granted" && state.settings.notifsEnabled) {
      notifBtn.textContent = "Browser Reminders Active";
    } else {
      notifBtn.textContent = "Enable Browser Reminders";
    }
    openModal("modal-settings");
  }

  document.getElementById("btn-settings").addEventListener("click", openSettings);

  document.getElementById("btn-save-settings").addEventListener("click", () => {
    const kMin = Math.max(1000, Number(document.getElementById("set-kcal-min").value) || 2100);
    const kMax = Math.max(kMin + 50, Number(document.getElementById("set-kcal-max").value) || 2300);
    state.settings.kcalMin = kMin;
    state.settings.kcalMax = kMax;
    state.settings.proteinTarget = Math.max(50, Number(document.getElementById("set-protein").value) || 140);
    state.settings.waterTarget = Math.max(4, Math.min(20, Number(document.getElementById("set-water").value) || 10));
    state.settings.doseAmLabel = document.getElementById("set-dose-am").value.trim() || "Morning dose";
    state.settings.dosePmLabel = document.getElementById("set-dose-pm").value.trim() || "Evening dose";
    const startVal = document.getElementById("set-start-date").value;
    if (startVal) state.settings.startDate = startVal;
    state.settings.weekOverride = document.getElementById("set-week-override").value;
    saveState();
    selectedPostureWeek = getUnlockedWeek();
    resetPostureSession(true);
    renderAll();
    closeModal("modal-settings");
    showToast("Settings saved");
  });

  document.getElementById("btn-test-beep").addEventListener("click", () => {
    ensureAudio();
    const prev = state.settings.soundEnabled;
    state.settings.soundEnabled = true;
    soundBeep();
    state.settings.soundEnabled = prev;
  });

  document.getElementById("btn-test-bell").addEventListener("click", () => {
    ensureAudio();
    const prev = state.settings.soundEnabled;
    state.settings.soundEnabled = true;
    soundBoxingBell(2);
    state.settings.soundEnabled = prev;
  });

  document.getElementById("btn-test-voice").addEventListener("click", () => {
    if (!("speechSynthesis" in window)) {
      showToast("Speech voice not supported in this browser");
      return;
    }
    speakCue("One. Ribs down. Slow control, Ramis. Nice set!", { force: true, interrupt: true });
    showToast("Playing voice cue");
  });

  document.getElementById("btn-enable-notifs").addEventListener("click", async () => {
    if (!("Notification" in window)) return;
    try {
      const perm = await Notification.requestPermission();
      if (perm === "granted") {
        state.settings.notifsEnabled = true;
        saveState();
        document.getElementById("btn-enable-notifs").textContent = "Browser Reminders Active";
        sendNotification("Body Ramis", "Reminders enabled for doses, study resets & sleep window.");
        showToast("Reminders enabled!");
      } else {
        showToast("Notification permission declined");
      }
    } catch {
      showToast("Could not enable notifications");
    }
  });

  document.getElementById("btn-export-data").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `body-ramis-backup-${todayKey()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast("Backup exported");
  });

  document.getElementById("import-data-input").addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed || typeof parsed !== "object" || !parsed.days) {
          throw new Error("Invalid backup file");
        }
        state = {
          ...defaultState(),
          ...parsed,
          settings: { ...defaultState().settings, ...(parsed.settings || {}) }
        };
        saveState();
        selectedPostureWeek = getUnlockedWeek();
        resetPostureSession(true);
        renderAll();
        closeModal("modal-settings");
        showToast("Backup restored!");
      } catch {
        showToast("Invalid JSON backup file");
      } finally {
        e.target.value = "";
      }
    };
    reader.readAsText(file);
  });

  document.getElementById("btn-load-demo").addEventListener("click", () => {
    if (!confirm("Load 28 days of sample progress history to preview charts & monthly grades? Current today's entries stay intact.")) return;
    const today = todayKey();
    state.settings.startDate = addDays(today, -24);
    for (let i = 28; i >= 1; i--) {
      const k = addDays(today, -i);
      if (state.days[k] && hasAnyData(state.days[k])) continue;
      if (i % 7 === 0) continue; // realistic miss day ("data, not guilt")
      const energy = i % 5 === 0 ? 2 : (i % 3 === 0 ? 4 : 3);
      const low = energy <= 2;
      state.days[k] = {
        energy,
        postureDone: !low && i % 4 !== 0,
        postureWeek: Math.max(1, Math.min(4, Math.floor((28 - i) / 7) + 1)),
        studyResets: low ? 1 : 3,
        walkDone: true,
        walkMin: low ? 15 : 20,
        boxingDone: !low && i % 2 === 0,
        boxingRounds: 3,
        doses: {
          morning: { taken: true, time: "08:05" },
          evening: { taken: i % 6 !== 0, time: i % 6 !== 0 ? "19:34" : null }
        },
        prayer: { arrive_phone: true, wudu: true, pray: true, change_water: i % 2 === 0 },
        sleepItems: { study_closed: true, phone_away: true, room_ready: true },
        sleepProtected: i % 5 !== 1,
        meals: [
          { id: uid("dm"), name: "Chicken & Rice", kcal: 560, protein: 46, time: "13:00" },
          { id: uid("dm"), name: "3 Eggs + Khobz", kcal: 390, protein: 23, time: "08:15" },
          { id: uid("dm"), name: "Tuna + Lentils", kcal: 820, protein: low ? 45 : 62, time: "19:00" },
          { id: uid("dm"), name: "Peanuts (half bag)", kcal: 210, protein: 9, time: "16:30" }
        ],
        water: low ? 6 : 9,
        rules: { protein_anchor: true, planned_snack: true, soda_water: true, peanuts_half: i % 3 !== 0 }
      };
    }
    state.weights = [
      { id: uid("w"), date: addDays(today, -28), kg: 77.4 },
      { id: uid("w"), date: addDays(today, -21), kg: 77.1 },
      { id: uid("w"), date: addDays(today, -14), kg: 76.8 },
      { id: uid("w"), date: addDays(today, -7), kg: 76.5 }
    ];
    saveState();
    selectedPostureWeek = getUnlockedWeek();
    resetPostureSession(true);
    renderAll();
    closeModal("modal-settings");
    switchView("progress");
    showToast("Sample history loaded");
  });

  document.getElementById("btn-reset-all").addEventListener("click", () => {
    if (!confirm("Reset ALL Body Ramis data, logs, weights, and photos stored on this device?")) return;
    localStorage.removeItem(STORAGE_KEY);
    state = defaultState();
    saveState();
    selectedPostureWeek = 1;
    resetPostureSession(true);
    renderAll();
    closeModal("modal-settings");
    showToast("All data reset");
  });

  /* ---------------- Utilities ---------------- */
  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[ch]));
  }

  /* ---------------- PWA Install Prompt & Service Worker ---------------- */
  let deferredInstallPrompt = null;
  const installCard = document.getElementById("install-card");

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    if (!state.settings.installDismissed) {
      installCard.hidden = false;
    }
  });

  document.getElementById("btn-install-app").addEventListener("click", async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    const choice = await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    installCard.hidden = true;
    if (choice.outcome === "accepted") {
      showToast("Body Ramis installed!");
    }
  });

  document.getElementById("btn-dismiss-install").addEventListener("click", () => {
    state.settings.installDismissed = true;
    saveState();
    installCard.hidden = true;
  });

  window.addEventListener("appinstalled", () => {
    installCard.hidden = true;
    showToast("Added to home screen!");
  });

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch((err) => {
        console.warn("SW registration skipped:", err);
      });
    });
  }

  /* ---------------- Master Render & Clock Tick ---------------- */
  function renderAll() {
    renderHeader();
    renderToday();
    renderPosture();
    renderDiet();
    renderWalkTimer();
    renderBoxingTimer();
    if (activeView === "progress") renderProgress();
  }

  renderAll();
  // Check reminders & sleep window every 30 seconds
  setInterval(updateGlobalReminders, 30000);
})();
