
// all sounds are made by the browser, so they work offline
let audio;
let muted = false;

try {
  muted = localStorage.getItem("muted") === "yes";
} catch {}

function beep(pitch, length, volume, delay = 0) {
  if (muted) return;

  audio = audio || new AudioContext();
  audio.resume();

  const start = audio.currentTime + delay;
  const tone = audio.createOscillator();
  const gain = audio.createGain();

  tone.frequency.value = pitch;
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + length);

  tone.connect(gain).connect(audio.destination);
  tone.start(start);
  tone.stop(start + length);
}

const sounds = {
  boop: () => beep(180, 0.15, 0.12),

  danger: () =>
    [0, 0.18].forEach((wait) =>
      beep(240, 0.12, 0.12, wait)
    ),

  hug: () =>
    [523, 659, 784, 1047].forEach((note, i) =>
      beep(note, 0.4, 0.08, i * 0.12)
    )
};

const muteButton = document.querySelector("#mute");

const showMute = () =>
  (muteButton.textContent = muted ? "🔇" : "🔊");

muteButton.addEventListener("click", () => {
  muted = !muted;

  try {
    localStorage.setItem("muted", muted ? "yes" : "no");
  } catch {}

  showMute();
});

showMute();
