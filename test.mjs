import assert from "node:assert/strict";
import {
  page,
  delivery,
  goalLine,
  opponent,
  hand,
  crossed,
  mirror,
  survivors,
  basket,
  flight,
  flightOutcome,
  points,
} from "./src/rules.ts";
for (let n = 2; n <= 400; n += 2) assert.equal(page(n), n % 10);
assert.equal(page(188, 1), 1);
for (let n = 0; n <= 6; n++)
  for (let j = 0; j <= 6; j++) assert.equal(hand(n, j), n === j ? -1 : n);
let v = (x, z, y = 0) => ({ x, y, z });
assert(crossed(v(0, 0), v(1, 0), v(0.5, 1), v(0.5, -1)));
assert(!crossed(v(0, 0), v(1, 0), v(2, 1), v(2, -1)));
assert.equal(mirror(0.25), -0.25);
assert.deepEqual(survivors([-0.2, 0, 1, -1]), [1, 2]);
assert.deepEqual(survivors([-0.3, -0.2]), []);
assert(basket(v(0, 0, 1), v(0, 0, 0.5), 0, 0));
assert(!basket(v(0, 0, 0.5), v(0, 0, 1), 0, 0));
assert(!basket(v(0.5, 0, 1), v(0.5, 0, 0.5), 0, 0));
assert.equal(flight(32.1, 2, 10), 92);
assert.equal(points(6, 3), 100);
assert.equal(points(-1, 3), 0);
assert.equal(points(3, 6), 50);
assert.deepEqual(delivery(10, 0, 0, false), { runs: 10, wickets: 0 });
assert.deepEqual(delivery(10, 1, -1, true), { runs: 10, wickets: 2 });
assert.deepEqual(delivery(4, 1, page(188, 6), false), { runs: 10, wickets: 1 });
assert.equal(goalLine(v(0, -0.44), v(0.15, -0.5), 0.455, 0.112, 0.021), 0);
assert.equal(goalLine(v(0.16, 0.44), v(0, 0.5), 0.455, 0.112, 0.021), -1);
assert.equal(goalLine(v(0.06, 0.43), v(0.06, 0.49), 0.455, 0.112, 0.032), 1);
assert.equal(goalLine(v(0.09, 0.43), v(0.09, 0.49), 0.455, 0.112, 0.032), -1);
assert.equal(goalLine(v(0, 0.49), v(0, 0.46), 0.455, 0.112, 0.021), -1);
let prior = Object.freeze([5, 5, 5, 5, 5]);
assert.equal(
  opponent(prior, false, "Hard", false, () => 0.65),
  5,
);
assert.notEqual(
  opponent(prior, true, "Hard", false, () => 0.65),
  5,
);
assert.equal(
  opponent([], true, "Easy", true, () => 0),
  0,
);
assert.equal(
  opponent([], false, "Easy", false, () => 0),
  1,
);
assert.equal(flightOutcome("Rings", 11, 23, false, 450).won, false);
assert.equal(flightOutcome("Rings", 12, 23, false, 450).won, true);
assert.equal(flightOutcome("Endless", 0, 30, true, 350).won, true);
assert.equal(flightOutcome("Time trial", 0, 32, false, 200).won, true);
assert.equal(
  flightOutcome("Time trial", 0, 32.01, false, 200).title,
  "Time up",
);
assert.equal(flightOutcome("Distance", 0, 16, true, 130).won, false);
console.log("All twelve rule groups passed");
