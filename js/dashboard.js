(function registerDashboard(app) {
  const { ui, utils } = app;

  function setVisible(placeholderId, actualId, hasData) {
    document.getElementById(placeholderId)?.classList.toggle("hidden", hasData);
    document.getElementById(actualId)?.classList.toggle("hidden", !hasData);
  }

  function renderEcoScore(score) {
    const scoreEl = document.getElementById("eco-score-number");
    const labelEl = document.getElementById("eco-score-label");
    const descEl = document.getElementById("eco-score-desc");
    const ringEl = document.getElementById("eco-score-ring");
    if (!scoreEl || !labelEl || !descEl || !ringEl) return;

    const scoreBands = [
      { min: 80, label: "Excellent", desc: "Terrific job! Your lifestyle has a low environmental impact. Keep inspiring others.", color: "var(--color-primary)" },
      { min: 60, label: "Good", desc: "You're doing well! Small targeted shifts will boost your score further.", color: "var(--color-secondary)" },
      { min: 40, label: "Needs Attention", desc: "Your carbon output is moderate. Commutes or energy use are likely raising your profile.", color: "var(--color-warning)" },
      { min: 0, label: "High Impact Lifestyle", desc: "Your carbon profile is higher than average. Terra can help you find simple reductions.", color: "var(--color-danger)" }
    ];
    const band = scoreBands.find((item) => score >= item.min);
    const circumference = 440;

    scoreEl.textContent = score;
    labelEl.textContent = band.label;
    labelEl.style.color = band.color;
    descEl.textContent = band.desc;
    ringEl.style.stroke = band.color;
    ringEl.style.strokeDasharray = `${circumference} ${circumference}`;
    ringEl.style.strokeDashoffset = circumference - (score / 100) * circumference;
  }

  function renderCategoryBars(result) {
    const container = document.getElementById("category-bars-container");
    if (!container) return;
    container.replaceChildren();

    const maxVal = Math.max(...Object.values(result.categories), 1);
    Object.entries(result.categories).forEach(([name, value]) => {
      const row = utils.createElement("div", { className: "bar-row" });
      const label = utils.createElement("div", { className: "bar-label-wrap" });
      const track = utils.createElement("div", {
        className: "bar-track",
        attributes: { role: "progressbar", "aria-valuenow": value, "aria-valuemin": 0, "aria-valuemax": maxVal }
      });
      const fill = utils.createElement("div", { className: "bar-fill" });
      const amount = utils.createElement("strong", { className: "bar-value" });

      label.append(ui.createCategoryIcon(name), utils.createElement("span", { text: utils.formatCategoryName(name) }));
      fill.style.width = `${(value / maxVal) * 100}%`;
      fill.classList.toggle("bar-highest", name === result.highestCategory);
      amount.textContent = `${value} kg (${utils.calculatePercent(value, result.totalMonthlyKg)}%)`;
      track.append(fill);
      row.append(label, track, amount);
      container.append(row);
    });
  }

  function renderDashboard(result) {
    setVisible("results-placeholder", "results-dashboard-actual", true);

    document.getElementById("total-monthly-value").textContent = utils.formatKg(result.totalMonthlyKg);
    document.getElementById("total-yearly-value").textContent = utils.formatKg(result.totalYearlyKg);

    const contributorEl = document.getElementById("biggest-contributor-name");
    contributorEl.textContent = utils.formatCategoryName(result.highestCategory).toUpperCase();
    contributorEl.className = `highlight-category ${result.highestCategory}`;

    renderEcoScore(result.ecoScore);
    renderCategoryBars(result);
  }

  function showValidationError(fieldId, errorMessage) {
    const field = document.getElementById(fieldId);
    if (!field) return;

    let errorEl = field.parentNode.querySelector(".error-message");
    if (!errorEl && errorMessage) {
      errorEl = utils.createElement("div", { className: "error-message" });
      field.parentNode.append(errorEl);
    }

    if (errorMessage) {
      errorEl.textContent = errorMessage;
      field.classList.add("input-error");
    } else {
      errorEl?.remove();
      field.classList.remove("input-error");
    }
  }

  ui.setVisible = setVisible;
  ui.renderDashboard = renderDashboard;
  ui.renderEcoScore = renderEcoScore;
  ui.renderCategoryBars = renderCategoryBars;
  ui.showValidationError = showValidationError;
})(window.CarbonCompanion);
