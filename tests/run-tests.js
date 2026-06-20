const assert = require("assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const rootDir = path.resolve(__dirname, "..");
const tests = [];

function test(name, fn) {
  tests.push({ name, fn });
}

function loadBrowserScript(relativePath) {
  const fullPath = path.join(rootDir, relativePath);
  const code = fs.readFileSync(fullPath, "utf8");
  vm.runInThisContext(code, { filename: relativePath });
}

function setupBrowserGlobals() {
  global.window = global;
  global.localStorage = {
    store: {},
    setItem(key, value) {
      this.store[key] = String(value);
    },
    getItem(key) {
      return Object.prototype.hasOwnProperty.call(this.store, key) ? this.store[key] : null;
    },
    removeItem(key) {
      delete this.store[key];
    },
    clear() {
      this.store = {};
    }
  };
}

setupBrowserGlobals();
loadBrowserScript("js/data.js");
loadBrowserScript("js/utils.js");
loadBrowserScript("js/calculator.js");
loadBrowserScript("js/storage.js");
loadBrowserScript("js/assistant.js");
loadBrowserScript("js/ui.js");

const demoProfile = {
  householdSize: 4,
  country: "India",
  electricityKwh: 180,
  commuteMode: "bike",
  weeklyCommuteKm: 80,
  dietType: "vegetarian",
  flightsPerYear: 1,
  recyclingHabit: "medium",
  shoppingFrequency: "medium",
  preference: {
    budget: "low",
    effort: "easy"
  }
};

test("demo profile calculation returns stable category totals", () => {
  const result = window.calculateTotalFootprint(demoProfile);

  assert.deepStrictEqual(result.categories, {
    electricity: 32,
    transport: 28,
    food: 100,
    waste: 18,
    shopping: 45,
    flights: 21
  });
  assert.strictEqual(result.totalMonthlyKg, 244);
  assert.strictEqual(result.totalYearlyKg, 2928);
  assert.strictEqual(result.ecoScore, 51);
  assert.strictEqual(result.highestCategory, "food");
});

test("calculator handles edge cases without negative or invalid output", () => {
  assert.strictEqual(window.calculateElectricity({ electricityKwh: 100, householdSize: 0 }), 70);
  assert.strictEqual(window.calculateTransport({ commuteMode: "unknown", weeklyCommuteKm: 100 }), 0);
  assert.strictEqual(window.calculateEcoScore(0), 100);
  assert.strictEqual(window.calculateEcoScore(12000), 0);

  const result = window.calculateTotalFootprint({
    householdSize: "bad",
    electricityKwh: "bad",
    commuteMode: "unknown",
    weeklyCommuteKm: "bad",
    dietType: "unknown",
    flightsPerYear: "bad",
    recyclingHabit: "unknown",
    shoppingFrequency: "unknown"
  });

  assert.strictEqual(result.totalMonthlyKg, 213);
  assert.strictEqual(result.highestCategory, "food");
});

test("assistant detects expected common intents", () => {
  const cases = [
    ["Why is my footprint high?", "explain"],
    ["Give me free actions", "low_cost"],
    ["Make a 7 day plan", "weekly_plan"],
    ["How do I reduce car travel?", "transport"],
    ["How can I reduce electricity?", "electricity"],
    ["What food changes help?", "food"],
    ["Can I recycle waste better?", "waste"],
    ["I feel this is hard", "motivation"]
  ];

  for (const [message, intent] of cases) {
    assert.strictEqual(window.detectIntent(message), intent);
  }
});

test("assistant replies use current footprint context", () => {
  const result = window.calculateTotalFootprint({
    ...demoProfile,
    commuteMode: "car",
    weeklyCommuteKm: 500,
    dietType: "vegan"
  });
  const reply = window.generateAssistantReply("What should I reduce first?", demoProfile, result);

  assert.match(reply, /transport/i);
  assert.match(reply, /Expected Impact/i);
  assert.match(reply, /Recommended Action/i);
});

test("recommendations prioritize highest category and user preferences", () => {
  const result = {
    highestCategory: "transport",
    totalMonthlyKg: 100,
    totalYearlyKg: 1200,
    ecoScore: 80,
    categories: { transport: 70, electricity: 10, food: 10, waste: 5, shopping: 5, flights: 0 }
  };

  const recommendations = window.getRecommendedActions(result, { budget: "low", effort: "easy" });

  assert.strictEqual(recommendations.length, 3);
  assert.ok(recommendations.every((action) => action.category === "transport"));
  assert.strictEqual(recommendations[0].cost, "free");
  assert.strictEqual(recommendations[0].difficulty, "easy");
});

test("storage saves, loads, clears, and recovers from corrupt JSON", () => {
  const profile = { householdSize: 2, commuteMode: "bus" };
  const result = { totalMonthlyKg: 50 };
  const originalConsoleError = console.error;
  const consoleErrors = [];
  console.error = (...args) => {
    consoleErrors.push(args.join(" "));
  };

  try {
    window.saveProfile(profile);
    window.saveResult(result);
    window.saveCompletedActions(["transport_01"]);

    assert.deepStrictEqual(window.loadProfile(), profile);
    assert.deepStrictEqual(window.loadResult(), result);
    assert.deepStrictEqual(window.loadCompletedActions(), ["transport_01"]);

    localStorage.setItem("carbon_companion_profile", "{bad json");
    localStorage.setItem("carbon_companion_completed_actions", "{bad json");
    assert.strictEqual(window.loadProfile(), null);
    assert.deepStrictEqual(window.loadCompletedActions(), []);

    window.clearAllData();
    assert.strictEqual(window.loadResult(), null);
    assert.deepStrictEqual(consoleErrors, []);
  } finally {
    console.error = originalConsoleError;
  }
});

test("utility helpers escape HTML and format display values", () => {
  assert.strictEqual(window.escapeHtml("<img src=x onerror=alert(1)>"), "&lt;img src=x onerror=alert(1)&gt;");
  assert.strictEqual(window.formatCategoryName("flights"), "Flights");
  assert.strictEqual(window.calculatePercent(25, 200), 13);
  assert.strictEqual(window.formatKg(1234), "1,234 kg");
});

test("static accessibility keeps labels, heading order, and accessible names aligned", () => {
  const html = fs.readFileSync(path.join(rootDir, "index.html"), "utf8");
  const formControlIds = [...html.matchAll(/<(?:input|select)\b[^>]*\bid="([^"]+)"/g)]
    .map((match) => match[1])
    .filter((id) => !["full-chat-input", "popup-chat-input"].includes(id));

  for (const id of formControlIds) {
    assert.match(html, new RegExp(`<label\\s+for="${id}"`), `Missing label for #${id}`);
  }

  assert.doesNotMatch(html, /class="brand nav-link"[^>]*aria-label=/);
  assert.doesNotMatch(html, /id="chat-launcher-btn"[^>]*aria-label="Toggle chat bubble with Terra"/);

  const headingLevels = [...html.matchAll(/<h([1-6])\b/g)].map((match) => Number(match[1]));
  for (let index = 1; index < headingLevels.length; index += 1) {
    assert.ok(
      headingLevels[index] <= headingLevels[index - 1] + 1,
      `Heading jumps from h${headingLevels[index - 1]} to h${headingLevels[index]} at heading index ${index}`
    );
  }
});

let failures = 0;

for (const { name, fn } of tests) {
  try {
    fn();
    console.log(`PASS ${name}`);
  } catch (error) {
    failures += 1;
    console.error(`FAIL ${name}`);
    console.error(error.stack || error.message);
  }
}

if (failures > 0) {
  console.error(`\n${failures} test(s) failed.`);
  process.exit(1);
}

console.log(`\n${tests.length} tests passed.`);
