# Fluent but Wrong: data pool (CS4145, 2026-27)

300 images from digitized Dutch books in the DBNL collection, each with the AI-generated description (alt text) that came with it. Choose the items for your ground-truth set from this pool.

## Contents

- `pool.csv` / `pool.xlsx`: one row per image (same data, two formats; the CSV is UTF-8).
- `images/`: the image files, named `<item_id>_<original file name>`.

| Column                   | What it holds                                                    |
|--------------------------|------------------------------------------------------------------|
| `item_id`                | Pool ID, P001 to P300                                            |
| `image_file`             | Path to the image, relative to this folder                       |
| `book_id`, `image_name`  | DBNL book code and original file name                            |
| `image_type`             | `cover` (in these books: the title page) or `illustration`       |
| `year`                   | Publication year of the source edition, from the DBNL TEI header |
| `alt_text`               | The AI-generated description, in Dutch                           |
| `prev_text`, `next_text` | Book text just before and after the image, where available       |
| `context_source`         | Where that text was taken from                                   |

## How the pool was selected

- Books published in 1886 or earlier (1488 to 1886, median 1831).
- 150 title pages and 150 illustrations (drawings, illustrations, a few etchings); every illustration has some surrounding book text.
- At most one image per book, drawn at random.

## Things to know

- **The descriptions are imperfect.** How imperfect, and in what ways, is for you to find out.
- **Everything is in Dutch**, often old Dutch spelling, and print can be small or archaic.
- **About half of the descriptions quote text from the image.** Misreading that text is a different kind of error from describing something that is not there.
- **The first word of each description is a type label** (e.g. *Kaft* = cover, *Tekening* = drawing, *Ets* = etching).
- `year` comes from DBNL's own metadata and may be off for a few books.

## Use

For the CS4145 course project only. Do not redistribute the data or put the images in a public repository. Ask before including images in anything that will be published.