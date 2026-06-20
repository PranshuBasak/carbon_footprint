/**
 * Shared utility helpers for formatting, numeric coercion, and safe text rendering.
 * Kept dependency-free so the app can still run by opening index.html directly.
 */
window.toFiniteNumber = function(value, fallback = 0) {
  const numberValue = Number.parseFloat(value);
  return Number.isFinite(numberValue) ? numberValue : fallback;
};

window.toPositiveInteger = function(value, fallback = 1) {
  const integerValue = Number.parseInt(value, 10);
  return Number.isFinite(integerValue) && integerValue > 0 ? integerValue : fallback;
};

window.toNonNegativeNumber = function(value, fallback = 0) {
  return Math.max(0, window.toFiniteNumber(value, fallback));
};

window.calculatePercent = function(part, total) {
  const safeTotal = window.toFiniteNumber(total, 0);
  if (safeTotal <= 0) return 0;
  return Math.round((window.toFiniteNumber(part, 0) / safeTotal) * 100);
};

window.formatKg = function(value) {
  return `${Math.round(window.toFiniteNumber(value, 0)).toLocaleString()} kg`;
};

window.roundKg = function(value) {
  return Math.round(window.toFiniteNumber(value, 0) + 1e-9);
};

window.formatCategoryName = function(category) {
  return String(category || "")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

window.escapeHtml = function(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
};
