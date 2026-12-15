import { S } from "./state.js";
import { ITEMS, CHECK } from "./data.js";
import { LANG, CLEAN, MIN_ITEM_MS } from "./config.js";
import { persist, restore, resetSaved, paintSaveState } from "./storage.js";
import { esc, shelfHTML, shownInfo } from "./utils.js";

restore();
S.badges.add("done");

const data = {
  pid: S.pid,
  study: S.study,
  session: S.session,
  condition: S.cond,
  language: LANG,
  ai_pledge: S.aiPledge,
  order: S.order,
  shown_info: Object.fromEntries(S.order.map(id => [id, shownInfo(id)])),
  comprehension: {
    first_try: S.check.firstTry,
    attempts: S.check.attempts,
    first_try_correct: S.check.firstTry
      ? CHECK.questions.filter(question => S.check.firstTry[question.id] === question.answer).length
      : null,
    of: CHECK.questions.length
  },
  marks: S.marks,
  time_ms: S.times,
  finished: S.finished
};

data.flags = {
  fast_items: S.order.filter(id => (S.times[id] ?? 0) < MIN_ITEM_MS),
  items_without_marks: S.order.filter(id => !(S.marks[id] || []).length),
  left_page: S.leaves,
  comprehension_failed_first_try: data.comprehension.first_try_correct !== null &&
    data.comprehension.first_try_correct < CHECK.questions.length
};

document.getElementById("finalCard").innerHTML = `
  <h1>Thank you!</h1>
  <p>You checked all ${ITEMS.length} descriptions and marked ${S.totalMarks} mistake${S.totalMarks === 1 ? "" : "s"}.</p>
  <p><span id="saveStat"></span></p>
  <p>Your completion code: <b>COMPLETION-CODE-HERE</b></p>
  <p><button class="primary" id="back">Back to Prolific</button>
    <span class="muted" style="font-size:14px">&nbsp;Sends you back with the code filled in (not wired up in the mockup).</span></p>
  <div ${CLEAN ? 'style="display:none"' : ""}>
    <h2>Test only: quality-control flags</h2>
    <p class="muted" style="font-size:14px">
      Items under ${MIN_ITEM_MS / 1000} s: ${data.flags.fast_items.join(", ") || "none"} ·
      Items with no marks: ${data.flags.items_without_marks.join(", ") || "none"} ·
      Practice first try: ${data.comprehension.first_try_correct ?? "–"}/${data.comprehension.of} ·
      Left the page: ${Object.values(S.leaves).reduce((a, b) => a + b, 0)} time(s)
    </p>
    <h2>Test only: the data this session would save</h2>
    <pre>${esc(JSON.stringify(data, null, 2))}</pre>
    <button class="ghost" id="download">Download JSON</button>
    <button class="ghost" id="again">Restart</button>
  </div>
`;

document.getElementById("download")?.addEventListener("click", () => {
  const anchor = document.createElement("a");
  anchor.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
  anchor.download = `mockup_${S.pid}_${S.cond}.json`;
  anchor.click();
  URL.revokeObjectURL(anchor.href);
});

document.getElementById("again")?.addEventListener("click", () => {
  resetSaved();
  location.href = "index.html?cond=" + S.cond;
});

document.getElementById("app").insertAdjacentHTML("beforeend", shelfHTML());
persist();
paintSaveState();
