import assert from "node:assert/strict";
import { ENTRY, OPTIONS, OTHER, buildSubmission, toggleDietary } from "../src/payload.js";

const full = buildSubmission({
  name: "  Ada Lovelace ",
  coming: "Yes, count me in!",
  plusOne: "Yes, +1",
  plusOneName: " Charles Babbage ",
  dietary: ["Vegetarian", "No seafood", OTHER],
  dietaryOther: " No cinnamon ",
  drinks: "Bubbly",
  song: " Fairytale of New York ",
  notes: " Window seat ",
});

assert.equal(full.ok, true);
const raw = full.body.toString();
const params = new URLSearchParams(raw);

assert.equal(params.get(`entry.${ENTRY.name}`), "Ada Lovelace");
assert.equal(params.get(`entry.${ENTRY.coming}`), "Yes, count me in!");
assert.equal(params.get(`entry.${ENTRY.plusOne}`), "Yes, +1");
assert.ok(raw.includes("%2B1"), "plus sign must be percent-encoded, not a urlencoded space");
assert.equal(params.get(`entry.${ENTRY.plusOneName}`), "Charles Babbage");
assert.deepEqual(params.getAll(`entry.${ENTRY.dietary}`), [
  "Vegetarian",
  "No seafood",
  "__other_option__",
]);
assert.equal(params.get(`entry.${ENTRY.dietary}.other_option_response`), "No cinnamon");
assert.equal(params.get(`entry.${ENTRY.drinks}`), "Bubbly");
assert.equal(params.get(`entry.${ENTRY.song}`), "Fairytale of New York");
assert.equal(params.get(`entry.${ENTRY.notes}`), "Window seat");
assert.equal(params.get("fvv"), "1");
assert.equal(params.get("pageHistory"), "0");

for (const option of OPTIONS.coming) {
  const built = buildSubmission({ name: "A", coming: option });
  assert.equal(built.ok, true, option);
  assert.equal(new URLSearchParams(built.body.toString()).get(`entry.${ENTRY.coming}`), option);
}
for (const option of OPTIONS.drinks) {
  const built = buildSubmission({ name: "A", coming: "Maybe", drinks: option });
  assert.equal(new URLSearchParams(built.body.toString()).get(`entry.${ENTRY.drinks}`), option);
}
for (const option of OPTIONS.dietary) {
  const built = buildSubmission({ name: "A", coming: "Maybe", dietary: [option] });
  assert.deepEqual(new URLSearchParams(built.body.toString()).getAll(`entry.${ENTRY.dietary}`), [option]);
}

const justMe = buildSubmission({
  name: "Grace",
  coming: "Maybe",
  plusOne: "Just me",
  plusOneName: "Should not send",
  dietary: ["No dietary needs"],
  drinks: "Soft drinks only",
});
assert.equal(justMe.ok, true);
const justParams = new URLSearchParams(justMe.body.toString());
assert.equal(justParams.get(`entry.${ENTRY.plusOne}`), "Just me");
assert.equal(justParams.get(`entry.${ENTRY.plusOneName}`), null);
assert.equal(justParams.get("Should not send"), null);
assert.ok(!justMe.body.toString().includes("Should not send"));

const declined = buildSubmission({ name: "A", coming: "Sorry, can't make it" });
assert.equal(declined.ok, true);
assert.equal(
  new URLSearchParams(declined.body.toString()).get(`entry.${ENTRY.coming}`),
  "Sorry, can't make it",
);
assert.equal(declined.body.toString().includes("’"), false);

const missing = buildSubmission({ name: "   ", coming: "", dietary: [] });
assert.equal(missing.ok, false);
assert.ok(missing.errors.name);
assert.ok(missing.errors.coming);

const badComing = buildSubmission({ name: "A", coming: "Yes" });
assert.equal(badComing.ok, false);

const badOther = buildSubmission({
  name: "A",
  coming: "Maybe",
  dietary: [OTHER],
  dietaryOther: "  ",
});
assert.equal(badOther.ok, false);
assert.ok(badOther.errors.dietaryOther);

const unknown = buildSubmission({ name: "A", coming: "Maybe", dietary: ["Pizza"] });
assert.equal(unknown.ok, false);

assert.deepEqual(toggleDietary(["Vegetarian", OTHER], "No dietary needs"), ["No dietary needs"]);
assert.deepEqual(toggleDietary(["No dietary needs"], "Vegan"), ["Vegan"]);
assert.deepEqual(toggleDietary(["Vegan"], "Vegan"), []);
assert.deepEqual(toggleDietary(["Vegan"], "Halal"), ["Vegan", "Halal"]);

const ids = Object.values(ENTRY);
assert.equal(new Set(ids).size, ids.length, "entry ids must be unique");

console.log("payload mapping ok");
console.log(JSON.stringify(ENTRY, null, 2));
