# Study interface mockup

A clickable test version of the participant page for the main study: find the errors in an AI description of a book image. It uses five items from the pool (P083, P226, P228, P249, P288).

## Open it

Open `mockup/index.html` in a browser (double-click is enough). The images load from `../images/`, so keep the folder where it is.

Useful links (add to the end of the file URL):

- `?cond=exact`: start in a condition: `none`, `exact`, `over` (+2) or `under` (−2)
- `?screen=task`: skip consent and instructions
- `?PROLIFIC_PID=abc`: act as a given participant (Prolific adds this to the link in the real study)

The black bar at the top is for testing only: it switches the condition and shows the participant ID.

## What a participant does

1. Consent, then instructions with the error types.
2. For each of the 5 items: click a word or drag across words, choose the error type, and write why it's wrong (required). "Something is missing" records an omission.
3. In the `exact`, `over` and `under` conditions, a box says how many errors the description contains.
4. "Your library" at the bottom: a book per finished description, and five items to unlock (first error marked, first description checked, 3 descriptions checked, spotted something missing, all descriptions checked). There are no points and no leaderboard.
5. End screen with the completion code. In test mode it also shows the saved data as JSON, with a download button.

Item order rotates per participant ID (counterbalancing), and the time per item is recorded.

## Saving

Every change is saved in the browser right away, including half-typed answers. After a refresh or a closed tab, the participant continues where they were. "Restart" on the end screen clears it.

If `SAVE_URL` in `index.html` is set, the page also sends a snapshot to that address after every change and retries every 5 seconds when the connection fails. It is empty for now, so **the data stays in the participant's browser and doesn't reach us yet.**

## Still to do

- **Error counts per item are placeholders** (`TRUE_COUNT` in `index.html`). Take them from the ground truth.
- Hosting for the page and storage for the answers. Prolific only recruits and pays, it doesn't host. Check with the supervisor first whether the images can be on a public URL and where participant data may be stored.
- The real completion code, and sending participants back to Prolific at the end.
- Sending to a server (`SAVE_URL`) hasn't been tested, because there is no server yet.
