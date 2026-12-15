export const REWARD = "£2.80 (about €3.25)";
export const MIN_ITEM_MS = 30000;
export const MIN_WHY_WORDS = 3;

export const params = new URLSearchParams(location.search);
export const CONDITIONS = { none: "No information", types: "Error types shown" };
export const LANG = params.get("lang") === "en" ? "en" : "nl";
export const CLEAN = params.has("clean");
export const SAVE_URL = "";
export const BOOK_COLORS = ["#2b3bd6", "#5b6b8c", "#12805c", "#8a94a6", "#3d4a66", "#7c86f0"];
export const KEY_ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
