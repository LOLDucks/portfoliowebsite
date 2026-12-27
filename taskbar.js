// Taskbar: launchers, workspaces, panels, clock, status icons, lock screen.
// Loaded after script.js and uses its functions (openTerminal, setWindowState, ...).

const byId = id => document.getElementById(id);

/* ---------- RUN A COMMAND FROM THE BAR ---------- */

function runFromBar(command) {
  openTerminal();
  runCommand(command);
}

document.querySelectorAll("[data-run]").forEach(button => {
  button.addEventListener("click", () => {
    closePopup();
    runFromBar(button.dataset.run);
  });
});

byId("show-desktop").addEventListener("click", () => {
  const state = taskbarEntry.dataset.state;
  if (state === "closed" || windowWorkspace !== currentWorkspace) return;
  setWindowState(state === "open" ? "minimized" : "open");
});

/* ---------- WORKSPACES ---------- */

const workspaceButtons = [1, 2, 3, 4].map(number => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "bar-item";
  button.textContent = number;
  button.addEventListener("click", () => switchWorkspace(number));
  byId("workspaces").appendChild(button);
  return button;
});

function switchWorkspace(number) {
  currentWorkspace = number;
  workspaceButtons.forEach((button, i) => button.setAttribute("aria-pressed", i + 1 === number));
  setWindowState(taskbarEntry.dataset.state);
}
switchWorkspace(1);

/* ---------- PANELS ---------- */

let openPopup = null; // { button, panel }

function closePopup() {
  if (!openPopup) return;
  openPopup.panel.hidden = true;
  openPopup.button.setAttribute("aria-expanded", "false");
  openPopup = null;
}

const beforeOpen = {
  "calendar-panel": () => { shownMonth = new Date(); drawCalendar(); },
  "network-panel": drawNetwork
};

document.querySelectorAll("[data-popup]").forEach(button => {
  const panel = byId(button.dataset.popup);
  button.setAttribute("aria-expanded", "false");
  button.setAttribute("aria-controls", panel.id);
  button.addEventListener("click", () => {
    const wasOpen = openPopup && openPopup.panel === panel;
    closePopup();
    if (wasOpen) return;
    if (beforeOpen[panel.id]) beforeOpen[panel.id]();
    panel.hidden = false;
    button.setAttribute("aria-expanded", "true");
    openPopup = { button, panel };
    // Under its button, without leaving the screen
    const left = Math.min(button.getBoundingClientRect().left, window.innerWidth - panel.offsetWidth - 6);
    panel.style.left = `${Math.max(left, 6)}px`;
  });
});

document.addEventListener("mousedown", (e) => {
  if (openPopup && !e.target.closest(".popup, [data-popup]")) closePopup();
});
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || !openPopup) return;
  const { button } = openPopup;
  closePopup();
  button.focus();
});
document.querySelectorAll(".popup > a").forEach(link => link.addEventListener("click", closePopup));

/* ---------- CLOCK AND CALENDAR ---------- */

const formatDate = (date, options) => new Intl.DateTimeFormat(locale(), options).format(date);
let shownMonth = new Date();

function updateClock() {
  const now = new Date();
  byId("clock").textContent = byId("lock-time").textContent = formatDate(now, { hour: "2-digit", minute: "2-digit" });
  byId("clock").title = byId("lock-date").textContent = formatDate(now, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}
updateClock();
setInterval(updateClock, 1000);

function drawCalendar() {
  const panel = byId("calendar-panel");
  const year = shownMonth.getFullYear();
  const month = shownMonth.getMonth();
  const today = new Date();

  const head = document.createElement("div");
  head.className = "calendar-head";
  const move = (text, label, step) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = text;
    button.setAttribute("aria-label", label);
    button.addEventListener("click", () => {
      shownMonth = new Date(year, month + step, 1);
      drawCalendar();
      panel.querySelector(`[aria-label="${label}"]`).focus();
    });
    return button;
  };
  const title = document.createElement("strong");
  title.textContent = formatDate(shownMonth, { month: "long", year: "numeric" });
  head.append(move("‹", tr("Previous month"), -1), title, move("›", tr("Next month"), 1));

  const grid = document.createElement("div");
  grid.className = "calendar-grid";
  const cell = (text, className = "") => {
    const span = document.createElement("span");
    span.textContent = text;
    span.className = className;
    grid.appendChild(span);
  };
  const weekdays = language === "it"
    ? ["Lu", "Ma", "Me", "Gi", "Ve", "Sa", "Do"]
    : ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
  weekdays.forEach(day => cell(day, "weekday"));
  const emptyCells = (new Date(year, month, 1).getDay() + 6) % 7; // weeks start on Monday
  for (let i = 0; i < emptyCells; i++) cell("");
  const days = new Date(year, month + 1, 0).getDate();
  for (let day = 1; day <= days; day++) {
    const isToday = new Date(year, month, day).toDateString() === today.toDateString();
    cell(day, isToday ? "today" : "");
  }
  panel.replaceChildren(head, grid);
}

/* ---------- NETWORK ---------- */

function drawNetwork() {
  const text = document.createElement("p");
  text.textContent = tr(navigator.onLine ? "Connected" : "Offline: some content may not load.");
  byId("network-panel").replaceChildren(text);
}

function updateNetwork() {
  byId("network").classList.toggle("offline", !navigator.onLine);
  byId("network").title = tr(navigator.onLine ? "Network: connected" : "Network: offline");
  drawNetwork();
}
window.addEventListener("online", updateNetwork);
window.addEventListener("offline", updateNetwork);
updateNetwork();

/* ---------- BATTERY (only in browsers that share it, such as Chrome) ---------- */

if (navigator.getBattery) {
  navigator.getBattery().then(battery => {
    const update = () => {
      const height = 15 * battery.level;
      const level = byId("battery-level");
      level.setAttribute("height", height);
      level.setAttribute("y", 20.5 - height);
      level.setAttribute("fill", battery.level <= 0.2 && !battery.charging ? "#ff6b5e" : "#2fb79a");
      byId("battery").title = tr(battery.charging ? "Battery: {0}%, plugged in" : "Battery: {0}%", Math.round(battery.level * 100));
      byId("battery").hidden = false;
    };
    battery.addEventListener("levelchange", update);
    battery.addEventListener("chargingchange", update);
    document.addEventListener("sitelanguage", update);
    update();
  }).catch(() => {});
}

/* ---------- KEY SOUNDS (off until the visitor turns them on) ---------- */

let audio = null;

byId("volume").addEventListener("click", () => {
  const button = byId("volume");
  const on = button.getAttribute("aria-pressed") !== "true";
  button.setAttribute("aria-pressed", on);
  updateVolumeTitle();
  if (on) {
    audio = audio || new AudioContext();
    audio.resume();
    playKey();
  }
});

function updateVolumeTitle() {
  const button = byId("volume");
  button.title = tr(button.getAttribute("aria-pressed") === "true" ? "Key sounds: on" : "Key sounds: off");
}

function playKey() {
  const now = audio.currentTime;
  const tone = audio.createOscillator();
  const volume = audio.createGain();
  tone.type = "triangle";
  tone.frequency.value = 170 + Math.random() * 60;
  volume.gain.setValueAtTime(0.12, now);
  volume.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
  tone.connect(volume).connect(audio.destination);
  tone.start(now);
  tone.stop(now + 0.06);
}

/* ---------- CPU GRAPH ---------- */

// A website can't read the real CPU load, so this is simulated.
// Left: 8 cores. Right: history. Typing makes the load go up.
const cpuCanvas = byId("cpu-graph");
const cpuContext = cpuCanvas.getContext("2d");
const cores = new Array(8).fill(0);
const cpuHistory = Array.from({ length: 118 }, () => 0.1 + Math.random() * 0.06);
let typingLoad = 0;
let busyCore = 0;

output.addEventListener("keydown", (e) => {
  if (!e.isTrusted) return;
  typingLoad = Math.min(typingLoad + 0.12, 0.7);
  if (byId("volume").getAttribute("aria-pressed") === "true") playKey();
}, true);

function drawCpu() {
  if (Math.random() < 0.2) busyCore = Math.floor(Math.random() * cores.length);
  cores.forEach((load, i) => {
    const target = i === busyCore ? 0.75 + Math.random() * 0.25 : Math.random() * 0.12 + typingLoad * Math.random();
    cores[i] = load + (target - load) * 0.6;
  });
  const spike = Math.random() < 0.05 ? Math.random() * 0.35 : 0;
  cpuHistory.push(Math.min(0.08 + Math.random() * 0.1 + spike + typingLoad, 1));
  cpuHistory.shift();
  typingLoad *= 0.88;

  const { width, height } = cpuCanvas;
  cpuContext.clearRect(0, 0, width, height);
  cpuContext.fillStyle = "#19f0dc";
  cores.forEach((load, i) => {
    const bar = Math.max(1, Math.round(load * height));
    cpuContext.fillRect(i * 6, height - bar, 4, bar);
  });
  cpuContext.fillStyle = "#2a7fff";
  cpuHistory.forEach((load, i) => {
    const bar = Math.round(load * height);
    cpuContext.fillRect(width - cpuHistory.length + i, height - bar, 1, bar);
  });
}
drawCpu();
if (!reducedMotion) setInterval(() => { if (!document.hidden) drawCpu(); }, 120);

/* ---------- SAVE THE SESSION ---------- */

function sessionText() {
  return [...output.children].map(block => {
    if (!block.classList.contains("input-line")) return block.innerText;
    const input = block.querySelector(".visible-input");
    const text = input ? input.value : block.querySelector(".sent-text").textContent;
    const start = block.classList.contains("question") ? block.firstChild.textContent : "└─$";
    return `${start} ${text}`;
  }).join("\n");
}

byId("save-session").addEventListener("click", () => {
  if (taskbarEntry.dataset.state === "closed") return;
  const wasHidden = terminalWindow.hidden; // innerText needs a visible window
  terminalWindow.hidden = false;
  const text = sessionText();
  terminalWindow.hidden = wasHidden;

  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
  link.download = "duck-session.txt";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);

  if (reducedMotion) return;
  const flash = document.createElement("div");
  flash.id = "flash";
  flash.addEventListener("animationend", () => flash.remove());
  document.body.appendChild(flash);
});

/* ---------- DESKTOP ICONS ---------- */

document.querySelectorAll(".desktop-icon").forEach(icon => {
  const open = () => runFromBar(icon.dataset.open);
  icon.addEventListener("dblclick", open);
  icon.addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    open();
  });
});

/* ---------- LOCK SCREEN AND LOG OUT ---------- */

const lockScreen = byId("lock-screen");

function lock() {
  closePopup();
  lockScreen.showModal();
}

function logout() {
  closePopup();
  closeTerminal();
  if (isMaximized) toggleMaximize();
  commandHistory = [];
  fileSystem = null; // the trash is as it was at the start
  getFileSystem().catch(() => {});
  switchWorkspace(1);
  openTerminal();
}

lockScreen.addEventListener("click", () => lockScreen.close());
lockScreen.addEventListener("keydown", (e) => {
  if (["Shift", "Control", "Alt", "Meta"].includes(e.key)) return;
  e.preventDefault();
  lockScreen.close();
});
lockScreen.addEventListener("close", () => {
  const input = currentInput();
  if (input && !terminalWindow.hidden) input.focus({ preventScroll: true });
});

byId("lock").addEventListener("click", lock);
byId("logout").addEventListener("click", logout);
document.querySelector('[data-action="lock"]').addEventListener("click", lock);
document.querySelector('[data-action="logout"]').addEventListener("click", logout);

/* ---------- LANGUAGE: the texts written by this file ---------- */

function translateBar() {
  workspaceButtons.forEach((button, i) => {
    button.title = tr("Workspace {0}", i + 1);
    button.setAttribute("aria-label", button.title);
  });
  updateClock();
  updateNetwork();
  updateVolumeTitle();
  updateTaskbarTitle();
  if (!byId("calendar-panel").hidden) drawCalendar();
}
translateBar();
document.addEventListener("sitelanguage", translateBar);
