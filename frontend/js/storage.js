import { S } from "./state.js";
import { SAVE_URL, params } from "./config.js";

const KEY = "fbw_state_" + S.pid;
const SAVED_FIELDS = ["cond", "check", "aiPledge", "leaves", "i", "order", "marks", "times", "totalMarks", "sel", "missing", "draft", "finished"];
let saveState = "idle";
let retryTimer = null;
let sendTimer = null;

function snapshot() {
  const output = {
    pid: S.pid,
    study: S.study,
    session: S.session,
    savedAt: new Date().toISOString(),
    badges: [...S.badges],
    elapsed: S.start ? Date.now() - S.start : 0
  };
  for (const field of SAVED_FIELDS) output[field] = S[field];
  return output;
}

export function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(snapshot()));
    saveState = SAVE_URL ? "pending" : "local";
  } catch {
    saveState = "error";
  }
  if (SAVE_URL) {
    clearTimeout(sendTimer);
    sendTimer = setTimeout(sendRemote, 300);
  }
  paintSaveState();
}

async function sendRemote() {
  clearTimeout(retryTimer);
  try {
    const response = await fetch(SAVE_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: localStorage.getItem(KEY),
      keepalive: true
    });
    if (!response.ok) throw new Error(response.status);
    saveState = "sent";
  } catch {
    saveState = "retry";
    retryTimer = setTimeout(sendRemote, 5000);
  }
  paintSaveState();
}

export function paintSaveState() {
  const element = document.getElementById("saveStat");
  if (!element) return;
  element.textContent = {
    local: "✓ Saved",
    sent: "✓ Saved",
    pending: "Saving…",
    retry: "Connection lost – your answers are kept and will be sent automatically",
    error: "⚠ Could not save"
  }[saveState] || "";
  element.style.color = saveState === "retry" || saveState === "error" ? "#b42318" : "";
}

export function restore() {
  const raw = localStorage.getItem(KEY);
  if (!raw) return false;
  try {
    const saved = JSON.parse(raw);
    console.log("RESTORE:", {
        pid: S.pid,
        savedIndex: saved.i,
        savedOrder: saved.order
    });
    for (const field of SAVED_FIELDS) {
      if (field in saved) S[field] = saved[field];
    }
    S.badges = new Set(saved.badges || []);
    S.start = Date.now() - (saved.elapsed || 0);
    return true;
  } catch {
    return false;
  }
}

export function resetSaved() {
  localStorage.removeItem(KEY);
  localStorage.removeItem("fbw_test_pid");
}

export function setupPersistenceListeners() {
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "hidden") return;
    const where = location.pathname.endsWith("task.html") ? S.order[S.i]
      : location.pathname.endsWith("practice.html") ? "practice" : null;
    if (!where) return;
    S.leaves[where] = (S.leaves[where] || 0) + 1;
    persist();
  });

  window.addEventListener("pagehide", () => persist());
}
