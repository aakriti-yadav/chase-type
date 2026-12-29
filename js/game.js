const words = ["cat", "sun", "jump", "cloud", "happy", "run", "tiny", "star",
  "apple", "river", "green", "dream", "little", "friend", "forest", "cookie"];

const $ = (s) => document.querySelector(s);
const scene = $("#scene"), monster = $(".monster"), wordBox = $("#word");
const input = $("#input"), card = $("#card");

let queue, typed, seen, gap, started, caught, startTime;

const randomWord = () => words[Math.floor(Math.random() * words.length)];

function reset() {
  queue = [randomWord(), randomWord(), randomWord(), randomWord()];
  typed = seen = 0;
  gap = 0.5;
  started = caught = false;
  input.value = "";
  card.hidden = true;
  scene.classList.remove("caught", "danger");
  showWords();
}

function showWords() {
  const [now, ...next] = queue;
  wordBox.innerHTML =
    `<b><span>${now.slice(0, typed)}</span>${now.slice(typed)}</b>` +
    next.map((w) => `<small>${w}</small>`).join("");
}

function press(letter) {
  if (caught || letter === " ") return;
  if (!started) {
    started = true;
    startTime = Date.now();
  }
  if (letter === queue[0][typed]) {
    typed++;
    gap = Math.min(1, gap + 0.025);
    if (typed === queue[0].length) {
      queue.shift();
      queue.push(randomWord());
      typed = 0;
    }
    showWords();
  } else {
    wordBox.classList.remove("shake");
    void wordBox.offsetWidth;
    wordBox.classList.add("shake");
  }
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
  $("#result").textContent = "You lasted " + Math.round((Date.now() - startTime) / 1000) + " seconds";
  setTimeout(() => (card.hidden = false), 900);
}

input.addEventListener("input", () => {
  const added = input.value.toLowerCase().slice(seen);
  seen = input.value.length;
  for (const letter of added) press(letter);
});

$("#again").addEventListener("click", () => { reset(); input.focus(); });
document.addEventListener("click", () => input.focus());
document.addEventListener("keydown", () => input.focus());

setInterval(() => {
  if (started && !caught) {
    const secs = (Date.now() - startTime) / 1000;
    gap = Math.max(0, gap - 0.006 - secs * 0.00008);
    scene.classList.toggle("danger", gap < 0.2);
    if (gap === 0) getCaught();
  }
  moveMonster();
}, 100);

reset();