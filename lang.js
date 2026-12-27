// Language: English or Italian. Loaded before every other script.
//
// The code and the pages are written in English. tr("text") gives the Italian version
// when Italian is on. Long contents are in assets/responses/ (English) and assets/responses/it/.
//
// First choice: ?lang=it in the address, then the visitor's last choice, then the browser language.

const italian = {
  // Terminal
  "Welcome to my portfolio.": "Benvenuto nel mio portfolio.",
  "[+] Type 'help' to see available commands.": "[+] Scrivi 'help' per vedere i comandi disponibili.",
  "(press any key to skip)": "(premi un tasto per saltare)",
  "[+] Loading modules": "[+] Carico i moduli",
  "Terminal command": "Comando del terminale",
  "[-] Unknown command: {0}. Type 'help' to see available commands.": "[-] Comando sconosciuto: {0}. Scrivi 'help' per vedere i comandi disponibili.",
  "[-] Could not load the content. Check the connection and try again.": "[-] Non riesco a caricare il contenuto. Controlla la connessione e riprova.",
  "ls: cannot access '{0}': No such file or directory": "ls: impossibile accedere a '{0}': File o cartella non esistente",
  "cd: not a directory: {0}": "cd: non è una cartella: {0}",
  "cd: permission denied: {0}": "cd: permesso negato: {0}",
  "cd: no such file or directory: {0}": "cd: file o cartella non esistente: {0}",
  "Usage: cat <file>   (use 'ls' to see the files)": "Uso: cat <file>   (con 'ls' vedi i file)",
  "cat: {0}: Is a directory": "cat: {0}: È una cartella",
  "cat: {0}: No such file or directory": "cat: {0}: File o cartella non esistente",
  "Usage: lang it | lang en": "Uso: lang it | lang en",
  "[+] Language: English": "[+] Lingua: italiano",

  // Hidden files and easter eggs
  "You found it. Some commands are not listed in 'help'. Try: neofetch, matrix, duck, coffee": "L'hai trovato. Alcuni comandi non sono elencati in 'help'. Prova: neofetch, matrix, duck, coffee",
  "# Run it with: ./recon.sh": "# Si avvia con: ./recon.sh",
  "File corrupted. Try again tomorrow, before 3 AM.": "File danneggiato. Riprova domani, prima delle 3 di notte.",
  "The real final version is on GitHub.": "La versione davvero definitiva è su GitHub.",
  "Deleted by: too many hobbies. Restore? [y/N]": "Eliminato da: troppi hobby. Ripristinare? [s/N]",
  "One free evening found. Use it well.": "Trovata una serata libera. Usala bene.",
  "[+] Restored to ~/free_time.txt": "[+] Ripristinato in ~/free_time.txt",
  "[-] Not restored. Maybe next week.": "[-] Non ripristinato. Magari la settimana prossima.",
  "[+] Schedule extended: 36/24 hours.": "[+] Giornata estesa: 36 ore su 24.",
  "[-] Opening vim is easy. I care about you too much to let you try to leave it.": "[-] Aprire vim è facile. Ti voglio troppo bene per farti provare a uscirne.",
  "[-] Nice try. The duck keeps backups.": "[-] Bel tentativo. La papera fa i backup.",
  "rm: read-only file system": "rm: file system in sola lettura",
  "You are already root. The duck is watching.": "Sei già root. La papera ti osserva.",
  "guest is not in the sudoers file. This incident will be reported to the duck.": "guest non è nel file sudoers. L'incidente verrà segnalato alla papera.",
  "[*] Simulated scan, target: this portfolio": "[*] Scansione simulata, obiettivo: questo portfolio",
  "type": "scrivi",
  "[+] Done: 4 open ports, 0 vulnerabilities, 1 duck.": "[+] Finito: 4 porte aperte, 0 vulnerabilità, 1 papera.",
  "[+] There is no spoon. (Animation off: reduced motion is enabled.)": "[+] Il cucchiaio non esiste. (Animazione spenta: è attiva la riduzione del movimento.)",

  // Taskbar and desktop
  "Applications": "Applicazioni",
  "Show desktop": "Mostra desktop",
  "Files": "File",
  "About me": "Chi sono",
  "Browser: my GitHub (opens a new tab)": "Browser: il mio GitHub (apre una nuova scheda)",
  "GitHub, opens a new tab": "GitHub, apre una nuova scheda",
  "Open terminal": "Apri il terminale",
  "Commands": "Comandi",
  "Workspaces": "Aree di lavoro",
  "Workspace {0}": "Area di lavoro {0}",
  "Terminal window": "Finestra del terminale",
  "Minimize terminal": "Riduci il terminale",
  "Restore terminal": "Ripristina il terminale",
  "CPU (simulated)": "CPU (simulata)",
  "Network": "Rete",
  "Network: connected": "Rete: connessa",
  "Network: offline": "Rete: non connessa",
  "Connected": "Connesso",
  "Offline: some content may not load.": "Non connesso: alcuni contenuti potrebbero non caricarsi.",
  "Battery: {0}%": "Batteria: {0}%",
  "Battery: {0}%, plugged in": "Batteria: {0}%, in carica",
  "Key sounds": "Suono dei tasti",
  "Key sounds: on": "Suono dei tasti: attivo",
  "Key sounds: off": "Suono dei tasti: spento",
  "Tips": "Suggerimenti",
  "TAB completes commands and file names.": "TAB completa i comandi e i nomi dei file.",
  "Double-click the title bar to go full screen.": "Fai doppio clic sulla barra del titolo per ingrandire.",
  "shows hidden files too.": "mostra anche i file nascosti.",
  "Clock and calendar": "Orologio e calendario",
  "Previous month": "Mese precedente",
  "Next month": "Mese successivo",
  "Lock screen": "Blocca schermo",
  "Locked screen": "Schermo bloccato",
  "Unlock": "Sblocca",
  "Press any key or click. No password: the duck trusts you.": "Premi un tasto o clicca. Niente password: la papera si fida.",
  "Log out": "Esci",
  "Log out and restart the session": "Esci e riavvia la sessione",
  "Save the terminal session as a text file": "Salva la sessione del terminale in un file di testo",
  "Double-click to open": "Doppio clic per aprire",
  "Trash": "Cestino",
  "Minimize": "Riduci",
  "Maximize": "Ingrandisci",
  "Close": "Chiudi",

  // Phone
  "Projects": "Progetti",
  "Contact": "Contatti",
  "Terminal": "Terminale",
  "Open menu": "Apri il menu",
  "IT and cybersecurity consultant, Rome": "Consulente informatico e cybersecurity, Roma",
  "Experience, certifications, skills": "Esperienze, certificazioni, competenze",
  "AI, apps, drones, electronics": "IA, app, droni, elettronica",
  "Root shell, try 'help' or './recon.sh'": "Shell di root, prova 'help' o './recon.sh'",
  "Quick commands": "Comandi rapidi",
  "Extra keys": "Tasti aggiuntivi",
  "Previous command": "Comando precedente",
  "Next command": "Comando successivo",
  "Enter": "Invio",
  "Work experience": "Esperienze",
  "Certifications": "Certificazioni",
  "Skills": "Competenze",
  "Education": "Formazione",
  "Loading...": "Carico...",
  "Try again": "Riprova",
  "Could not load the content.": "Non riesco a caricare il contenuto.",

  // The language button itself: it always names the other language
  "Switch to Italian": "Passa all'inglese"
};

function savedLanguage() {
  try {
    return localStorage.getItem("lang");
  } catch {
    return null; // storage blocked by the browser
  }
}

const isLanguage = value => value === "it" || value === "en";

let language = [
  new URLSearchParams(window.location.search).get("lang"),
  savedLanguage(),
  navigator.language.toLowerCase().startsWith("it") ? "it" : "en"
].find(isLanguage);

// tr("cat: {0}: Is a directory", "projects")
function tr(text, ...values) {
  const translated = language === "it" && Object.hasOwn(italian, text) ? italian[text] : text;
  return translated.replace(/\{(\d)\}/g, (_, i) => values[i]);
}

const locale = () => (language === "it" ? "it-IT" : "en-GB");

/* ---------- TEXTS WRITTEN IN THE PAGE ---------- */

// Found once, with their English version, so they can change both ways
const pageTexts = [];

(function collect() {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const text = node.data.trim();
    if (Object.hasOwn(italian, text)) {
      const [before, after] = node.data.split(text);
      pageTexts.push({ text, write: value => { node.data = before + value + after; } });
    }
  }
  document.querySelectorAll("[title], [aria-label], [data-title]").forEach(element => {
    ["title", "aria-label", "data-title"].forEach(name => {
      const text = element.getAttribute(name);
      if (text && Object.hasOwn(italian, text)) {
        pageTexts.push({ text, write: value => element.setAttribute(name, value) });
      }
    });
  });
})();

function translatePage() {
  document.documentElement.lang = language;
  pageTexts.forEach(({ text, write }) => write(tr(text)));
  document.querySelectorAll(".language-button").forEach(button => {
    button.textContent = language.toUpperCase();
  });
}

// The other scripts listen to "sitelanguage" to update what they wrote themselves
function setLanguage(value) {
  if (!isLanguage(value)) return;
  language = value;
  try {
    localStorage.setItem("lang", value);
  } catch { /* storage blocked: the choice lasts until the page is closed */ }
  translatePage();
  document.dispatchEvent(new Event("sitelanguage"));
}

document.querySelectorAll(".language-button").forEach(button => {
  button.addEventListener("click", () => {
    setLanguage(language === "it" ? "en" : "it");
    const input = currentInput(); // from terminal.js: go back to typing, if the terminal is visible
    if (input && input.offsetParent) input.focus({ preventScroll: true });
  });
});

translatePage();
