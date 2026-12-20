
/* =====================================
   BIRTHDAY INVITATION
   FRESH JAVASCRIPT
===================================== */

"use strict";


/* =====================================
   CONFIGURATION
===================================== */

const CONFIG = {
  name: "Priyanka Nandi",

  birthday: {
    year: 2026,
    month: 12,
    day: 21
  },

  message: [
    "My dearest Priyanka,",

    "Today is a special day because the world was given someone as wonderful as you. Your smile brings happiness, and your presence makes ordinary moments special.",

    "May this new year of your life bring you beautiful memories, endless happiness, success, and everything your heart wishes for.",

    "Never stop being the beautiful soul that you are.",

    "Wishing you a very Happy Birthday!"
  ]
};


/* =====================================
   ELEMENTS AND VARIABLES
===================================== */

const panels = Array.from(
  document.querySelectorAll(".panel")
);

const PULL_DISTANCE = 120;
const OPEN_DURATION = 1350;

let currentStage = 0;
let isOpening = false;
let drag = null;
let countdownInterval = null;

const reducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;


/* =====================================
   CHECK THE HTML STRUCTURE
===================================== */

if (panels.length !== 4) {
  console.error(
    "Birthday invitation error: Expected exactly 4 panels."
  );
}

panels.forEach((panel, index) => {
  if (Number(panel.dataset.stage) !== index) {
    console.error(
      `Panel order error: expected stage ${index}.`
    );
  }
});


/* =====================================
   DATE CALCULATION
===================================== */

function getBirthdayStart() {
  const { year, month, day } = CONFIG.birthday;

  // Uses the visitor's local timezone.
  return new Date(
    year,
    month - 1,
    day,
    0, 0, 0, 0
  ).getTime();
}

function getBirthdayEnd() {
  return getBirthdayStart() + 24 * 60 * 60 * 1000;
}


/* =====================================
   INITIALISE THE INVITATION
===================================== */

function initialise() {
  // Start with the cover only.
  panels.forEach((panel, index) => {
    panel.classList.remove("active", "open", "gone");

    if (index === 0) {
      panel.classList.add("active");
    }
  });

  currentStage = 0;

  // Set calendar details.
  const date = new Date(
    CONFIG.birthday.year,
    CONFIG.birthday.month - 1,
    CONFIG.birthday.day
  );

  const monthElement =
    document.getElementById("calendarMonth");

  const dayElement =
    document.getElementById("calendarDay");

  if (monthElement) {
    monthElement.textContent =
      date.toLocaleString("en-US", {
        month: "long"
      }).toUpperCase();
  }

  if (dayElement) {
    dayElement.textContent =
      String(CONFIG.birthday.day).padStart(2, "0");
  }

  // Display the letter recipient.
  const recipient =
    document.querySelector(".recipient");

  if (recipient) {
    recipient.textContent = CONFIG.name.split(" ")[0];
  }

  // Prepare the final message.
  prepareMessage();
}


/* =====================================
   RIBBON DRAGGING
===================================== */

// Find each ribbon and connect its drag start.
panels.forEach((panel, index) => {
  const tab = panel.querySelector(".tab");

  const ribbon = panel.querySelector(".ribbon");

  if (!tab || !ribbon) return;

  tab.addEventListener("pointerdown", event => {

    // Only the currently visible panel can be pulled.
    if (index !== currentStage) return;

    if (isOpening || drag !== null) return;

    // Ignore right-click and middle-click.
    if (event.pointerType === "mouse" && event.button !== 0) {
      return;
    }

    event.preventDefault();

    drag = {
      panel: panel,
      ribbon: ribbon,
      tab: tab,

      pointerId: event.pointerId,

      startX: event.clientX,
      startY: event.clientY,

      distance: 0
    };

    ribbon.classList.add("dragging");
  });
});


/* =====================================
   TRACK THE DRAG
===================================== */

window.addEventListener("pointermove", event => {

  if (!drag) return;

  if (event.pointerId !== drag.pointerId) return;

  const distance = Math.max(
    0,
    event.clientY - drag.startY
  );

  drag.distance = Math.min(
    distance,
    PULL_DISTANCE * 1.5
  );

  // Extend the ribbon as it is pulled.
  drag.ribbon.style.setProperty(
    "--pull",
    `${drag.distance}px`
  );

  // Slight card movement gives a physical feel.
  const progress = Math.min(
    drag.distance / PULL_DISTANCE,
    1
  );

  drag.panel.style.transition = "none";

  drag.panel.style.transform =
    `rotateX(${-progress * 10}deg) translateY(${-progress * 1.2}%)`;

  // Small sideways movement.
  const horizontalMovement =
    event.clientX - drag.startX;

  const sway = Math.max(
    -10,
    Math.min(10, horizontalMovement / 7)
  );

  drag.tab.style.rotate = `${sway}deg`;
});


/* =====================================
   RELEASE THE RIBBON
===================================== */

window.addEventListener("pointerup", event => {

  if (!drag) return;

  if (event.pointerId !== drag.pointerId) return;

  const finishedDrag = drag;

  const actualDistance = Math.max(
    finishedDrag.distance,
    Math.max(0, event.clientY - finishedDrag.startY)
  );

  drag = null;

  finishedDrag.ribbon.classList.remove("dragging");

  finishedDrag.tab.style.rotate = "";

  finishedDrag.panel.style.transition = "";

  finishedDrag.panel.style.transform = "";

  finishedDrag.ribbon.style.setProperty(
    "--pull",
    "0px"
  );

  // Open only after a sufficiently long downward pull.
  if (actualDistance >= PULL_DISTANCE) {
    openNextPanel(finishedDrag.panel);
  }
});


/* =====================================
   CANCEL DRAG
===================================== */

window.addEventListener("pointercancel", event => {

  if (!drag) return;

  if (event.pointerId !== drag.pointerId) return;

  const cancelledDrag = drag;

  drag = null;

  cancelledDrag.ribbon.classList.remove("dragging");

  cancelledDrag.ribbon.style.setProperty(
    "--pull",
    "0px"
  );

  cancelledDrag.tab.style.rotate = "";

  cancelledDrag.panel.style.transition = "";
  cancelledDrag.panel.style.transform = "";
});


/* =====================================
   KEYBOARD SUPPORT
===================================== */

panels.forEach((panel, index) => {

  const tab = panel.querySelector(".tab");

  if (!tab) return;

  tab.addEventListener("keydown", event => {

    if (index !== currentStage) return;

    if (isOpening) return;

    if (
      event.key === "Enter" ||
      event.key === " "
    ) {
      event.preventDefault();

      openNextPanel(panel);
    }
  });
});


/* =====================================
   OPEN NEXT PANEL
===================================== */

function openNextPanel(panel) {

  if (isOpening) return;

  const index = panels.indexOf(panel);

  if (index !== currentStage) return;

  // No more stages after the letter.
  if (index >= panels.length - 1) return;

  isOpening = true;

  // Animate the current panel away.
  panel.classList.add("open");

  // Activate the next panel underneath.
  const nextPanel = panels[index + 1];

  currentStage = index + 1;

  nextPanel.classList.add("active");

  // Start the date countdown when date panel appears.
  if (currentStage === 2) {
    startCountdown();
  }

  // Start the letter animation when letter appears.
  if (currentStage === 3) {
    revealMessage();
  }

  // Remove the previous panel after its animation.
  setTimeout(() => {

    panel.classList.add("gone");

    isOpening = false;

    const nextTab = nextPanel.querySelector(".tab");

    if (nextTab && currentStage < 3) {
      nextTab.focus({ preventScroll: true });
    }

  }, reducedMotion ? 50 : OPEN_DURATION);
}


/* =====================================
   COUNTDOWN
===================================== */

function startCountdown() {

  if (countdownInterval !== null) return;

  const heading =
    document.getElementById("countdownHeading");

  const hoursElement =
    document.getElementById("hours");

  const minutesElement =
    document.getElementById("minutes");

  const secondsElement =
    document.getElementById("seconds");

  if (
    !heading ||
    !hoursElement ||
    !minutesElement ||
    !secondsElement
  ) {
    console.error("Countdown elements are missing.");
    return;
  }

  const birthdayStart = getBirthdayStart();
  const birthdayEnd = getBirthdayEnd();

  function updateCountdown() {

    const now = Date.now();

    let remaining;

    if (now < birthdayStart) {

      heading.textContent =
        "Your special day begins in";

      remaining = birthdayStart - now;

    } else if (now < birthdayEnd) {

      heading.textContent =
        "Your birthday celebration ends in";

      remaining = birthdayEnd - now;

    } else {

      heading.textContent =
        "It's your special day!";

      remaining = 0;
    }

    const totalSeconds = Math.floor(
      remaining / 1000
    );

    const hours = Math.floor(
      totalSeconds / 3600
    );

    const minutes = Math.floor(
      (totalSeconds % 3600) / 60
    );

    const seconds = totalSeconds % 60;

    hoursElement.textContent =
      String(hours).padStart(2, "0");

    minutesElement.textContent =
      String(minutes).padStart(2, "0");

    secondsElement.textContent =
      String(seconds).padStart(2, "0");
  }

  updateCountdown();

  countdownInterval = setInterval(
    updateCountdown,
    250
  );
}


/* =====================================
   PREPARE THE LETTER
===================================== */

function prepareMessage() {

  const messageBox =
    document.getElementById("message");

  if (!messageBox) return;

  messageBox.innerHTML = "";

  CONFIG.message.forEach(paragraph => {

    const p = document.createElement("p");

    const words = paragraph.split(/\s+/);

    words.forEach(word => {

      const span = document.createElement("span");

      span.textContent = word + " ";

      p.appendChild(span);
    });

    messageBox.appendChild(p);
  });
}


/* =====================================
   REVEAL LETTER WORD BY WORD
===================================== */

function revealMessage() {

  const words = Array.from(
    document.querySelectorAll("#message span")
  );

  words.forEach((word, index) => {

    const delay = reducedMotion
      ? 0
      : 500 + index * 85;

    setTimeout(() => {
      word.classList.add("visible");
    }, delay);
  });
}


/* =====================================
   START
===================================== */

initialise();
