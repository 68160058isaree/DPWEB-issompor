// ===================== ค่าคงที่ =====================
const WORD_LENGTH = 5;
const MAX_TRIES = 6;
// true = คำที่พิมพ์ต้องอยู่ใน WORDS เท่านั้น / false = พิมพ์คำไทย 5 ตัวอะไรก็ได้
const STRICT_MODE = false;

const CONSONANTS = "กขฃคฅฆงจฉชซฌญฎฏฐฑฒณดตถทธนบปผฝพฟภมยรลวศษสหฬอฮ".split("");
const VOWELS = "เแโใไะัาำิีึืุู็่้๊๋์".split("");
const ALLOWED = new Set([...CONSONANTS, ...VOWELS]);
// สระบน/ล่าง และวรรณยุกต์ เป็นตัวอักษรที่ "ซ้อน" บนตัวอื่น
const COMBINING = new Set("ัิีึืุู็่้๊๋์".split(""));

// ===================== สถานะเกม =====================
let answer = "";
let currentRow = 0;
let currentGuess = [];     // อาร์เรย์ของตัวอักษรที่กำลังพิมพ์
let gameOver = false;
let isRevealing = false;   // กำลังเล่นแอนิเมชันพลิก ห้ามพิมพ์

// ===================== อ้างอิง DOM =====================
const boardEl = document.getElementById("board");
const keyboardEl = document.getElementById("keyboard");
const messageEl = document.getElementById("message");

// ตัวอักษรซ้อน (สระบน/วรรณยุกต์) ถ้าแสดงเดี่ยวๆ จะลอย จึงเติมวงกลมประไว้ข้างหน้า
function display(ch) {
  return COMBINING.has(ch) ? "◌" + ch : ch;
}

// ===================== สร้างหน้าจอ =====================
function buildBoard() {
  boardEl.innerHTML = "";
  for (let r = 0; r < MAX_TRIES; r++) {
    const row = document.createElement("div");
    row.className = "row";
    for (let c = 0; c < WORD_LENGTH; c++) {
      const tile = document.createElement("div");
      tile.className = "tile";
      row.appendChild(tile);
    }
    boardEl.appendChild(row);
  }
}

function makeKey(label, value, extraClass) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "key" + (extraClass ? " " + extraClass : "");
  btn.textContent = label;
  btn.dataset.key = value;
  btn.addEventListener("click", () => handleKey(value));
  return btn;
}

function buildKeyboard() {
  keyboardEl.innerHTML = "";
  [...CONSONANTS, ...VOWELS].forEach((ch) => keyboardEl.appendChild(makeKey(display(ch), ch)));
  keyboardEl.appendChild(makeKey("ลบ ⌫", "Backspace", "wide"));
  keyboardEl.appendChild(makeKey("ส่ง ↵", "Enter", "wide"));
}

// ===================== รับ input =====================
function handleKey(key) {
  if (gameOver || isRevealing) return;

  if (key === "Enter") return submitGuess();
  if (key === "Backspace") {
    currentGuess.pop();
    return renderCurrentRow();
  }
  if (ALLOWED.has(key) && currentGuess.length < WORD_LENGTH) {
    currentGuess.push(key);
    renderCurrentRow();
  }
}

// คีย์บอร์ดจริง (ใช้ได้เมื่อสลับเป็นภาษาไทย)
const guessInput = document.getElementById("guess-input");

document.addEventListener("keydown", (e) => {
  if (e.target === guessInput || e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
  handleKey(e.key);
});

guessInput.addEventListener("keydown", (e) => {
  if (e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === "Enter" || e.key === "Backspace") {
    e.preventDefault();
    handleKey(e.key);
  } else if (ALLOWED.has(e.key)) {
    e.preventDefault();
    handleKey(e.key);
  }
});

guessInput.addEventListener("input", () => {
  if (guessInput.value) {
    Array.from(guessInput.value).forEach((ch) => handleKey(ch));
  }
  guessInput.value = "";
});

// แสดงตัวอักษรที่กำลังพิมพ์ในแถวปัจจุบัน
function renderCurrentRow() {
  const tiles = boardEl.children[currentRow].children;
  for (let i = 0; i < WORD_LENGTH; i++) {
    const ch = currentGuess[i];
    tiles[i].textContent = ch ? display(ch) : "";
    tiles[i].classList.toggle("filled", Boolean(ch));
  }
}

// ===================== ตรวจคำตอบ =====================
// คืนค่าอาร์เรย์สถานะแต่ละตำแหน่ง: "correct" | "present" | "absent"
function evaluate(guess, target) {
  const result = Array(WORD_LENGTH).fill("absent");
  const left = {};                       // นับตัวอักษรที่ยังไม่ถูกจับคู่ในคำตอบ

  // รอบที่ 1: หาตัวที่ถูกตำแหน่งก่อน
  for (let i = 0; i < WORD_LENGTH; i++) {
    if (guess[i] === target[i]) result[i] = "correct";
    else left[target[i]] = (left[target[i]] || 0) + 1;
  }
  // รอบที่ 2: ตัวที่เหลือ ถ้ามีในคำตอบและยังไม่ถูกใช้ = "present"
  for (let i = 0; i < WORD_LENGTH; i++) {
    if (result[i] !== "correct" && left[guess[i]] > 0) {
      result[i] = "present";
      left[guess[i]]--;
    }
  }
  return result;
}

function submitGuess() {
  if (currentGuess.length < WORD_LENGTH) return reject("พิมพ์ไม่ครบ 5 ตัวอักษร");
  const guessWord = currentGuess.join("");
  if (STRICT_MODE && !WORDS.includes(guessWord)) return reject("ไม่พบคำนี้ในคลังคำ");

  const states = evaluate(currentGuess, Array.from(answer));
  revealRow(states, guessWord);
}

// แถวสั่น + ข้อความเตือน
function reject(text) {
  showMessage(text);
  const row = boardEl.children[currentRow];
  row.classList.remove("shake");
  void row.offsetWidth;                  // บังคับ reflow เพื่อให้แอนิเมชันเล่นซ้ำได้
  row.classList.add("shake");
}

// พลิกช่องทีละช่อง แล้วใส่สี
function revealRow(states, guessWord) {
  isRevealing = true;
  const tiles = boardEl.children[currentRow].children;

  states.forEach((state, i) => {
    setTimeout(() => {
      tiles[i].classList.add("flip");
      // ใส่สีตอนช่องพลิกไปครึ่งทาง
      setTimeout(() => {
        tiles[i].classList.add(state);
        colorKey(currentGuess[i], state);
      }, 250);
    }, i * 300);
  });

  // รอให้พลิกครบทุกช่อง แล้วค่อยตัดสินผล
  setTimeout(() => {
    isRevealing = false;
    if (guessWord === answer) return endGame(true);
    currentRow++;
    currentGuess = [];
    if (currentRow === MAX_TRIES) endGame(false);
  }, WORD_LENGTH * 300 + 300);
}

// ใส่สีให้ปุ่มคีย์บอร์ด (ไม่ลดระดับ: correct > present > absent)
function colorKey(ch, state) {
  const btn = keyboardEl.querySelector(`[data-key="${ch}"]`);
  if (!btn) return;
  if (btn.classList.contains("correct")) return;
  if (btn.classList.contains("present") && state === "absent") return;
  btn.classList.remove("present", "absent");
  btn.classList.add(state);
}

function showMessage(text) {
  messageEl.textContent = text;
}

function endGame(won) {
  gameOver = true;
  showMessage(won ? "🎉 ถูกต้อง! เก่งมาก" : `จบเกม คำตอบคือ "${answer}"`);
  updateStats(won);
}

// ===================== เริ่มเกมใหม่ =====================
function newGame() {
  answer = WORDS[Math.floor(Math.random() * WORDS.length)];
  currentRow = 0;
  currentGuess = [];
  gameOver = false;
  isRevealing = false;
  showMessage("");
  buildBoard();
  buildKeyboard();
  guessInput.value = "";
  guessInput.focus();
}
document.getElementById("new-game").addEventListener("click", newGame);

// ===================== สถิติ (localStorage) =====================
const STATS_KEY = "thaiWordleStats";

function loadStats() {
  try {
    return JSON.parse(localStorage.getItem(STATS_KEY)) || { played: 0, wins: 0, streak: 0, best: 0 };
  } catch (e) {
    return { played: 0, wins: 0, streak: 0, best: 0 };
  }
}

function saveStats(stats) {
  try { localStorage.setItem(STATS_KEY, JSON.stringify(stats)); } catch (e) { /* ignore */ }
}

function updateStats(won) {
  const s = loadStats();
  s.played++;
  if (won) {
    s.wins++;
    s.streak++;
    s.best = Math.max(s.best, s.streak);
  } else {
    s.streak = 0;
  }
  saveStats(s);
  renderStats();
}

function renderStats() {
  const s = loadStats();
  document.getElementById("stat-played").textContent = s.played;
  document.getElementById("stat-winrate").textContent =
    (s.played ? Math.round((s.wins / s.played) * 100) : 0) + "%";
  document.getElementById("stat-streak").textContent = s.streak;
  document.getElementById("stat-best").textContent = s.best;
}

document.getElementById("reset-stats").addEventListener("click", () => {
  saveStats({ played: 0, wins: 0, streak: 0, best: 0 });
  renderStats();
});

// ===================== โหมดมืด / สว่าง =====================
const themeBtn = document.getElementById("theme-toggle");

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  themeBtn.textContent = theme === "dark" ? "☀️" : "🌙";
  try { localStorage.setItem("thaiWordleTheme", theme); } catch (e) { /* ignore */ }
}

themeBtn.addEventListener("click", () => {
  const isDark = document.documentElement.getAttribute("data-theme") === "dark";
  applyTheme(isDark ? "light" : "dark");
});

let savedTheme = null;
try { savedTheme = localStorage.getItem("thaiWordleTheme"); } catch (e) { /* ignore */ }
applyTheme(savedTheme || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));

// ===================== เริ่มทำงาน =====================
renderStats();
newGame();
renderStats();
newGame();
