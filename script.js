// Desktop page: the terminal window. Commands and prompt are in terminal.js.

if (window.innerWidth < 768 || /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) {
  window.location.replace(`mobile.html${window.location.search}`);
}

const terminalWindow = document.getElementById("terminal-window");
const dragBar = document.getElementById("drag-bar");
const taskbarEntry = document.getElementById("taskbar-entry");
const taskbarLauncher = document.getElementById("taskbar-launcher");

/* ---------- WINDOW: MOVE, MAXIMIZE, MINIMIZE, CLOSE ---------- */

let offsetX = 0, offsetY = 0, isDragging = false;
let isMaximized = false;
let previousBounds = {};

dragBar.addEventListener("mousedown", (e) => {
  if (isMaximized || e.target.closest(".btn")) return;
  isDragging = true;
  const rect = terminalWindow.getBoundingClientRect();
  offsetX = e.clientX - rect.left;
  offsetY = e.clientY - rect.top;
  document.body.style.userSelect = "none";
});

document.addEventListener("mouseup", () => {
  isDragging = false;
  document.body.style.userSelect = "auto";
});

document.addEventListener("mousemove", (e) => {
  if (!isDragging) return;
  // Keep the title bar reachable
  const left = Math.min(Math.max(e.clientX - offsetX, 80 - terminalWindow.offsetWidth), window.innerWidth - 80);
  const top = Math.min(Math.max(e.clientY - offsetY, 36), window.innerHeight - 30);
  terminalWindow.style.left = `${left}px`;
  terminalWindow.style.top = `${top}px`;
});

function toggleMaximize() {
  const style = terminalWindow.style;
  if (!isMaximized) {
    previousBounds = {
      width: terminalWindow.offsetWidth + "px",
      height: terminalWindow.offsetHeight + "px",
      left: terminalWindow.offsetLeft + "px",
      top: terminalWindow.offsetTop + "px"
    };
    Object.assign(style, { top: "36px", left: "0px", width: "100vw", height: "calc(100vh - 36px)", resize: "none" });
  } else {
    Object.assign(style, previousBounds, { resize: "both" });
  }
  isMaximized = !isMaximized;
  const input = currentInput();
  if (input) input.focus({ preventScroll: true }); // keep typing after the click on the button
}

let currentWorkspace = 1;
let windowWorkspace = 1;  // the workspace the terminal is in

function updateTaskbarTitle() {
  taskbarEntry.title = tr(taskbarEntry.dataset.state === "open" ? "Minimize terminal" : "Restore terminal");
}

// state: "open", "minimized" or "closed"
function setWindowState(state) {
  const isHere = windowWorkspace === currentWorkspace;
  terminalWindow.hidden = state !== "open" || !isHere;
  taskbarEntry.hidden = state === "closed" || !isHere;
  taskbarEntry.dataset.state = state;
  updateTaskbarTitle();
  if (!terminalWindow.hidden) {
    scrollToBottom();
    const input = currentInput();
    if (input) input.focus({ preventScroll: true });
  } else if (terminalWindow.contains(document.activeElement)) {
    document.activeElement.blur();
  }
}

function closeTerminal() {
  session++;
  cancelQuestion = null;
  booting = false;
  if (stopMatrix) stopMatrix();
  output.innerHTML = "";
  setWindowState("closed");
}

// Opens the terminal in the current workspace, bringing it here if it was in another one
function openTerminal() {
  windowWorkspace = currentWorkspace;
  if (document.activeElement) document.activeElement.blur(); // keys go to the terminal, not to the bar
  if (taskbarEntry.dataset.state === "closed") {
    setWindowState("open");
    boot();
  } else {
    setWindowState("open");
  }
}

document.querySelector(".btn.left").addEventListener("click", () => setWindowState("minimized"));
document.querySelector(".btn.middle").addEventListener("click", toggleMaximize);
document.querySelector(".btn.right").addEventListener("click", closeTerminal);
dragBar.addEventListener("dblclick", (e) => {
  if (!e.target.closest(".btn")) toggleMaximize();
});
taskbarEntry.addEventListener("click", () => {
  if (taskbarEntry.dataset.state === "open") setWindowState("minimized");
  else openTerminal();
});
taskbarLauncher.addEventListener("click", openTerminal);

/* ---------- START ---------- */

getFileSystem().catch(() => {}); // preload, so TAB can complete file names
boot();
