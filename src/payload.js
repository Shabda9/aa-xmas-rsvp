/**
 * Google Form field map for "AA Network Technologies Christmas Party 2026 - RSVP".
 *
 * Read from the public viewform page's FB_PUBLIC_LOAD_DATA_ (not guessed).
 * Option strings are exact; Google drops values that do not match.
 *
 * Viewform: https://docs.google.com/forms/d/e/1FAIpQLSf9UuSIcCD6MIEfmuM6lUTKxQDR4hWt_caqRIK07WMl5b0mIA/viewform
 */

export const FORM_ACTION =
  "https://docs.google.com/forms/d/e/1FAIpQLSf9UuSIcCD6MIEfmuM6lUTKxQDR4hWt_caqRIK07WMl5b0mIA/formResponse";

/** entry.<id> for each question, in form order. */
export const ENTRY = {
  name: "31205817",
  coming: "1477040134",
  plusOne: "1982709309",
  plusOneName: "123230560",
  dietary: "1127713589",
  drinks: "1556367185",
  song: "1356275192",
  notes: "969295205",
};

export const OPTIONS = {
  coming: ["Yes, count me in!", "Maybe", "Sorry, can't make it"],
  plusOne: ["Just me", "Yes, +1"],
  dietary: [
    "No dietary needs",
    "Vegetarian",
    "Vegan",
    "No seafood",
    "No beef",
    "No pork",
    "Halal",
    "Gluten free",
  ],
  drinks: ["Beer", "Wine", "Bubbly", "Soft drinks only"],
};

/** Checkbox "Other" value. Pair with entry.<id>.other_option_response. */
export const OTHER = "__other_option__";

const NONE = "No dietary needs";

/**
 * "No dietary needs" is exclusive. Any specific need clears it.
 * Returns a new array; does not mutate the input.
 */
export function toggleDietary(selected, value) {
  const current = selected || [];
  if (value === NONE) {
    return current.includes(NONE) ? [] : [NONE];
  }
  const withoutNone = current.filter((item) => item !== NONE);
  if (withoutNone.includes(value)) {
    return withoutNone.filter((item) => item !== value);
  }
  return [...withoutNone, value];
}

function clean(value) {
  return String(value || "").trim();
}

/**
 * Build the formResponse body, or client-side errors for required fields.
 * Does not send anything.
 *
 * @param {{
 *   name?: string,
 *   coming?: string,
 *   plusOne?: string,
 *   plusOneName?: string,
 *   dietary?: string[],
 *   dietaryOther?: string,
 *   drinks?: string,
 *   song?: string,
 *   notes?: string,
 * }} values
 * @returns {{ ok: true, body: URLSearchParams } | { ok: false, errors: Record<string, string> }}
 */
export function buildSubmission(values) {
  const errors = {};
  const name = clean(values.name);
  const coming = values.coming || "";
  const plusOne = values.plusOne || "";
  const plusOneName = clean(values.plusOneName);
  const dietary = Array.isArray(values.dietary) ? values.dietary : [];
  const dietaryOther = clean(values.dietaryOther);
  const drinks = values.drinks || "";
  const song = clean(values.song);
  const notes = clean(values.notes);

  if (!name) errors.name = "Add your name";
  if (!OPTIONS.coming.includes(coming)) errors.coming = "Let us know if you're coming";
  if (plusOne && !OPTIONS.plusOne.includes(plusOne)) errors.plusOne = "Choose one";
  if (drinks && !OPTIONS.drinks.includes(drinks)) errors.drinks = "Choose a drink";

  for (const item of dietary) {
    if (item !== OTHER && !OPTIONS.dietary.includes(item)) {
      errors.dietary = "Choose a listed option";
      break;
    }
  }
  if (dietary.includes(OTHER) && !dietaryOther) {
    errors.dietaryOther = "Add the other dietary need";
  }

  if (Object.keys(errors).length) return { ok: false, errors };

  const body = new URLSearchParams();
  const add = (id, value) => body.append(`entry.${id}`, value);

  add(ENTRY.name, name);
  add(ENTRY.coming, coming);

  if (plusOne) add(ENTRY.plusOne, plusOne);
  if (plusOne === "Yes, +1" && plusOneName) add(ENTRY.plusOneName, plusOneName);

  for (const item of dietary) {
    if (item === OTHER) {
      add(ENTRY.dietary, OTHER);
      body.append(`entry.${ENTRY.dietary}.other_option_response`, dietaryOther);
    } else {
      add(ENTRY.dietary, item);
    }
  }

  if (drinks) add(ENTRY.drinks, drinks);
  if (song) add(ENTRY.song, song);
  if (notes) add(ENTRY.notes, notes);

  body.append("fvv", "1");
  body.append("pageHistory", "0");
  body.append("submissionTimestamp", "-1");

  return { ok: true, body };
}
