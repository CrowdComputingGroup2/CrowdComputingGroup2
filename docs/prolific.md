# Prolific integration

How the study app talks to Prolific. Read this before building the entry and exit of the task.

## Study draft

A draft study exists in the Prolific project "Fluent but Wrong (Group 2, 2026-27)". It is unpublished, so nothing is spent yet. Publishing it starts recruiting and payment, so only Nicholas publishes, after the group agrees.

| Setting | Value |
|---|---|
| Places | 12 participants |
| Estimated time | 13 minutes |
| Reward | £2.00 each (about £9.23 per hour) |
| Total incl. Prolific fees | £32.00 of the £45.00 group cap |
| Devices | desktop only |

## 1. Entry: Prolific passes the participant ID in the URL

The study URL in Prolific is:

```
https://crowdcomputinggroup2.github.io/CrowdComputingGroup2/?PROLIFIC_PID={{%PROLIFIC_PID%}}&STUDY_ID={{%STUDY_ID%}}&SESSION_ID={{%SESSION_ID%}}
```

Prolific replaces the placeholders per participant. On page load the app must read the three query parameters and save them with every response:

```js
const params = new URLSearchParams(window.location.search);
const prolificPid = params.get("PROLIFIC_PID");
const studyId = params.get("STUDY_ID");
const sessionId = params.get("SESSION_ID");
```

Never ask participants for a name or email. `PROLIFIC_PID` is the only identifier we store.

If the app ends up hosted somewhere other than GitHub Pages (for example Vercel), tell Nicholas so the URL in Prolific is updated. The parameters stay the same.

## 2. Exit: the app sends the participant back with a completion code

When a participant finishes, redirect to:

```
https://app.prolific.com/submissions/complete?cc=CFBW2026
```

Fall back to showing the code `CFBW2026` as text in case the redirect is blocked. Without this step the participant is not marked as finished and cannot be paid.

The code `CFBWFAIL` also exists, for participants who fail the attention check. The app never shows it. The researcher enters it when reviewing a submission, so that participant is rejected instead of paid.

## 3. Testing without Prolific

Open the app with made-up parameters:

```
?PROLIFIC_PID=test123&STUDY_ID=test&SESSION_ID=test
```

Rows with `PROLIFIC_PID` starting with `test` must be excluded from the analysis.

## Still to decide

- A "reads Dutch" audience filter is not set yet in Prolific. The description says Dutch is required, but a filter is stricter.
- Which attention check triggers `CFBWFAIL`, and where in the task it sits.
