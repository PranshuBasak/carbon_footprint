// Node.js test script to debug Carbon Companion AI submit logic
const fs = require('fs');
const path = require('path');

// 1. Mock Browser Environment
global.window = {};
global.localStorage = {
  store: {},
  setItem(key, val) { this.store[key] = val; },
  getItem(key) { return this.store[key] || null; },
  removeItem(key) { delete this.store[key]; }
};

// Mock Document and elements
const mockElements = {
  householdSize: { value: "4" },
  electricityKwh: { value: "150" },
  commuteMode: { value: "bike" },
  weeklyCommuteKm: { value: "500" },
  dietType: { value: "mixed" },
  flightsPerYear: { value: "0" },
  recyclingHabit: { value: "medium" },
  shoppingFrequency: { value: "medium" },
  prefBudget: { value: "low" },
  prefEffort: { value: "easy" },
  
  // UI selectors
  "results-placeholder": { classList: { add(c) {}, remove(c) {} } },
  "results-dashboard-actual": { classList: { add(c) {}, remove(c) {} } },
  "simulator-placeholder": { classList: { add(c) {}, remove(c) {} } },
  "simulator-actual": { classList: { add(c) {}, remove(c) {} } },
  "actions-placeholder": { classList: { add(c) {}, remove(c) {} } },
  "actions-actual": { classList: { add(c) {}, remove(c) {} } },
  "action-cards-container": { innerHTML: "", appendChild(el) {} },
  "tracker-progress-percentage": { textContent: "" },
  "tracker-progress-fill": { style: { width: "" } },
  "tracker-status-text": { textContent: "" },
  "full-chat-history": { appendChild(el) {}, scrollHeight: 100, scrollTop: 0 },
  "popup-chat-history": { appendChild(el) {}, scrollHeight: 100, scrollTop: 0 },
  "total-monthly-value": { textContent: "" },
  "total-yearly-value": { textContent: "" },
  "biggest-contributor-name": { textContent: "", className: "" },
  "eco-score-number": { textContent: "" },
  "eco-score-label": { textContent: "", style: { color: "" } },
  "eco-score-desc": { textContent: "" },
  "eco-score-ring": { style: { strokeDasharray: "", strokeDashoffset: "", stroke: "" } },
  "category-bars-container": { innerHTML: "", appendChild(el) {} },
  "sim-electricity": { value: "0" },
  "sim-electricity-val": { textContent: "" },
  "sim-commute": { value: "0" },
  "sim-diet": { value: "current" },
  "sim-shopping": { value: "0" },
  "sim-monthly-saved": { textContent: "" },
  "sim-yearly-saved": { textContent: "" },
  "sim-new-monthly-total": { textContent: "" },
  "sim-new-score": { textContent: "", className: "" },
  "sim-comparative-chart": { innerHTML: "" }
};

global.document = {
  addEventListener(event, callback) {
    // Mock event listener
  },
  getElementById(id) {
    if (mockElements[id]) {
      mockElements[id].parentNode = {
        querySelector(sel) { return null; },
        appendChild(el) {}
      };
      return mockElements[id];
    }
    console.warn("Queried mock element not defined:", id);
    return null;
  },
  querySelectorAll(selector) {
    if (selector === ".page-container") {
      return [
        { id: "page-home", classList: { add() {}, remove() {} } },
        { id: "page-assess", classList: { add() {}, remove() {} } },
        { id: "page-results", classList: { add() {}, remove() {} } }
      ];
    }
    if (selector === ".nav-link") {
      return [
        { getAttribute() { return "#page-home"; }, classList: { add() {}, remove() {} } },
        { getAttribute() { return "#page-assess"; }, classList: { add() {}, remove() {} } },
        { getAttribute() { return "#page-results"; }, classList: { add() {}, remove() {} } }
      ];
    }
    return [];
  },
  createElement(tag) {
    return {
      classList: { add() {}, remove() {} },
      appendChild() {},
      querySelector() { return { addEventListener() {} }; },
      setAttribute(name, value) { this[name] = value; },
      style: {}
    };
  }
};

global.window = {
  scrollTo(options) {}
};

// Mock setTimeout
global.setTimeout = (fn) => fn();

// 2. Load JS files in order
function loadScript(file) {
  const code = fs.readFileSync(path.join(__dirname, '..', 'js', file), 'utf8');
  // Run code in context
  eval(code);
}

try {
  loadScript('data.js');
  loadScript('calculator.js');
  loadScript('storage.js');
  loadScript('assistant.js');
  loadScript('ui.js');
  loadScript('script.js');

  console.log("Scripts loaded successfully!");

  // Test calculateTotalFootprint
  const testProfile = {
    householdSize: 4,
    electricityKwh: 150,
    commuteMode: "bike",
    weeklyCommuteKm: 500,
    dietType: "mixed",
    flightsPerYear: 0,
    recyclingHabit: "medium",
    shoppingFrequency: "medium"
  };
  const result = window.calculateTotalFootprint(testProfile);
  console.log("Calculated results:", result);

  // Test form submit logic execution
  // Directly trigger what runs inside submit listener:
  const profile = {
    householdSize: parseInt(mockElements.householdSize.value) || 1,
    electricityKwh: parseFloat(mockElements.electricityKwh.value) || 0,
    commuteMode: mockElements.commuteMode.value,
    weeklyCommuteKm: parseFloat(mockElements.weeklyCommuteKm.value) || 0,
    dietType: mockElements.dietType.value,
    flightsPerYear: parseFloat(mockElements.flightsPerYear.value) || 0,
    recyclingHabit: mockElements.recyclingHabit.value,
    shoppingFrequency: mockElements.shoppingFrequency.value,
    preference: {
      budget: mockElements.prefBudget.value,
      effort: mockElements.prefEffort.value
    }
  };

  const submitResult = window.calculateTotalFootprint(profile);
  console.log("Profile mapped footprint calculated successfully!");

  window.saveProfile(profile);
  window.saveResult(submitResult);
  console.log("Saved results successfully!");

  // Toggle placeholder elements
  const elements = [
    { placeholder: "results-placeholder", actual: "results-dashboard-actual" },
    { placeholder: "simulator-placeholder", actual: "simulator-actual" },
    { placeholder: "actions-placeholder", actual: "actions-actual" }
  ];

  elements.forEach(pair => {
    const pEl = document.getElementById(pair.placeholder);
    const aEl = document.getElementById(pair.actual);
    pEl.classList.add("hidden");
    aEl.classList.remove("hidden");
  });

  window.renderDashboard(submitResult);
  console.log("Dashboard rendered successfully!");

  window.renderRecommendations(submitResult, profile.preference);
  console.log("Recommendations rendered successfully!");

  // Test What-If Simulator math inside submit callback
  const elReduction = parseFloat(mockElements["sim-electricity"].value) || 0;
  const commuteDaysReduction = parseFloat(mockElements["sim-commute"].value) || 0;
  const targetDiet = mockElements["sim-diet"].value;
  const shoppingReduction = parseFloat(mockElements["sim-shopping"].value) || 0;

  const baseElectricity = submitResult.categories.electricity || 0;
  const electricitySaved = baseElectricity * (elReduction / 100);
  const baseTransport = submitResult.categories.transport || 0;
  const transportSaved = baseTransport * (commuteDaysReduction / 7);
  let dietSaved = 0;
  if (targetDiet !== "current") {
    const targetFoodFactor = window.emissionFactors.foodMonthly[targetDiet] || baseFood;
    if (targetFoodFactor < baseFood) {
      dietSaved = baseFood - targetFoodFactor;
    }
  }
  const baseShopping = submitResult.categories.shopping || 0;
  const shoppingSaved = baseShopping * (shoppingReduction / 100);
  const totalMonthlySavings = Math.round(electricitySaved + transportSaved + dietSaved + shoppingSaved);
  
  console.log("Simulator savings calculated:", totalMonthlySavings);

} catch (err) {
  console.error("CRITICAL ERROR ENCOUNTERED:", err);
}
