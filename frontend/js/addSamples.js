import { addSample } from "./db.js";

const nilufer = [
    "P065",
    "P087",
    "P091",
    "P094",
    "P125",
    "P092"
]

const srinitish = [
    "P010",
    "P024",
    "P057",
    "P140",
    "P186",
    "P255"
]

const nicholas = [
    "P008",
    "P068",
    "P086",
    "P272",
    "P280"
]

const alice = [
    "P013",
    "P083",
    "P226",
    "P228",
    "P249",
    "P288"
]

const yinchuan = [
    "P022",
    "P031",
    "P067",
    "P100",
    "P166",
    "P285"
]

const ground_truth = [...nilufer, ...srinitish, ...nicholas, ...alice, ...yinchuan]

async function populateSamples() {
    for (const item_id of ground_truth) {
        await addSample(item_id);
    }

    console.log("Finished populating samples!");
}

populateSamples();