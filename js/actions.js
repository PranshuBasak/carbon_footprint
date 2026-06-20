(function registerActions(app) {
  const { data, storage, ui, utils } = app;

  function getRecommendedActions(result, preferences) {
    const highest = result.highestCategory;
    return data.actionLibrary
      .map((action) => ({ ...action, priority: action.category === highest ? 1 : 2 }))
      .sort((a, b) => {
        if (a.priority !== b.priority) return a.priority - b.priority;

        const budgetA = preferences?.budget === "low" && a.cost === "free";
        const budgetB = preferences?.budget === "low" && b.cost === "free";
        if (budgetA !== budgetB) return budgetA ? -1 : 1;

        const effortA = preferences?.effort === "easy" && a.difficulty === "easy";
        const effortB = preferences?.effort === "easy" && b.difficulty === "easy";
        if (effortA !== effortB) return effortA ? -1 : 1;

        return b.estimatedSavingKgMonthly - a.estimatedSavingKgMonthly;
      })
      .slice(0, 3);
  }

  function renderRecommendations(result, preferences) {
    ui.setVisible("actions-placeholder", "actions-actual", true);

    const container = document.getElementById("action-cards-container");
    if (!container) return;
    container.replaceChildren();

    const recommendations = getRecommendedActions(result, preferences);
    const completedIds = storage.loadCompletedActions();
    ui.currentActionIds = recommendations.map((action) => action.id);

    recommendations.forEach((action) => {
      const card = buildActionCard(action, completedIds.includes(action.id));
      container.append(card);
    });

    updateProgressTracker();
  }

  function buildActionCard(action, isCompleted) {
    const card = utils.createElement("div", { className: `action-card ${action.category}` });
    const header = utils.createElement("div", { className: "action-card-header" });
    const category = utils.createElement("span", { className: "action-category" });
    const badges = utils.createElement("div", { className: "action-badges" });
    const title = utils.createElement("h3", { className: "action-title", text: action.title });
    const description = utils.createElement("p", { className: "action-description", text: action.explanation });
    const footer = utils.createElement("div", { className: "action-footer" });
    const saving = utils.createElement("span", { className: "action-saving", text: `-${action.estimatedSavingKgMonthly} kg CO2e/mo` });
    const checkboxLabel = utils.createElement("label", { className: "checkbox-container" });
    const checkbox = utils.createElement("input", {
      className: "action-checkbox",
      attributes: { type: "checkbox", "data-id": action.id }
    });

    card.classList.toggle("completed", isCompleted);
    category.append(ui.createCategoryIcon(action.category), document.createTextNode(` ${action.category}`));
    badges.append(
      utils.createElement("span", { className: `badge diff-${action.difficulty}`, text: action.difficulty }),
      utils.createElement("span", { className: `badge cost-${action.cost}`, text: action.cost === "free" ? "Free" : "Low Cost" })
    );
    checkbox.checked = isCompleted;
    checkbox.addEventListener("change", (event) => {
      toggleActionCompletion(action.id, event.target.checked);
    });
    checkboxLabel.append(checkbox, utils.createElement("span", { className: "checkmark" }), document.createTextNode(" Commit"));
    header.append(category, badges);
    footer.append(saving, checkboxLabel);
    card.append(header, title, description, footer);
    return card;
  }

  function toggleActionCompletion(actionId, isChecked) {
    const completed = storage.loadCompletedActions();
    const nextCompleted = isChecked
      ? Array.from(new Set([...completed, actionId]))
      : completed.filter((id) => id !== actionId);

    storage.saveCompletedActions(nextCompleted);
    document.querySelectorAll(`.action-checkbox[data-id="${actionId}"]`).forEach((checkbox) => {
      checkbox.checked = isChecked;
      checkbox.closest(".action-card")?.classList.toggle("completed", isChecked);
    });
    updateProgressTracker();
  }

  function updateProgressTracker() {
    const percentageText = document.getElementById("tracker-progress-percentage");
    const progressBarFill = document.getElementById("tracker-progress-fill");
    const trackerStatusText = document.getElementById("tracker-status-text");
    if (!percentageText || !progressBarFill || !trackerStatusText) return;

    const currentIds = ui.currentActionIds || [];
    if (currentIds.length === 0) {
      percentageText.textContent = "0%";
      progressBarFill.style.width = "0%";
      trackerStatusText.textContent = "Complete your assessment to unlock suggestions!";
      return;
    }

    const completed = storage.loadCompletedActions();
    const completedCount = currentIds.filter((id) => completed.includes(id)).length;
    const percentage = Math.round((completedCount / currentIds.length) * 100);

    percentageText.textContent = `${percentage}%`;
    progressBarFill.style.width = `${percentage}%`;
    trackerStatusText.textContent = percentage === 100
      ? "Great work! You've committed to all weekly actions."
      : percentage > 0
        ? `You've committed to ${completedCount} of ${currentIds.length} actions this week. Keep going!`
        : "Commit to actions below to start tracking your carbon reduction progress.";
  }

  ui.getRecommendedActions = getRecommendedActions;
  ui.renderRecommendations = renderRecommendations;
  ui.updateProgressTracker = updateProgressTracker;
})(window.CarbonCompanion);
