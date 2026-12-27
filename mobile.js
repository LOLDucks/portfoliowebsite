// Phone page: views, side menu and extra keys. Commands and prompt are in terminal.js.

if (window.innerWidth >= 768 && !/Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) {
  window.location.replace(`index.html${window.location.search}`);
}

const drawer = document.getElementById("drawer");
const views = [...document.querySelectorAll(".view")];

/* ---------- VIEWS: the address (#about, #contact...) says which one, so "back" works ---------- */

let terminalStarted = false;

function showView() {
  const id = window.location.hash.slice(1);
  const view = views.find(v => v.id === id) || views[0];
  if (stopMatrix) stopMatrix();
  views.forEach(v => { v.hidden = v !== view; });
  document.getElementById("view-title").textContent = view.dataset.title;
  document.querySelectorAll("#drawer nav a").forEach(link => {
    link.toggleAttribute("aria-current", link.getAttribute("href") === `#${view.id}`);
  });
  document.getElementById("bar-terminal").hidden = view.id === "terminal-view";
  if (drawer.open) drawer.close();
  window.scrollTo(0, 0);

  if (view.id === "terminal-view") {
    if (!terminalStarted) {
      terminalStarted = true;
      boot();
    }
    scrollToBottom();
  } else if (fillView[view.id]) {
    fill(view);
  }
}

// `exit` in the terminal goes back home
function closeTerminal() {
  session++;
  booting = false;
  cancelQuestion = null;
  if (stopMatrix) stopMatrix();
  output.innerHTML = "";
  terminalStarted = false;
  window.location.hash = "home";
}

/* ---------- CONTENT: same files as the desktop, shown as cards ---------- */

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

const cardTitles = {
  "work_experience.txt": "Work experience",
  "certifications.txt": "Certifications",
  "skills.json": "Skills",
  "education.txt": "Education",
  "extras.txt": "Extras"
};

// '{ systems: ["Linux", "Windows"] }' -> name and labels
function skillRow(text) {
  const match = text.match(/^\{\s*(\w+):\s*(\[.*\])\s*\}$/);
  if (!match) return element("p", "", text);
  const row = element("div", "skill");
  row.appendChild(element("h3", "", match[1]));
  const chips = element("div", "chips");
  match[2].match(/"[^"]*"/g).forEach(skill => {
    chips.appendChild(element("span", "", skill.slice(1, -1).replace(/,(?=\S)/g, ", ")));
  });
  row.appendChild(chips);
  return row;
}

function cardFor(name, source) {
  const card = element("article", "card");
  card.appendChild(element("h2", "", tr(cardTitles[name] || name)));
  const items = [...source.querySelectorAll("li")];
  if (name === "skills.json") {
    items.forEach(item => card.appendChild(skillRow(item.textContent.trim())));
  } else {
    const list = element("ul");
    items.forEach(item => {
      const copy = item.cloneNode(true);
      // Remove the "~" and "#" that only make sense in the terminal
      copy.innerHTML = copy.innerHTML.trim().replace(/^[~#]\s*/, "").replace(/(&nbsp;)+/g, "");
      list.appendChild(copy);
    });
    card.appendChild(list);
  }
  return card;
}

const fillView = {
  async about(view) {
    const page = await loadPage("about");
    const intro = element("p", "intro", page.querySelector("p").textContent);
    const cards = Object.keys(cardTitles)
      .map(name => [name, page.querySelector(`[data-file="${name}"]`)])
      .filter(([, source]) => source)
      .map(([name, source]) => cardFor(name, source));
    view.replaceChildren(intro, ...cards);
  },

  async "projects-view"(view) {
    const page = await loadPage("projects");
    view.replaceChildren(...[...page.querySelectorAll("details")].map(project => {
      const card = project.cloneNode(true);
      card.classList.add("card");
      return card;
    }));
  },

  async contact(view) {
    const page = await loadPage("contact");
    view.replaceChildren(...[...page.querySelectorAll("p > a")].map(source => {
      const link = source.cloneNode(true);
      const label = source.parentElement.firstChild.textContent.replace(":", "").trim();
      link.className = "card contact-link";
      link.replaceChildren(element("strong", "", label), element("span", "", source.textContent));
      return link;
    }));
  }
};

async function fill(view) {
  const startedIn = language;
  if (view.dataset.ready === language) return;
  view.replaceChildren(element("p", "intro", tr("Loading...")));
  try {
    await fillView[view.id](view);
    if (startedIn !== language) return fill(view); // switched while loading
    view.dataset.ready = language;
  } catch (err) {
    console.error(err);
    const retry = element("button", "retry", tr("Try again"));
    retry.addEventListener("click", () => fill(view));
    view.replaceChildren(element("p", "intro", tr("Could not load the content.")), retry);
  }
}

document.addEventListener("sitelanguage", () => {
  const view = views.find(v => !v.hidden);
  document.getElementById("view-title").textContent = view.dataset.title;
  if (fillView[view.id]) fill(view);
});

/* ---------- SIDE MENU ---------- */

document.getElementById("open-drawer").addEventListener("click", () => drawer.showModal());
drawer.addEventListener("click", (e) => {
  if (e.target === drawer || e.target.closest("a")) drawer.close(); // outside, or a link
});

/* ---------- KEYS UNDER THE TERMINAL ---------- */

const keyRows = document.querySelectorAll("#extra-keys, #quick-commands");

keyRows.forEach(row => {
  // Don't take the focus away from the line, or the phone keyboard would close
  row.addEventListener("mousedown", (e) => e.preventDefault());

  row.addEventListener("click", (e) => {
    const button = e.target.closest("button");
    if (!button) return;
    const { run, key, text } = button.dataset;
    if (run) {
      runCommand(run);
    } else if (key) {
      pressKey(key, { ctrlKey: "ctrl" in button.dataset });
    } else if (currentInput()) {
      const input = currentInput();
      input.setRangeText(text, input.selectionStart, input.selectionEnd, "end");
      input.dispatchEvent(new Event("input", { bubbles: true }));
    }
  });
});

// iPhone: the keyboard covers the page instead of resizing it, so follow the visible area
if (window.visualViewport) {
  const fit = () => {
    document.documentElement.style.setProperty("--visible-height", `${window.visualViewport.height}px`);
    if (!document.getElementById("terminal-view").hidden) {
      window.scrollTo(0, 0);
      scrollToBottom();
    }
  };
  window.visualViewport.addEventListener("resize", fit);
  fit();
}

/* ---------- START ---------- */

getFileSystem().catch(() => {}); // preload
window.addEventListener("hashchange", showView);
showView();
