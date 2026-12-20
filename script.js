
/* =========================================
   PRIYANKA NANDI - BIRTHDAY INVITATION
========================================= */

const CONFIG = {

  name: "Priyanka Nandi",

  // Birthday message
  message: [
    "Dear Priyanka,",

    "Today is all about you. May your life always be filled with happiness, beautiful memories and countless reasons to smile.",

    "May this new chapter bring you wonderful adventures, success and everything your heart wishes for.",

    "Never stop being the wonderful person you are.",

    "Wishing you the happiest birthday!"
  ]

};


/* =========================================
   SETTINGS
========================================= */

// Birthday begins at midnight IST.
// 21 December 2026, 00:00 IST
// Equivalent UTC: 20 December 2026, 18:30 UTC.

const BIRTHDAY_START = Date.UTC(
  2026, 11, 20, 18, 30, 0
);

const BIRTHDAY_END = BIRTHDAY_START + 86400000;

const THRESH = 150;

const KEY_STAGE = "bday-stage";

const $ = (selector, element = document) =>
  element.querySelector(selector);

const panels = [
  ...document.querySelectorAll(".panel")
].sort(
  (a, b) =>
    Number(a.dataset.i) - Number(b.dataset.i)
);

const reduce = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

let stage = 0;

let busy = false;

let timerId = null;


/* =========================================
   LOCAL STORAGE
========================================= */

const store = {

  get(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },

  set(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {}
  },

  clear() {
    try {
      localStorage.removeItem(KEY_STAGE);
    } catch {}
  }

};


// Reset invitation using ?reset
if (new URLSearchParams(location.search).has("reset")) {

  store.clear();

}



/* =========================================
   FIXED RIBBON DRAGGING SYSTEM
========================================= */

panels.forEach((panel, index) => {

  const ribbon = $(".ribbon", panel);
  const tab = $(".tab", panel);

  if (!ribbon || !tab) return;

  let dragging = false;
  let startY = 0;
  let startX = 0;
  let currentPull = 0;
  let pointerId = null;

  function resetRibbon() {

    dragging = false;
    currentPull = 0;
    pointerId = null;

    ribbon.classList.remove("drag");

    ribbon.style.setProperty("--pull", "0px");

    panel.style.transition = "";
    panel.style.transform = "";

    tab.style.rotate = "";

  }

  // START DRAGGING
  tab.addEventListener("pointerdown", e => {

    if (busy || index !== stage) return;

    e.preventDefault();

    dragging = true;

    pointerId = e.pointerId;

    startY = e.clientY;
    startX = e.clientX;

    currentPull = 0;

    ribbon.classList.add("drag");

    tab.setPointerCapture(e.pointerId);

  });

  // FOLLOW MOUSE MOVEMENT
  tab.addEventListener("pointermove", e => {

    if (!dragging || e.pointerId !== pointerId) return;

    e.preventDefault();

    currentPull = Math.max(
      0,
      Math.min(e.clientY - startY, 300)
    );

    ribbon.style.setProperty(
      "--pull",
      currentPull + "px"
    );

    // Slight card movement while pulling
    const progress = Math.min(
      currentPull / THRESH,
      1
    );

    panel.style.transition = "none";

    panel.style.transform = `
      perspective(1200px)
      rotateX(${-progress * 7}deg)
      translateY(${progress * 5}px)
    `;

    // Ribbon side-to-side movement
    const sway = Math.max(
      -10,
      Math.min(
        10,
        (e.clientX - startX) / 8
      )
    );

    tab.style.rotate = sway + "deg";

  });

  // RELEASE RIBBON
  function finishDrag(e) {

    if (!dragging) return;

    if (e.pointerId !== pointerId) return;

    const shouldOpen = currentPull >= THRESH;

    dragging = false;

    ribbon.classList.remove("drag");

    tab.style.rotate = "";

    if (shouldOpen) {

      openPanel(index);

    } else {

      // Smooth return to original position
      ribbon.style.setProperty("--pull", "0px");

      panel.style.transition =
        "transform .65s cubic-bezier(.2,.8,.2,1)";

      panel.style.transform = "";

    }

    pointerId = null;

  }

  tab.addEventListener("pointerup", finishDrag);

  tab.addEventListener("pointercancel", e => {

    if (!dragging) return;

    dragging = false;

    pointerId = null;

    ribbon.classList.remove("drag");

    ribbon.style.setProperty("--pull", "0px");

    panel.style.transition =
      "transform .65s ease";

    panel.style.transform = "";

    tab.style.rotate = "";

  });

  // Prevent accidental text selection
  tab.addEventListener("dragstart", e => {
    e.preventDefault();
  });

});



/* =========================================
   PROFESSIONAL CARD TRANSITION
========================================= */

function openPanel(index) {

  if (busy || index !== stage) return;

  busy = true;

  const currentPanel = panels[index];

  const nextPanel = panels[index + 1];


  // Restore CSS transition after dragging
  currentPanel.style.transition = "";

  currentPanel.style.transform = "";


  // Start the outgoing paper animation
  requestAnimationFrame(() => {

    currentPanel.classList.add("open");

  });


  // Incoming card appears during the paper movement.
  // This creates a layered transition instead of
  // immediately switching to the next screen.

  if (nextPanel) {

    setTimeout(() => {

      activate(index + 1);

    }, 450);

  }


  // Remove previous card after transition
  setTimeout(() => {

    currentPanel.classList.add("gone");

    busy = false;

  }, 1650);

}


/* =========================================
   ACTIVATE CARD
========================================= */

function activate(number) {

  if (number >= panels.length) return;

  stage = number;

  store.set(KEY_STAGE, number);

  const panel = panels[number];

  panel.classList.add("active");


  const fx = $(".fx", panel);


  if (number === 1) {

    spawn(fx, "petal", 18);

    spawn(fx, "spark", 12, "up");

  }


  if (number === 2) {

    spawn(fx, "spark", 12, "up");

    spawn(fx, "petal", 10);

    showDate();

    startTimer();

  }


  if (number === 3) {

    spawn(fx, "heart", 14, "up");

    spawn(fx, "spark", 14, "up");

    spawn(fx, "petal", 12);

    writeLetter();

    setTimeout(confetti, 700);

  }


  const tab = $(".tab", panel);

  if (tab) {

    setTimeout(() => {

      tab.focus({
        preventScroll: true
      });

    }, 1500);

  }

}


/* =========================================
   FLOATING PARTICLES
========================================= */

function spawn(layer, cls, count, direction = "") {

  if (!layer || reduce) return;

  const glyph = {

    spark: "✦",

    heart: "♥"

  }[cls] || "";


  for (let i = 0; i < count; i++) {

    const element = document.createElement("span");

    element.className = `p ${cls} ${direction}`;

    element.textContent = glyph;

    element.style.left =
      Math.random() * 100 + "%";

    element.style.fontSize =
      (10 + Math.random() * 14) + "px";

    element.style.setProperty(
      "--dx",
      (Math.random() * 120 - 60) + "px"
    );

    element.style.animationDuration =
      (7 + Math.random() * 8) + "s";

    element.style.animationDelay =
      (-Math.random() * 12) + "s";

    layer.appendChild(element);

  }

}


/* =========================================
   BIRTHDAY DATE
========================================= */

function showDate() {

  const birthday = new Date(BIRTHDAY_START);

  // Format date in IST
  const dateOptions = {

    timeZone: "Asia/Kolkata",

    weekday: "long",

    year: "numeric"

  };

  const monthOptions = {

    timeZone: "Asia/Kolkata",

    month: "long"

  };

  $("#calMonth").textContent =
    birthday.toLocaleString("en-IN", monthOptions)
      .toUpperCase();

  $("#calFoot").textContent =
    birthday.toLocaleString("en-IN", dateOptions);

  // Animate the calendar number
  const dayElement = $("#calDay");

  const start = performance.now();

  function animateDay(now) {

    const progress = Math.min(
      (now - start) / 1500,
      1
    );

    const ease =
      1 - Math.pow(1 - progress, 3);

    dayElement.textContent = String(
      Math.max(1, Math.round(ease * 21))
    ).padStart(2, "0");

    if (progress < 1) {

      requestAnimationFrame(animateDay);

    }

  }

  requestAnimationFrame(animateDay);

}


/* =========================================
   REAL-TIME 24-HOUR COUNTDOWN
   IST: 21 DECEMBER 2026, 12:00 AM
========================================= */

function startTimer() {

  if (timerId) return;

  const hoursElement = $("#cdH");

  const minutesElement = $("#cdM");

  const secondsElement = $("#cdS");

  const label = $("#timerLabel");

  const pad = number =>
    String(number).padStart(2, "0");


  function tick() {

    const now = Date.now();

    let remaining;


    if (now < BIRTHDAY_START) {

      // Before birthday:
      // Show time remaining until midnight.

      remaining = BIRTHDAY_START - now;

      label.textContent =
        "Your special day begins in";

    }

    else if (now < BIRTHDAY_END) {

      // Birthday has started:
      // Count down the next 24 hours.

      remaining = BIRTHDAY_END - now;

      label.textContent =
        "Your birthday celebration ends in";

    }

    else {

      // The 24-hour celebration is over.

      remaining = 0;

      label.textContent =
        "Your special day has arrived!";

    }


    const hours = Math.floor(
      remaining / 3600000
    );

    const minutes = Math.floor(
      (remaining / 60000) % 60
    );

    const seconds = Math.floor(
      (remaining / 1000) % 60
    );


    hoursElement.textContent = pad(hours);

    minutesElement.textContent = pad(minutes);

    secondsElement.textContent = pad(seconds);

  }


  tick();

  timerId = setInterval(tick, 250);

}


/* =========================================
   BIRTHDAY MESSAGE
========================================= */

function writeLetter() {

  const box = $("#message");

  box.innerHTML = "";


  CONFIG.message.forEach(paragraph => {

    const p = document.createElement("p");

    paragraph.split(" ").forEach(word => {

      const span = document.createElement("span");

      span.textContent = word + " ";

      p.appendChild(span);

    });

    box.appendChild(p);

  });


  const words = [
    ...box.querySelectorAll("span")
  ];


  words.forEach((word, index) => {

    setTimeout(() => {

      word.classList.add("on");

    }, reduce ? 0 : 1200 + index * 110);

  });

}


/* =========================================
   CONFETTI EFFECT
========================================= */

function confetti() {

  if (reduce) return;

  const layer = $(".fx", panels[3]);

  const colours = [

    "#e58aa0",

    "#f3c3cf",

    "#c9a45c",

    "#f1d08e",

    "#fff"

  ];


  for (let i = 0; i < 70; i++) {

    const piece = document.createElement("span");

    const angle = Math.random() * Math.PI * 2;

    const radius = 120 + Math.random() * 260;


    piece.className = "conf";

    piece.style.background =
      colours[i % colours.length];


    piece.style.setProperty(
      "--x",
      Math.cos(angle) * radius + "px"
    );

    piece.style.setProperty(
      "--y",
      Math.sin(angle) * radius - 120 + "px"
    );


    layer.appendChild(piece);

    setTimeout(() => {

      piece.remove();

    }, 2800);

  }

}


/* =========================================
   RESTORE CARD PROGRESS
========================================= */

const savedStage = Number(
  store.get(KEY_STAGE)
) || 0;


if (savedStage > 0 && savedStage < panels.length) {

  for (let i = 0; i < savedStage; i++) {

    panels[i].classList.add("gone");

  }

  activate(savedStage);

} else {

  stage = 0;

  panels[0].classList.add("active");

}
