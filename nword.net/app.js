// nword.net: draws the page from the arrays in data.js and wires up the controls.

const $ = (id) => document.getElementById(id);
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const plain = (w) => w.syl.replace(/·/g, "");
const specNo = (n) => String(n).padStart(3, "0");

function esc(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function icon(name) {
  return '<svg class="ic" aria-hidden="true"><use href="#i-' + name + '"/></svg>';
}

// ── N-word matching ────────────────────────────────────────
// Any word that starts with N counts, hyphens and apostrophes included.
const N_RE = /\b[Nn][A-Za-z0-9]*(?:['’-][A-Za-z0-9]+)*/g;

// The one word the registry does not stock, and its spelling tricks.
function notOnFile(word) {
  const s = word.toLowerCase().replace(/[^a-z0-9]/g, "");
  return /^n+[i1y]+[gq96]{2,}/.test(s) || /^n[i1]g(s|let|lets|nog|nogs)?$/.test(s);
}

// Mark every N-word in an element's text with the paint pen.
function highlight(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const parent = node.parentElement;
      if (!parent || parent.closest("mark, button, textarea, input, script, style")) return NodeFilter.FILTER_REJECT;
      return /\b[Nn]/.test(node.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
    }
  });
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const node of nodes) {
    const text = node.nodeValue;
    const frag = document.createDocumentFragment();
    let last = 0;
    let m;
    N_RE.lastIndex = 0;
    while ((m = N_RE.exec(text))) {
      frag.append(text.slice(last, m.index));
      const mark = document.createElement("mark");
      mark.className = "n";
      mark.textContent = m[0];
      frag.append(mark);
      last = m.index + m[0].length;
    }
    frag.append(text.slice(last));
    node.replaceWith(frag);
  }
}

// ── Navigation ─────────────────────────────────────────────
const navToggle = $("nav-toggle");
const mobileMenu = $("mobile-menu");
function setMenu(open) {
  mobileMenu.hidden = !open;
  navToggle.setAttribute("aria-expanded", String(open));
  $("nav-toggle-icon").setAttribute("href", open ? "#i-x" : "#i-menu");
}
navToggle.addEventListener("click", () => setMenu(mobileMenu.hidden));
mobileMenu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });

// ── Alphabet strip ─────────────────────────────────────────
const LETTER_NOTES = {
  A: "A gets enough attention.",
  F: "We know which word you want. That's a different website.",
  K: "K stays silent in front of us. See: knee, knot, know. We do the work.",
  M: "M is next door. We don't speak.",
  O: "O keeps borrowing from us. \"On\" is just \"no\" walking backwards.",
  Q: "Q can't go anywhere without U. It's a whole situation.",
  R: "R is out back, on your rocker panels. See the Rated R section.",
  X: "X has about 400 words and most of them are xylophone.",
  Z: "Z is asleep under a truck."
};
for (const letter of "ABCDEFGHIJKLMNOPQRSTUVWXYZ") {
  const li = document.createElement("li");
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = letter;
  if (letter === "N") {
    b.setAttribute("aria-current", "true");
    b.setAttribute("aria-label", "N, open");
  } else {
    b.setAttribute("aria-label", letter + ", closed");
  }
  b.addEventListener("click", () => {
    $("alpha-msg").textContent = letter === "N"
      ? "You're already here. Welcome. Wipe your boots."
      : (LETTER_NOTES[letter] || letter + " is not our department.");
  });
  li.append(b);
  $("alphabet").append(li);
}

// ── Drop an N-word ─────────────────────────────────────────
let saidCount = 0;
let currentIndex = 0;
let shuffleTimer = null;

function saidLine(n) {
  let tail = "Nobody gasped.";
  if (n >= 2) tail = "Your grandmother remains proud.";
  if (n >= 5) tail = "HR reviewed the tape and has no notes.";
  if (n >= 10) tail = "That is a lot of N-words, and every one was fine.";
  if (n >= 20) tail = "At this point you are just reading the shop manual.";
  if (n >= registry.length) tail = "You have now dropped more N-words than we keep in stock. Some were repeats. We don't judge.";
  return "N-words dropped this visit: " + n + ". " + tail;
}

function renderSlip(i) {
  const w = registry[i];
  $("slip-no").textContent = "PART N-" + specNo(i + 1) + " // REV. A";
  $("slip-word").textContent = w.syl;
  $("slip-pron").textContent = w.pron;
  $("slip-pos").textContent = w.pos;
  $("slip-def").textContent = w.def;
  $("slip-eg").textContent = w.eg;
}

function sayOne() {
  let next = currentIndex;
  while (next === currentIndex) next = Math.floor(Math.random() * registry.length);
  currentIndex = next;
  saidCount += 1;
  const slip = $("slip");
  clearInterval(shuffleTimer);

  const land = () => {
    renderSlip(currentIndex);
    $("said-line").textContent = saidLine(saidCount);
    slip.classList.remove("thunk");
    void slip.offsetWidth;
    slip.classList.add("thunk");
  };

  if (reducedMotion) { land(); return; }

  // Rattle through a few headwords before landing, like a socket set.
  let flips = 0;
  shuffleTimer = setInterval(() => {
    flips += 1;
    if (flips > 7) { clearInterval(shuffleTimer); land(); return; }
    $("slip-word").textContent = registry[Math.floor(Math.random() * registry.length)].syl;
  }, 60);
}
$("say-btn").addEventListener("click", sayOne);

// ── N-word of the day ──────────────────────────────────────
(function wordOfTheDay() {
  const now = new Date();
  const dayNumber = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);
  const w = registry[dayNumber % registry.length];
  $("today-date").textContent = now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
  $("wotd-word").textContent = w.syl;
  $("wotd-pron").textContent = w.pron;
  $("wotd-pos").textContent = w.pos;
  $("wotd-def").textContent = w.def;
  $("wotd-eg").textContent = w.eg;
  $("year").textContent = now.getFullYear();
})();

// ── Field guide ────────────────────────────────────────────
$("guide-grid").innerHTML = fieldGuide.map((col) =>
  '<div class="card"><h3>' + esc(col.title) + "</h3><ul>" +
  col.items.map((item) => "<li>" + esc(item) + "</li>").join("") + "</ul></div>"
).join("");

// ── Rated R: the repair manual ─────────────────────────────
const HOT = ["Critical", "Extreme", "Biohazard"];
$("manual").innerHTML = restorationGuides.map((g) =>
  '<div class="gcard">' +
    '<span class="ghost" aria-hidden="true">' + g.icon + "</span>" +
    '<div class="gcard-top"><span class="emoji" aria-hidden="true">' + g.icon + "</span>" +
    '<span class="sev' + (HOT.includes(g.severity) ? " sev--hot" : "") + '">Severity: ' + esc(g.severity) + "</span></div>" +
    "<h3>" + esc(g.title) + "</h3>" +
    "<p>" + esc(g.description) + "</p>" +
    '<div class="steps"><h5>Protocol:</h5><ul>' + g.steps.map((s) => "<li>" + esc(s) + "</li>").join("") + "</ul></div>" +
  "</div>"
).join("");

$("manual-toggle").addEventListener("click", () => {
  const manual = $("manual");
  const open = manual.hidden;
  manual.hidden = !open;
  $("manual-toggle").setAttribute("aria-expanded", String(open));
  $("manual-toggle-label").textContent = open ? "Classify Documents" : "Open Declassified Repair Manual";
  $("manual-toggle-icon").setAttribute("href", open ? "#i-chevron-down" : "#i-skull");
});

// ── Nests & Nuisances ──────────────────────────────────────
$("home-grid").innerHTML = homeGuides.map((g) =>
  '<div class="card tcard">' +
    '<div class="tcard-top"><span class="emoji" aria-hidden="true">' + g.icon + '</span><span class="kind">' + esc(g.type) + "</span></div>" +
    '<div class="tcard-body"><h3>' + esc(g.title) + '</h3><p class="desc">' + esc(g.desc) + "</p></div>" +
  "</div>"
).join("");

// ── Necessary Nourishment ──────────────────────────────────
let showAllRecipes = false;

function renderRecipes() {
  const shown = showAllRecipes ? recipes : recipes.slice(0, 6);
  $("recipe-grid").innerHTML = shown.map((r) =>
    '<div class="card tcard">' +
      '<div class="tcard-top"><span class="emoji" aria-hidden="true">' + r.icon + '</span><span class="specno">SPEC-#' + specNo(r.id) + "</span></div>" +
      '<div class="tcard-body">' +
        "<h3>" + esc(r.title) + "</h3>" +
        '<p class="hook">"' + esc(r.hook) + '"</p>' +
        '<button class="btn btn--panel" type="button" data-recipe="' + r.id + '">' + icon("file-text") + " View Spec Sheet</button>" +
        '<div class="tcard-foot"><span>Parts: ' + r.parts.split(",").length + "</span><span>Difficulty: Rated R</span></div>" +
      "</div>" +
    "</div>"
  ).join("");
  $("recipes-toggle").setAttribute("aria-expanded", String(showAllRecipes));
  $("recipes-toggle-label").textContent = showAllRecipes ? "Close Manual" : "Load Full Shop Manual (" + recipes.length + " Items)";
  $("recipes-toggle-icon").setAttribute("href", showAllRecipes ? "#i-chevron-down" : "#i-book-open");
}
renderRecipes();

$("recipes-toggle").addEventListener("click", () => {
  showAllRecipes = !showAllRecipes;
  renderRecipes();
});

const modal = $("recipe-modal");
function openRecipe(r) {
  $("modal-emoji").textContent = r.icon;
  $("modal-title").textContent = r.title;
  $("modal-spec").textContent = "SPEC-#" + specNo(r.id) + " // REV. A";
  $("modal-parts").innerHTML = r.ingredients.map((item) => "<li>" + icon("circle-check") + "<span>" + esc(item) + "</span></li>").join("");
  $("modal-steps").innerHTML = r.instructions.map((step, i) => "<li><b>" + (i + 1) + "</b><span>" + esc(step) + "</span></li>").join("");
  modal.showModal();
  modal.scrollTop = 0;
}
$("recipe-grid").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-recipe]");
  if (!btn) return;
  const recipe = recipes.find((r) => r.id === Number(btn.dataset.recipe));
  if (recipe) openRecipe(recipe);
});
$("modal-close").addEventListener("click", () => modal.close());
modal.addEventListener("click", (e) => { if (e.target === modal) modal.close(); });

// A Markdown export of the page gets all the recipes, not just the six on show.
addEventListener("claude:export", (e) => {
  e.detail.setRows("#recipe-grid", recipes.map((r) => ({
    "Spec": "SPEC-#" + specNo(r.id),
    "Recipe": r.title,
    "Also known as": r.hook,
    "Parts": r.ingredients.join("; "),
    "Assembly": r.instructions.join(" ")
  })));
});

// ── Merch ──────────────────────────────────────────────────
$("merch-grid").innerHTML = merchItems.map((item) =>
  '<div class="mcard">' +
    '<div class="photo" aria-hidden="true">' + item.icon + "</div>" +
    '<div class="row"><h3>' + esc(item.name) + '</h3><span class="price">' + esc(item.price) + "</span></div>" +
    "<p>" + esc(item.desc) + "</p>" +
    '<div class="kind">' + esc(item.type) + "</div>" +
    '<button class="btn" type="button">' + icon("tag") + " Add to Cart</button>" +
  "</div>"
).join("");
$("merch-grid").addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn || btn.disabled) return;
  btn.disabled = true;
  btn.textContent = "Sold out. It's a satire site.";
});

// ── What's That Noise? ─────────────────────────────────────
$("noise-list").innerHTML = noises.map((n) =>
  '<div class="noise" data-noise="' + n.id + '">' +
    '<button class="noise-toggle" type="button" aria-expanded="false" aria-controls="noise-panel-' + n.id + '">' +
      '<span class="left"><span class="num">' + n.id + "</span>" + esc(n.name) + "</span>" +
      '<svg class="ic chev" aria-hidden="true"><use href="#i-chevron-down"/></svg>' +
    "</button>" +
    '<div class="noise-panel" id="noise-panel-' + n.id + '" hidden>' +
      '<button class="btn btn--listen" type="button">' + icon("volume-2") + " Listen to Sound</button>" +
      '<div class="term">&gt; PLAYING SOUND...<br>&gt; <i>"' + esc(n.sound) + '"</i></div>' +
      '<div class="verdict" hidden><div class="who">' + icon("user") + " Mechanic's Verdict</div><p>\"" + esc(n.mechanic) + '"</p></div>' +
      '<dl class="dx"><div><dt>Diagnosis</dt><dd class="big">' + esc(n.diagnosis) + "</dd></div><div><dt>The Fix</dt><dd>" + esc(n.fix) + "</dd></div></dl>" +
    "</div>" +
  "</div>"
).join("");

let currentAudio = null;

function speak(text, pitch, rate) {
  try {
    if (!("speechSynthesis" in window)) return;
    const line = new SpeechSynthesisUtterance(text);
    line.pitch = pitch;
    line.rate = rate;
    window.speechSynthesis.speak(line);
  } catch (err) {
    // No voice in this browser. The verdict still shows in writing.
  }
}

function stopNoise() {
  try { if ("speechSynthesis" in window) window.speechSynthesis.cancel(); } catch (err) { /* nothing to stop */ }
  if (currentAudio) { currentAudio.pause(); currentAudio = null; }
}

function playNoise(noise) {
  stopNoise();
  // The car noise comes first. Then the mechanic delivers the punchline.
  const carBySpeech = () => speak(noise.sound, 0.5, 0.7); // low, slow, robotic
  const punchline = () => speak(noise.mechanic, 1.0, 1.1);

  if (!noise.audio) { carBySpeech(); punchline(); return; }

  // This noise has a recording: play it, then the punchline.
  const audio = new Audio(noise.audio);
  currentAudio = audio;
  let finished = false;
  const finish = (fallback) => {
    if (finished || currentAudio !== audio) return;
    finished = true;
    audio.pause();
    if (fallback) carBySpeech();
    punchline();
  };
  audio.addEventListener("ended", () => finish(false));
  audio.addEventListener("error", () => finish(true));
  if (noise.cutAt) audio.addEventListener("timeupdate", () => { if (audio.currentTime >= noise.cutAt) finish(false); });
  audio.play().catch(() => finish(true));
}

$("noise-list").addEventListener("click", (e) => {
  const box = e.target.closest(".noise");
  if (!box) return;
  const noise = noises.find((n) => n.id === Number(box.dataset.noise));

  if (e.target.closest(".noise-toggle")) {
    const opening = !box.classList.contains("open");
    stopNoise();
    // One noise open at a time, and each one starts unplayed.
    document.querySelectorAll("#noise-list .noise").forEach((other) => {
      other.classList.remove("open");
      other.querySelector(".noise-panel").hidden = true;
      other.querySelector(".verdict").hidden = true;
      other.querySelector(".noise-toggle").setAttribute("aria-expanded", "false");
    });
    if (opening) {
      box.classList.add("open");
      box.querySelector(".noise-panel").hidden = false;
      box.querySelector(".noise-toggle").setAttribute("aria-expanded", "true");
    }
    return;
  }

  if (e.target.closest(".btn--listen")) {
    playNoise(noise);
    box.querySelector(".verdict").hidden = false;
  }
});

// ── Diagnostic scanner ─────────────────────────────────────
function verdictFor(n, total) {
  if (total === 0) return "Nothing plugged in. We suggest starting with nachos.";
  if (n === 0) return "Not one. Suspiciously clean. Try adding a narwhal.";
  if (n <= 2) return "Light N-word use. A respectable start.";
  if (n <= 5) return "A healthy amount. You could say these to a judge.";
  if (n <= 12) return "You drop the N-word constantly, and we could not be prouder.";
  return "This is mostly N-words. Please apply for a job here.";
}

function runDetector() {
  const text = $("detector-input").value;
  const total = (text.match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g) || []).length;
  const all = text.match(N_RE) || [];
  const kept = all.filter((w) => !notOnFile(w));
  const turnedAway = all.length - kept.length;

  $("det-count").textContent = kept.length;
  $("det-verdict").textContent = verdictFor(kept.length, total);
  $("det-rate").textContent = total
    ? kept.length + " of " + total + " words, " + Math.round((kept.length / total) * 100) + "% N"
    : "no input";

  const found = $("det-found");
  found.textContent = "";
  for (const w of kept.slice(0, 60)) {
    const chip = document.createElement("span");
    chip.textContent = w;
    found.append(chip);
  }

  const turned = $("det-turned");
  turned.hidden = turnedAway === 0;
  turned.textContent = (turnedAway === 1 ? "1 word" : turnedAway + " words") +
    " turned away at the door. We don't stock that one. Try nectarine.";
}
$("detector-input").addEventListener("input", runDetector);

// ── Forbidden, retired, questions ──────────────────────────
$("forbidden-chips").innerHTML = forbiddenWords.map((w) => "<span>" + esc(w) + "</span>").join("");
$("retired-list").innerHTML = retiredWords.map((r) =>
  "<div><dt>" + esc(r.word) + "</dt><dd>" + esc(r.why) + "</dd></div>"
).join("");
$("faq-list").innerHTML = questions.map((item) =>
  '<div class="card"><dt>' + esc(item.q) + "</dt><dd data-hl>" + esc(item.a) + "</dd></div>"
).join("");

// ── N-Pass ─────────────────────────────────────────────────
let permitWord = "nuts";
let permitNo = "004217";

function holderName() {
  const raw = $("permit-name").value.trim().replace(/\s+/g, " ");
  if (!raw) return "The Bearer";
  if (raw.split(" ").some(notOnFile)) return "Someone Who Needs a Nap";
  return raw;
}

function renderPermit() {
  $("permit-holder").textContent = holderName();
  $("permit-word").textContent = permitWord;
  $("permit-no").textContent = "No. " + permitNo;
}

function issuePermit() {
  let next = permitWord;
  while (next === permitWord) next = plain(registry[Math.floor(Math.random() * registry.length)]);
  permitWord = next;
  permitNo = String(Math.floor(Math.random() * 1000000)).padStart(6, "0");
  renderPermit();
  $("permit-status").textContent = "Stamped. The ink is still wet.";
}

$("permit-form").addEventListener("submit", (e) => { e.preventDefault(); issuePermit(); });
$("permit-name").addEventListener("input", renderPermit);
$("permit-copy").addEventListener("click", () => {
  const text = "NUT & BOLT PASS No. " + permitNo + ": " + holderName() + " is cleared to drop the N-word \"" + permitWord +
    "\" aloud, in any shop, at any volume, including weddings. Stamped at nword.net.";
  const done = () => { $("permit-status").textContent = "Copied. Paste it somewhere official."; };
  const failed = () => { $("permit-status").textContent = "Copying is blocked here. Select the pass text and copy it by hand."; };
  try {
    navigator.clipboard.writeText(text).then(done, failed);
  } catch (err) {
    failed();
  }
});

// ── First paint ────────────────────────────────────────────
runDetector();
renderPermit();
document.querySelectorAll("[data-hl]").forEach(highlight);
$("tally").textContent = "This page currently has " + document.querySelectorAll("mark.n").length + " N-words marked with the paint pen.";
