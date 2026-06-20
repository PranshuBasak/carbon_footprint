(function registerSimulator(app) {
  const { calculator, data, utils } = app;

  function calculateScenario(result, controls) {
    const electricitySaved = (result.categories.electricity || 0) * (utils.toNonNegativeNumber(controls.electricityReductionPercent) / 100);
    const transportSaved = (result.categories.transport || 0) * (utils.toNonNegativeNumber(controls.commuteDaysReduction) / 7);
    const shoppingSaved = (result.categories.shopping || 0) * (utils.toNonNegativeNumber(controls.shoppingReductionPercent) / 100);
    const dietSaved = calculateDietSavings(result.categories.food || 0, controls.targetDiet || "current");
    const monthlySavings = utils.roundKg(electricitySaved + transportSaved + dietSaved + shoppingSaved);
    const newMonthlyTotal = Math.max(0, result.totalMonthlyKg - monthlySavings);
    const newYearlyTotal = newMonthlyTotal * 12;

    return {
      monthlySavings,
      yearlySavings: monthlySavings * 12,
      newMonthlyTotal,
      newYearlyTotal,
      newScore: calculator.calculateEcoScore(newYearlyTotal)
    };
  }

  function calculateDietSavings(baseFood, targetDiet) {
    if (targetDiet === "current") return 0;
    const targetFoodFactor = data.emissionFactors.foodMonthly[targetDiet] || baseFood;
    return targetFoodFactor < baseFood ? baseFood - targetFoodFactor : 0;
  }

  function readControls() {
    return {
      electricityReductionPercent: document.getElementById("sim-electricity")?.value || 0,
      commuteDaysReduction: document.getElementById("sim-commute")?.value || 0,
      targetDiet: document.getElementById("sim-diet")?.value || "current",
      shoppingReductionPercent: document.getElementById("sim-shopping")?.value || 0
    };
  }

  function resetControls() {
    const electricity = document.getElementById("sim-electricity");
    const electricityLabel = document.getElementById("sim-electricity-val");
    const commute = document.getElementById("sim-commute");
    const diet = document.getElementById("sim-diet");
    const shopping = document.getElementById("sim-shopping");

    if (electricity) electricity.value = 0;
    if (electricityLabel) electricityLabel.textContent = "0%";
    if (commute) commute.value = 0;
    if (diet) diet.value = "current";
    if (shopping) shopping.value = 0;
  }

  function run(result) {
    if (!result) return;
    renderScenario(result, calculateScenario(result, readControls()));
  }

  function renderScenario(baseline, scenario) {
    setText("sim-monthly-saved", utils.formatKg(scenario.monthlySavings));
    setText("sim-yearly-saved", utils.formatKg(scenario.yearlySavings));
    setText("sim-new-monthly-total", `${utils.formatKg(scenario.newMonthlyTotal)} CO2e`);

    const newScore = document.getElementById("sim-new-score");
    if (newScore) {
      newScore.textContent = `${scenario.newScore} / 100`;
      newScore.className = "sim-score-value";
      if (scenario.newScore >= 80) newScore.classList.add("score-excellent");
      else if (scenario.newScore >= 60) newScore.classList.add("score-good");
      else if (scenario.newScore >= 40) newScore.classList.add("score-warning");
      else newScore.classList.add("score-danger");
    }

    drawComparisonChart(baseline.totalMonthlyKg, scenario.newMonthlyTotal);
  }

  function setText(id, text) {
    const element = document.getElementById(id);
    if (element) element.textContent = text;
  }

  function drawComparisonChart(baselineTotal, improvedTotal) {
    const container = document.getElementById("sim-comparative-chart");
    if (!container) return;

    const maxVal = Math.max(baselineTotal, improvedTotal, 1);
    const rows = [
      { label: "Current:", value: baselineTotal, className: "base" },
      { label: "Simulated:", value: improvedTotal, className: "improved" }
    ];

    container.replaceChildren(...rows.map((row) => {
      const wrapper = utils.createElement("div", { className: "sim-chart-bar-row" });
      const label = utils.createElement("div", { className: "sim-bar-label", text: row.label });
      const track = utils.createElement("div", { className: "sim-bar-track" });
      const fill = utils.createElement("div", { className: `sim-bar-fill ${row.className}` });
      const value = utils.createElement("span", { className: "sim-bar-value", text: utils.formatKg(row.value) });

      fill.style.width = `${(row.value / maxVal) * 100}%`;
      track.append(fill);
      wrapper.append(label, track, value);
      return wrapper;
    }));
  }

  app.simulator = {
    calculateScenario,
    readControls,
    resetControls,
    run,
    renderScenario
  };
})(window.CarbonCompanion);
