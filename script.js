const lessons = [
  {
    id: 1,
    name: "Level 1",
    label: "Home Row Warmup",
    difficulty: "easy",
    goal: "Find rhythm with short, friendly words.",
    targetWpm: 12,
    targetAccuracy: 88,
    texts: [
      "cat dog sun tree fish pen cup map red blue star moon",
      "run hop sit jump book desk lamp leaf rain bird",
      "red hat big bag top box soft sand warm milk",
      "sun cup map pen dog cat tree fish blue star"
    ]
  },
  {
    id: 2,
    name: "Level 2",
    label: "Sentence Builder",
    difficulty: "medium",
    goal: "Keep steady spacing and punctuation.",
    targetWpm: 20,
    targetAccuracy: 90,
    texts: [
      "The quick brown fox jumps over the lazy dog. Bright ideas grow with daily practice.",
      "Typing gets easier when your hands stay relaxed and your eyes read ahead.",
      "Every lesson trains your rhythm, spacing, punctuation, and quiet focus.",
      "A steady pace beats rushed typing when accuracy matters most."
    ]
  },
  {
    id: 3,
    name: "Level 3",
    label: "Focus Sprint",
    difficulty: "hard",
    goal: "Handle longer words without losing accuracy.",
    targetWpm: 28,
    targetAccuracy: 92,
    texts: [
      "Programming requires consistency, patience, and logic. Small improvements compound into confident speed.",
      "Precision improves when you notice mistakes early and keep your breathing calm.",
      "Confident typists balance speed with control through deliberate daily practice.",
      "Complex sentences challenge memory, coordination, punctuation, and sustained attention."
    ]
  },
  {
    id: 4,
    name: "Level 4",
    label: "Code Runner",
    difficulty: "coding",
    goal: "Practice symbols, casing, and code-like rhythm.",
    targetWpm: 24,
    targetAccuracy: 94,
    texts: [
      "const score = Math.max(wpm, 0); if (accuracy >= 94) { unlockNextLevel(); }",
      "function typeFast(text) { return text.trim().split(\" \").length; }",
      "let streak = correct ? streak + 1 : 0; console.log(streak);",
      "for (const key of keys) { stats.total += key.length; }"
    ]
  }
];

const practiceTexts = [
  "Every clean keystroke builds calm speed and better focus.",
  "A fast typist stays relaxed, reads ahead, and corrects mistakes early.",
  "Build tiny habits today so tomorrow's typing feels lighter and sharper.",
  "function train(skill) { return skill + practice + feedback; }"
];

const $ = (selector) => document.querySelector(selector);
let audioContext = null;

function getAudioContext() {
  audioContext = audioContext || new (window.AudioContext || window.webkitAudioContext)();
  if (audioContext.state === "suspended") {
    audioContext.resume();
  }
  return audioContext;
}

function playTone(type) {
  try {
    const context = getAudioContext();
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const now = context.currentTime;
    const settings = {
      click: { frequency: 520, duration: 0.035, type: "sine", volume: 0.045 },
      error: { frequency: 150, duration: 0.11, type: "square", volume: 0.035 },
      success: { frequency: 760, duration: 0.16, type: "triangle", volume: 0.055 }
    }[type];

    if (!settings) return;

    oscillator.type = settings.type;
    oscillator.frequency.setValueAtTime(settings.frequency, now);
    if (type === "success") {
      oscillator.frequency.exponentialRampToValueAtTime(1040, now + settings.duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(settings.volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + settings.duration);

    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start(now);
    oscillator.stop(now + settings.duration + 0.02);
  } catch (error) {
    console.warn("Sound playback is unavailable in this browser.", error);
  }
}

function getRandomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function loadNavbar() {
  const n = $("#navbar");
  if (!n) return;
  n.innerHTML = `
    <nav class="nav" aria-label="Main navigation">
      <a href="index.html">Home</a>
      <a href="lesson.html">Lessons</a>
      <a href="practise.html">Practice</a>
      <a href="leaderboard.html">Leaderboard</a>
      <a href="settings.html">Settings</a>
    </nav>`;
}

function getScores() {
  return JSON.parse(localStorage.getItem("scores") || "[]");
}

function saveScore(score) {
  const scores = getScores();
  scores.push(score);
  scores.sort((a, b) => b.wpm - a.wpm || b.accuracy - a.accuracy);
  localStorage.setItem("scores", JSON.stringify(scores.slice(0, 12)));
}

function getUnlockedLevel() {
  return Number(localStorage.getItem("unlockedLevel") || 1);
}

function setActiveLevel(level) {
  playTone("click");
  localStorage.setItem("typingLevel", String(level));
  setTimeout(() => {
    location.href = "practise.html";
  }, 90);
}

function setTime(seconds) {
  playTone("click");
  localStorage.setItem("timeMode", String(seconds));
  setTimeout(() => {
    location.reload();
  }, 90);
}

function changeTheme(theme) {
  localStorage.setItem("theme", theme);
  applyTheme();
}

function applyTheme() {
  document.body.classList.remove("neon", "terminal");
  const theme = localStorage.getItem("theme") || "";
  if (theme) document.body.classList.add(theme);
  const picker = $("#themePicker");
  if (picker) picker.value = theme;
}

function renderHome() {
  const levelText = $("#levelText");
  const homeStats = $("#homeStats");
  if (!levelText) return;

  const unlocked = getUnlockedLevel();
  const scores = getScores();
  const best = scores[0];
  levelText.textContent = `Current progress: Level ${unlocked} of ${lessons.length} unlocked`;
  if (homeStats) {
    homeStats.innerHTML = best
      ? `<span>${best.wpm} WPM best</span><span>${best.accuracy}% accuracy</span><span>${best.levelName}</span>`
      : "<span>No scores yet</span><span>Start a lesson to set your first benchmark</span>";
  }
}

function renderLessons() {
  const list = $("#lessonList");
  if (!list) return;

  const unlocked = getUnlockedLevel();
  list.innerHTML = lessons.map((lesson) => {
    const locked = lesson.id > unlocked;
    return `
      <article class="lesson-card ${lesson.difficulty} ${locked ? "locked" : ""}">
        <div>
          <p class="eyebrow">${lesson.name}</p>
          <h2>${lesson.label}</h2>
          <p>${lesson.goal}</p>
        </div>
        <div class="lesson-meta">
          <span>${lesson.targetWpm}+ WPM</span>
          <span>${lesson.targetAccuracy}% accuracy</span>
        </div>
        <p class="lesson-sample">${lesson.texts[0]}</p>
        <button ${locked ? "disabled" : ""} onclick="setActiveLevel(${lesson.id})">
          ${locked ? "Locked" : "Start"}
        </button>
      </article>`;
  }).join("");
}

function renderLeaderboard() {
  const board = $("#leaderboard");
  if (!board) return;

  const scores = getScores();
  board.innerHTML = scores.length
    ? scores.map((score, index) => `
        <div class="score-row">
          <strong>#${index + 1}</strong>
          <span>${score.levelName}</span>
          <span>${score.wpm} WPM</span>
          <span>${score.accuracy}%</span>
        </div>`).join("")
    : `<div class="empty-state">No scores yet. Finish a practice round to claim the board.</div>`;
}

function initPractice() {
  const textDisplay = $("#textDisplay");
  const textInput = $("#textInput");
  if (!textDisplay || !textInput) return;

  const selectedLevel = Number(localStorage.getItem("typingLevel") || 1);
  const lesson = lessons.find((item) => item.id === selectedLevel) || lessons[0];
  const timeLimit = Number(localStorage.getItem("timeMode") || 30);
  const challengeText = lesson ? getRandomItem(lesson.texts) : getRandomItem(practiceTexts);
  let timerId = null;
  let startTime = null;
  let finished = false;

  $("#practiceTitle").textContent = lesson.label;
  $("#practiceGoal").textContent = `${lesson.targetWpm}+ WPM and ${lesson.targetAccuracy}% accuracy to unlock the next level`;
  $("#timer").textContent = timeLimit;
  $("#target").textContent = `${lesson.targetWpm} WPM`;
  $("#levelBadge").textContent = lesson.name;

  textDisplay.innerHTML = challengeText.split("").map((char, index) => {
    const displayChar = char === " " ? "&nbsp;" : char;
    return `<span class="${index === 0 ? "current" : ""}">${displayChar}</span>`;
  }).join("");

  function calculateStats(value) {
    let correct = 0;
    [...challengeText].forEach((char, index) => {
      if (value[index] === char) correct++;
    });
    const typed = Math.max(value.length, 1);
    const elapsed = startTime ? Math.max((Date.now() - startTime) / 1000, 1) : 1;
    return {
      correct,
      wpm: Math.round((correct / 5) / (elapsed / 60)),
      accuracy: Math.round((correct / typed) * 100)
    };
  }

  function endRound(reason) {
    if (finished) return;
    finished = true;
    clearInterval(timerId);
    textInput.disabled = true;

    const stats = calculateStats(textInput.value);
    const passed = stats.wpm >= lesson.targetWpm && stats.accuracy >= lesson.targetAccuracy && textInput.value.length >= challengeText.length;
    if (passed && lesson.id < lessons.length) {
      localStorage.setItem("unlockedLevel", String(Math.max(getUnlockedLevel(), lesson.id + 1)));
    }
    playTone(passed ? "success" : "error");

    saveScore({
      wpm: stats.wpm,
      accuracy: stats.accuracy,
      level: lesson.id,
      levelName: lesson.label,
      passed,
      reason,
      date: new Date().toISOString()
    });

    $("#resultPanel").classList.add("show");
    $("#resultPanel").innerHTML = `
      <h2>${passed ? "Level Cleared" : "Round Complete"}</h2>
      <p>${passed ? "Nice work. The next challenge is unlocked." : "Good run. Aim for the target to unlock the next level."}</p>
      <div class="result-grid">
        <span>${stats.wpm}<small>WPM</small></span>
        <span>${stats.accuracy}%<small>Accuracy</small></span>
      </div>
      <div class="action-row">
        <button onclick="location.reload()">Try Again</button>
        <button onclick="location.href='lesson.html'">Choose Level</button>
      </div>`;
  }

  function startTimer() {
    startTime = Date.now();
    timerId = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTime) / 1000);
      const remaining = Math.max(timeLimit - elapsed, 0);
      $("#timer").textContent = remaining;
      if (remaining === 0) endRound("time");
    }, 250);
  }

  textInput.addEventListener("input", () => {
    if (!startTime) startTimer();
    const value = textInput.value;
    const spans = textDisplay.querySelectorAll("span");
    const latestIndex = value.length - 1;
    const latestTyped = value[latestIndex];

    if (latestTyped != null) {
      playTone(latestTyped === challengeText[latestIndex] ? "click" : "error");
    }

    spans.forEach((span, index) => {
      const typed = value[index];
      span.className = "";
      if (index === value.length) span.classList.add("current");
      if (typed == null) return;
      span.classList.add(typed === challengeText[index] ? "correct" : "wrong");
    });

    const stats = calculateStats(value);
    $("#accuracy").textContent = `${stats.accuracy}%`;
    $("#wpm").textContent = stats.wpm;
    $("#progressFill").style.width = `${Math.min((value.length / challengeText.length) * 100, 100)}%`;

    if (value.length >= challengeText.length) endRound("complete");
  });
}

window.addEventListener("keydown", (event) => {
  getAudioContext();
  if (event.key === "Escape" && $("#textInput")) location.reload();
});

window.addEventListener("pointerdown", getAudioContext, { once: true });

loadNavbar();
applyTheme();
renderHome();
renderLessons();
renderLeaderboard();
initPractice();
