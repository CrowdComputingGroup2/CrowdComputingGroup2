export const ITEMS = [
  { id: "P083", img: "images/P083_vinc015onec01_01_tpg.gif", type: "cover", text: "Kaft, met de tekst: DE ONECHTHEID VAN HET OERA LINDA-BÔK, AANGETOOND UIT DE TAALWAAR WAARIN HET IS GESCHREVEN, DOOR J. BECKERING VINCKERS, HAARLEM, ERVEN F. BOHN, 1876, op een verouderd, lichtgeel papier met vlekken, in zwart klassiek lettertype." },
  { id: "P226", img: "images/P226_crem001fabr01_01_tpg.gif", type: "cover", text: 'Kaft, met de tekst: "FABRIEKS KINDEREN. EEN BEET, DOCH NIET OM GELD, VAN J. J. CREMER. TE ARNHEM, BIJ D. A. THIEME. 1863.", op een verouderde, lichtgele achtergrond met zwart gedrukte tekst in een klassiek lettertype, versierd met decoratieve lijnen en twee stempels aan de onderzijde.' },
  { id: "P228", img: "images/P228_drie015crit01_01_tpg.gif", type: "cover", text: "Kaft, met de tekst: CRITISCH OVERZICHT DER NIEUWE SPELLING TAALSTUDIE DOOR PROF E. VAN DRIESSCHE GENT C. VYT, BOEKHANDELAAR, Nederzeldstraat, 34 BRUSSEL, H. MANCEAUX, BOEKHANDELAIR, Stoofstraat, 20 1865, witte achtergrond met zwarte tekst in een klassiek lettertype, centraal uitgelijst met decoratieve lijnen tussen de tekstblokken." },
  { id: "P249", img: "images/P249_bild002jvan07_01_tpg.gif", type: "cover", text: 'Kaft, met de tekst: "GALANTE DICHTLUIMEN. MDCC LXXX. De Prijs is 15 Stuivers.", op een beige achtergrond met donkerbruine, sierlijke teksten in een klassiek lettertype, omgeven door een decoratieve, bloemachtige rand en ornamenten boven en onder de tekst.' },
  { id: "P288", img: "images/P288_lenn006onze01ill01.gif", type: "illustration", text: 'Tekening, Kaart van het eiland der Batavieren, Een historische kaart die een landschap met rivieren, een eiland en een kamp toont, met bergen op de achtergrond, "KAART van een gedeelte van het Eiland der BATAVIEREN. Tekende door J. Alwarc.", Strak lijntekening in zwart-wit met een klassiek lettertype.' },
  { id: "P025", img: "images/P025_loos005leve01ill01.gif", type: "illustration", text: 'Tekening, Interieur met vier personen in historische kledij, Een vrouw in een lange jurk wijst naar links terwijl ze naast een man met een snor staat, terwijl aan een tafel met een wit kleed twee andere personen zitten en in de achtergrond een buste op een sokkel staat, "X. Deel." en "A. Loosjes. F.", zwart-wit gravure met fijne lijnen en kruisarcering.' }
];

export const ITEMS_EN = {
  P025: 'Drawing, Interior with four people in historical clothing, A woman in a long dress points to the left while she stands next to a man with a moustache, while at a table with a white cloth two other people sit and in the background a bust stands on a pedestal, "X. Deel." and "A. Loosjes. F.", black-and-white engraving with fine lines and cross-hatching.',
  P083: "Cover, with the text: DE ONECHTHEID VAN HET OERA LINDA-BÔK, AANGETOOND UIT DE TAALWAAR WAARIN HET IS GESCHREVEN, DOOR J. BECKERING VINCKERS, HAARLEM, ERVEN F. BOHN, 1876, on aged, light yellow paper with stains, in black classic typeface.",
  P226: 'Cover, with the text: "FABRIEKS KINDEREN. EEN BEET, DOCH NIET OM GELD, VAN J. J. CREMER. TE ARNHEM, BIJ D. A. THIEME. 1863.", on an aged, light yellow background with black printed text in a classic typeface, decorated with decorative lines and two stamps at the bottom.',
  P228: "Cover, with the text: CRITISCH OVERZICHT DER NIEUWE SPELLING TAALSTUDIE DOOR PROF E. VAN DRIESSCHE GENT C. VYT, BOEKHANDELAAR, Nederzeldstraat, 34 BRUSSEL, H. MANCEAUX, BOEKHANDELAIR, Stoofstraat, 20 1865, white background with black text in a classic typeface, centre-aligned with decorative lines between the text blocks.",
  P249: 'Cover, with the text: "GALANTE DICHTLUIMEN. MDCC LXXX. De Prijs is 15 Stuivers.", on a beige background with dark brown, ornate texts in a classic typeface, surrounded by a decorative, flower-like border and ornaments above and below the text.',
  P288: 'Drawing, Map of the island of the Batavians, A historical map showing a landscape with rivers, an island and a camp, with mountains in the background, "KAART van een gedeelte van het Eiland der BATAVIEREN. Tekende door J. Alwarc.", Clean line drawing in black-and-white with a classic typeface.'
};

export const TRUE_COUNTS = {
  P083: { transcription: 1, attribute: 1 },
  P226: { transcription: 2, hallucination: 1 },
  P228: { transcription: 1, omission: 1 },
  P249: { attribute: 1 },
  P288: { hallucination: 1, attribute: 1, transcription: 1 },
  P025: { attribute: 1, omission: 1 }
};

export const ERROR_TYPES = [
  ["hallucination", "Hallucination", "describes an object, person or element that is not in the image, e.g. a portrait on a cover that has none"],
  ["omission", "Omission", "leaves out important visual or textual information that is in the image, e.g. a decorative border or a handwritten note"],
  ["attribute", "Incorrect attribute", "the thing is there, but its colour, size, position, number or appearance is wrong"],
  ["transcription", "Transcription error", "the text in the image is read or copied wrongly: wrong letters, words or numbers, a wrong title or author name, words wrongly split or joined, or text left out of or added to a quote"],
  ["other", "Other", "something else is wrong; describe it in your explanation"]
];

export const MISSING_TYPES = ["omission", "transcription", "other"];
export const SPAN_TYPES = ["hallucination", "attribute", "transcription", "other"];

export const CHECK = {
  img: "./images/P002__dit005ditb01ill0003.gif",
  text_en: "Woodcut, Man in a landscape, A man with a red hat holds a fish and carries a long stick over his shoulder. A dog walks at his feet. Black-and-white woodcut with clear lines.",
  text: "Houtsnede, Man in een landschap, Een man met een rode hoed houdt een vis vast en draagt een lange stok over zijn schouder. Een hond loopt aan zijn voeten. Zwart-wit houtsnede met duidelijke lijnen.",
  options: ["hallucination", "omission", "attribute", "transcription"],
  questions: [
    { id: "q1", ask: 'The description says “Een hond loopt aan zijn voeten” (a dog walks at his feet).', ask_en: 'The description says “A dog walks at his feet”.', rest: " What kind of mistake is this?", answer: "hallucination", why: "There is no dog in the image. The description adds something that is not there." },
    { id: "q2", ask: "The description does not mention the buildings in the background. What kind of mistake is this?", answer: "omission", why: "The buildings are clearly visible but not described at all: important visual information is left out." },
    { id: "q3", ask: 'The description says the man wears “een rode hoed” (a red hat).', ask_en: 'The description says the man wears “a red hat”.', rest: " What kind of mistake is this?", answer: "attribute", why: "The hat is there, but the woodcut is black and white, so it can't be red: the colour is wrong." }
  ]
};
