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

/**
 * Optional contact number. Read from the live form's FB_PUBLIC_LOAD_DATA_.
 * An empty string would keep the field on the page without posting it.
 */
export const CONTACT_ENTRY_ID = "808368700";

/** entry.<id> for the questions this page sends. */
export const ENTRY = {
  name: "31205817",
  coming: "1477040134",
  plusOne: "1982709309",
  plusOneName: "123230560",
  contact: CONTACT_ENTRY_ID,
  notes: "969295205",
};

/** Visible labels. Values are the Google Form's exact option strings. */
export const COMING_CHOICES = [
  { label: "Definitely yes!", value: "Yes, count me in!" },
  { label: "Can't make it", value: "Sorry, can't make it" },
];

export const PLUS_CHOICES = [
  { label: "Just me", value: "Just me" },
  { label: "Definitely yes, +1", value: "Yes, +1" },
];

export const OPTIONS = {
  coming: COMING_CHOICES.map((choice) => choice.value),
  plusOne: PLUS_CHOICES.map((choice) => choice.value),
};

const NOTE_LIMIT = 300;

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
 *   contact?: string,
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
  const contact = clean(values.contact);
  const notes = clean(values.notes).slice(0, NOTE_LIMIT);

  if (!name) errors.name = "Add your name";
  if (!OPTIONS.coming.includes(coming)) errors.coming = "Let us know if you're coming";
  if (plusOne && !OPTIONS.plusOne.includes(plusOne)) errors.plusOne = "Choose one";

  if (Object.keys(errors).length) return { ok: false, errors };

  const body = new URLSearchParams();
  const add = (id, value) => body.append(`entry.${id}`, value);

  add(ENTRY.name, name);
  add(ENTRY.coming, coming);

  if (plusOne) add(ENTRY.plusOne, plusOne);
  if (plusOne === "Yes, +1" && plusOneName) add(ENTRY.plusOneName, plusOneName);
  if (CONTACT_ENTRY_ID && contact) add(CONTACT_ENTRY_ID, contact);

  if (notes) add(ENTRY.notes, notes);

  body.append("fvv", "1");
  body.append("pageHistory", "0");
  body.append("submissionTimestamp", "-1");

  return { ok: true, body };
}
