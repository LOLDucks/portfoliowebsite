// Terminal engine, shared by the desktop page (script.js) and the phone page (mobile.js).
// Texts go through tr(), in lang.js, which gives the current language.
// The page must have #terminal and #output, and define closeTerminal() for `exit`.

const terminal = document.getElementById("terminal");
const output = document.getElementById("output");
const windowTitle = document.getElementById("window-title"); // desktop only

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// <body data-shell="root"> gives the root prompt
const isRoot = document.body.dataset.shell === "root";
const userName = isRoot ? "root" : "duck";

/* ---------- STATE ---------- */

let commandHistory = [];
let historyIndex = -1;
let cwd = "~";            // "~", "~/projects" or "~/trash"
let session = 0;          // changes on close/restart, so old async work stops
let booting = false;

/* ---------- CONTENT AND FAKE FILE SYSTEM ---------- */

// Files are built from assets/responses/*.html:
// every element with data-file="name" becomes a file you can `cat`.
const pages = {};

function loadPage(name) {
  const path = language === "it" ? `it/${name}` : name;
  if (!pages[path]) {
    pages[path] = fetch(`assets/responses/${path}.html`)
      .then(res => {
        if (!res.ok) throw new Error(res.status);
        return res.text();
      })
      .then(html => {
        const container = document.createElement("div");
        container.innerHTML = html;
        return container;
      })
      .catch(err => {
        delete pages[path]; // allow a retry
        throw err;
      });
  }
  return pages[path];
}

const HIDDEN_FILE = ".secret";
let fileSystem = null;

async function getFileSystem() {
  if (fileSystem) return fileSystem;
  const startedIn = language;
  const [about, contact, projects] = await Promise.all(
    ["about", "contact", "projects"].map(loadPage)
  );
  if (startedIn !== language) return getFileSystem(); // switched while loading

  const home = { "about.txt": about, "contact.txt": contact };
  about.querySelectorAll("[data-file]").forEach(el => { home[el.dataset.file] = el; });
  home[HIDDEN_FILE] = tr("You found it. Some commands are not listed in 'help'. Try: neofetch, matrix, duck, coffee");

  home["recon.sh"] = `#!/bin/bash\n${tr("# Run it with: ./recon.sh")}`;

  const projectFiles = {};
  projects.querySelectorAll("[data-file]").forEach(el => { projectFiles[el.dataset.file] = el; });

  const trash = {
    "free_time.txt": () => restoreFreeTime(home, trash),
    "sleep_schedule.txt": tr("File corrupted. Try again tomorrow, before 3 AM."),
    "final_v2_FINAL_really.txt": tr("The real final version is on GitHub.")
  };

  fileSystem = { "~": home, "~/projects": projectFiles, "~/trash": trash };
  return fileSystem;
}

// A file can also be a function: it runs when you `cat` it
async function restoreFreeTime(home, trash) {
  const answer = await ask(tr("Deleted by: too many hobbies. Restore? [y/N]"));
  if (answer === null) return;
  if (/^(y|yes|s|si|sì)$/i.test(answer)) {
    delete trash["free_time.txt"];
    home["free_time.txt"] = tr("One free evening found. Use it well.");
    appendOutput(tr("[+] Restored to ~/free_time.txt"));
  } else {
    appendOutput(tr("[-] Not restored. Maybe next week."));
  }
}

// Turns what the user typed into an absolute path such as "~/projects/drone.txt"
function resolvePath(path) {
  let parts = cwd.split("/");
  if (path.startsWith("~")) {
    parts = ["~"];
    path = path.slice(1);
  } else if (path.startsWith("/home/duck")) {
    parts = ["~"];
    path = path.slice("/home/duck".length);
  } else if (path.startsWith("/")) {
    return null;
  }
  for (const part of path.split("/")) {
    if (part === "" || part === ".") continue;
    if (part === "..") {
      if (parts.length === 1) return null; // nothing above home
      parts.pop();
    } else {
      parts.push(part);
    }
  }
  return parts.join("/");
}

function findFile(fs, path) {
  const cut = path.lastIndexOf("/");
  const files = fs[path.slice(0, cut)];
  const name = path.slice(cut + 1);
  return files && Object.hasOwn(files, name) ? files[name] : undefined;
}

/* ---------- OUTPUT ---------- */

function scrollToBottom() {
  output.scrollTop = output.scrollHeight;
}

function appendOutput(text, className) {
  const block = document.createElement("div");
  block.className = "text-line" + (className ? ` ${className}` : "");
  block.textContent = text;
  output.appendChild(block);
  return block;
}

function appendNode(node) {
  const copy = node.cloneNode(true);
  if (copy.tagName === "DETAILS") copy.open = true;
  const container = document.createElement("div");
  container.appendChild(copy);
  output.appendChild(container);
}

function promptLine() {
  const line = document.createElement("div");
  line.className = "prompt-top";
  const add = (text, className) => {
    const span = document.createElement("span");
    span.className = className;
    span.textContent = text;
    line.appendChild(span);
  };
  add("┌──(", "prompt-frame");
  add(`${userName}㉿duck`, "prompt-user");
  add(")-[", "prompt-frame");
  add(cwd, "prompt-path");
  add("]", "prompt-frame");
  return line;
}

function promptSymbol() {
  const prompt = document.createElement("span");
  prompt.className = "prompt-symbol";
  prompt.innerHTML = '<span class="prompt-frame">└─</span>' + (isRoot ? "#" : "$");
  return prompt;
}

function updateTitle() {
  if (windowTitle) windowTitle.textContent = `duck@duck:${cwd}`;
}

/* ---------- COMMANDS ---------- */

const showPage = name => async () => appendNode(await loadPage(name));

const commands = {
  help: showPage("help"),
  about: showPage("about"),
  projects: showPage("projects"),
  contact: showPage("contact"),

  clear() {
    output.innerHTML = "";
  },

  async ls(args) {
    const showHidden = args.some(a => /^-\w*a/.test(a));
    const target = args.find(a => !a.startsWith("-")) || ".";
    const fs = await getFileSystem();
    const path = resolvePath(target);
    if (path && fs[path]) {
      const list = document.createElement("div");
      list.className = "file-list";
      const add = (name, isFolder) => {
        const item = document.createElement("span");
        item.textContent = name;
        if (isFolder) item.className = "folder";
        list.appendChild(item);
      };
      if (path === "~") ["projects/", "trash/"].forEach(name => add(name, true));
      Object.keys(fs[path])
        .filter(name => showHidden || !name.startsWith("."))
        .sort()
        .forEach(name => add(name, false));
      output.appendChild(list);
    } else if (path && findFile(fs, path) !== undefined) {
      appendOutput(target);
    } else {
      appendOutput(tr("ls: cannot access '{0}': No such file or directory", target));
    }
  },

  async cd(args) {
    const target = args[0] || "~";
    const fs = await getFileSystem();
    const path = resolvePath(target);
    if (path && fs[path]) {
      cwd = path;
      updateTitle();
    } else if (path && findFile(fs, path) !== undefined) {
      appendOutput(tr("cd: not a directory: {0}", target));
    } else if (path === null) {
      appendOutput(tr("cd: permission denied: {0}", target));
    } else {
      appendOutput(tr("cd: no such file or directory: {0}", target));
    }
  },

  async cat(args) {
    if (!args.length) {
      appendOutput(tr("Usage: cat <file>   (use 'ls' to see the files)"));
      return;
    }
    const fs = await getFileSystem();
    for (const target of args) {
      const path = resolvePath(target);
      const file = path ? findFile(fs, path) : undefined;
      if (path && fs[path]) appendOutput(tr("cat: {0}: Is a directory", target));
      else if (file === undefined) appendOutput(tr("cat: {0}: No such file or directory", target));
      else if (typeof file === "function") await file();
      else if (typeof file === "string") appendOutput(file);
      else appendNode(file);
    }
  },

  pwd() {
    appendOutput(cwd.replace("~", "/home/duck"));
  },

  lang(args) {
    const value = (args[0] || "").toLowerCase();
    if (!isLanguage(value)) {
      appendOutput(tr("Usage: lang it | lang en"));
      return;
    }
    setLanguage(value);
    appendOutput(tr("[+] Language: English"));
  },

  exit() {
    closeTerminal();
  }
};

/* Easter eggs: they work, but 'help' and TAB don't mention them */
const hiddenCommands = {
  whoami: () => appendOutput(userName),
  date: () => appendOutput(new Date().toLocaleString(locale(), { dateStyle: "full", timeStyle: "medium" })),
  echo: args => appendOutput(args.join(" ")),
  history: () => appendOutput(
    [...commandHistory].reverse().map((cmd, i) => `${String(i + 1).padStart(4)}  ${cmd}`).join("\n")
  ),
  duck: () => appendOutput("   __\n<(o )___\n ( ._> /\n  `---'   quack."),
  coffee: () => appendOutput("   ( (\n    ) )\n  ........\n  |      |]\n  \\      /\n   `----'\n" + tr("[+] Schedule extended: 36/24 hours.")),
  vim: () => appendOutput(tr("[-] Opening vim is easy. I care about you too much to let you try to leave it.")),
  neofetch: () => {
    const minutes = Math.floor(performance.now() / 60000);
    appendOutput([
      `   __        ${userName}@duck`,
      " <(o )___    ---------",
      "  ( ._> /    OS: Portfolio GNU/Linux (rolling)",
      "   `---'     Host: GitHub Pages",
      `             Uptime: ${minutes} min`,
      "             Shell: terminal.js",
      `             Resolution: ${window.innerWidth}x${window.innerHeight}`,
      "             Memory: 36h / 24h"
    ].join("\n"));
  },
  rm: args => {
    if (args.some(a => /^-\w*r/.test(a))) appendOutput(tr("[-] Nice try. The duck keeps backups."));
    else appendOutput(tr("rm: read-only file system"));
  },
  sudo: args => {
    if (args[0] === "./portfolio.sh") {
      boot();
    } else if (args[0] === "rm") {
      hiddenCommands.rm(args.slice(1));
    } else if (isRoot) {
      appendOutput(tr("You are already root. The duck is watching."));
    } else {
      appendOutput(tr("guest is not in the sudoers file. This incident will be reported to the duck."));
    }
  },
  df: () => appendOutput([
    "Filesystem      Size  Used  Avail  Use%  Mounted on",
    "/dev/duck        24h   36h   -12h  150%  /",
    "/dev/hobbies     ∞     ∞       0B  100%  /home/duck/projects",
    "/dev/coffee      1L   0.9L   0.1L   90%  /mnt/mug"
  ].join("\n")),
  "./portfolio.sh": () => boot(),
  "./recon.sh": () => runRecon(),
  matrix: () => runMatrix()
};

// A fake scan of this website: it only prints text, nothing is scanned
async function runRecon() {
  const mySession = session;
  const lines = [
    tr("[*] Simulated scan, target: this portfolio"),
    "PORT      STATE  SERVICE",
    `22/tcp    open   about      -> ${tr("type")} 'about'`,
    `80/tcp    open   projects   -> ${tr("type")} 'projects'`,
    `443/tcp   open   contact    -> ${tr("type")} 'contact'`,
    `1337/tcp  open   duck       -> ${tr("type")} 'duck'`,
    tr("[+] Done: 4 open ports, 0 vulnerabilities, 1 duck.")
  ];
  for (const line of lines) {
    if (mySession !== session) return;
    appendOutput(line);
    scrollToBottom();
    await sleep(reducedMotion ? 0 : 220);
  }
}

async function handleCommand(line) {
  justWelcomed = false;
  const mySession = session;
  const [typed = "", ...args] = line.split(/\s+/).filter(Boolean);
  const name = typed.toLowerCase();

  if (name) {
    const run = Object.hasOwn(commands, name) ? commands[name]
      : Object.hasOwn(hiddenCommands, name) ? hiddenCommands[name]
      : null;
    if (run) {
      try {
        await run(args);
      } catch (err) {
        console.error(err);
        if (mySession === session) appendOutput(tr("[-] Could not load the content. Check the connection and try again."));
      }
    } else {
      appendOutput(tr("[-] Unknown command: {0}. Type 'help' to see available commands.", typed));
    }
  }
  // The window was closed, or the intro restarted, while the command was running
  if (mySession === session) addInputPrompt();
}

/* ---------- INPUT LINE ---------- */

// Returns the full lines the current text could be completed to
function getCompletions(text) {
  const words = text.split(/\s+/);
  if (words.length === 1) {
    if (!text) return [];
    return [...Object.keys(commands), ...(text.startsWith("./") ? ["./recon.sh"] : [])]
      .filter(cmd => cmd.startsWith(text.toLowerCase()))
      .sort();
  }
  const name = words[0].toLowerCase();
  if (!["ls", "cd", "cat"].includes(name) || !fileSystem) return [];

  const last = words[words.length - 1];
  const cut = last.lastIndexOf("/") + 1;
  const folderText = last.slice(0, cut);
  const partial = last.slice(cut);
  const folder = resolvePath(folderText || ".");
  if (!folder || !fileSystem[folder]) return [];

  let names = name === "cd" ? [] : Object.keys(fileSystem[folder]);
  if (folder === "~") names.push("projects/", "trash/");
  names = names.filter(n => n.toLowerCase().startsWith(partial.toLowerCase()) && (partial.startsWith(".") || !n.startsWith(".")));
  const before = text.slice(0, text.length - last.length) + folderText;
  return names.sort().map(n => before + n);
}

function commonPrefix(items) {
  let prefix = items[0];
  for (const item of items) {
    while (!item.startsWith(prefix)) prefix = prefix.slice(0, -1);
  }
  return prefix;
}

function createInput(label) {
  const inputField = document.createElement("input");
  inputField.type = "text";
  inputField.className = "visible-input";
  inputField.autocomplete = "off";
  inputField.spellcheck = false;
  inputField.setAttribute("autocapitalize", "off");
  inputField.setAttribute("aria-label", label);
  return inputField;
}

// Once sent, a line becomes plain text: it wraps and is never cut
function freezeInput(inputField, text) {
  const sent = document.createElement("span");
  sent.className = "sent-text";
  sent.textContent = text;
  inputField.replaceWith(sent);
}

// Asks a question inside a command and waits for the answer.
// Gives null if cancelled (Ctrl+C, or a command started from the taskbar).
let cancelQuestion = null;

function ask(question) {
  return new Promise(resolve => {
    const line = document.createElement("div");
    line.className = "input-line question";
    const label = document.createElement("span");
    label.textContent = question;
    const inputField = createInput(question);
    line.append(label, inputField);
    output.appendChild(line);
    inputField.focus({ preventScroll: true });
    scrollToBottom();

    const finish = (shown, answer) => {
      cancelQuestion = null;
      freezeInput(inputField, shown);
      resolve(answer);
    };
    cancelQuestion = () => finish("^C", null);
    inputField.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        finish(inputField.value, inputField.value.trim());
      } else if (e.key === "Tab") {
        e.preventDefault();
      } else if (e.key.toLowerCase() === "c" && e.ctrlKey) {
        e.preventDefault();
        cancelQuestion();
      }
    });
  });
}

function currentInput() {
  return output.querySelector(".visible-input");
}

function addInputPrompt() {
  historyIndex = -1;
  let draft = "";

  const top = promptLine();
  const inputLine = document.createElement("div");
  inputLine.className = "input-line";

  const inputWrapper = document.createElement("div");
  inputWrapper.className = "input-wrapper";

  const ghost = document.createElement("span");
  ghost.className = "ghost-text";

  const inputField = createInput(tr("Terminal command"));

  inputWrapper.append(ghost, inputField);
  inputLine.append(promptSymbol(), inputWrapper);
  output.append(top, inputLine);
  inputField.focus({ preventScroll: true });

  const setValue = value => {
    inputField.value = value;
    inputField.setSelectionRange(value.length, value.length);
    updateGhost();
  };

  const updateGhost = () => {
    const text = inputField.value;
    const matches = getCompletions(text);
    const fits = matches.length === 1 && matches[0].toLowerCase().startsWith(text.toLowerCase());
    // Keeps the letters as typed, so the suggestion lines up with them: "H" -> "Help"
    ghost.textContent = fits && matches[0].length > text.length
      ? text + matches[0].slice(text.length) : "";
  };

  // TAB with several matches: the list stays under the prompt only while choosing.
  // Pressing TAB again goes through the options.
  let menu = null; // { list, matches, index }

  const closeMenu = () => {
    if (menu) menu.list.remove();
    menu = null;
  };

  const complete = step => {
    if (menu) {
      const count = menu.matches.length;
      menu.index = menu.index === -1 && step < 0 ? count - 1 : (menu.index + step + count) % count;
      [...menu.list.children].forEach((item, i) => item.classList.toggle("selected", i === menu.index));
      setValue(menu.matches[menu.index]);
      scrollToBottom();
      return;
    }
    const matches = getCompletions(inputField.value);
    if (matches.length === 0) return;
    if (matches.length === 1) {
      setValue(["ls", "cd", "cat"].includes(matches[0]) ? `${matches[0]} ` : matches[0]);
      return;
    }
    const prefix = commonPrefix(matches);
    if (prefix.length > inputField.value.length) setValue(prefix);
    const list = document.createElement("div");
    list.className = "file-list completions";
    matches.forEach(match => {
      const item = document.createElement("span");
      item.textContent = match.split(/[\s/]+/).filter(Boolean).pop() + (match.endsWith("/") ? "/" : "");
      list.appendChild(item);
    });
    inputLine.after(list);
    menu = { list, matches, index: -1 };
    ghost.textContent = "";
    scrollToBottom();
  };

  const submit = text => {
    closeMenu();
    ghost.remove();
    freezeInput(inputField, text);
  };

  inputField.addEventListener("input", () => {
    closeMenu();
    updateGhost();
  });

  inputField.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault(); // marks this key as used, see the "any key" listeners below
      const line = inputField.value.trim();
      if (line) commandHistory.unshift(line);
      submit(inputField.value);
      handleCommand(line);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      closeMenu();
      if (historyIndex < commandHistory.length - 1) {
        if (historyIndex === -1) draft = inputField.value;
        historyIndex++;
        setValue(commandHistory[historyIndex]);
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      closeMenu();
      if (historyIndex >= 0) {
        historyIndex--;
        setValue(historyIndex === -1 ? draft : commandHistory[historyIndex]);
      }
    } else if (e.key === "Tab" && inputField.value) {
      e.preventDefault();
      complete(e.shiftKey ? -1 : 1);
    } else if (e.key.toLowerCase() === "c" && e.ctrlKey && !String(window.getSelection())
        && inputField.selectionStart === inputField.selectionEnd) {
      e.preventDefault();
      submit(`${inputField.value}^C`);
      addInputPrompt();
    } else if (e.key.toLowerCase() === "l" && e.ctrlKey) {
      e.preventDefault();
      closeMenu();
      output.replaceChildren(top, inputLine);
      inputField.focus();
    }
  });

  scrollToBottom();
}

// Clicking anywhere in the terminal goes back to typing, unless selecting text
terminal.addEventListener("click", (e) => {
  if (e.target.closest("a, summary") || String(window.getSelection())) return;
  const input = currentInput();
  if (input) input.focus({ preventScroll: true });
});

/* ---------- INTRO ---------- */

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

function showWelcome() {
  booting = false;
  session++;
  output.innerHTML = "";
  appendOutput(tr("Welcome to my portfolio."));
  appendOutput(tr("[+] Type 'help' to see available commands."));
  addInputPrompt();
  justWelcomed = true;
}

async function boot() {
  const mySession = ++session;
  const stopped = () => mySession !== session;
  cwd = "~";
  updateTitle();
  output.innerHTML = "";

  if (reducedMotion) {
    showWelcome();
    return;
  }

  booting = true;
  const line = document.createElement("div");
  const typed = document.createElement("span");
  typed.className = "typed";
  line.append(promptSymbol(), typed);
  output.append(promptLine(), line);

  await sleep(400);
  for (const char of (isRoot ? "./portfolio.sh" : "sudo ./portfolio.sh")) {
    if (stopped()) return;
    typed.textContent += char;
    await sleep(70);
  }
  if (stopped()) return;
  const loading = appendOutput("");
  const hint = appendOutput(tr("(press any key to skip)"), "hint");
  for (let i = 0; i < 9; i++) {
    if (stopped()) return;
    loading.textContent = tr("[+] Loading modules") + ".".repeat((i % 3) + 1);
    await sleep(250);
  }
  if (stopped()) return;
  hint.remove();
  showWelcome();
}

document.addEventListener("keydown", (e) => {
  if (e.target.closest("#taskbar, #desktop, .popup, dialog")) return; // the taskbar has its own keys
  if (!booting || e.defaultPrevented || ["Shift", "Control", "Alt", "Meta"].includes(e.key) || e.ctrlKey || e.metaKey) return;
  e.preventDefault();
  showWelcome();
});
terminal.addEventListener("click", () => { if (booting) showWelcome(); });

/* ---------- MATRIX ---------- */

let stopMatrix = null;

function runMatrix() {
  if (reducedMotion) {
    appendOutput(tr("[+] There is no spoon. (Animation off: reduced motion is enabled.)"));
    return;
  }
  return new Promise(resolve => {
    const canvas = document.createElement("canvas");
    canvas.className = "matrix";
    canvas.width = terminal.clientWidth;
    canvas.height = terminal.clientHeight;
    terminal.appendChild(canvas);
    const ctx = canvas.getContext("2d");
    const size = 16;
    const drops = Array.from({ length: Math.ceil(canvas.width / size) }, () => Math.random() * -30);
    ctx.font = `${size}px monospace`;

    const timer = setInterval(() => {
      ctx.fillStyle = "rgba(0, 15, 24, 0.12)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#03fc98";
      drops.forEach((y, x) => {
        ctx.fillText(String.fromCharCode(0x30a0 + Math.random() * 96), x * size, y * size);
        drops[x] = y * size > canvas.height && Math.random() > 0.95 ? 0 : y + 1;
      });
    }, 50);

    const onKey = (e) => {
      if (e.defaultPrevented || e.target.closest("#taskbar, #desktop, .popup, dialog")) return;
      e.preventDefault();
      stopMatrix();
    };
    stopMatrix = () => {
      clearInterval(timer);
      document.removeEventListener("keydown", onKey);
      canvas.remove();
      stopMatrix = null;
      resolve();
    };
    document.addEventListener("keydown", onKey);
    canvas.addEventListener("click", () => stopMatrix());
  });
}

/* ---------- LANGUAGE ---------- */

let justWelcomed = false; // only the welcome text is on screen

document.addEventListener("sitelanguage", () => {
  fileSystem = null;
  getFileSystem().catch(() => {});
  // What was already printed stays as it is, except the welcome text
  if (justWelcomed && currentInput() && !currentInput().value) showWelcome();
});

/* ---------- RUN A COMMAND FROM A BUTTON ---------- */

async function runCommand(command) {
  if (booting) showWelcome();
  if (stopMatrix) stopMatrix();
  if (cancelQuestion) cancelQuestion();
  // The previous command may still be running: wait for its prompt (max 3 s)
  for (let i = 0; i < 60 && !currentInput(); i++) await sleep(50);
  const input = currentInput();
  if (!input) return;
  input.value = command;
  pressKey("Enter");
}

// Sends a key to the line being typed, as if it came from the keyboard
function pressKey(key, options = {}) {
  const target = currentInput() || document.body;
  target.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...options }));
}
