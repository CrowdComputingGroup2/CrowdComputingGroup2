import { S } from "./state.js";
import { CONDITIONS, params, CLEAN } from "./config.js";
import { persist, restore } from "./storage.js";
import { shelfHTML, setupZoom } from "./utils.js";
import { createParticipant } from "./db.js";

restore();
if (!(S.cond in CONDITIONS)) S.cond = "none";

const conditionSelect = document.getElementById("condSel");
if (conditionSelect) {
  conditionSelect.value = S.cond;
  conditionSelect.addEventListener("change", () => {
    S.cond = conditionSelect.value;
    persist();
  });
}
const pidInfo = document.getElementById("pidInfo");

if (pidInfo) {
  pidInfo.textContent = "PID: " + S.pid;
  await createParticipant(S.pid); 
}

if (CLEAN) document.querySelector(".devbar")?.style.setProperty("display", "none");

const app = document.getElementById("app");
app.insertAdjacentHTML("beforeend", shelfHTML());

const consent = document.getElementById("consent");
const go = document.getElementById("go");

consent.addEventListener("change", () => {
  go.disabled = !consent.checked
});

go.addEventListener("click", () => {
  if (!consent.checked) return;
  persist();
  window.location.href = "instructions.html" + location.search;
});

setupZoom();
