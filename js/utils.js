(function registerUtils(app) {
  app.utils.toFiniteNumber = function(value, fallback = 0) {
    const numberValue = Number.parseFloat(value);
    return Number.isFinite(numberValue) ? numberValue : fallback;
  };

  app.utils.toPositiveInteger = function(value, fallback = 1) {
    const integerValue = Number.parseInt(value, 10);
    return Number.isFinite(integerValue) && integerValue > 0 ? integerValue : fallback;
  };

  app.utils.toNonNegativeNumber = function(value, fallback = 0) {
    return Math.max(0, app.utils.toFiniteNumber(value, fallback));
  };

  app.utils.calculatePercent = function(part, total) {
    const safeTotal = app.utils.toFiniteNumber(total, 0);
    if (safeTotal <= 0) return 0;
    return Math.round((app.utils.toFiniteNumber(part, 0) / safeTotal) * 100);
  };

  app.utils.formatKg = function(value) {
    return `${app.utils.roundKg(value).toLocaleString()} kg`;
  };

  app.utils.roundKg = function(value) {
    return Math.round(app.utils.toFiniteNumber(value, 0) + 1e-9);
  };

  app.utils.formatCategoryName = function(category) {
    return String(category || "")
      .replace(/([a-z])([A-Z])/g, "$1 $2")
      .replace(/_/g, " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  };

  app.utils.escapeHtml = function(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  };

  app.utils.createElement = function(tagName, options = {}) {
    const element = document.createElement(tagName);
    if (options.className) element.className = options.className;
    if (options.text !== undefined) element.textContent = options.text;
    if (options.attributes) {
      Object.entries(options.attributes).forEach(([name, value]) => {
        element.setAttribute(name, String(value));
      });
    }
    return element;
  };
})(window.CarbonCompanion);
