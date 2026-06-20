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
loadBrowserScript("js/namespace.js");
loadBrowserScript("js/data.js");
loadBrowserScript("js/utils.js");
loadBrowserScript("js/calculator.js");
loadBrowserScript("js/storage.js");
loadBrowserScript("js/assistant.js");
loadBrowserScript("js/icons.js");
loadBrowserScript("js/dashboard.js");
loadBrowserScript("js/actions.js");
loadBrowserScript("js/chat.js");
loadBrowserScript("js/simulator.js");

const { assistant, calculator, simulator, storage, ui, utils } = window.CarbonCompanion;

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
  const result = calculator.calculateTotalFootprint(demoProfile);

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
  assert.strictEqual(calculator.calculateElectricity({ electricityKwh: 100, householdSize: 0 }), 70);
  assert.strictEqual(calculator.calculateTransport({ commuteMode: "unknown", weeklyCommuteKm: 100 }), 0);
  assert.strictEqual(calculator.calculateEcoScore(0), 100);
  assert.strictEqual(calculator.calculateEcoScore(12000), 0);

  const result = calculator.calculateTotalFootprint({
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
    assert.strictEqual(assistant.detectIntent(message), intent);
  }
});

test("assistant replies use current footprint context", () => {
  const result = calculator.calculateTotalFootprint({
    ...demoProfile,
    commuteMode: "car",
    weeklyCommuteKm: 500,
    dietType: "vegan"
  });
  const reply = assistant.generateAssistantReply("What should I reduce first?", demoProfile, result);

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

  const recommendations = ui.getRecommendedActions(result, { budget: "low", effort: "easy" });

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
    storage.saveProfile(profile);
    storage.saveResult(result);
    storage.saveCompletedActions(["transport_01"]);

    assert.deepStrictEqual(storage.loadProfile(), profile);
    assert.deepStrictEqual(storage.loadResult(), result);
    assert.deepStrictEqual(storage.loadCompletedActions(), ["transport_01"]);

    localStorage.setItem("carbon_companion_profile", "{bad json");
    localStorage.setItem("carbon_companion_completed_actions", "{bad json");
    assert.strictEqual(storage.loadProfile(), null);
    assert.deepStrictEqual(storage.loadCompletedActions(), []);

    storage.clearAllData();
    assert.strictEqual(storage.loadResult(), null);
    assert.deepStrictEqual(consoleErrors, []);
  } finally {
    console.error = originalConsoleError;
  }
});

test("utility helpers escape HTML and format display values", () => {
  assert.strictEqual(utils.escapeHtml("<img src=x onerror=alert(1)>"), "&lt;img src=x onerror=alert(1)&gt;");
  assert.strictEqual(utils.formatCategoryName("flights"), "Flights");
  assert.strictEqual(utils.calculatePercent(25, 200), 13);
  assert.strictEqual(utils.formatKg(1234), "1,234 kg");
});

test("CarbonCompanion namespace is the only broad public API", () => {
  assert.ok(window.CarbonCompanion);
  for (const moduleName of ["data", "utils", "calculator", "assistant", "storage", "ui", "simulator", "app"]) {
    assert.ok(window.CarbonCompanion[moduleName], `Missing namespace module: ${moduleName}`);
  }

  const retiredGlobals = [
    "calculateTotalFootprint",
    "generateAssistantReply",
    "renderDashboard",
    "renderRecommendations",
    "saveProfile",
    "categoryIcons",
    "actionLibrary"
  ];

  for (const name of retiredGlobals) {
    assert.strictEqual(window[name], undefined, `Unexpected old global remains: ${name}`);
  }
});

test("simulator exposes pure savings logic", () => {
  const baseline = calculator.calculateTotalFootprint({
    ...demoProfile,
    commuteMode: "car",
    weeklyCommuteKm: 210,
    dietType: "mixed",
    shoppingFrequency: "high"
  });

  const result = simulator.calculateScenario(baseline, {
    electricityReductionPercent: 10,
    commuteDaysReduction: 2,
    targetDiet: "vegetarian",
    shoppingReductionPercent: 50
  });

  assert.deepStrictEqual(result, {
    monthlySavings: 145,
    yearlySavings: 1740,
    newMonthlyTotal: 330,
    newYearlyTotal: 3960,
    newScore: 34
  });
});

test("static quality keeps labels, heading order, scripts, and repo surface clean", () => {
  const html = fs.readFileSync(path.join(rootDir, "index.html"), "utf8");
  const formControlIds = [...html.matchAll(/<(?:input|select)\b[^>]*\bid="([^"]+)"/g)]
    .map((match) => match[1])
    .filter((id) => !["full-chat-input", "popup-chat-input"].includes(id));

  for (const id of formControlIds) {
    assert.match(html, new RegExp(`<label\\s+for="${id}"`), `Missing label for #${id}`);
  }

  assert.doesNotMatch(html, /class="brand nav-link"[^>]*aria-label=/);
  assert.doesNotMatch(html, /id="chat-launcher-btn"[^>]*aria-label="Toggle chat bubble with Terra"/);
  assert.doesNotMatch(html, /style="/);
  assert.strictEqual(fs.existsSync(path.join(rootDir, "Plan.md")), false);

  const textFiles = ["index.html", "README.md", ...fs.readdirSync(path.join(rootDir, "js")).map((name) => `js/${name}`)];
  for (const file of textFiles) {
    const text = fs.readFileSync(path.join(rootDir, file), "utf8");
    assert.doesNotMatch(text, /COâ|Ã|ð|â‚|â€|Ÿ/, `Mojibake marker found in ${file}`);
  }

  const expectedScripts = [
    "js/namespace.js",
    "js/data.js",
    "js/utils.js",
    "js/calculator.js",
    "js/storage.js",
    "js/assistant.js",
    "js/icons.js",
    "js/dashboard.js",
    "js/actions.js",
    "js/chat.js",
    "js/simulator.js",
    "js/script.js"
  ];
  const actualScripts = [...html.matchAll(/<script src="([^"]+)" defer><\/script>/g)].map((match) => match[1]);
  assert.deepStrictEqual(actualScripts, expectedScripts);

  const innerHtmlCount = fs.readdirSync(path.join(rootDir, "js"))
    .map((name) => fs.readFileSync(path.join(rootDir, "js", name), "utf8"))
    .join("\n")
    .match(/innerHTML/g)?.length || 0;
  assert.ok(innerHtmlCount <= 1, `Expected at most 1 innerHTML use, found ${innerHtmlCount}`);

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
