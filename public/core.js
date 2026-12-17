const NUTRIENTS = ["k", "p", "f", "c"];

export const round = (value) => Math.round((value + Number.EPSILON) * 10) / 10;

export function localDate(date) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
}

export function shiftDate(date, offset) {
  const value = new Date(date + "T12:00:00");
  value.setDate(value.getDate() + offset);
  return localDate(value);
}

// All nutritional values refer to 100 g; weight refers to the actual portion.
export function portion(entry) {
  const factor = Number(entry.weight) / 100;
  return Object.fromEntries(NUTRIENTS.map(k => [k, (Number(entry[k]) || 0) * factor]));
}

// Keep full precision until values are presented in the interface.
export function sum(entries) {
  return entries.reduce((acc, entry) => {
    const values = portion(entry);
    for (const key of NUTRIENTS) acc[key] += values[key];
    return acc;
  }, { k: 0, p: 0, f: 0, c: 0 });
}

export function goalPercent(value, goal) {
  return goal > 0 ? Math.round(value / goal * 100) : null;
}

export function validFood(entry) {
  return typeof entry.name === "string" && entry.name.trim().length > 0 &&
    NUTRIENTS.every(k => Number.isFinite(entry[k]) && entry[k] >= 0 && entry[k] <= (k === "k" ? 10000 : 100));
}

// Approximate energy expenditure for healthy adults; not a diet prescription.
export function estimateMaintenance({ age, sex, height, mass, activity }) {
  if (!Number.isFinite(age) || age < 19 || age > 78 ||
      !["f", "m"].includes(sex) ||
      !Number.isFinite(height) || height < 100 || height > 230 ||
      !Number.isFinite(mass) || mass < 30 || mass > 300 ||
      ![1.45, 1.65, 1.85, 2.2].includes(activity)) return null;
  const result = (9.99 * mass + 6.25 * height - 4.92 * age + (sex === "m" ? 5 : -161)) * activity;
  return Number.isFinite(result) && result >= 1400 ? Math.round(result / 50) * 50 : null;
}
