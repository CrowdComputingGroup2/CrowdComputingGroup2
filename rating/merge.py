"""Merge the exported rating files into ground-truth tables.

Reads rating/ratings/*.json and writes, in rating/ground_truth/:
  items.csv   one row per rated item (category, label check, overall, difficulty)
  claims.csv  one row per claim with its verdict  -> the unit for hit / false-alarm rates
  errors.csv  one row per marked error with type, severity and correction
Run from the repo root:  python3 rating/merge.py
"""
import csv
import json
from pathlib import Path

here = Path(__file__).resolve().parent
files = sorted((here / "ratings").glob("*.json"))
if not files:
    raise SystemExit("No files in rating/ratings/ yet.")

items, claims, errors = [], [], []
for f in files:
    data = json.loads(f.read_text(encoding="utf-8"))
    rater = data.get("rater_name") or data.get("rater_slot")
    for it in data["items"]:
        base = {"item_id": it["item_id"], "rater": rater, "slot": data.get("rater_slot")}
        items.append({**base, "done": it.get("done"), "category": it.get("category"),
                      "type_label_ok": it.get("label_ok"), "has_text": it.get("has_text"),
                      "overall": it.get("overall"), "difficulty": it.get("difficulty"),
                      "hard_factors": ";".join(it.get("hard", [])), "n_errors": len(it.get("errors", [])),
                      "n_claims": len(it.get("claims", [])), "notes": it.get("notes", "")})
        for i, c in enumerate(it.get("claims", []), 1):
            claims.append({**base, "claim_no": i, "claim": c["text"], "verdict": c.get("verdict", "")})
        for i, e in enumerate(it.get("errors", []), 1):
            errors.append({**base, "error_no": i, "type": e.get("type"), "severity": e.get("severity"),
                           "span": e.get("span", ""), "start": e.get("start"), "end": e.get("end"),
                           "correction": e.get("correction", "")})

out = here / "ground_truth"
out.mkdir(exist_ok=True)
for name, rows in [("items", items), ("claims", claims), ("errors", errors)]:
    if not rows:
        continue
    with open(out / f"{name}.csv", "w", newline="", encoding="utf-8") as fh:
        w = csv.DictWriter(fh, fieldnames=list(rows[0]))
        w.writeheader()
        w.writerows(rows)

not_done = [r["item_id"] for r in items if not r["done"]]
dupes = {r["item_id"] for r in items if sum(x["item_id"] == r["item_id"] for x in items) > 1}
print(f"{len(files)} files, {len(items)} items, {len(claims)} claims, {len(errors)} errors -> {out}")
if not_done:
    print("Not marked finished:", ", ".join(not_done))
if dupes:
    print("Rated by more than one person (usable for agreement):", ", ".join(sorted(dupes)))
