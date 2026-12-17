import test from "node:test";
import assert from "node:assert/strict";
import { portion, sum, goalPercent, shiftDate, validFood, estimateMaintenance } from "../public/core.js";

const food = { name: "Йогурт", weight: 150, k: 125, p: 8, f: 4, c: 14 };

test("значения на 100 г пересчитываются по весу порции", () => {
  assert.deepEqual(portion(food), { k: 187.5, p: 12, f: 6, c: 21 });
});

test("дробный вес сохраняет точность расчёта", () => {
  const actual = portion({ ...food, weight: 37.5 });
  assert.equal(actual.k, 46.875);
  assert.equal(actual.p, 3);
});

test("итоги нескольких записей суммируются без преждевременного округления", () => {
  assert.deepEqual(sum([food, { ...food, weight: 50 }]), { k: 250, p: 16, f: 8, c: 28 });
});

test("пустой день — нулевые итоги", () => {
  assert.deepEqual(sum([]), { k: 0, p: 0, f: 0, c: 0 });
});

test("цель может отсутствовать или быть превышена", () => {
  assert.equal(goalPercent(600, 2000), 30);
  assert.equal(goalPercent(2200, 2000), 110);
  assert.equal(goalPercent(200, 0), null);
});

test("переход между датами и годами", () => {
  assert.equal(shiftDate("2026-12-31", 1), "2027-01-01");
  assert.equal(shiftDate("2027-01-01", -1), "2026-12-31");
  assert.equal(shiftDate("2028-02-28", 1), "2028-02-29");
});

test("валидация названий и пищевой ценности", () => {
  assert.equal(validFood(food), true);
  assert.equal(validFood({ ...food, name: " " }), false);
  assert.equal(validFood({ ...food, k: -1 }), false);
  assert.equal(validFood({ ...food, c: 101 }), false);
  assert.equal(validFood({ ...food, p: NaN }), false);
});

test("оценка энергопотребности применяется только к допустимым параметрам", () => {
  const params = { age: 30, sex: "m", height: 180, mass: 75, activity: 1.65 };
  assert.equal(estimateMaintenance(params), 2850);
  assert.equal(estimateMaintenance({ ...params, age: 16 }), null);
  assert.equal(estimateMaintenance({ ...params, activity: 0.6 }), null);
});
