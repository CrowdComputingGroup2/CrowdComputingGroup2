import { KEY_ROWS, MIN_WHY_WORDS } from "./config.js";
import { ERROR_TYPES } from "./data.js";
import { S, BADGES } from "./state.js";

export const esc = value => String(value).replace(/[&<>"]/g, char =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[char])
);

export const tokenize = text => text.split(/(\s+)/);
export const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
export const typeName = key => ERROR_TYPES.find(type => type[0] === key)?.[1] || key;
export const itemText = (item, lang) => lang === "en"
  ? (window.ITEMS_EN?.[item.id] || item.text)
  : item.text;

export function askText(question, lang) {
  return (lang === "en" && question.ask_en ? question.ask_en : question.ask) + (question.rest || "");
}

export function rationaleProblem(text, selectedText, otherWhys) {
  const words = text.toLowerCase().split(/\s+/)
    .map(word => word.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ""))
    .filter(Boolean);

  if (words.length < MIN_WHY_WORDS) return `Required: at least ${MIN_WHY_WORDS} words.`;

  const looksReal = word => /\d/.test(word) ||
    (word.length >= 2 &&
      /[aeiouyàáâäèéêëìíîïòóôöùúûü]/.test(word) &&
      !/[^aeiouyàáâäèéêëìíîïòóôöùúûü\d]{7,}/.test(word) &&
      !(word.length >= 5 && (word.match(/[aeiouyàáâäèéêëìíîïòóôöùúûü]/g) || []).length / word.length < 0.2) &&
      !/(.)\1{3,}/.test(word) &&
      !(word.length >= 4 && KEY_ROWS.some(row => row.includes(word))));

  const real = words.filter(looksReal);
  const unique = new Set(words);
  const norm = value => value.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

  if (real.length < MIN_WHY_WORDS || real.length / words.length < 0.7 ||
      unique.size < Math.min(MIN_WHY_WORDS, words.length)) {
    return "This doesn't look like an explanation. Please write in normal words why it is wrong.";
  }
  if (selectedText && norm(text) === norm(selectedText)) {
    return "Please explain why it is wrong, not just copy the marked words.";
  }
  if (otherWhys.some(why => norm(why) === norm(text))) {
    return "You used this exact explanation before. Please explain this mistake on its own.";
  }
  return "";
}


export function shownInfo(id) {
  return S.cond === "types"
    ? ERROR_TYPES.map(type => type[0]).filter(key => (S.trueCounts?.[id] || {})[key])
    : null;
}

export function quotaText(id) {
  const info = shownInfo(id);
  if (!info) return "";
  const lines = ERROR_TYPES.filter(type => info.includes(type[0]))
    .map(type => `<li><b>${type[1]}</b> <span class="muted">– ${type[2]}</span></li>`).join("");
  return `<div class="quota">This description contains these kinds of mistakes:<ul style="margin:4px 0 0;padding-left:20px">${lines}</ul></div>`;
}

export function showZoom(imagePath) {
  const zoom = document.getElementById("zoom");
  const image = document.getElementById("zoomImg");
  if (!zoom || !image) return;
  image.src = imagePath;
  zoom.style.display = "flex";
}

export function setupZoom() {
  document.getElementById("zoom")?.addEventListener("click", () => {
    document.getElementById("zoom").style.display = "none";
  });
}
