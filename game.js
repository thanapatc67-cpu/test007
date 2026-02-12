const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreEl = document.getElementById("score");
const livesEl = document.getElementById("lives");
const knowledgeEl = document.getElementById("knowledge");

const quizModal = document.getElementById("quizModal");
const quizTitle = document.getElementById("quizTitle");
const quizQuestion = document.getElementById("quizQuestion");
const quizAnswers = document.getElementById("quizAnswers");
const quizFeedback = document.getElementById("quizFeedback");

const endModal = document.getElementById("endModal");
const endTitle = document.getElementById("endTitle");
const endMessage = document.getElementById("endMessage");
const restartBtn = document.getElementById("restartBtn");
const playerNameInput = document.getElementById("playerNameInput");
const setNameBtn = document.getElementById("setNameBtn");
const currentPlayerName = document.getElementById("currentPlayerName");
const leaderboardList = document.getElementById("leaderboardList");
const clearBoardBtn = document.getElementById("clearBoardBtn");
const endNameInput = document.getElementById("endNameInput");
const saveScoreBtn = document.getElementById("saveScoreBtn");
const saveScoreFeedback = document.getElementById("saveScoreFeedback");
const joinHint = document.getElementById("joinHint");
const joinUrlInput = document.getElementById("joinUrlInput");
const generateQrBtn = document.getElementById("generateQrBtn");
const copyJoinUrlBtn = document.getElementById("copyJoinUrlBtn");
const joinQrImage = document.getElementById("joinQrImage");
const joinDirectLink = document.getElementById("joinDirectLink");
const joinStatus = document.getElementById("joinStatus");
const lobbyModal = document.getElementById("lobbyModal");
const lobbyMessage = document.getElementById("lobbyMessage");
const lobbyReadyStatus = document.getElementById("lobbyReadyStatus");
const readyToggleBtn = document.getElementById("readyToggleBtn");
const startGameBtn = document.getElementById("startGameBtn");
const lobbyHint = document.getElementById("lobbyHint");

const keys = new Set();
const LEADERBOARD_KEY = "computerQuest2DLeaderboardV1";
const MAX_LEADERBOARD = 10;
const QR_IMAGE_ENDPOINT = "https://api.qrserver.com/v1/create-qr-code/?size=280x280&margin=10&data=";
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "::1"]);

function sanitizeName(rawName) {
  const cleaned = String(rawName || "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 18);
  return cleaned || "นักเรียน";
}

function setJoinStatus(message, color = "#ffb020") {
  joinStatus.textContent = message;
  joinStatus.style.color = color;
}

function hideJoinPreview() {
  joinQrImage.classList.add("hidden");
  joinQrImage.removeAttribute("src");
  joinDirectLink.classList.add("hidden");
  joinDirectLink.removeAttribute("href");
  joinDirectLink.textContent = "";
}

function normalizeJoinUrl(candidate) {
  const raw = String(candidate || "").trim();
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    if (!/^https?:$/.test(parsed.protocol)) return null;
    return parsed.href;
  } catch (_error) {
    return null;
  }
}

function getDefaultJoinUrl() {
  if (!window.location || window.location.protocol === "file:") return "";
  try {
    const parsed = new URL(window.location.href);
    parsed.hash = "";
    return parsed.href;
  } catch (_error) {
    return "";
  }
}

function buildQrImageUrl(joinUrl) {
  return `${QR_IMAGE_ENDPOINT}${encodeURIComponent(joinUrl)}`;
}

function renderJoinQr(rawUrl) {
  const normalized = normalizeJoinUrl(rawUrl);
  if (!normalized) {
    hideJoinPreview();
    setJoinStatus("Invalid URL. Please include http:// or https://", "#ef5350");
    return false;
  }

  joinUrlInput.value = normalized;
  joinQrImage.src = buildQrImageUrl(normalized);
  joinQrImage.classList.remove("hidden");
  joinDirectLink.href = normalized;
  joinDirectLink.textContent = normalized;
  joinDirectLink.classList.remove("hidden");
  setJoinStatus("QR ready. Others can scan this code or open the link.", "#1ec8a5");
  return true;
}

async function copyJoinUrl() {
  const normalized = normalizeJoinUrl(joinUrlInput.value);
  if (!normalized) {
    setJoinStatus("Cannot copy because the URL is invalid.", "#ef5350");
    return;
  }

  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(normalized);
    } else {
      joinUrlInput.focus();
      joinUrlInput.select();
      const copied = document.execCommand("copy");
      if (!copied) throw new Error("copy_failed");
    }
    setJoinStatus("Link copied. Send it to other players.", "#1ec8a5");
  } catch (_error) {
    setJoinStatus("Copy failed. Please copy the link manually.", "#ef5350");
  }
}

function initializeJoinSharing() {
  if (!joinHint || !joinUrlInput || !generateQrBtn || !copyJoinUrlBtn || !joinQrImage || !joinDirectLink || !joinStatus) {
    return;
  }

  const isFileProtocol = window.location.protocol === "file:";
  const isLocalOnlyHost = LOCAL_HOSTS.has(window.location.hostname);
  const defaultUrl = getDefaultJoinUrl();
  joinUrlInput.value = defaultUrl;

  if (isFileProtocol) {
    joinHint.textContent = "Open this game through a web server, then enter a reachable URL here.";
    setJoinStatus("Example URL: http://192.168.1.20:5500/");
    hideJoinPreview();
  } else if (isLocalOnlyHost) {
    joinHint.textContent = "localhost works only on this device. Replace it with your LAN IP for others.";
    setJoinStatus("Example URL: http://192.168.1.20:5500/ then click Generate QR.");
    hideJoinPreview();
  } else if (defaultUrl) {
    joinHint.textContent = "Share this QR code so others can open the same game on their devices.";
    renderJoinQr(defaultUrl);
  }

  generateQrBtn.addEventListener("click", () => renderJoinQr(joinUrlInput.value));
  copyJoinUrlBtn.addEventListener("click", () => {
    void copyJoinUrl();
  });

  joinUrlInput.addEventListener("keydown", (event) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    renderJoinQr(joinUrlInput.value);
  });

  joinQrImage.addEventListener("error", () => {
    hideJoinPreview();
    setJoinStatus("Cannot load QR image. Check internet and try again.", "#ef5350");
  });
}

const lessonsData = [
  {
    topic: "CPU",
    question: "CPU ทำหน้าที่หลักอะไร?",
    answers: [
      { text: "ประมวลผลคำสั่ง", correct: true },
      { text: "เก็บไฟล์ถาวร", correct: false },
      { text: "แสดงผลภาพ", correct: false },
      { text: "จ่ายไฟให้คอมพิวเตอร์", correct: false }
    ]
  },
  {
    topic: "RAM",
    question: "RAM มีลักษณะอย่างไร?",
    answers: [
      { text: "เก็บข้อมูลชั่วคราวระหว่างทำงาน", correct: true },
      { text: "เก็บข้อมูลถาวรแม้ปิดเครื่อง", correct: false },
      { text: "เป็นระบบระบายความร้อน", correct: false },
      { text: "ใช้สำหรับเชื่อมต่ออินเทอร์เน็ต", correct: false }
    ]
  },
  {
    topic: "Storage",
    question: "อุปกรณ์เก็บข้อมูลถาวรคือข้อใด?",
    answers: [
      { text: "SSD / HDD", correct: true },
      { text: "RAM", correct: false },
      { text: "Cache CPU", correct: false },
      { text: "Register", correct: false }
    ]
  },
  {
    topic: "Network",
    question: "โปรโตคอลที่ใช้ส่งข้อมูลบนเว็บมากที่สุดคือ?",
    answers: [
      { text: "HTTP/HTTPS", correct: true },
      { text: "BMP", correct: false },
      { text: "PNG", correct: false },
      { text: "EXE", correct: false }
    ]
  },
  {
    topic: "Security",
    question: "รหัสผ่านที่ปลอดภัยควรเป็นแบบใด?",
    answers: [
      { text: "ยาวและผสมตัวอักษร/ตัวเลข/สัญลักษณ์", correct: true },
      { text: "123456", correct: false },
      { text: "ชื่อเล่นตามด้วยปีเกิด", correct: false },
      { text: "เหมือนกันทุกเว็บ", correct: false }
    ]
  },
  {
    topic: "Algorithm",
    question: "Algorithm หมายถึงอะไร?",
    answers: [
      { text: "ลำดับขั้นตอนแก้ปัญหา", correct: true },
      { text: "ชื่อภาษาเขียนเว็บไซต์", correct: false },
      { text: "การ์ดจอความเร็วสูง", correct: false },
      { text: "อุปกรณ์รับสัญญาณไวไฟ", correct: false }
    ]
  }
];

const itemPositions = [
  { x: 130, y: 110 },
  { x: 310, y: 175 },
  { x: 820, y: 150 },
  { x: 180, y: 420 },
  { x: 560, y: 370 },
  { x: 845, y: 445 }
];

function shuffle(array) {
  for (let i = array.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

function getLeaderboard() {
  try {
    const raw = localStorage.getItem(LEADERBOARD_KEY);
    const parsed = JSON.parse(raw || "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((entry) => ({
        name: sanitizeName(entry.name),
        score: Number(entry.score) || 0,
        correctCount: Number(entry.correctCount) || 0,
        createdAt: Number(entry.createdAt) || Date.now()
      }))
      .sort((a, b) => b.score - a.score || b.correctCount - a.correctCount || a.createdAt - b.createdAt)
      .slice(0, MAX_LEADERBOARD);
  } catch (_error) {
    return [];
  }
}

function saveLeaderboard(entries) {
  try {
    localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(entries));
  } catch (_error) {
    // Ignore storage failures (private mode / disabled storage).
  }
}

function formatEntryDate(timestamp) {
  try {
    return new Date(timestamp).toLocaleDateString("th-TH", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric"
    });
  } catch (_error) {
    return "-";
  }
}

function renderLeaderboard() {
  leaderboardList.innerHTML = "";
  const entries = getLeaderboard();
  if (entries.length === 0) {
    const empty = document.createElement("li");
    empty.className = "board-empty";
    empty.textContent = "ยังไม่มีคะแนนในกระดานอันดับ";
    leaderboardList.appendChild(empty);
    return;
  }

  entries.forEach((entry) => {
    const li = document.createElement("li");
    li.className = "leaderboard-item";

    const name = document.createElement("span");
    name.textContent = entry.name;

    const score = document.createElement("span");
    score.textContent = `${entry.score} คะแนน`;

    const meta = document.createElement("span");
    meta.textContent = `${entry.correctCount}/${lessonsData.length} | ${formatEntryDate(entry.createdAt)}`;

    li.appendChild(name);
    li.appendChild(score);
    li.appendChild(meta);
    leaderboardList.appendChild(li);
  });
}

function createInitialState(playerName = "นักเรียน") {
  return {
    player: {
      x: 70,
      y: 260,
      w: 34,
      h: 34,
      speed: 220,
      invulnerable: 0
    },
    score: 0,
    lives: 3,
    correctCount: 0,
    answeredCount: 0,
    hasStarted: false,
    isReady: false,
    isQuizOpen: false,
    isOver: false,
    win: false,
    scoreSaved: false,
    playerName: sanitizeName(playerName),
    currentLesson: null,
    lessons: lessonsData.map((lesson, idx) => ({
      ...lesson,
      x: itemPositions[idx].x,
      y: itemPositions[idx].y,
      r: 28,
      done: false
    })),
    enemies: [
      { x: 400, y: 120, w: 28, h: 28, vx: 150, vy: 120 },
      { x: 680, y: 220, w: 28, h: 28, vx: -180, vy: 130 },
      { x: 480, y: 450, w: 28, h: 28, vx: 130, vy: -170 }
    ]
  };
}

let state = createInitialState();
let lastTime = 0;

function updatePlayerNameUI() {
  currentPlayerName.textContent = state.playerName;
  playerNameInput.value = state.playerName;
  if (document.activeElement !== endNameInput) {
    endNameInput.value = state.playerName;
  }
}

function updateLobbyUI() {
  if (!lobbyReadyStatus || !readyToggleBtn || !startGameBtn) return;
  const readyLabel = state.isReady ? "Ready" : "Not ready";
  lobbyReadyStatus.textContent = `${state.playerName}: ${readyLabel}`;
  readyToggleBtn.textContent = state.isReady ? "Cancel Ready" : "Ready";
  startGameBtn.disabled = !state.isReady;
}

function openLobby() {
  if (!lobbyModal) return;
  state.hasStarted = false;
  state.isReady = false;
  lobbyModal.classList.remove("hidden");
  lobbyModal.setAttribute("aria-hidden", "false");
  if (lobbyMessage) {
    lobbyMessage.textContent = "Wait for players, then press Ready before starting the game.";
  }
  if (lobbyHint) {
    lobbyHint.textContent = "You can still change player name before pressing Start.";
  }
  updateLobbyUI();
}

function closeLobby() {
  if (!lobbyModal) return;
  lobbyModal.classList.add("hidden");
  lobbyModal.setAttribute("aria-hidden", "true");
}

function toggleReady() {
  if (state.hasStarted) return;
  state.isReady = !state.isReady;
  if (lobbyHint) {
    lobbyHint.textContent = state.isReady
      ? "Ready confirmed. Press Start Game when everyone is ready."
      : "Press Ready to allow starting the game.";
  }
  updateLobbyUI();
}

function startGameFromLobby() {
  if (state.hasStarted) return;
  if (!state.isReady) {
    if (lobbyHint) {
      lobbyHint.textContent = "Please press Ready first.";
    }
    return;
  }
  keys.clear();
  state.hasStarted = true;
  closeLobby();
}

function setPlayerName(nameCandidate) {
  state.playerName = sanitizeName(nameCandidate);
  updatePlayerNameUI();
  updateLobbyUI();
}

function setSaveScoreFeedback(message, color) {
  saveScoreFeedback.textContent = message;
  saveScoreFeedback.style.color = color;
}

function saveCurrentScoreToBoard() {
  if (!state.isOver) return;
  if (state.scoreSaved) {
    setSaveScoreFeedback("บันทึกคะแนนแล้ว", "#ffb020");
    return;
  }

  const pickedName = sanitizeName(endNameInput.value || state.playerName);
  setPlayerName(pickedName);
  endNameInput.value = pickedName;

  const entries = getLeaderboard();
  entries.push({
    name: pickedName,
    score: state.score,
    correctCount: state.correctCount,
    createdAt: Date.now()
  });

  const normalized = entries
    .sort((a, b) => b.score - a.score || b.correctCount - a.correctCount || a.createdAt - b.createdAt)
    .slice(0, MAX_LEADERBOARD);

  saveLeaderboard(normalized);
  renderLeaderboard();
  state.scoreSaved = true;
  setSaveScoreFeedback("บันทึกอันดับเรียบร้อย", "#1ec8a5");
}

function intersects(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function circleRectHit(circle, rect) {
  const closestX = Math.max(rect.x, Math.min(circle.x, rect.x + rect.w));
  const closestY = Math.max(rect.y, Math.min(circle.y, rect.y + rect.h));
  const dx = circle.x - closestX;
  const dy = circle.y - closestY;
  return dx * dx + dy * dy < circle.r * circle.r;
}

function clampPlayer() {
  state.player.x = Math.max(0, Math.min(canvas.width - state.player.w, state.player.x));
  state.player.y = Math.max(0, Math.min(canvas.height - state.player.h, state.player.y));
}

function movePlayer(dt) {
  let dx = 0;
  let dy = 0;

  if (keys.has("ArrowUp") || keys.has("w") || keys.has("W")) dy -= 1;
  if (keys.has("ArrowDown") || keys.has("s") || keys.has("S")) dy += 1;
  if (keys.has("ArrowLeft") || keys.has("a") || keys.has("A")) dx -= 1;
  if (keys.has("ArrowRight") || keys.has("d") || keys.has("D")) dx += 1;

  if (dx !== 0 || dy !== 0) {
    const len = Math.hypot(dx, dy);
    state.player.x += (dx / len) * state.player.speed * dt;
    state.player.y += (dy / len) * state.player.speed * dt;
    clampPlayer();
  }
}

function openQuiz(lesson) {
  state.isQuizOpen = true;
  state.currentLesson = lesson;
  quizModal.classList.remove("hidden");
  quizModal.setAttribute("aria-hidden", "false");
  quizTitle.textContent = `บทเรียน: ${lesson.topic}`;
  quizQuestion.textContent = lesson.question;
  quizFeedback.textContent = "";

  quizAnswers.innerHTML = "";
  const mixedAnswers = shuffle([...lesson.answers]);
  mixedAnswers.forEach((answer) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = answer.text;
    btn.addEventListener("click", () => submitAnswer(answer.correct));
    quizAnswers.appendChild(btn);
  });
}

function closeQuiz() {
  state.isQuizOpen = false;
  state.currentLesson = null;
  quizModal.classList.add("hidden");
  quizModal.setAttribute("aria-hidden", "true");
}

function submitAnswer(isCorrect) {
  if (!state.currentLesson) return;
  const buttons = [...quizAnswers.querySelectorAll("button")];
  buttons.forEach((btn) => {
    btn.disabled = true;
    btn.style.opacity = "0.7";
  });

  state.answeredCount += 1;
  if (isCorrect) {
    state.score += 100;
    state.correctCount += 1;
    quizFeedback.style.color = "#1ec8a5";
    quizFeedback.textContent = "ถูกต้อง! รับ 100 คะแนน";
  } else {
    state.lives -= 1;
    quizFeedback.style.color = "#ef5350";
    quizFeedback.textContent = "ยังไม่ถูกนะ เสียพลังชีวิต 1 แต้ม";
  }
  state.currentLesson.done = true;
  updateHud();

  setTimeout(() => {
    closeQuiz();
    checkGameEnd();
  }, 900);
}

function hitByEnemy(enemy) {
  const p = state.player;
  if (p.invulnerable > 0) return;
  if (!intersects(p, enemy)) return;
  state.lives -= 1;
  p.invulnerable = 1.2;
  p.x = Math.max(0, p.x - 28);
  p.y = Math.max(0, p.y - 18);
  updateHud();
  checkGameEnd();
}

function checkLessonCollisions() {
  const playerBox = state.player;
  const nextLesson = state.lessons.find((lesson) => !lesson.done && circleRectHit(lesson, playerBox));
  if (nextLesson) openQuiz(nextLesson);
}

function updateEnemies(dt) {
  state.enemies.forEach((enemy) => {
    enemy.x += enemy.vx * dt;
    enemy.y += enemy.vy * dt;

    if (enemy.x < 0 || enemy.x + enemy.w > canvas.width) {
      enemy.vx *= -1;
      enemy.x = Math.max(0, Math.min(canvas.width - enemy.w, enemy.x));
    }
    if (enemy.y < 0 || enemy.y + enemy.h > canvas.height) {
      enemy.vy *= -1;
      enemy.y = Math.max(0, Math.min(canvas.height - enemy.h, enemy.y));
    }
    hitByEnemy(enemy);
  });
}

function knowledgePercent() {
  if (lessonsData.length === 0) return 0;
  return Math.round((state.correctCount / lessonsData.length) * 100);
}

function updateHud() {
  scoreEl.textContent = String(state.score);
  livesEl.textContent = String(Math.max(0, state.lives));
  knowledgeEl.textContent = `${knowledgePercent()}%`;
}

function checkGameEnd() {
  if (state.lives <= 0) {
    state.isOver = true;
    state.win = false;
    openEndModal();
    return;
  }

  const allDone = state.lessons.every((lesson) => lesson.done);
  if (allDone) {
    state.isOver = true;
    state.win = true;
    state.score += Math.max(0, state.lives) * 50;
    updateHud();
    openEndModal();
  }
}

function openEndModal() {
  endModal.classList.remove("hidden");
  endModal.setAttribute("aria-hidden", "false");
  endNameInput.value = state.playerName;
  setSaveScoreFeedback("กดบันทึกอันดับเพื่อเก็บคะแนนรอบนี้", "#ffb020");
  if (state.win) {
    endTitle.textContent = "จบภารกิจการเรียนรู้!";
    endMessage.textContent = `คุณเรียนครบทุกบท คะแนนรวม ${state.score} | ตอบถูก ${state.correctCount}/${lessonsData.length}`;
  } else {
    endTitle.textContent = "เกมจบแล้ว";
    endMessage.textContent = `พลังชีวิตหมดก่อนเรียนครบ คะแนนรวม ${state.score} | ตอบถูก ${state.correctCount}/${lessonsData.length}`;
  }
}

function drawGrid() {
  ctx.save();
  ctx.strokeStyle = "rgba(194,225,255,0.08)";
  ctx.lineWidth = 1;
  for (let x = 0; x <= canvas.width; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }
  for (let y = 0; y <= canvas.height; y += 48) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawDecor() {
  ctx.save();
  for (let i = 0; i < 8; i += 1) {
    const x = 36 + i * 115;
    const y = i % 2 === 0 ? 30 : canvas.height - 52;
    ctx.fillStyle = "rgba(255,255,255,0.06)";
    ctx.fillRect(x, y, 74, 22);
    ctx.fillStyle = "rgba(30,200,165,0.45)";
    ctx.fillRect(x + 8, y + 8, 38, 6);
  }
  ctx.restore();
}

function drawLessons() {
  state.lessons.forEach((lesson) => {
    if (lesson.done) return;
    const pulse = 0.75 + Math.sin(Date.now() / 180) * 0.15;
    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.fillStyle = "#ffb020";
    ctx.beginPath();
    ctx.arc(lesson.x, lesson.y, lesson.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = "#10253b";
    ctx.font = "bold 14px Segoe UI";
    ctx.textAlign = "center";
    ctx.fillText(lesson.topic, lesson.x, lesson.y + 4);
  });
}

function drawEnemies() {
  state.enemies.forEach((enemy) => {
    ctx.fillStyle = "#d64545";
    ctx.fillRect(enemy.x, enemy.y, enemy.w, enemy.h);
    ctx.fillStyle = "#fff";
    ctx.font = "bold 10px Segoe UI";
    ctx.textAlign = "center";
    ctx.fillText("BUG", enemy.x + enemy.w / 2, enemy.y + 18);
  });
}

function drawPlayer() {
  const p = state.player;
  const flashing = p.invulnerable > 0 && Math.floor(p.invulnerable * 10) % 2 === 0;
  if (flashing) return;

  ctx.fillStyle = "#1ec8a5";
  ctx.fillRect(p.x, p.y, p.w, p.h);
  ctx.fillStyle = "#0d1f2d";
  ctx.fillRect(p.x + 9, p.y + 8, 16, 10);
  ctx.fillStyle = "#ebf5ff";
  ctx.fillRect(p.x + 12, p.y + 22, 10, 7);
}

function drawMissionText() {
  const remaining = state.lessons.filter((l) => !l.done).length;
  ctx.fillStyle = "#d6ebfb";
  ctx.font = "600 16px Segoe UI";
  ctx.textAlign = "left";
  ctx.fillText(`บทเรียนที่เหลือ: ${remaining}`, 16, 28);
  ctx.fillText(`ผู้เล่น: ${state.playerName}`, 16, 50);
}

function render() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawGrid();
  drawDecor();
  drawLessons();
  drawEnemies();
  drawPlayer();
  drawMissionText();
}

function tick(timestamp) {
  const dt = Math.min((timestamp - lastTime) / 1000, 0.033);
  lastTime = timestamp;

  if (state.hasStarted && !state.isOver && !state.isQuizOpen) {
    movePlayer(dt);
    updateEnemies(dt);
    checkLessonCollisions();
  }
  if (state.player.invulnerable > 0) {
    state.player.invulnerable = Math.max(0, state.player.invulnerable - dt);
  }

  render();
  requestAnimationFrame(tick);
}

function resetGame() {
  const rememberedName = state.playerName;
  keys.clear();
  state = createInitialState(rememberedName);
  updateHud();
  updatePlayerNameUI();
  endModal.classList.add("hidden");
  endModal.setAttribute("aria-hidden", "true");
  setSaveScoreFeedback("", "#ffb020");
  closeQuiz();
  openLobby();
}

window.addEventListener("keydown", (event) => {
  const typingInput = document.activeElement && document.activeElement.tagName === "INPUT";
  if (typingInput) {
    if (event.key === "Enter" && document.activeElement === playerNameInput) {
      setPlayerName(playerNameInput.value);
      playerNameInput.blur();
    }
    if (event.key === "Enter" && document.activeElement === endNameInput) {
      saveCurrentScoreToBoard();
    }
    return;
  }
  if (!state.hasStarted) {
    if (event.key === "Enter") {
      startGameFromLobby();
    }
    return;
  }
  keys.add(event.key);
});
window.addEventListener("keyup", (event) => keys.delete(event.key));

setNameBtn.addEventListener("click", () => setPlayerName(playerNameInput.value));
saveScoreBtn.addEventListener("click", saveCurrentScoreToBoard);
if (readyToggleBtn) {
  readyToggleBtn.addEventListener("click", toggleReady);
}
if (startGameBtn) {
  startGameBtn.addEventListener("click", startGameFromLobby);
}
clearBoardBtn.addEventListener("click", () => {
  const accepted = window.confirm("ต้องการล้างกระดานอันดับทั้งหมดใช่ไหม?");
  if (!accepted) return;
  saveLeaderboard([]);
  renderLeaderboard();
});
restartBtn.addEventListener("click", resetGame);

initializeJoinSharing();
updateHud();
updatePlayerNameUI();
renderLeaderboard();
openLobby();
requestAnimationFrame((time) => {
  lastTime = time;
  tick(time);
});
