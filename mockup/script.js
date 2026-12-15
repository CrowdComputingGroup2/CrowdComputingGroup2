const ITEMS = [{"id": "P083", "img": "images/P083_vinc015onec01_01_tpg.gif", "type": "cover", "text": "Kaft, met de tekst: DE ONECHTHEID VAN HET OERA LINDA-BÔK, AANGETOOND UIT DE TAALWAAR WAARIN HET IS GESCHREVEN, DOOR J. BECKERING VINCKERS, HAARLEM, ERVEN F. BOHN, 1876, op een verouderd, lichtgeel papier met vlekken, in zwart klassiek lettertype."}, {"id": "P226", "img": "images/P226_crem001fabr01_01_tpg.gif", "type": "cover", "text": "Kaft, met de tekst: \"FABRIEKS KINDEREN. EEN BEET, DOCH NIET OM GELD, VAN J. J. CREMER. TE ARNHEM, BIJ D. A. THIEME. 1863.\", op een verouderde, lichtgele achtergrond met zwart gedrukte tekst in een klassiek lettertype, versierd met decoratieve lijnen en twee stempels aan de onderzijde."}, {"id": "P228", "img": "images/P228_drie015crit01_01_tpg.gif", "type": "cover", "text": "Kaft, met de tekst: CRITISCH OVERZICHT DER NIEUWE SPELLING TAALSTUDIE DOOR PROF E. VAN DRIESSCHE GENT C. VYT, BOEKHANDELAAR, Nederzeldstraat, 34 BRUSSEL, H. MANCEAUX, BOEKHANDELAIR, Stoofstraat, 20 1865, witte achtergrond met zwarte tekst in een klassiek lettertype, centraal uitgelijst met decoratieve lijnen tussen de tekstblokken."}, {"id": "P249", "img": "images/P249_bild002jvan07_01_tpg.gif", "type": "cover", "text": "Kaft, met de tekst: \"GALANTE DICHTLUIMEN. MDCC LXXX. De Prijs is 15 Stuivers.\", op een beige achtergrond met donkerbruine, sierlijke teksten in een klassiek lettertype, omgeven door een decoratieve, bloemachtige rand en ornamenten boven en onder de tekst."}, {"id": "P288", "img": "images/P288_lenn006onze01ill01.gif", "type": "illustration", "text": "Tekening, Kaart van het eiland der Batavieren, Een historische kaart die een landschap met rivieren, een eiland en een kamp toont, met bergen op de achtergrond, \"KAART van een gedeelte van het Eiland der BATAVIEREN. Tekende door J. Alwarc.\", Strak lijntekening in zwart-wit met een klassiek lettertype."}, {"id": "P025", "img": "images/P025_loos005leve01ill01.gif", "type": "illustration", "text": "Tekening, Interieur met vier personen in historische kledij, Een vrouw in een lange jurk wijst naar links terwijl ze naast een man met een snor staat, terwijl aan een tafel met een wit kleed twee andere personen zitten en in de achtergrond een buste op een sokkel staat, \"X. Deel.\" en \"A. Loosjes. F.\", zwart-wit gravure met fijne lijnen en kruisarcering."}];
// English machine translation from pool.csv, shown with ?lang=en (an open question for the TA).
const ITEMS_EN = {"P025": "Drawing, Interior with four people in historical clothing, A woman in a long dress points to the left while she stands next to a man with a moustache, while at a table with a white cloth two other people sit and in the background a bust stands on a pedestal, \"X. Deel.\" and \"A. Loosjes. F.\", black-and-white engraving with fine lines and cross-hatching.", "P083": "Cover, with the text: DE ONECHTHEID VAN HET OERA LINDA-BÔK, AANGETOOND UIT DE TAALWAAR WAARIN HET IS GESCHREVEN, DOOR J. BECKERING VINCKERS, HAARLEM, ERVEN F. BOHN, 1876, on aged, light yellow paper with stains, in black classic typeface.", "P226": "Cover, with the text: \"FABRIEKS KINDEREN. EEN BEET, DOCH NIET OM GELD, VAN J. J. CREMER. TE ARNHEM, BIJ D. A. THIEME. 1863.\", on an aged, light yellow background with black printed text in a classic typeface, decorated with decorative lines and two stamps at the bottom.", "P228": "Cover, with the text: CRITISCH OVERZICHT DER NIEUWE SPELLING TAALSTUDIE DOOR PROF E. VAN DRIESSCHE GENT C. VYT, BOEKHANDELAAR, Nederzeldstraat, 34 BRUSSEL, H. MANCEAUX, BOEKHANDELAIR, Stoofstraat, 20 1865, white background with black text in a classic typeface, centre-aligned with decorative lines between the text blocks.", "P249": "Cover, with the text: \"GALANTE DICHTLUIMEN. MDCC LXXX. De Prijs is 15 Stuivers.\", on a beige background with dark brown, ornate texts in a classic typeface, surrounded by a decorative, flower-like border and ornaments above and below the text.", "P288": "Drawing, Map of the island of the Batavians, A historical map showing a landscape with rivers, an island and a camp, with mountains in the background, \"KAART van een gedeelte van het Eiland der BATAVIEREN. Tekende door J. Alwarc.\", Clean line drawing in black-and-white with a classic typeface."};
// The "types" condition shows only WHICH types occur in an item, never how many.
// PLACEHOLDER ground-truth errors per type. Replace with the annotated ground truth
// (rating/ground_truth/errors.csv, counted per item and type).
const TRUE_COUNTS = {
  P083: { transcription: 1, attribute: 1 },
  P226: { transcription: 2, hallucination: 1 },
  P228: { transcription: 1, omission: 1 },
  P249: { attribute: 1 },
  P288: { hallucination: 1, attribute: 1, transcription: 1 },
  P025: { attribute: 1, omission: 1 },
};
const totalErrors = id => Object.values(TRUE_COUNTS[id] || {}).reduce((a, b) => a + b, 0);

// Quality control thresholds (decide and pre-register the final values).
const MIN_ITEM_MS = 30000;   // flag an item checked in under 30 s
const MIN_WHY_WORDS = 3;     // a rationale needs at least this many words
// Rationale check: blocks keyboard mashing and filler, not wrong reasoning (we still read them).
// Returns "" when the text is acceptable, otherwise the message shown under the box.
const KEY_ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
function rationaleProblem(text, selText, otherWhys) {
  const words = text.toLowerCase().split(/\s+/).map(w => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "")).filter(Boolean);
  if (words.length < MIN_WHY_WORDS) return `Required: at least ${MIN_WHY_WORDS} words.`;
  const looksReal = w => /\d/.test(w) || (w.length >= 2 && /[aeiouyàáâäèéêëìíîïòóôöùúûü]/.test(w)
    && !/[^aeiouyàáâäèéêëìíîïòóôöùúûü\d]{7,}/.test(w)          // 7+ consonants in a row
    && !(w.length >= 5 && (w.match(/[aeiouyàáâäèéêëìíîïòóôöùúûü]/g) || []).length / w.length < 0.2)  // almost no vowels
    && !/(.)\1{3,}/.test(w)                                   // same letter 4+ times
    && !(w.length >= 4 && KEY_ROWS.some(r => r.includes(w)))); // asdf, qwer, uiop ...
  const real = words.filter(looksReal);
  const unique = new Set(words);
  const norm = t => t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  if (real.length < MIN_WHY_WORDS || real.length / words.length < 0.7 || unique.size < Math.min(MIN_WHY_WORDS, words.length))
    return "This doesn't look like an explanation. Please write in normal words why it is wrong.";
  if (selText && norm(text) === norm(selText)) return "Please explain why it is wrong, not just copy the marked words.";
  if (otherWhys.some(o => norm(o) === norm(text))) return "You used this exact explanation before. Please explain this mistake on its own.";
  return "";
}

// Compensation shown on the welcome screen: 13 min at about €15/hour (Prolific pays in GBP).
const REWARD = "£2.80 (about €3.25)";

// The group's four error types (midterm presentation). "Other" is a fallback for anything else.
// NB: the ground-truth rating tool (rating/index.html) still uses its older, finer types;
// map them onto these four when counting: misread/missing/invented text -> transcription,
// invented content -> hallucination, wrong attribute -> attribute, omission -> omission.
const ERROR_TYPES = [
  ["hallucination", "Hallucination", "describes an object, person or element that is not in the image, e.g. a portrait on a cover that has none"],
  ["omission", "Omission", "leaves out important visual or textual information that is in the image, e.g. a decorative border or a handwritten note"],
  ["attribute", "Incorrect attribute", "the thing is there, but its colour, size, position, number or appearance is wrong"],
  ["transcription", "Transcription error", "the text in the image is read or copied wrongly: wrong letters, words or numbers, a wrong title or author name, words wrongly split or joined, or text left out of or added to a quote"],
  ["other", "Other", "something else is wrong; describe it in your explanation"],
];
// Types that can be recorded with the "Something is missing" button (no words to select).
const MISSING_TYPES = ["omission", "transcription", "other"];
// Types that can be given to selected words (an omission has nothing to select).
const SPAN_TYPES = ["hallucination", "attribute", "transcription", "other"];

// Comprehension check: a practice image (not one of the study items) with planted mistakes.
const CHECK = {
  img: "images/P002__dit005ditb01ill0003.gif",
  text_en: "Woodcut, Man in a landscape, A man with a red hat holds a fish and carries a long stick over his shoulder. A dog walks at his feet. Black-and-white woodcut with clear lines.",
  text: "Houtsnede, Man in een landschap, Een man met een rode hoed houdt een vis vast en draagt een lange stok over zijn schouder. Een hond loopt aan zijn voeten. Zwart-wit houtsnede met duidelijke lijnen.",
  options: ["hallucination", "omission", "attribute", "transcription"],
  questions: [
    { id: "q1", ask: "The description says “Een hond loopt aan zijn voeten” (a dog walks at his feet).", ask_en: "The description says “A dog walks at his feet”.", rest: " What kind of mistake is this?",
      answer: "hallucination", why: "There is no dog in the image. The description adds something that is not there." },
    { id: "q2", ask: "The description does not mention the buildings in the background. What kind of mistake is this?",
      answer: "omission", why: "The buildings are clearly visible but not described at all: important visual information is left out." },
    { id: "q3", ask: "The description says the man wears “een rode hoed” (a red hat).", ask_en: "The description says the man wears “a red hat”.", rest: " What kind of mistake is this?",
      answer: "attribute", why: "The hat is there, but the woodcut is black and white, so it can't be red: the colour is wrong." },
  ],
};
const typeName = k => ERROR_TYPES.find(t => t[0] === k)[1];

const params = new URLSearchParams(location.search);
const CONDITIONS = { none: "No information", types: "Error types shown" };
const LANG = params.get("lang") === "en" ? "en" : "nl";      // description language
const CLEAN = params.has("clean");                            // hide test-only parts (for screenshots)
const itemText = item => LANG === "en" ? ITEMS_EN[item.id] : item.text;
const askText = q => (LANG === "en" && q.ask_en ? q.ask_en : q.ask) + (q.rest || "");
const hashStr = str => { let h = 0; for (const c of str) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const S = {
  pid: params.get("PROLIFIC_PID") || localStorage.getItem("fbw_test_pid")
       || (() => { const t = "TEST-" + Math.random().toString(36).slice(2, 8); localStorage.setItem("fbw_test_pid", t); return t; })(),
  study: params.get("STUDY_ID") || "", session: params.get("SESSION_ID") || "",
  cond: null,
  screen: "welcome", i: 0, order: [], marks: {}, times: {}, start: null, check: { answers: {}, firstTry: null, attempts: 0 }, aiPledge: false, leaves: {},
  sel: null, dragFrom: null, totalMarks: 0, badges: new Set(), missing: false, draft: null, finished: null,
};

// ---- Saving ------------------------------------------------------------
// 1. Every change is saved in this browser (localStorage) right away, so a refresh,
//    crash or closed tab resumes at the same spot, with unsaved text still in the box.
// 2. If SAVE_URL is set, the same snapshot is also POSTed to the server after every
//    change, and retried until it arrives. Empty = mockup mode (browser only).
const SAVE_URL = "";
const KEY = "fbw_state_" + S.pid;
const SAVED_FIELDS = ["cond", "check", "aiPledge", "leaves", "screen", "i", "order", "marks", "times", "totalMarks", "sel", "missing", "draft", "finished"];
let saveState = "idle", retryTimer = null, sendTimer = null;

function snapshot() {
  const o = { pid: S.pid, study: S.study, session: S.session, savedAt: new Date().toISOString(),
    badges: [...S.badges], elapsed: S.start ? Date.now() - S.start : 0 };
  for (const f of SAVED_FIELDS) o[f] = S[f];
  return o;
}
function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(snapshot())); saveState = SAVE_URL ? "pending" : "local"; }
  catch (e) { saveState = "error"; }
  if (SAVE_URL) { clearTimeout(sendTimer); sendTimer = setTimeout(sendRemote, 300); }
  paintSaveState();
}
async function sendRemote() {
  clearTimeout(retryTimer);
  try {
    const r = await fetch(SAVE_URL, { method: "POST", headers: { "Content-Type": "application/json" },
      body: localStorage.getItem(KEY), keepalive: true });
    if (!r.ok) throw new Error(r.status);
    saveState = "sent";
  } catch (e) { saveState = "retry"; retryTimer = setTimeout(sendRemote, 5000); }
  paintSaveState();
}
function paintSaveState() {
  const el = document.getElementById("saveStat"); if (!el) return;
  el.textContent = { local: "✓ Saved", sent: "✓ Saved", pending: "Saving…",
    retry: "Connection lost – your answers are kept and will be sent automatically", error: "⚠ Could not save" }[saveState] || "";
  el.style.color = saveState === "retry" || saveState === "error" ? "#b42318" : "";
}
function restore() {
  const raw = localStorage.getItem(KEY); if (!raw) return false;
  try { const o = JSON.parse(raw);
    for (const f of SAVED_FIELDS) if (f in o) S[f] = o[f];
    S.badges = new Set(o.badges || []); S.start = Date.now() - (o.elapsed || 0);
    return true; } catch (e) { return false; }
}
function resetSaved() { localStorage.removeItem(KEY); localStorage.removeItem("fbw_test_pid"); }
// count how often the participant leaves the page (other tab, other app) per screen/item
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState !== "hidden") return;
  const where = S.screen === "task" ? S.order[S.i] : S.screen === "check" ? "practice" : null;
  if (!where) return;
  S.leaves[where] = (S.leaves[where] || 0) + 1; persist();
});
window.addEventListener("pagehide", () => { if (S.screen === "task" || S.screen === "end") persist(); });
// counterbalance: rotate item order by participant id
// condition: between subjects, from ?cond= or else by participant id (half / half)
(() => { const h = hashStr(S.pid);
  const ids = ITEMS.map(x => x.id); const k = h % ids.length;
  S.order = ids.slice(k).concat(ids.slice(0, k));
  const c = params.get("cond");
  S.cond = c in CONDITIONS ? c : (Math.floor(h / ids.length) % 2 ? "types" : "none"); })();

const BADGES = [
  ["first", "📕", "First error marked", () => S.totalMarks >= 1],
  ["onedesc", "🪴", "First description checked", () => S.i >= 1 || S.screen === "end"],
  ["three", "🕯️", "3 descriptions checked", () => S.i >= 3 || S.screen === "end"],
  ["missing", "🔍", "Spotted something missing", () => Object.values(S.marks).flat().some(m => m.span === null)],
  ["done", "🐈", "All descriptions checked", () => S.screen === "end"],
];
const BOOK_COLORS = ["#2b3bd6", "#5b6b8c", "#12805c", "#8a94a6", "#3d4a66", "#7c86f0"];

const condSel = document.getElementById("condSel");
condSel.value = S.cond;
condSel.onchange = () => { S.cond = condSel.value; render(); };  // test only; a real participant keeps their saved condition
document.getElementById("pidInfo").textContent = "PID: " + S.pid;

const $app = document.getElementById("app");
const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
function toast(msg) { const t = document.getElementById("toast"); t.textContent = msg; t.style.display = "block";
  clearTimeout(toast.h); toast.h = setTimeout(() => t.style.display = "none", 2600); }
function checkBadges() { for (const [k, icon, name, test] of BADGES)
  if (!S.badges.has(k) && test()) { S.badges.add(k); toast(icon + "  Unlocked: " + name); } }

function shelfHTML() {
  const books = ITEMS.map((_, j) => j < S.i || S.screen === "end"
    ? `<div class="book" style="height:${44 + (j * 7) % 16}px;background:${BOOK_COLORS[j % BOOK_COLORS.length]}"></div>`
    : `<div class="book empty" style="height:50px"></div>`).join("");
  const done = S.screen === "end" ? ITEMS.length : S.screen === "task" ? S.i : 0;
  const badges = BADGES.map(([k, icon, name]) => { const on = S.badges.has(k);
    return `<div class="bslot" title="${on ? "Unlocked: " : "Locked – unlock by: "}${name}">
      <div class="badge ${on ? "" : "locked"}">${icon}</div><div class="bname ${on ? "on" : ""}">${name}</div></div>`; }).join("");
  return `<div class="shelf">
    <div class="shelfhead"><span class="label">Your library</span>
      <span class="sub">Every description you check adds a book to your shelf (${done}/${ITEMS.length}). Unlock items for your library along the way.</span>
      <span class="sub right">Items unlocked: ${S.badges.size}/${BADGES.length}</span></div>
    <div class="rowb"><div class="books">${books}</div><div style="flex:1"></div>${badges}</div></div>`;
}

function shownInfo(id) {   // list of type keys shown to the participant, or null
  return S.cond === "types" ? ERROR_TYPES.map(t => t[0]).filter(k => (TRUE_COUNTS[id] || {})[k]) : null; }
function quotaText(id) {
  const info = shownInfo(id); if (!info) return "";
  const lines = ERROR_TYPES.filter(t => info.includes(t[0])).map(t => `<li><b>${t[1]}</b> <span class="muted">– ${t[2]}</span></li>`).join("");
  return `<div class="quota">This description contains these kinds of mistakes:<ul style="margin:4px 0 0;padding-left:20px">${lines}</ul></div>`;
}

function render() {
  if (S.screen === "welcome") renderWelcome();
  else if (S.screen === "instructions") renderInstructions();
  else if (S.screen === "check") renderCheck();
  else if (S.screen === "task") renderTask();
  else if (S.screen === "end") renderEnd();
  persist();
}

function renderWelcome() {
  $app.innerHTML = `<div class="card">
    <h1>Checking AI descriptions of old book images</h1>
    <p>Libraries use AI to write descriptions of images in digitized books, so blind and visually impaired readers can access them. These descriptions read well, but they are not always right.</p>
    <p>In this study you will see <b>${ITEMS.length} images</b> from old Dutch books, each with its AI-written description${LANG === "en" ? " (translated into English; the books themselves are in Dutch)" : " (in Dutch)"}. Your task is to find the mistakes in each description. This takes about 13 minutes, including a short practice question first.</p>
    <p><b>Payment:</b> you receive ${REWARD} through Prolific when you finish, which is about €15 per hour.</p>
    <p class="muted">Your answers are stored anonymously and only used for a TU Delft course project (CS4145). You can stop at any time by closing this page.</p>
    <label><input type="checkbox" id="consent"> I have read the above and agree to take part.</label>
    <p><button class="primary" id="go" disabled>Continue</button></p></div>${shelfHTML()}`;
  const c = document.getElementById("consent"), g = document.getElementById("go");
  c.onchange = () => g.disabled = !c.checked;
  g.onclick = () => { S.screen = "instructions"; render(); };
}

function renderInstructions() {
  $app.innerHTML = `<div class="card">
    <h1>How it works</h1>
    <ol>
      <li>Look at the image on the left. Click it to zoom in.</li>
      <li>Read the description on the right. When you find a mistake, <b>click the word</b>, or <b>drag across several words</b> to select a whole phrase.</li>
      <li>Choose what kind of mistake it is and explain briefly <b>why</b> it is wrong.</li>
      <li>If something important in the image is <b>not described at all</b>, or text is left out of a quote, use the “Something is missing” button.</li>
      <li>Click “Done with this description” when you have found everything you can.</li>
    </ol>
    <h2>Kinds of mistakes</h2>
    <div class="types">${ERROR_TYPES.map(t => `<div><b>${t[1]}</b>${t[2] ? ` <span class="muted">– ${t[2]}</span>` : ""}</div>`).join("")}</div>
    <p class="muted">Not every description has mistakes in every category. Old spelling in the book itself (e.g. “Gezigt”) is not a mistake.</p>
    <p style="margin-top:18px"><label><input type="checkbox" id="pledge" ${S.aiPledge ? "checked" : ""}> I confirm that I will do this task myself, <b>without ChatGPT or any other AI tool</b>.</label></p>
    <p><button class="primary" id="go" ${S.aiPledge ? "" : "disabled"}>Continue to a short practice question</button></p></div>${shelfHTML()}`;
  const pl = document.getElementById("pledge");
  pl.onchange = () => { S.aiPledge = pl.checked; document.getElementById("go").disabled = !pl.checked; persist(); };
  document.getElementById("go").onclick = () => { S.screen = "check"; render(); window.scrollTo(0, 0); };
}

function renderCheck() {
  const C = S.check, checked = C.attempts > 0 && !C.dirty;
  const allRight = CHECK.questions.every(q => C.answers[q.id] === q.answer);
  const qs = CHECK.questions.map((q, n) => {
    const a = C.answers[q.id], right = a === q.answer;
    const fb = checked && a ? `<div style="margin-top:4px;color:${right ? "var(--ok)" : "#b42318"}">${right ? "✓ Correct." : "✗ Not quite."} ${esc(q.why)}</div>` : "";
    return `<div style="margin:0 0 14px"><b>${n + 1}.</b> ${esc(askText(q))}
      ${CHECK.options.map(o => `<label style="display:block;font-size:14px;margin-left:16px">
        <input type="radio" name="${q.id}" value="${o}" ${a === o ? "checked" : ""}> ${typeName(o)}</label>`).join("")}${fb}</div>`; }).join("");
  $app.innerHTML = `
    <div class="topline"><span class="muted">Practice: check that the kinds of mistakes are clear</span><div class="progress"><i style="width:0"></i></div>
      <span class="muted"><span id="saveStat"></span></span></div>
    <div class="task">
      <div class="imgbox" id="imgbox"><img src="../${CHECK.img}" alt="Practice image"></div>
      <div class="side">
        <div class="desc" style="font-size:16px;line-height:1.7">${esc(LANG === "en" ? CHECK.text_en : CHECK.text)}</div>
        <p class="hint">This practice description has three planted mistakes. It is not part of the task and does not count.</p>
        ${qs}
        <div class="row" style="justify-content:flex-end">
          ${checked && allRight ? `<button class="primary" id="start">Start the task →</button>`
            : `<button class="primary" id="chk" ${CHECK.questions.every(q => C.answers[q.id]) ? "" : "disabled"}>Check my answers</button>`}</div>
      </div>
    </div>${shelfHTML()}`;
  document.getElementById("imgbox").onclick = () => { document.getElementById("zoomImg").src = "../" + CHECK.img;
    document.getElementById("zoom").style.display = "flex"; };
  document.querySelectorAll(".side input[type=radio]").forEach(r => r.onchange = () => {
    C.answers[r.name] = r.value; C.dirty = true; render(); });
  const chk = document.getElementById("chk");
  if (chk) chk.onclick = () => { C.attempts++; C.dirty = false;
    if (!C.firstTry) C.firstTry = Object.fromEntries(CHECK.questions.map(q => [q.id, C.answers[q.id]]));
    render(); };
  const st = document.getElementById("start");
  if (st) st.onclick = () => { S.screen = "task"; S.i = 0; S.start = Date.now(); render(); window.scrollTo(0, 0); };
}

function tokenize(text) { return text.split(/(\s+)/); }

function renderTask() {
  const id = S.order[S.i], item = ITEMS.find(x => x.id === id);
  const marks = S.marks[id] || (S.marks[id] = []);
  const toks = tokenize(itemText(item));
  const markedIdx = new Set(marks.flatMap(m => m.span ? range(m.span[0], m.span[1]) : []));
  let wi = -1;
  const descHTML = toks.map(t => {
    if (/^\s+$/.test(t)) return t;
    wi++;
    const cls = ["w"]; if (markedIdx.has(wi)) cls.push("marked");
    if (S.sel && wi >= S.sel[0] && wi <= S.sel[1]) cls.push("sel");
    return `<span class="${cls.join(" ")}" data-i="${wi}">${esc(t)}</span>`;
  }).join("");
  const words = toks.filter(t => !/^\s+$/.test(t));
  const selText = S.sel ? words.slice(S.sel[0], S.sel[1] + 1).join(" ") : "";

  $app.innerHTML = `
    <div class="topline"><span class="muted">Description ${S.i + 1} of ${ITEMS.length}</span>
      <div class="progress"><i style="width:${100 * S.i / ITEMS.length}%"></i></div>
      <span class="muted"><span id="saveStat"></span> &nbsp;·&nbsp; ${item.type === "cover" ? "Title page" : "Illustration"}</span></div>
    <div class="task">
      <div class="imgbox" id="imgbox"><img src="../${item.img}" alt="Book image ${id}"></div>
      <div class="side">
        ${quotaText(id)}
        <div class="desc" id="desc">${descHTML}</div>
        <div class="hint">Click a word, or drag across words, to mark a mistake.</div>
        <div class="panel" id="panel" style="display:${S.sel || S.missing ? "block" : "none"}">
          ${S.missing ? `<b>Something important is missing from the description</b>`
                      : `<div class="quote">“${esc(selText)}”</div>`}
          <label>What kind of mistake?</label>
          <select id="etype"><option value="">Choose…</option>${ERROR_TYPES.filter(t => (S.missing ? MISSING_TYPES : SPAN_TYPES).includes(t[0]))
            .map(t => `<option value="${t[0]}">${t[1]}</option>`).join("")}</select>
          <label>${S.missing ? "What is missing?" : "Why is this wrong?"}</label>
          <textarea id="why" placeholder="${S.missing ? "e.g. the French paragraph at the bottom is not described" : "e.g. the image says “BEDE”, not “BEET”"}"></textarea>
          <div class="hint" id="whyMsg" style="margin:2px 0 0">Required: at least ${MIN_WHY_WORDS} words, explaining in your own words.</div>
          <div class="row" style="margin-top:8px"><button class="primary" id="save" disabled>Save mistake</button>
            <button class="ghost" id="cancel">Cancel</button></div>
        </div>
        <div class="row"><button class="ghost" id="missing">＋ Something is missing</button>
          <span class="counter">You marked ${marks.length} mistake${marks.length === 1 ? "" : "s"}</span></div>
        <ul class="marks">${marks.map((m, k) => `<li><span><b>${typeName(m.type)}</b>${m.text ? ` – “${esc(m.text)}”` : ""}<br>
          <span class="muted">${esc(m.why)}</span></span><button class="x" data-k="${k}" title="Remove">✕</button></li>`).join("")}</ul>
        <div class="row" style="justify-content:flex-end;margin-top:14px">
          <button class="primary" id="next">${S.i + 1 < ITEMS.length ? "Done with this description →" : "Finish"}</button></div>
      </div>
    </div>${shelfHTML()}`;

  document.getElementById("imgbox").onclick = () => { document.getElementById("zoomImg").src = "../" + item.img;
    document.getElementById("zoom").style.display = "flex"; };
  const desc = document.getElementById("desc");
  desc.onmousedown = e => { const w = e.target.closest(".w"); if (!w) return;
    S.missing = false; S.draft = null; S.dragFrom = +w.dataset.i; S.sel = [S.dragFrom, S.dragFrom]; paintSel(); };
  desc.onmouseover = e => { if (S.dragFrom === null) return; const w = e.target.closest(".w"); if (!w) return;
    const j = +w.dataset.i; S.sel = [Math.min(S.dragFrom, j), Math.max(S.dragFrom, j)]; paintSel(); };
  document.onmouseup = () => { if (S.dragFrom !== null) { S.dragFrom = null; render(); } };

  const save = document.getElementById("save"), why = document.getElementById("why"), et = document.getElementById("etype");
  const otherWhys = Object.values(S.marks).flat().map(m => m.why);
  const valid = () => { if (!save) return;
    const problem = rationaleProblem(why.value, S.missing ? "" : selText, otherWhys);
    const msg = document.getElementById("whyMsg");
    if (why.value.trim()) { msg.textContent = problem || "✓ Looks good."; msg.style.color = problem ? "#b42318" : "var(--ok)"; }
    save.disabled = !!problem || !(et && et.value); };
  if (why && S.draft) { why.value = S.draft.why || ""; if (et) et.value = S.draft.type || ""; }
  const keepDraft = () => { S.draft = { why: why.value, type: et ? et.value : "" }; valid(); persist(); };
  if (why) why.oninput = keepDraft; if (et) et.onchange = keepDraft;
  if (why) valid();
  if (save) save.onclick = () => {
    marks.push(S.missing ? { type: et.value, span: null, text: "", why: why.value.trim(), t: Date.now() - S.start }
      : { type: et.value, span: S.sel, text: selText, why: why.value.trim(), t: Date.now() - S.start });
    S.totalMarks++; S.sel = null; S.missing = false; S.draft = null; checkBadges(); render(); };
  document.getElementById("cancel").onclick = () => { S.sel = null; S.missing = false; S.draft = null; render(); };
  document.getElementById("missing").onclick = () => { S.sel = null; S.missing = true; S.draft = null; render(); };
  document.querySelectorAll(".marks .x").forEach(b => b.onclick = () => { marks.splice(+b.dataset.k, 1); S.totalMarks--; render(); });
  document.getElementById("next").onclick = () => {
    S.times[id] = Date.now() - S.start; S.sel = null; S.missing = false; S.draft = null;
    S.i++; S.start = Date.now();
    if (S.i >= ITEMS.length) { S.screen = "end"; S.finished = new Date().toISOString(); }
    checkBadges(); render(); window.scrollTo(0, 0); };
  if (why && (S.sel || S.missing)) why.focus();
}
function paintSel() { document.querySelectorAll("#desc .w").forEach(w => { const j = +w.dataset.i;
  w.classList.toggle("sel", !!S.sel && j >= S.sel[0] && j <= S.sel[1]); }); }
function range(a, b) { const r = []; for (let i = a; i <= b; i++) r.push(i); return r; }

function renderEnd() {
  const data = { pid: S.pid, study: S.study, session: S.session, condition: S.cond, language: LANG, ai_pledge: S.aiPledge, order: S.order,
    shown_info: Object.fromEntries(S.order.map(id => [id, shownInfo(id)])),
    comprehension: { first_try: S.check.firstTry, attempts: S.check.attempts,
      first_try_correct: S.check.firstTry ? CHECK.questions.filter(q => S.check.firstTry[q.id] === q.answer).length : null,
      of: CHECK.questions.length },
    marks: S.marks, time_ms: S.times, finished: S.finished };
  // QC flags for the researchers; the participant never sees these.
  data.flags = {
    fast_items: S.order.filter(id => (S.times[id] ?? 0) < MIN_ITEM_MS),
    items_without_marks: S.order.filter(id => !(S.marks[id] || []).length),
    left_page: S.leaves,
    comprehension_failed_first_try: data.comprehension.first_try_correct !== null && data.comprehension.first_try_correct < CHECK.questions.length,
  };
  $app.innerHTML = `<div class="card"><h1>Thank you!</h1>
    <p>You checked all ${ITEMS.length} descriptions and marked ${S.totalMarks} mistake${S.totalMarks === 1 ? "" : "s"}.</p>
    <p><span id="saveStat"></span></p>
    <p>Your completion code: <b>COMPLETION-CODE-HERE</b></p>
    <p><button class="primary" id="back">Back to Prolific</button>
    <span class="muted" style="font-size:14px">&nbsp;Sends you back with the code filled in (not wired up in the mockup).</span></p>
    <div ${CLEAN ? 'style="display:none"' : ""}>
    <h2>Test only: quality-control flags</h2>
    <p class="muted" style="font-size:14px">Items under ${MIN_ITEM_MS / 1000} s: ${data.flags.fast_items.join(", ") || "none"} ·
      Items with no marks: ${data.flags.items_without_marks.join(", ") || "none"} ·
      Practice first try: ${data.comprehension.first_try_correct ?? "–"}/${data.comprehension.of} ·
      Left the page: ${Object.values(S.leaves).reduce((a, b) => a + b, 0)} time(s)</p>
    <h2>Test only: the data this session would save</h2>
    <pre>${esc(JSON.stringify(data, null, 2))}</pre>
    <button class="ghost" id="dl">Download JSON</button> <button class="ghost" id="again">Restart</button></div></div>${shelfHTML()}`;
  document.getElementById("dl").onclick = () => { const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    a.download = `mockup_${S.pid}_${S.cond}.json`; a.click(); };
  document.getElementById("again").onclick = () => { resetSaved(); location.href = location.pathname + "?cond=" + S.cond; };
}

const restored = restore();

if (!(S.cond in CONDITIONS)) S.cond = "none";   // state saved by the old 4-condition mockup
if (!restored && params.get("screen") === "task") { S.screen = "task"; S.start = Date.now(); }  // test shortcut

condSel.value = S.cond;

if (CLEAN) document.querySelector(".devbar").style.display = "none";

document.getElementById("zoom").onclick = () => document.getElementById("zoom").style.display = "none";
render();