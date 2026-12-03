# Ground-truth rating tool

A local web page for building the ground truth: mark the errors in each AI description, judge every claim, and categorise the image. It runs on your own machine, so no image leaves the repo.

## Start

```
python3 rating/serve.py
```

This works from any folder if you give the path to `serve.py`. It serves the repo on your own machine only and opens http://localhost:8000/rating/ in your browser. If port 8000 is taken, add another port number: `python3 rating/serve.py 8001`.

(Plain `python3 -m http.server` also works, but only if you start it in the repo root. Started anywhere else, `/rating/` gives a 404.)

Pick your slot (A–E), and enter your name. Each slot has five different items:

| Slot | Items |
|------|-------|
| A | P027, P065, P098, P099, P117 |
| B | P079, P097, P244, P276, P277 |
| C | P023, P052, P174, P196, P281 |
| D | P008, P024, P177, P180, P256 |
| E | P067, P101, P135, P205, P214 |

That's 13 covers and 12 illustrations, drawn at random per type (`assign.py`, seed 4145). To swap an item, edit `assignments.json`.

## Rating one item

1. **Look at the image first** and zoom in. Read the printed text yourself before you read the AI description.
2. **Mark errors.** Select the wrong words in the description and click *Mark selected text as error*. Pick a type and severity and write what it should say. For things the description left out, use *Add something the description left out*.
3. **Judge every claim:** correct, error or can't tell. The description is split into claims automatically; fix the split with *split* (at the cursor) and *merge*. A claim containing a marked error is set to *error* for you.
4. **Category:** what kind of image it is, and whether the first word (Kaft, Tekening, ...) is right.
5. **Overall verdict, difficulty, and what makes it hard to verify.** Tick *finished*.

Error types: misread text, text left out, invented text, invented content, wrong attribute, wrong identification, omission (visual), wrong type label, other. The *Guide* button explains each one.

The English machine translation is there for reference only. Judge against the Dutch.

## Saving and handing in

Work is saved in your browser automatically. When you're done, click **Export** and put the file in `rating/ratings/`, then commit it. To continue on another computer, use **Import** with that file.

To combine everyone's files:

```
python3 rating/merge.py
```

This writes `rating/ground_truth/items.csv`, `claims.csv` (one row per claim, the unit for hit and false-alarm rates) and `errors.csv`.

## Agreement

With five separate sets, every item has one rater, so there is no inter-annotator agreement to compute, and the handout requires it. To get it, set `SHARED` in `assign.py` (for example 3), run `python3 rating/assign.py`, and everyone rates those shared items as well. `merge.py` lists the items that more than one person rated.
