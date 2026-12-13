// ---- EDIT THIS PART ----
// Audio paths are relative, all lowercase, no spaces. They must match your files in the audio folder exactly.
const DEFAULT_AUDIO = "audio/okay.mp3"; // plays when no mood is selected
const MOODS = {
  stressed: {message: "Your shoulders can drop now. Nothing needs solving tonight.", tip: "Tip: write tomorrow's worries on paper so your brain can let go of them.", audio: "audio/stressed.mp3"},
  wired:    {message: "Your mind is busy. Let it slow down one breath at a time.", tip: "Tip: put your screen away 30 minutes before sleep.", audio: "audio/wired.mp3"},
  tired:    {message: "Good. Your body already knows what to do.", tip: "Tip: keep your wake up time steady, even on weekends.", audio: "audio/tired.mp3"},
  okay:     {message: "Nice. A calm five minutes will make tomorrow easier.", tip: "Tip: dim the lights as you listen.", audio: "audio/okay.mp3"}
};
const GREETINGS = ["Good to see you.", "Hey, welcome to Still.", "You made it. Take a breath.", "Glad you stopped by."];
// ------------------------

const $ = id => document.getElementById(id);
const chips = document.querySelectorAll(".chip");
const playBtn = $("play"), fill = $("fill"), timeEl = $("time"), errEl = $("error");
const bar = document.querySelector(".bar");
const audio = new Audio();
audio.preload = "none";
let current = null; // nothing is saved anywhere, this only lives while the page is open

$("greeting").textContent = GREETINGS[Math.floor(Math.random() * GREETINGS.length)];

function setSource(src){
  audio.pause();
  audio.src = src;
  audio.volume = 1;
  playBtn.textContent = "Start wind down";
  fill.style.width = "0%";
  bar.setAttribute("aria-valuenow", 0);
  timeEl.textContent = "5:00 left";
  errEl.hidden = true;
}

function selectMood(mood){
  current = mood;
  chips.forEach(c => c.setAttribute("aria-pressed", c.dataset.mood === mood));
  if (mood){
    $("mood-message").textContent = MOODS[mood].message;
    $("tip-card").textContent = MOODS[mood].tip;
    $("tip-card").hidden = false;
    setSource(MOODS[mood].audio);
  } else {
    $("mood-message").textContent = "";
    $("tip-card").hidden = true;
    setSource(DEFAULT_AUDIO);
  }
}

chips.forEach(chip => chip.addEventListener("click", () => {
  selectMood(current === chip.dataset.mood ? null : chip.dataset.mood); // tap again to deselect
}));

playBtn.addEventListener("click", () => {
  if (audio.paused){
    errEl.hidden = true;
    audio.play().then(() => { playBtn.textContent = "Pause"; })
      .catch(() => showError());
  } else {
    audio.pause();
    playBtn.textContent = "Resume";
  }
});

function showError(){
  errEl.textContent = "Could not play " + audio.getAttribute("src") + ". Check the file name and folder.";
  errEl.hidden = false;
  playBtn.textContent = "Start wind down";
}
audio.addEventListener("error", showError);

audio.addEventListener("timeupdate", () => {
  if (isNaN(audio.duration)) return;
  const pct = (audio.currentTime / audio.duration) * 100;
  const left = Math.max(0, Math.ceil(audio.duration - audio.currentTime));
  fill.style.width = pct + "%";
  bar.setAttribute("aria-valuenow", Math.round(pct));
  timeEl.textContent = Math.floor(left / 60) + ":" + String(left % 60).padStart(2, "0") + " left";
  if (left <= 10) audio.volume = Math.max(0, left / 10); // fade out so it doesn't wake you
});
audio.addEventListener("ended", () => { playBtn.textContent = "Start wind down"; audio.volume = 1; });

setSource(DEFAULT_AUDIO);
