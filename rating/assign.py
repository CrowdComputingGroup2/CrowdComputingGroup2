"""Draw each rater's ground-truth items from pool.csv and write assignments.json.

Stratified by image_type so every rater gets a mix of covers and illustrations.
Run from the repo root:  python3 rating/assign.py
Re-running with the same SEED gives the same draw.
"""
import csv
import json
import random
from pathlib import Path

SEED = 4145
RATERS = ["A", "B", "C", "D", "E"]
PER_RATER = 5
# Set SHARED > 0 to give every rater the same extra items for inter-annotator agreement.
SHARED = 0

root = Path(__file__).resolve().parent.parent
rows = list(csv.DictReader(open(root / "pool.csv", encoding="utf-8")))
rng = random.Random(SEED)

covers = [r["item_id"] for r in rows if r["image_type"] == "cover"]
illus = [r["item_id"] for r in rows if r["image_type"] == "illustration"]
rng.shuffle(covers)
rng.shuffle(illus)

shared = []
for i in range(SHARED):
    shared.append((covers if i % 2 == 0 else illus).pop())

assignments = {}
for i, rater in enumerate(RATERS):
    n_cover = 3 if i % 2 == 0 else 2  # alternate 3/2 so the totals stay balanced
    own = [covers.pop() for _ in range(n_cover)] + [illus.pop() for _ in range(PER_RATER - n_cover)]
    own.sort()
    assignments[rater] = {"own": own, "shared": sorted(shared)}

out = root / "rating" / "assignments.json"
out.write_text(json.dumps({"seed": SEED, "raters": assignments}, indent=2) + "\n")
for rater, a in assignments.items():
    print(rater, a["own"], "shared:", a["shared"])
