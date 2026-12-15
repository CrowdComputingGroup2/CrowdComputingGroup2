import { S } from "./state.js";
import { ERROR_TYPES } from "./data.js";
import { persist, restore } from "./storage.js";
import { shelfHTML } from "./utils.js";

restore();

document.getElementById("types").innerHTML = ERROR_TYPES
  .map(type => `<div><b>${type[1]}</b>${type[2] ? ` <span class="muted">– ${type[2]}</span>` : ""}</div>`)
  .join("");

const pledge = document.getElementById("pledge");
const go = document.getElementById("go");
pledge.checked = S.aiPledge;
go.disabled = !S.aiPledge;

pledge.addEventListener("change", () => {
  S.aiPledge = pledge.checked;
  go.disabled = !pledge.checked;
  persist();
});

go.addEventListener("click", () => {
  if (!S.aiPledge) return;
  persist();
  window.location.href = "practice.html" + location.search;
});

document.getElementById("app").insertAdjacentHTML("beforeend", shelfHTML());
