import { GROUND_TRUTH } from "./data.js";
import { addSample } from "./db.js";

async function populateSamples() {
    for (const item_id of GROUND_TRUTH) {
        await addSample(item_id);
    }

    console.log("Finished populating samples!");
}

populateSamples();