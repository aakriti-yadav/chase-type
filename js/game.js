const levels = {
  easy:   { drain: 0.006, gain: 0.03,  onScreen: 4 },
  medium: { drain: 0.007, gain: 0.025, onScreen: 2 },
  hard:   { drain: 0.007, gain: 0.022, onScreen: 1 }
};

const $ = (s) => document.querySelector(s);
const scene = $("#scene"), monster = $(".monster"), wordBox = $("#word");
const input = $("#input"), card = $("#card"), stats = $("#stats");

let level = "easy";
let queue, typed, seen, gap, started, caught, startTime, right, wrong;

const bags = { easy: [], medium: [], hard: [] };

function randomItem() {
  if (!bags[level].length) {
    bags[level] = [...texts[level]].sort(() => Math.random() - 0.5);
  }
  return bags[level].pop();
}

const seconds = () => (started ? (Date.now() - startTime) / 1000 : 0);
const wpm = () => Math.round(right / 5 / (Math.max(seconds(), 1) / 60));

function getBest() {
  try { return Number(localStorage.getItem("best-" + level)) || 0; }
  catch { return 0; }
}

function saveBest(value) {
  try { localStorage.setItem("best-" + level, value); } catch {}
}

function showStats() {
  stats.innerHTML =
    `<div><b>${Math.floor(seconds())}s</b>time</div>` +
    `<div><b>${started ? wpm() : 0}</b>WPM</div>` +
    `<div><b>${getBest()}s</b>best</div>`;
}

let miss = false;

function showWords() {
  const [now, ...next] = queue;
  const before = Math.max(typed - 1, 0);
  wordBox.innerHTML =
    `<b><span>${now.slice(0, before)}<em>${now.slice(before, typed)}</em></span>` +
    `<u class="${miss ? "bad" : ""}">${now.charAt(typed)}</u>${now.slice(typed + 1)}</b>` +
    next.map((w) => `<small>${w}</small>`).join("");
}

function reset() {
  queue = Array.from({ length: levels[level].onScreen }, randomItem);
  typed = seen = right = wrong = 0;
  gap = 0.5;
  started = caught = false;
  input.value = "";
  miss = false;
  card.hidden = true;
  $("#hint").hidden = false;
  scene.classList.remove("caught", "danger", "still");
  wordBox.classList.toggle("hard", level !== "easy");
  document.querySelectorAll("#levels button").forEach((b) =>
    b.classList.toggle("active", b.dataset.level === level));
  showWords();
  showStats();
}

function press(letter) {
  if (caught || (letter === " " && level === "easy")) return;

  if (!started) {
    started = true;
    $("#hint").hidden = true;
    startTime = Date.now();
  }

  miss = letter !== queue[0][typed];

  if (!miss) {
    typed++;
    right++;
    gap = Math.min(1, gap + levels[level].gain);

    if (typed === queue[0].length) {
      queue.shift();
      queue.push(randomItem());
      typed = 0;
    }
  } else {
    sounds.boop();
    wrong++;
    wordBox.classList.remove("shake");
    void wordBox.offsetWidth; // restarts animation
    wordBox.classList.add("shake");
  }

  showWords();
}

function moveMonster() {
  const size = monster.getBoundingClientRect().width;
  const dinoLeft = scene.clientWidth * 0.58;
  const near = dinoLeft - size, far = -size * 0.4;
  monster.style.left = (caught ? dinoLeft - size * 0.75 : near + (far - near) * gap) + "px";
}

function hearts() {
  for (let i = 0; i < 12; i++) {
    const h = document.createElement("span");
    h.className = "heart";
    h.textContent = "♥";
    h.style.left = 45 + Math.random() * 30 + "%";
    h.style.animationDelay = Math.random() * 0.8 + "s";
    scene.appendChild(h);
    setTimeout(() => h.remove(), 2800);
  }
}

function getCaught() {
  caught = true;
  scene.classList.remove("danger");
  scene.classList.add("caught");
  hearts();
  sounds.hug();
  const time = Math.round(seconds());
  const accuracy = Math.round((right / (right + wrong)) * 100);
  const record = time > getBest();
  if (record) saveBest(time);
    $("#r-time").textContent = time + "s";
  $("#r-wpm").textContent = wpm();
  $("#r-acc").textContent = accuracy + "%";
  $("#r-best").textContent = record ? "New best! ⭐" : "";
  setTimeout(() => {
    card.hidden = false;
    scene.classList.add("still");
  }, 1200);
}

input.addEventListener("input", () => {
  const added = input.value.replace(/’/g, "'").slice(seen);
  seen = input.value.length;
  for (const letter of added) press(letter);
});

$("#again").addEventListener("click", () => { reset(); input.focus(); });
document.querySelectorAll("#levels button").forEach((b) =>
  b.addEventListener("click", () => { level = b.dataset.level; reset(); input.focus(); }));
document.addEventListener("click", () => input.focus());
document.addEventListener("keydown", () => input.focus());

let lastBeat = 0;

setInterval(() => {
  if (started && !caught) {
    gap = Math.max(0, gap - levels[level].drain - seconds() * 0.00005);
    const danger = gap < 0.2;
    scene.classList.toggle("danger", danger);
    if (danger && Date.now() - lastBeat > 700) {
      sounds.danger();
      lastBeat = Date.now();
    }
    showStats();
    if (gap === 0) getCaught();
  }
  moveMonster();
}, 100);

reset();

// keep the scene above the phone keyboard
function fitScreen() {
  const height = window.visualViewport ? window.visualViewport.height : window.innerHeight;
  scene.style.height = height + "px";
  scene.style.setProperty("--app-height", height + "px");
  window.scrollTo(0, 0);
}
if (window.visualViewport) window.visualViewport.addEventListener("resize", fitScreen);
window.addEventListener("resize", fitScreen);
fitScreen();

if (window.matchMedia("(pointer: coarse)").matches) {
  $("#hint").textContent = "tap the screen, then type";
}

const dinoCopy = $(".dino g[transform]").cloneNode(true);
dinoCopy.querySelectorAll(".foot").forEach((foot) => foot.removeAttribute("class"));
$("#hugDino").appendChild(dinoCopy);

// offline support for the hosted version
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("sw.js");
}