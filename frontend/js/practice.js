import { S } from "./state.js";
import { CHECK } from "./data.js";
import { LANG, params } from "./config.js";
import { persist, restore, paintSaveState } from "./storage.js";
import { askText, esc, typeName, showZoom, setupZoom, shelfHTML } from "./utils.js";
import { updateStatus } from "./db.js";

restore();
const image = document.getElementById("practiceImg");
image.src = CHECK.img;
document.getElementById("practiceText").textContent = LANG === "en" ? CHECK.text_en : CHECK.text;

const questions = document.getElementById("questions");
function renderQuestions(showFeedback = false) {
  questions.innerHTML = CHECK.questions.map((question, index) => {
    const answer = S.check.answers[question.id];
    const right = answer === question.answer;
    const feedback = showFeedback && answer
      ? `<div style="margin-top:4px;color:${right ? "var(--ok)" : "#b42318"}">${right ? "✓ Correct." : "✗ Not quite."} ${esc(question.why)}</div>`
      : "";
    return `<div style="margin:0 0 14px"><b>${index + 1}.</b> ${esc(askText(question, LANG))}
      ${CHECK.options.map(option => `<label style="display:block;font-size:14px;margin-left:16px">
        <input type="radio" name="${question.id}" value="${option}" ${answer === option ? "checked" : ""}> ${typeName(option)}
      </label>`).join("")}${feedback}</div>`;
  }).join("");

  questions.querySelectorAll('input[type="radio"]').forEach(radio => {
    radio.addEventListener("change", () => {
      S.check.answers[radio.name] = radio.value;
      S.check.dirty = true;
      persist();
      renderQuestions(false);
      updateButtons();
    });
  });
}

const checkButton = document.getElementById("checkAnswers");
const startButton = document.getElementById("start");
let checked = S.check.attempts > 0 && !S.check.dirty;

function updateButtons() {
  const allAnswered = CHECK.questions.every(question => S.check.answers[question.id]);
  const allCorrect = CHECK.questions.every(question => S.check.answers[question.id] === question.answer);
  checked = S.check.attempts > 0 && !S.check.dirty;
  checkButton.hidden = checked && allCorrect;
  checkButton.disabled = !allAnswered;
  startButton.hidden = !(checked && allCorrect);
}

checkButton.addEventListener("click", () => {
  S.check.attempts++;
  S.check.dirty = false;
  if (!S.check.firstTry) {
    S.check.firstTry = Object.fromEntries(CHECK.questions.map(q => [q.id, S.check.answers[q.id]]));
  }
  checked = true;
  persist();
  renderQuestions(true);
  updateButtons();
});

startButton.addEventListener("click", async () => {
  S.screen = "task";
  S.i = 0;
  S.start = Date.now();
  await updateStatus("started");
  persist();
  window.location.href = "task.html" + location.search;
});

document.getElementById("imgbox").addEventListener("click", () => showZoom(CHECK.img));
document.getElementById("app").insertAdjacentHTML("beforeend", shelfHTML());
document.getElementById("app").insertAdjacentHTML("beforeend", '<div id="zoom" class="zoom"><img id="zoomImg" alt=""></div>');

setupZoom();
renderQuestions(checked);
updateButtons();
paintSaveState();
