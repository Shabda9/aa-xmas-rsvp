import assert from "node:assert/strict";
import { COMING_CHOICES, CONTACT_ENTRY_ID, ENTRY, OPTIONS, PLUS_CHOICES, buildSubmission } from "../src/payload.js";

const DROPPED = ["1127713589", "1556367185", "1356275192"];

const full = buildSubmission({
  name: "  Ada Lovelace ",
  coming: "Yes, count me in!",
  plusOne: "Yes, +1",
  plusOneName: " Charles Babbage ",
  song: " Fairytale of New York ",
  notes: " Window seat ",
  contact: " 0412 345 678 ",
  dietary: ["Vegetarian"],
  drinks: "Bubbly",
});

assert.equal(full.ok, true);
const raw = full.body.toString();
const params = new URLSearchParams(raw);

assert.equal(params.get(`entry.${ENTRY.name}`), "Ada Lovelace");
assert.equal(params.get(`entry.${ENTRY.coming}`), "Yes, count me in!");
assert.equal(params.get(`entry.${ENTRY.plusOne}`), "Yes, +1");
assert.ok(raw.includes("%2B1"), "plus sign must be percent-encoded, not a urlencoded space");
assert.equal(params.get(`entry.${ENTRY.plusOneName}`), "Charles Babbage");
assert.equal(params.get(`entry.${ENTRY.notes}`), "Window seat");
assert.equal(raw.includes("1356275192"), false);
assert.equal(raw.includes("Fairytale"), false);
assert.equal(typeof CONTACT_ENTRY_ID, "string");
assert.equal(CONTACT_ENTRY_ID, "808368700");
assert.equal(ENTRY.contact, CONTACT_ENTRY_ID);
assert.equal(params.get(`entry.${CONTACT_ENTRY_ID}`), "0412 345 678");
const blankPhone = buildSubmission({ name: "A", coming: "Yes, count me in!", contact: "   " });
assert.equal(new URLSearchParams(blankPhone.body.toString()).has(`entry.${CONTACT_ENTRY_ID}`), false);
assert.equal(params.get("fvv"), "1");
for (const id of DROPPED) {
  assert.equal(raw.includes(`entry.${id}`), false, `must not send entry.${id}`);
}
assert.equal(raw.includes("Maybe"), false);
assert.equal(raw.includes("Definitely"), false);

assert.deepEqual(
  COMING_CHOICES.map((choice) => choice.label),
  ["Definitely yes!", "Can't make it"],
);
assert.deepEqual(
  PLUS_CHOICES.map((choice) => choice.label),
  ["Just me", "Definitely yes, +1"],
);
assert.deepEqual(OPTIONS.coming, ["Yes, count me in!", "Sorry, can't make it"]);
assert.deepEqual(OPTIONS.plusOne, ["Just me", "Yes, +1"]);

const maybe = buildSubmission({ name: "A", coming: "Maybe" });
assert.equal(maybe.ok, false);

const declined = buildSubmission({ name: "A", coming: "Sorry, can't make it" });
assert.equal(declined.ok, true);
assert.equal(
  new URLSearchParams(declined.body.toString()).get(`entry.${ENTRY.coming}`),
  "Sorry, can't make it",
);

const note = buildSubmission({
  name: "A",
  coming: "Yes, count me in!",
  notes: `  ${"x".repeat(400)}  `,
});
assert.equal(new URLSearchParams(note.body.toString()).get(`entry.${ENTRY.notes}`).length, 300);

const ids = Object.values(ENTRY);
assert.equal(new Set(ids).size, ids.length);
for (const id of DROPPED) assert.equal(ids.includes(id), false);

console.log("payload mapping ok");
console.log(JSON.stringify(ENTRY, null, 2));
