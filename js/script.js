// Global application state variables
let currentProfile = null;
let currentResult = null;

if (document.readyState === "complete" || document.readyState === "interactive") {
  initApp();
} else {
  document.addEventListener("DOMContentLoaded", initApp);
}

function initApp() {
  // Setup client-side page routing
  initRouter();

  // Bind standard events
  bindFormEvents();
  bindAssistantEvents();
  bindSimulatorEvents();
  bindResetEvents();
  
  // Load saved state
  loadSavedState();
}

/**
 * Tab routing mechanism.
 */
function initRouter() {
  const navLinks = document.querySelectorAll(".nav-link");

  navLinks.forEach(link => {
    link.addEventListener("click", (e) => {
      const targetId = link.getAttribute("href");
      if (targetId && targetId.startsWith("#page-")) {
        e.preventDefault();
        navigateToPage(targetId);
      }
    });
  });

  // Hero CTAs
  const startCTA = document.getElementById("hero-start-cta");
  if (startCTA) {
    startCTA.addEventListener("click", () => {
      navigateToPage("#page-assess");
    });
  }

  const demoCTA = document.getElementById("hero-demo-cta");
  if (demoCTA) {
    demoCTA.addEventListener("click", () => {
      loadDemoProfile();
    });
  }

  // Placeholder button redirects
  const assessRedirectBtns = document.querySelectorAll(".go-to-assess-btn");
  assessRedirectBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      navigateToPage("#page-assess");
    });
  });

  // Handle URL hash on initial load safely
  const initialHash = window.location.hash;
  if (initialHash && initialHash.startsWith("#page-")) {
    try {
      const targetPage = document.querySelector(initialHash);
      if (targetPage) {
        navigateToPage(initialHash);
      } else {
        navigateToPage("#page-home");
      }
    } catch (err) {
      console.error("Failed to parse initial hash selector:", err);
      navigateToPage("#page-home");
    }
  } else {
    navigateToPage("#page-home");
  }
}

/**
 * Switch active visible page and navigation highlights.
 */
function navigateToPage(pageId) {
  const pages = document.querySelectorAll(".page-container");
  pages.forEach(page => {
    if (`#${page.id}` === pageId) {
      page.classList.remove("hidden");
    } else {
      page.classList.add("hidden");
    }
  });

  // Update navigation active states
  const navLinks = document.querySelectorAll(".nav-link");
  navLinks.forEach(link => {
    if (link.getAttribute("href") === pageId) {
      link.classList.add("active");
    } else {
      link.classList.remove("active");
    }
  });

  // Sync scroll position
  window.scrollTo({ top: 0, behavior: "instant" });
}

/**
 * Load saved state and configure placeholders.
 */
function loadSavedState() {
  currentProfile = window.loadProfile();
  currentResult = window.loadResult();

  togglePlaceholders(currentResult !== null);

  if (currentProfile && currentResult) {
    // Populate form fields with saved values
    populateForm(currentProfile);
    // Display dashboard
    window.renderDashboard(currentResult);
    // Render actions
    window.renderRecommendations(currentResult, currentProfile.preference);
    // Run initial simulator draw
    runSimulatorCalculation();
  }

  // Welcome message from Terra (mirrored to both)
  const greetings = window.assistantReplies.greetings;
  const randomGreeting = greetings[Math.floor(Math.random() * greetings.length)];
  window.renderAssistantMessage("terra", randomGreeting);
}

/**
 * Toggle section placeholders vs actual results.
 */
function togglePlaceholders(hasData) {
  const elements = [
    { placeholder: "results-placeholder", actual: "results-dashboard-actual" },
    { placeholder: "simulator-placeholder", actual: "simulator-actual" },
    { placeholder: "actions-placeholder", actual: "actions-actual" }
  ];

  elements.forEach(pair => {
    const pEl = document.getElementById(pair.placeholder);
    const aEl = document.getElementById(pair.actual);

    if (hasData) {
      if (pEl) pEl.classList.add("hidden");
      if (aEl) aEl.classList.remove("hidden");
    } else {
      if (pEl) pEl.classList.remove("hidden");
      if (aEl) aEl.classList.add("hidden");
    }
  });
}

/**
 * Populate form inputs with profile.
 */
function populateForm(profile) {
  const fields = [
    "householdSize", "country", "electricityKwh", "commuteMode",
    "weeklyCommuteKm", "dietType", "flightsPerYear", "recyclingHabit",
    "shoppingFrequency"
  ];
  
  fields.forEach(field => {
    const input = document.getElementById(field);
    if (input) {
      input.value = profile[field];
    }
  });

  if (profile.preference) {
    const budgetInput = document.getElementById("prefBudget");
    const effortInput = document.getElementById("prefEffort");
    if (budgetInput) budgetInput.value = profile.preference.budget;
    if (effortInput) effortInput.value = profile.preference.effort;
  }
}

/**
 * Bind form submit and validation events.
 */
function bindFormEvents() {
  const form = document.getElementById("assessment-form");
  if (!form) return;

  const numFields = ["householdSize", "electricityKwh", "weeklyCommuteKm", "flightsPerYear"];
  numFields.forEach(id => {
    const input = document.getElementById(id);
    if (input) {
      input.addEventListener("blur", () => validateField(input));
    }
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    
    let isValid = true;
    numFields.forEach(id => {
      const input = document.getElementById(id);
      if (input && !validateField(input)) {
        isValid = false;
      }
    });

    if (!isValid) return;

    // Collect profile data
    const profile = {
      householdSize: window.toPositiveInteger(document.getElementById("householdSize").value),
      country: document.getElementById("country").value,
      electricityKwh: window.toNonNegativeNumber(document.getElementById("electricityKwh").value),
      commuteMode: document.getElementById("commuteMode").value,
      weeklyCommuteKm: window.toNonNegativeNumber(document.getElementById("weeklyCommuteKm").value),
      dietType: document.getElementById("dietType").value,
      flightsPerYear: window.toNonNegativeNumber(document.getElementById("flightsPerYear").value),
      recyclingHabit: document.getElementById("recyclingHabit").value,
      shoppingFrequency: document.getElementById("shoppingFrequency").value,
      preference: {
        budget: document.getElementById("prefBudget")?.value || "low",
        effort: document.getElementById("prefEffort")?.value || "easy"
      }
    };

    // Calculate footprint
    const result = window.calculateTotalFootprint(profile);
    
    currentProfile = profile;
    currentResult = result;
    window.saveProfile(profile);
    window.saveResult(result);

    // Swap placeholders
    togglePlaceholders(true);

    // Update UI elements
    window.renderDashboard(result);
    window.renderRecommendations(result, profile.preference);
    
    // Draw simulator initial bars
    runSimulatorCalculation();

    // Navigate to Results page immediately
    navigateToPage("#page-results");

    // Send chat details
    window.renderAssistantMessage("terra", `### Carbon Footprint Calculated!
    
**Observation:** I have processed your baseline details. Your total estimated footprint is **${result.totalMonthlyKg} kg CO₂e/month**.
**Reason:** Your primary emission source is **${result.highestCategory}** (**${result.categories[result.highestCategory]} kg**).
**Recommended Action:** Head over to the **Actions** page to see your recommendations.
**Expected Impact:** Consistently committing to these steps will raise your Eco Score of **${result.ecoScore}/100**.
**Encouraging Line:** Let's work together to decrease your footprint!`);
  });
}

/**
 * Validate a specific form input field.
 */
function validateField(input) {
  const val = window.toFiniteNumber(input.value, Number.NaN);
  
  if (isNaN(val) || val < 0) {
    window.showValidationError(input.id, "Please enter a valid non-negative number.");
    return false;
  }

  window.showValidationError(input.id, null);
  return true;
}

/**
 * Set up demo profile values and perform calculation.
 */
function loadDemoProfile() {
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

  populateForm(demoProfile);
  
  // Submit programmatically
  const form = document.getElementById("assessment-form");
  if (form) {
    const event = new Event("submit", { cancelable: true });
    form.dispatchEvent(event);
  }
}

/**
 * Chat Companion Event Wiring (Handles full-page chat, launcher toggle, and popup chat cards).
 */
function bindAssistantEvents() {
  const fullForm = document.getElementById("full-chat-form");
  const fullInput = document.getElementById("full-chat-input");
  const popupForm = document.getElementById("popup-chat-form");
  const popupInput = document.getElementById("popup-chat-input");

  const launcherBtn = document.getElementById("chat-launcher-btn");
  const popupWindow = document.getElementById("floating-chat-window");
  const closeBtn = document.getElementById("chat-close-btn");

  if (launcherBtn && popupWindow) {
    launcherBtn.addEventListener("click", () => {
      popupWindow.classList.toggle("hidden");
    });
  }

  if (closeBtn && popupWindow) {
    closeBtn.addEventListener("click", () => {
      popupWindow.classList.add("hidden");
    });
  }

  // Full-page form submit handler
  if (fullForm && fullInput) {
    fullForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const text = fullInput.value.trim();
      if (!text) return;

      submitChatMessage(text);
      fullInput.value = "";
    });
  }

  // Floating popup form submit handler
  if (popupForm && popupInput) {
    popupForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const text = popupInput.value.trim();
      if (!text) return;

      submitChatMessage(text);
      popupInput.value = "";
    });
  }

  // Quick prompt buttons (both lists)
  const allQuickBtns = document.querySelectorAll(".quick-prompt-btn, .quick-prompt-btn-mini");
  allQuickBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      const query = btn.getAttribute("data-query");
      submitChatMessage(query);
    });
  });
}

/**
 * Process chat submissions, render user bubbles, delay and render assistant bubbles.
 */
function submitChatMessage(text) {
  window.renderAssistantMessage("user", text);

  setTimeout(() => {
    const reply = window.generateAssistantReply(text, currentProfile, currentResult);
    window.renderAssistantMessage("terra", reply);
  }, 400);
}

/**
 * Reset App Data.
 */
function bindResetEvents() {
  const resetBtn = document.getElementById("reset-data-btn");
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      if (confirm("Are you sure you want to clear your assessment data and weekly progress?")) {
        window.clearAllData();
        currentProfile = null;
        currentResult = null;
        window.currentActionIds = [];
        
        // Reset form inputs
        document.getElementById("assessment-form")?.reset();
        
        // Swaps placeholder active visibility
        togglePlaceholders(false);

        // Clear Chat histories
        const fullHistory = document.getElementById("full-chat-history");
        const popupHistory = document.getElementById("popup-chat-history");
        
        if (fullHistory) fullHistory.innerHTML = "";
        if (popupHistory) popupHistory.innerHTML = "";
        
        window.renderAssistantMessage("terra", window.assistantReplies.greetings[0]);
        
        // Reset Simulator
        resetSimulatorControls();

        // Update Tracker
        window.updateProgressTracker();

        // Navigate Home
        navigateToPage("#page-home");
      }
    });
  }
}

/**
 * What-if Simulator Events.
 */
function bindSimulatorEvents() {
  const elSlider = document.getElementById("sim-electricity");
  const commuteSelect = document.getElementById("sim-commute");
  const dietSelect = document.getElementById("sim-diet");
  const shoppingSelect = document.getElementById("sim-shopping");

  // Slider visual label updates on slider move
  if (elSlider) {
    elSlider.addEventListener("input", (e) => {
      const label = document.getElementById("sim-electricity-val");
      if (label) label.textContent = `${e.target.value}%`;
    });
  }

  // Calculate button click
  const calculateBtn = document.getElementById("sim-calculate-btn");
  if (calculateBtn) {
    calculateBtn.addEventListener("click", runSimulatorCalculation);
  }

  // Reset simulator button
  const simReset = document.getElementById("sim-reset-btn");
  if (simReset) {
    simReset.addEventListener("click", () => {
      resetSimulatorControls();
      runSimulatorCalculation();
    });
  }
}

/**
 * Reset simulator HTML inputs to initial states.
 */
function resetSimulatorControls() {
  const elSlider = document.getElementById("sim-electricity");
  const elLabel = document.getElementById("sim-electricity-val");
  const commute = document.getElementById("sim-commute");
  const diet = document.getElementById("sim-diet");
  const shopping = document.getElementById("sim-shopping");

  if (elSlider) elSlider.value = 0;
  if (elLabel) elLabel.textContent = "0%";
  if (commute) commute.value = 0;
  if (diet) diet.value = "current";
  if (shopping) shopping.value = 0;
}

/**
 * Recalculate What-If savings live (run exclusively on calculate triggers).
 */
function runSimulatorCalculation() {
  if (!currentResult) return;

  // Read Inputs
  const elReduction = window.toNonNegativeNumber(document.getElementById("sim-electricity")?.value);
  const commuteDaysReduction = window.toNonNegativeNumber(document.getElementById("sim-commute")?.value);
  const targetDiet = document.getElementById("sim-diet")?.value || "current";
  const shoppingReduction = window.toNonNegativeNumber(document.getElementById("sim-shopping")?.value);

  // 1. Electricity
  const baseElectricity = currentResult.categories.electricity || 0;
  const electricitySaved = baseElectricity * (elReduction / 100);

  // 2. Transport (reduce commutes out of 7 days)
  const baseTransport = currentResult.categories.transport || 0;
  const transportSaved = baseTransport * (commuteDaysReduction / 7);

  // 3. Diet
  const baseFood = currentResult.categories.food || 0;
  let dietSaved = 0;
  if (targetDiet !== "current") {
    const targetFoodFactor = window.emissionFactors.foodMonthly[targetDiet] || baseFood;
    if (targetFoodFactor < baseFood) {
      dietSaved = baseFood - targetFoodFactor;
    }
  }

  // 4. Shopping
  const baseShopping = currentResult.categories.shopping || 0;
  const shoppingSaved = baseShopping * (shoppingReduction / 100);

  // Total savings
  const totalMonthlySavings = Math.round(electricitySaved + transportSaved + dietSaved + shoppingSaved);
  const totalYearlySavings = totalMonthlySavings * 12;

  // Render values
  const monthlySavedVal = document.getElementById("sim-monthly-saved");
  const yearlySavedVal = document.getElementById("sim-yearly-saved");
  const newMonthlyVal = document.getElementById("sim-new-monthly-total");
  const newScoreVal = document.getElementById("sim-new-score");

  const newMonthlyTotal = Math.max(0, currentResult.totalMonthlyKg - totalMonthlySavings);
  const newYearlyTotal = newMonthlyTotal * 12;
  const newScore = window.calculateEcoScore(newYearlyTotal);

  if (monthlySavedVal) monthlySavedVal.textContent = window.formatKg(totalMonthlySavings);
  if (yearlySavedVal) yearlySavedVal.textContent = window.formatKg(totalYearlySavings);
  if (newMonthlyVal) newMonthlyVal.textContent = `${newMonthlyTotal} kg CO₂e`;
  
  if (newScoreVal) {
    newScoreVal.textContent = `${newScore} / 100`;
    newScoreVal.className = "sim-score-value";
    if (newScore >= 80) newScoreVal.classList.add("score-excellent");
    else if (newScore >= 60) newScoreVal.classList.add("score-good");
    else if (newScore >= 40) newScoreVal.classList.add("score-warning");
    else newScoreVal.classList.add("score-danger");
  }

  // Draw comparative SVG bars
  drawComparisonSVG(currentResult.totalMonthlyKg, newMonthlyTotal);
}

/**
 * Render comparative bar for What-If results.
 */
function drawComparisonSVG(baselineTotal, improvedTotal) {
  const container = document.getElementById("sim-comparative-chart");
  if (!container) return;

  const maxVal = Math.max(baselineTotal, improvedTotal, 1);
  const baseWidth = (baselineTotal / maxVal) * 100;
  const impWidth = (improvedTotal / maxVal) * 100;

  // Trusted internal template with numeric widths derived from calculated totals.
  container.innerHTML = `
    <div class="sim-chart-bar-row">
      <div class="sim-bar-label">Current:</div>
      <div class="sim-bar-track">
        <div class="sim-bar-fill base" style="width: ${baseWidth}%"></div>
      </div>
      <span class="sim-bar-value">${baselineTotal} kg</span>
    </div>
    <div class="sim-chart-bar-row">
      <div class="sim-bar-label">Simulated:</div>
      <div class="sim-bar-track">
        <div class="sim-bar-fill improved" style="width: ${impWidth}%"></div>
      </div>
      <span class="sim-bar-value">${improvedTotal} kg</span>
    </div>
  `;
}
