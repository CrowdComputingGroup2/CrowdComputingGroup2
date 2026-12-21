import { S, checkBadges, hashStr } from "./state.js";
import { loadItems, ERROR_TYPES, MISSING_TYPES, SPAN_TYPES } from "./data.js";
import { LANG, params, MIN_ITEM_MS, MIN_WHY_WORDS } from "./config.js";
import { persist, restore, paintSaveState, setupPersistenceListeners } from "./storage.js";
import { esc, tokenize, range, typeName, rationaleProblem, quotaText, shownInfo, showZoom, setupZoom, shelfHTML } from "./utils.js";
import { addParticipantSample, updateStatus, getTrueCounts, completeParticipantSample, addParticipantErrors, setFirstErrorTime } from "./db.js";
import { setupImageSelection } from "./imageSelection.js";


restore();
setupPersistenceListeners();

const ITEMS = await loadItems();
const ids = ITEMS.map(item => item.id);
const k = hashStr(S.pid) % ids.length;
const rotated = ids.slice(k).concat(ids.slice(0, k));

if (!S.order || S.order.length === 0) {
    S.order = rotated.slice(0, S.n_samples);
    S.trueCounts = await getTrueCounts(S.order);
}

if (!S.start) S.start = Date.now();

const itemId = S.order[S.i];
const item = ITEMS.find(candidate => candidate.id === itemId);
let firstError = false; 

if (!item) {
  window.location.href = "final.html" + location.search;
}

await addParticipantSample(S.token, itemId);

let marks = S.marks[itemId] || (S.marks[itemId] = []);
const description = LANG === "en"
  ? (await import("./data.js")).ITEMS_EN[item.id]
  : item.text;

const tokens = tokenize(description);
const words = tokens.filter(token => !/^\s+$/.test(token));
const markedIndices = new Set(marks.flatMap(mark => mark.span ? range(mark.span[0], mark.span[1]) : []));

let wordIndex = -1;

document.getElementById("itemProgress").textContent = `Description ${S.i + 1} of ${S.n_samples}`;
document.getElementById("progressBar").style.width = `${100 * (S.i+1) / S.n_samples}%`;
document.getElementById("itemKind").textContent = item.type === "cover" ? "Title page" : "Illustration";
document.getElementById("itemImg").src = item.img;
document.getElementById("itemImg").alt = `Book image ${item.id}`;
document.getElementById("quota").innerHTML = quotaText(itemId);

const desc = document.getElementById("desc");

desc.innerHTML = tokens.map(token => {
  if (/^\s+$/.test(token)) return token;
  
  wordIndex++;
  const classes = ["w"];
  if (markedIndices.has(wordIndex)) {
    classes.push("marked");
  }

  if (S.sel && wordIndex >= S.sel[0] && wordIndex <= S.sel[1]) {
    classes.push("sel");
  }
  
  return `<span class="${classes.join(" ")}" data-i="${wordIndex}">${esc(token)}</span>`;
}).join("");

const panel = document.getElementById("panel");
const selectedQuote = document.getElementById("selectedQuote");
const typeSelect = document.getElementById("etype");
const why = document.getElementById("why");
const whyLabel = document.getElementById("whyLabel");
const saveButton = document.getElementById("save");
const nextButton = document.getElementById("next");
const whyMsg = document.getElementById("whyMsg");
const selectedText = S.sel ? words.slice(S.sel[0], S.sel[1] + 1).join(" ") : "";

const imgbox = document.getElementById("imgbox");
const image = document.getElementById("itemImg");
const imageSelection = setupImageSelection(imgbox, image, () => {
    openPanel(true);
});

function updateSelection() {
  desc.querySelectorAll(".w").forEach(span => {
    const index = Number(span.dataset.i);
    span.classList.toggle("sel", !!S.sel && index >= S.sel[0] && index <= S.sel[1]);
  });
}

desc.addEventListener("mousedown", event => {
  const word = event.target.closest(".w");
  if (!word) return;
  S.missing = false;
  S.draft = null;
  S.dragFrom = Number(word.dataset.i);
  S.sel = [S.dragFrom, S.dragFrom];
  updateSelection();
});

desc.addEventListener("mouseover", event => {
  if (S.dragFrom === null) return;
  const word = event.target.closest(".w");
  if (!word) return;
  const index = Number(word.dataset.i);
  S.sel = [Math.min(S.dragFrom, index), Math.max(S.dragFrom, index)];
  updateSelection();
});

document.addEventListener("mouseup", () => {
  if (S.dragFrom !== null) {
    S.dragFrom = null;
    openPanel(false);
  }
});

function openPanel(isMissing) {
  S.missing = isMissing;
  const selectedText = S.sel ? words.slice(S.sel[0], S.sel[1] + 1).join(" ") : "";
  panel.style.display = "block";
  selectedQuote.innerHTML = isMissing
    ? "<b>Something important is missing from the description</b>"
    : `<div class="quote">“${esc(selectedText)}”</div>`;
  whyLabel.textContent = isMissing ? "What is missing?" : "Why is this wrong?";
  why.placeholder = isMissing
    ? "e.g. the French paragraph at the bottom is not described"
    : 'e.g. the image says “BEDE”, not “BEET”';
  
    if (isMissing) {
        typeSelect.innerHTML = '<option value="omission" selected>Omission</option>';
        typeSelect.value = "omission";
        typeSelect.disabled = true;
    } else {
        typeSelect.disabled = false;
        typeSelect.innerHTML = '<option value="">Choose…</option>' +
            ERROR_TYPES.filter(type => SPAN_TYPES.includes(type[0]))
                .map(type => `<option value="${type[0]}">${type[1]}</option>`)
                .join("");
    }
  whyMsg.textContent = `Required: at least ${MIN_WHY_WORDS} words, explaining in your own words.`;

  if (S.draft) {
    why.value = S.draft.why || "";
    typeSelect.value = S.draft.type || "";
  } else {
    why.value = "";
  }

  validate();
  why.focus();
}

const otherWhys = Object.values(S.marks).flat().map(mark => mark.why);
function validate() {
  const problem = rationaleProblem(why.value, S.missing ? "" : selectedText, otherWhys);
  if (why.value.trim()) {
    whyMsg.textContent = problem || "✓ Looks good.";
    whyMsg.style.color = problem ? "#b42318" : "var(--ok)";
  }
  saveButton.disabled = !!problem || !typeSelect.value;
}

function keepDraft() {
  S.draft = { why: why.value, type: typeSelect.value };
  validate();
  persist();
}
why.addEventListener("input", keepDraft);
typeSelect.addEventListener("change", keepDraft);

function resetValues() {
  renderMarks();
  desc.querySelectorAll(".w").forEach(span => {
      span.classList.remove("sel");
  });

  panel.style.display = "none";
  selectedQuote.innerHTML = "";
  why.value = "";
  typeSelect.value = "";
}

saveButton.addEventListener("click", async () => {
  if (saveButton.disabled) return;
  const selectedText = S.sel ? words.slice(S.sel[0], S.sel[1] + 1).join(" ") : "";
  marks.push(S.missing
    ? { type: typeSelect.value, span: null, text: "", why: why.value.trim(), selection_type: "image", image_region: imageSelection.getRegion(), t: Date.now() - S.start }
    : { type: typeSelect.value, span: S.sel, text: selectedText, why: why.value.trim(), selection_type: "text", image_region: null, t: Date.now() - S.start }
  );
  S.totalMarks++;
  S.sel = null;
  S.missing = false;
  S.draft = null;
  if (!firstError) {
    await setFirstErrorTime(S.token, itemId);
  }
  firstError = true; 
  imageSelection.stop();
  imageSelection.clear();
  checkBadges();
  persist();
  resetValues();
});

imgbox.addEventListener("click", event => {
    if (imageSelection.shouldSuppressClick()) {
        event.preventDefault();
        event.stopPropagation();
        return;
    }

    showZoom(item.img);
});

document.getElementById("cancel").addEventListener("click", () => {
  S.sel = null;
  S.missing = false;
  S.draft = null;

  imageSelection.stop();
  imageSelection.clear();

  panel.style.display = "none";
  selectedQuote.innerHTML = "";
  why.value = "";
  typeSelect.value = "";

  updateSelection();

  persist();
});

document.getElementById("missing").addEventListener("click", () => {
  S.sel = null;
  S.draft = null;
  imageSelection.start();
  panel.style.display = "none";
});

function renderMarks() {
  document.getElementById("counter").textContent =
    `You marked ${marks.length} mistake${marks.length === 1 ? "" : "s"}`;
  document.getElementById("marksList").innerHTML = marks.map((mark, index) =>
    `<li><span><b>${typeName(mark.type)}</b>${mark.text ? ` – “${esc(mark.text)}”` : ""}<br>
      <span class="muted">${esc(mark.why)}</span></span>
      <button class="x" data-k="${index}" title="Remove">✕</button></li>`
  ).join("");
  document.querySelectorAll(".marks .x").forEach(button => {
    button.addEventListener("click", () => {
      marks.splice(Number(button.dataset.k), 1);
      S.totalMarks--;
      persist();
      renderMarks();
    });
  });
}

nextButton.textContent = S.i + 1 < S.n_samples ? "Done with this description →" : "Finish";
nextButton.addEventListener("click", async () => {
  S.times[itemId] = Date.now() - S.start;
  S.sel = null;
  S.missing = false;
  S.draft = null;
  S.i++;
  S.start = Date.now();
  await addParticipantErrors(S.token, itemId, marks); 
  await completeParticipantSample(S.token, itemId);
  if (S.i >= S.n_samples) {
    S.finished = new Date().toISOString();
    checkBadges();
    persist();
    await updateStatus("completed");
    window.location.href = "final.html" + location.search;
  } else {
    persist();
    window.location.reload();
  }
});

document.getElementById("app").insertAdjacentHTML("beforeend", shelfHTML());
document.getElementById("app").insertAdjacentHTML("beforeend", '<div id="zoom" class="zoom"><img id="zoomImg" alt=""></div>');
setupZoom();
renderMarks();
if (S.sel || S.missing) openPanel(S.missing);
paintSaveState();
