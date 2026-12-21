import { params, CONDITIONS } from "./config.js";

export const hashStr = str => {
  let h = 0;
  for (const c of str) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
};

const pid = params.get("PROLIFIC_PID") ||
  localStorage.getItem("fbw_test_pid") ||
  (() => {
    const t = "TEST-" + Math.random().toString(36).slice(2, 8);
    localStorage.setItem("fbw_test_pid", t);
    return t;
  })();

export const S = {
  pid,
  token: localStorage.getItem("fbw_participant_token"),
  study: params.get("STUDY_ID") || "",
  session: params.get("SESSION_ID") || "",
  cond: null,
  screen: "welcome",
  i: 0,
  order: [],
  marks: {},
  times: {},
  start: null,
  check: { answers: {}, firstTry: null, attempts: 0 },
  aiPledge: false,
  leaves: {},
  sel: null,
  dragFrom: null,
  totalMarks: 0,
  missing: false,
  draft: null,
  finished: null,
  n_samples: 5, 
};

export async function initializeSamples() {
    const { loadItems } = await import("./data.js");
    const items = await loadItems(S.token);

    const h = hashStr(S.pid);
    const ids = items.map(x => x.id);
    const k = h % ids.length;

    const orderedIds = ids.slice(k).concat(ids.slice(0, k));
    S.order = orderedIds.slice(0, S.n_samples);

    const requestedCondition = params.get("cond");

    S.cond = requestedCondition in CONDITIONS
        ? requestedCondition
        : (Math.floor(h / ids.length) % 2 ? "types" : "none");

    return items;
}


function toast(message) {
  const element = document.getElementById("toast");
  if (!element) return;
  element.textContent = message;
  element.style.display = "block";
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => element.style.display = "none", 2600);
}
