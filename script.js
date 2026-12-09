// random greeting

const greetings = [
  "Hey, welcome to Still.",
  "Long day? You made it here.",
  "Take a breath. You're okay.",
  "Nothing to do right now except rest.",
  "Good to see you."
];

const greetingEl = document.getElementById("greeting");
// math.random gives a decimal between 0 and 1, so i multiply it by the length of the list and round down to get a position that exists
const randomIndex = Math.floor(Math.random() * greetings.length);
greetingEl.textContent = greetings[randomIndex];

// mood data
// all of this only lives in the object while the page is open, nothing is saved anywhere
const moods = {
  stressed: {
    message: "That's a lot to carry. A few quiet minutes can help.",
    track: "audio/stressed.mp3",
    name: "Slow breathing",
    tip: "Write down tomorrow's tasks before bed so your brain can stop holding them."
  },
  wired: {
    message: "Busy mind? Slow audio can help it settle.",
    track: "audio/wired.mp3",
    name: "Rain sounds",
    tip: "Put your phone in another room for the last 30 minutes before bed."
  },
  tired: {
    message: "Your body is already asking for rest. Let's help it.",
    track: "audio/tired.mp3",
    name: "Body relaxation",
    tip: "Try to keep the same bedtime and wake time, even on weekends."
  },
  okay: {
    message: "Good. A short wind down keeps tonight easy.",
    track: "audio/okay.mp3",
    name: "Gentle wind down",
    tip: "Dim the lights about an hour before bed to help your body get ready."
  }
};

// getting the elements from the html so i can change them later
const chips = document.querySelectorAll(".chip");
const moodMessageEl = document.getElementById("mood-message");
const tipCard = document.getElementById("tip-card");
const tipText = document.getElementById("tip-text");
const startBtn = document.getElementById("start-btn");
const audio = document.getElementById("audio");
const progress = document.getElementById("progress");
const timeLeft = document.getElementById("time-left");
const trackName = document.getElementById("track-name");

// helper functions

// turns seconds into minutes and seconds, so 125 becomes 2:05
function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  // padStart adds a 0 in front if the seconds are only one digit
  return m + ":" + String(s).padStart(2, "0");
}

// puts the player back to how it was when the page first loaded
function resetPlayer() {
  audio.pause();
  audio.currentTime = 0;
  audio.volume = 1;
  progress.value = 0;
  timeLeft.textContent = "--:--";
  startBtn.textContent = "Start wind down";
  startBtn.setAttribute("aria-pressed", "false");
}

// mood chips
chips.forEach(function (chip) {
  chip.addEventListener("click", function () {
    // data-mood in the html tells me which mood was clicked, so one handler works for all four chips
    const mood = moods[chip.dataset.mood];

    // clear the highlight from every chip, then add it to the one clicked
    chips.forEach(function (c) { c.setAttribute("aria-pressed", "false"); });
    chip.setAttribute("aria-pressed", "true");

    moodMessageEl.textContent = mood.message;
    tipText.textContent = mood.tip;
    tipCard.hidden = false;

    // stop whatever is playing and switch to the track for this mood
    resetPlayer();
    audio.src = mood.track;
    trackName.textContent = mood.name;
  });
});

// start and pause
startBtn.addEventListener("click", function () {
  if (audio.paused) {
    audio.play().then(function () {
      startBtn.textContent = "Pause";
      startBtn.setAttribute("aria-pressed", "true");
    }).catch(function () {
      // this only runs if the file path is wrong or the browser blocks the audio, so the site shows a message instead of just breaking
      trackName.textContent = "Audio could not load. Check the file name in the audio folder.";
    });
  } else {
    audio.pause();
    startBtn.textContent = "Start wind down";
    startBtn.setAttribute("aria-pressed", "false");
  }
});

// progress bar, time left and fade out
// timeupdate fires over and over while the audio plays, so the bar keeps moving
audio.addEventListener("timeupdate", function () {
  // duration is not a number until the audio has loaded, so i stop here if it isn't ready
  if (isNaN(audio.duration)) { return; }

  const remaining = audio.duration - audio.currentTime;
  // current time divided by total time gives a fraction, times 100 turns it into a percentage for the bar
  progress.value = (audio.currentTime / audio.duration) * 100;
  timeLeft.textContent = formatTime(remaining) + " left";

  // in the last 10 seconds the volume drops a little each time, so the audio fades out instead of cutting off
  if (remaining < 10) {
    audio.volume = Math.max(remaining / 10, 0);
  }
});

// when the audio finishes, reset everything
audio.addEventListener("ended", function () {
  resetPlayer();
});