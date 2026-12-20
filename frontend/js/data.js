
import Papa from 'papaparse';
import check from '../check.json'; 
import { getSample } from './db';

export const GROUND_TRUTH = [
    "P065", "P087", "P091", "P094", "P125", "P092",
    "P010", "P024", "P057", "P140", "P186", "P255",
    "P008", "P068", "P086", "P272", "P280",
    "P013", "P083", "P226", "P228", "P249", "P288",
    "P022", "P031", "P067", "P100", "P166", "P285"
];

export const ERROR_TYPES = [
  ["hallucination", "Hallucination", "describes an object, person or element that is not in the image, e.g. a portrait on a cover that has none"],
  ["omission", "Omission", "leaves out important visual or textual information that is in the image, e.g. a decorative border or a handwritten note"],
  ["attribute", "Incorrect attribute", "the thing is there, but its colour, size, position, number or appearance is wrong"],
  ["transcription", "Transcription error", "the text in the image is read or copied wrongly: wrong letters, words or numbers, a wrong title or author name, words wrongly split or joined, or text left out of or added to a quote"],
  ["other", "Other", "something else is wrong; describe it in your explanation"]
];

export const MISSING_TYPES = ["omission", "transcription", "other"];
export const SPAN_TYPES = ["hallucination", "attribute", "transcription", "other"];

const imageId = check.image_id; 
const sample = await getSample(imageId);

export const CHECK = {
  img: sample.image_file,
  text: sample.alt_text,
  text_en: sample.alt_text_en_machine,
  options: check.options,
  questions: check.questions,
}; 

export async function loadItems() {
    const response = await fetch(`${import.meta.env.BASE_URL}pool.csv`);
    const csv = await response.text();

    const { data } = Papa.parse(csv, {
        header: true,
        skipEmptyLines: true
    });

    return data
      .filter(row => GROUND_TRUTH.includes(row.item_id))
      .map(row => ({
          id: row.item_id,
          img: row.image_file,
          type: row.image_type,
          text: row.alt_text
      }));
}