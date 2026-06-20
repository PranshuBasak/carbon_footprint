(function registerApp(app) {
  const { assistant, calculator, data, simulator, storage, ui, utils } = app;
  let currentProfile = null;
  let currentResult = null;

  function initApp() {
    initRouter();
    bindFormEvents();
    bindAssistantEvents();
    bindSimulatorEvents();
    bindResetEvents();
    loadSavedState();
  }

  function initRouter() {
    document.querySelectorAll(".nav-link").forEach((link) => {
      link.addEventListener("click", (event) => {
        const targetId = link.getAttribute("href");
        if (targetId?.startsWith("#page-")) {
          event.preventDefault();
          navigateToPage(targetId);
        }
      });
    });

    document.getElementById("hero-start-cta")?.addEventListener("click", () => navigateToPage("#page-assess"));
    document.getElementById("hero-demo-cta")?.addEventListener("click", loadDemoProfile);
    document.querySelectorAll(".go-to-assess-btn").forEach((button) => {
      button.addEventListener("click", () => navigateToPage("#page-assess"));
    });

    navigateToPage(resolveInitialPage());
  }

  function resolveInitialPage() {
    const initialHash = window.location.hash;
    if (!initialHash?.startsWith("#page-")) return "#page-home";
    try {
      return document.querySelector(initialHash) ? initialHash : "#page-home";
    } catch (error) {
      console.error("Failed to parse initial hash selector:", error);
      return "#page-home";
    }
  }

  function navigateToPage(pageId) {
    document.querySelectorAll(".page-container").forEach((page) => {
      page.classList.toggle("hidden", `#${page.id}` !== pageId);
    });
    document.querySelectorAll(".nav-link").forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === pageId);
    });
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function loadSavedState() {
    currentProfile = storage.loadProfile();
    currentResult = storage.loadResult();

    togglePlaceholders(currentResult !== null);
    if (currentProfile && currentResult) {
      populateForm(currentProfile);
      ui.renderDashboard(currentResult);
      ui.renderRecommendations(currentResult, currentProfile.preference);
      simulator.run(currentResult);
    }

    const greetings = data.assistantReplies.greetings;
    ui.renderAssistantMessage("terra", greetings[Math.floor(Math.random() * greetings.length)]);
  }

  function togglePlaceholders(hasData) {
    [
      ["results-placeholder", "results-dashboard-actual"],
      ["simulator-placeholder", "simulator-actual"],
      ["actions-placeholder", "actions-actual"]
    ].forEach(([placeholderId, actualId]) => ui.setVisible(placeholderId, actualId, hasData));
  }

  function populateForm(profile) {
    [
      "householdSize",
      "country",
      "electricityKwh",
      "commuteMode",
      "weeklyCommuteKm",
      "dietType",
      "flightsPerYear",
      "recyclingHabit",
      "shoppingFrequency"
    ].forEach((field) => {
      const input = document.getElementById(field);
      if (input) input.value = profile[field];
    });

    if (profile.preference) {
      document.getElementById("prefBudget").value = profile.preference.budget;
      document.getElementById("prefEffort").value = profile.preference.effort;
    }
  }

  function bindFormEvents() {
    const form = document.getElementById("assessment-form");
    if (!form) return;

    const numericFields = ["householdSize", "electricityKwh", "weeklyCommuteKm", "flightsPerYear"];
    numericFields.forEach((id) => {
      document.getElementById(id)?.addEventListener("blur", (event) => validateField(event.target));
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!numericFields.every((id) => validateField(document.getElementById(id)))) return;

      currentProfile = readProfileFromForm();
      currentResult = calculator.calculateTotalFootprint(currentProfile);
      storage.saveProfile(currentProfile);
      storage.saveResult(currentResult);

      togglePlaceholders(true);
      ui.renderDashboard(currentResult);
      ui.renderRecommendations(currentResult, currentProfile.preference);
      simulator.run(currentResult);
      navigateToPage("#page-results");
      announceCalculation(currentResult);
    });
  }

  function readProfileFromForm() {
    return {
      householdSize: utils.toPositiveInteger(document.getElementById("householdSize").value),
      country: document.getElementById("country").value,
      electricityKwh: utils.toNonNegativeNumber(document.getElementById("electricityKwh").value),
      commuteMode: document.getElementById("commuteMode").value,
      weeklyCommuteKm: utils.toNonNegativeNumber(document.getElementById("weeklyCommuteKm").value),
      dietType: document.getElementById("dietType").value,
      flightsPerYear: utils.toNonNegativeNumber(document.getElementById("flightsPerYear").value),
      recyclingHabit: document.getElementById("recyclingHabit").value,
      shoppingFrequency: document.getElementById("shoppingFrequency").value,
      preference: {
        budget: document.getElementById("prefBudget").value || "low",
        effort: document.getElementById("prefEffort").value || "easy"
      }
    };
  }

  function validateField(input) {
    const value = utils.toFiniteNumber(input?.value, Number.NaN);
    const isValid = !Number.isNaN(value) && value >= 0;
    ui.showValidationError(input?.id, isValid ? null : "Please enter a valid non-negative number.");
    return isValid;
  }

  function announceCalculation(result) {
    ui.renderAssistantMessage("terra", `### Carbon Footprint Calculated!

**Observation:** I have processed your baseline details. Your total estimated footprint is **${result.totalMonthlyKg} kg CO2e/month**.
**Reason:** Your primary emission source is **${result.highestCategory}** (**${result.categories[result.highestCategory]} kg**).
**Recommended Action:** Head over to the **Actions** page to see your recommendations.
**Expected Impact:** Consistently committing to these steps will raise your Eco Score of **${result.ecoScore}/100**.
**Encouraging Line:** Let's work together to decrease your footprint!`);
  }

  function loadDemoProfile() {
    populateForm({
      householdSize: 4,
      country: "India",
      electricityKwh: 180,
      commuteMode: "bike",
      weeklyCommuteKm: 80,
      dietType: "vegetarian",
      flightsPerYear: 1,
      recyclingHabit: "medium",
      shoppingFrequency: "medium",
      preference: { budget: "low", effort: "easy" }
    });
    document.getElementById("assessment-form")?.dispatchEvent(new Event("submit", { cancelable: true }));
  }

  function bindAssistantEvents() {
    bindChatForm("full-chat-form", "full-chat-input");
    bindChatForm("popup-chat-form", "popup-chat-input");

    document.getElementById("chat-launcher-btn")?.addEventListener("click", () => {
      document.getElementById("floating-chat-window")?.classList.toggle("hidden");
    });
    document.getElementById("chat-close-btn")?.addEventListener("click", () => {
      document.getElementById("floating-chat-window")?.classList.add("hidden");
    });
    document.querySelectorAll(".quick-prompt-btn, .quick-prompt-btn-mini").forEach((button) => {
      button.addEventListener("click", () => submitChatMessage(button.getAttribute("data-query")));
    });
  }

  function bindChatForm(formId, inputId) {
    const form = document.getElementById(formId);
    const input = document.getElementById(inputId);
    if (!form || !input) return;
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const text = input.value.trim();
      if (!text) return;
      submitChatMessage(text);
      input.value = "";
    });
  }

  function submitChatMessage(text) {
    ui.renderAssistantMessage("user", text);
    setTimeout(() => {
      ui.renderAssistantMessage("terra", assistant.generateAssistantReply(text, currentProfile, currentResult));
    }, 400);
  }

  function bindResetEvents() {
    document.getElementById("reset-data-btn")?.addEventListener("click", () => {
      if (!confirm("Are you sure you want to clear your assessment data and weekly progress?")) return;

      storage.clearAllData();
      currentProfile = null;
      currentResult = null;
      ui.currentActionIds = [];
      document.getElementById("assessment-form")?.reset();
      togglePlaceholders(false);
      ui.clearChatHistories();
      ui.renderAssistantMessage("terra", data.assistantReplies.greetings[0]);
      simulator.resetControls();
      ui.updateProgressTracker();
      navigateToPage("#page-home");
    });
  }

  function bindSimulatorEvents() {
    document.getElementById("sim-electricity")?.addEventListener("input", (event) => {
      document.getElementById("sim-electricity-val").textContent = `${event.target.value}%`;
    });
    document.getElementById("sim-calculate-btn")?.addEventListener("click", () => simulator.run(currentResult));
    document.getElementById("sim-reset-btn")?.addEventListener("click", () => {
      simulator.resetControls();
      simulator.run(currentResult);
    });
  }

  app.app = {
    initApp,
    navigateToPage
  };

  if (document.readyState === "complete" || document.readyState === "interactive") initApp();
  else document.addEventListener("DOMContentLoaded", initApp);
})(window.CarbonCompanion);
