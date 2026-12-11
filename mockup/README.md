# Study interface mockup

A clickable test version of the participant page for the main study: find the errors in an AI description of a book image. It uses six items from the pool (P083, P226, P228, P249, P288, P025), plus P002 as the practice image.

## Screenshots

`Fluent-but-Wrong-mockup.pdf` in this folder walks through every screen, with the design, the conditions, compensation and quality control on the first pages.

## Open it

Open `mockup/index.html` in a browser (double-click is enough). The images load from `../images/`, so keep the folder where it is.

Useful links (add to the end of the file URL):

- `?cond=types`: start in a condition: `none` (no information) or `types` (which error types the description contains, without numbers). Without it, the participant ID decides, so about half get each condition (between subjects).
- `?lang=en`: show the English machine translation of the descriptions instead of the Dutch (open question for the TA)
- `?clean`: hide the test bar and the test-only parts of the end screen (for screenshots)
- `?screen=task`: skip consent and instructions
- `?PROLIFIC_PID=abc`: act as a given participant (Prolific adds this to the link in the real study)

The black bar at the top is for testing only: it switches the condition and shows the participant ID.

## What a participant does

1. Consent, then instructions with the error types and a required confirmation that they won't use ChatGPT or other AI tools.
2. Comprehension check: a practice image (P002) with a description that has three planted mistakes (hallucination, omission, incorrect attribute). The participant names the type of each. Wrong answers get an explanation and must be corrected before the task starts. The first try is saved.
3. For each of the 6 items: click a word or drag across words, choose the error type, and write why it's wrong (at least 3 words, required). "Something is missing" records text left out or something not described.
4. In the `types` condition, a box lists which kinds of mistakes the description contains, e.g. "Transcription error, Omission". It never says how many: the study looks at error types, not counts.
5. "Your library" at the bottom: a book per finished description, and five items to unlock (first error marked, first description checked, 3 descriptions checked, spotted something missing, all descriptions checked). There are no points and no leaderboard.
6. End screen with the completion code. In test mode it also shows the saved data as JSON, with a download button.

Item order rotates per participant ID (counterbalancing), and the time per item is recorded.

The error types are the group's four from the midterm: hallucination, omission, incorrect attribute and transcription error, plus "other". The ground-truth rating tool (`rating/index.html`) still uses finer types; map them onto these four when counting (misread, missing and invented text → transcription; invented content → hallucination; wrong attribute → attribute; omission → omission). Wrong identification and wrong type label have no direct match yet.

## Quality control

The saved data has a `flags` block for us (participants never see it):

- `fast_items`: items checked in under 30 seconds (`MIN_ITEM_MS`).
- `items_without_marks`: items where nothing was marked.
- `left_page`: how often the participant left the page (other tab or app), per item and for the practice.
- `comprehension_failed_first_try`: the practice question wasn't fully right on the first try (`comprehension.first_try_correct` has the score).

Rationales are checked before a mark can be saved (`rationaleProblem` in `index.html`): at least 3 words (`MIN_WHY_WORDS`) that look like real words (no keyboard mashing, no "bla bla bla"), not a copy of the marked words, and not the same text as an earlier mark. This only stops gibberish; we still read the rationales to judge whether they fit the error. Both thresholds are placeholders: decide the final values and the exclusion rule before the real run.

## Saving

Every change is saved in the browser right away, including half-typed answers. After a refresh or a closed tab, the participant continues where they were. "Restart" on the end screen clears it.

If `SAVE_URL` in `index.html` is set, the page also sends a snapshot to that address after every change and retries every 5 seconds when the connection fails. It is empty for now, so **the data stays in the participant's browser and doesn't reach us yet.**

## Still to do

- **The error types per item are placeholders** (`TRUE_COUNTS` in `index.html`; only which types are non-zero is shown). Take them from the ground truth. The sixth item (P025) is a placeholder too: swap in items from the labelled set.
- Hosting for the page and storage for the answers. Prolific only recruits and pays, it doesn't host. Check with the supervisor first whether the images can be on a public URL and where participant data may be stored.
- The real completion code, and sending participants back to Prolific at the end.
- Sending to a server (`SAVE_URL`) hasn't been tested, because there is no server yet.
