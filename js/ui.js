// Inline SVG Icon dictionary
window.categoryIcons = {
  electricity: `<svg class="category-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
    <polyline points="9 22 9 12 15 12 15 22"></polyline>
    <path d="M13 10L11 13H14L12 17" stroke="var(--color-warning)" stroke-width="2.5"></path>
  </svg>`,
  transport: `<svg class="category-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <rect x="1" y="3" width="15" height="13" rx="2" ry="2"></rect>
    <polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon>
    <circle cx="5.5" cy="18.5" r="2.5"></circle>
    <circle cx="18.5" cy="18.5" r="2.5"></circle>
  </svg>`,
  food: `<svg class="category-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="9"></circle>
    <path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" fill="var(--color-primary)" opacity="0.3"></path>
    <path d="M12 2v20M2 12h20M12 12L16 8"></path>
  </svg>`,
  waste: `<svg class="category-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <polyline points="3 6 5 6 21 6"></polyline>
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
    <line x1="10" y1="11" x2="10" y2="17"></line>
    <line x1="14" y1="11" x2="14" y2="17"></line>
  </svg>`,
  shopping: `<svg class="category-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
    <line x1="3" y1="6" x2="21" y2="6"></line>
    <path d="M16 10a4 4 0 0 1-8 0"></path>
  </svg>`,
  flights: `<svg class="category-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
    <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
    <line x1="12" y1="22.08" x2="12" y2="12"></line>
  </svg>`
};

/**
 * Update the Eco Score Ring meter.
 */
window.renderEcoScore = function(score) {
  const scoreEl = document.getElementById("eco-score-number");
  const labelEl = document.getElementById("eco-score-label");
  const descEl = document.getElementById("eco-score-desc");
  const ringEl = document.getElementById("eco-score-ring");

  if (!scoreEl || !labelEl || !descEl || !ringEl) return;

  scoreEl.textContent = score;

  const circumference = 440;
  const offset = circumference - (score / 100) * circumference;
  ringEl.style.strokeDasharray = `${circumference} ${circumference}`;
  ringEl.style.strokeDashoffset = offset;

  let label = "Good";
  let desc = "Your footprint is in a reasonable range, but some areas can be optimized.";
  let colorVar = "var(--color-secondary)";

  if (score >= 80) {
    label = "Excellent";
    desc = "Terrific job! Your lifestyle has a low environmental impact. Keep inspiring others.";
    colorVar = "var(--color-primary)";
  } else if (score >= 60) {
    label = "Good";
    desc = "You're doing well! Standard efficiency holds. Small targeted shifts will boost your score further.";
    colorVar = "var(--color-secondary)";
  } else if (score >= 40) {
    label = "Needs Attention";
    desc = "Your carbon output is moderate. Commutes or energy use are likely raising your profile.";
    colorVar = "var(--color-warning)";
  } else {
    label = "High Impact Lifestyle";
    desc = "Your carbon profile is higher than average. Terra can help you find simple reductions.";
    colorVar = "var(--color-danger)";
  }

  labelEl.textContent = label;
  labelEl.style.color = colorVar;
  descEl.textContent = desc;
  ringEl.style.stroke = colorVar;
};

/**
 * Render category bars.
 */
window.renderCategoryBars = function(result) {
  const container = document.getElementById("category-bars-container");
  if (!container) return;

  container.innerHTML = "";

  const categories = result.categories;
  const total = result.totalMonthlyKg;
  const maxVal = Math.max(...Object.values(categories), 1);

  Object.entries(categories).forEach(([name, val]) => {
    const barRow = document.createElement("div");
    barRow.className = "bar-row";

    const labelWrap = document.createElement("div");
    labelWrap.className = "bar-label-wrap";
    
    const iconSvg = window.categoryIcons[name] || "";
    const cleanName = window.formatCategoryName(name);
    // Trusted inline SVG comes from the local categoryIcons dictionary.
    labelWrap.innerHTML = `${iconSvg} <span>${cleanName}</span>`;

    const track = document.createElement("div");
    track.className = "bar-track";
    track.setAttribute("role", "progressbar");
    track.setAttribute("aria-valuenow", val);
    track.setAttribute("aria-valuemin", "0");
    track.setAttribute("aria-valuemax", maxVal);

    const fillWidth = (val / maxVal) * 100;
    const fill = document.createElement("div");
    fill.className = "bar-fill";
    fill.style.width = `${fillWidth}%`;
    
    if (name === result.highestCategory) {
      fill.classList.add("bar-highest");
    }

    track.appendChild(fill);

    const percentText = total > 0 ? ` (${window.calculatePercent(val, total)}%)` : "";
    const valueText = document.createElement("strong");
    valueText.className = "bar-value";
    valueText.textContent = `${val} kg${percentText}`;

    barRow.appendChild(labelWrap);
    barRow.appendChild(track);
    barRow.appendChild(valueText);

    container.appendChild(barRow);
  });
};

/**
 * Update the dashboard text and insights.
 */
window.renderDashboard = function(result) {
  const placeholder = document.getElementById("results-placeholder");
  const actual = document.getElementById("results-dashboard-actual");

  if (placeholder) placeholder.classList.add("hidden");
  if (actual) actual.classList.remove("hidden");

  // Update totals
  const monthlyEl = document.getElementById("total-monthly-value");
  const yearlyEl = document.getElementById("total-yearly-value");
  const contributorEl = document.getElementById("biggest-contributor-name");

  if (monthlyEl) monthlyEl.textContent = window.formatKg(result.totalMonthlyKg);
  if (yearlyEl) yearlyEl.textContent = window.formatKg(result.totalYearlyKg);
  if (contributorEl) {
    contributorEl.textContent = window.formatCategoryName(result.highestCategory).toUpperCase();
    contributorEl.className = "highlight-category " + result.highestCategory;
  }

  // Update Eco Score
  window.renderEcoScore(result.ecoScore);

  // Render bars
  window.renderCategoryBars(result);
};

/**
 * Filter and sort actions based on current result and preferences.
 */
window.getRecommendedActions = function(result, preferences) {
  const highest = result.highestCategory;

  const actions = window.actionLibrary.map(action => {
    let priority = 2;
    if (action.category === highest) {
      priority = 1;
    }
    return { ...action, priority };
  });

  actions.sort((a, b) => {
    if (a.priority !== b.priority) {
      return a.priority - b.priority;
    }
    if (preferences) {
      const budgetMatchA = (preferences.budget === "low" && a.cost === "free");
      const budgetMatchB = (preferences.budget === "low" && b.cost === "free");
      if (budgetMatchA && !budgetMatchB) return -1;
      if (!budgetMatchA && budgetMatchB) return 1;

      const effortMatchA = (preferences.effort === "easy" && a.difficulty === "easy");
      const effortMatchB = (preferences.effort === "easy" && b.difficulty === "easy");
      if (effortMatchA && !effortMatchB) return -1;
      if (!effortMatchA && effortMatchB) return 1;
    }
    return b.estimatedSavingKgMonthly - a.estimatedSavingKgMonthly;
  });

  return actions.slice(0, 3);
};

/**
 * Render Action Plan cards and checkboxes.
 */
window.renderRecommendations = function(result, preferences) {
  const placeholder = document.getElementById("actions-placeholder");
  const actual = document.getElementById("actions-actual");

  if (placeholder) placeholder.classList.add("hidden");
  if (actual) actual.classList.remove("hidden");

  const listContainer = document.getElementById("action-cards-container");
  if (!listContainer) return;

  listContainer.innerHTML = "";

  const recommendations = window.getRecommendedActions(result, preferences);
  const completedIds = window.loadCompletedActions();

  window.currentActionIds = recommendations.map(r => r.id);

  recommendations.forEach(action => {
    const isCompleted = completedIds.includes(action.id);

    const card = document.createElement("div");
    card.className = `action-card ${action.category}`;
    if (isCompleted) card.classList.add("completed");

    const iconSvg = window.categoryIcons[action.category] || "";

    // Trusted template composed from the local action library and inline SVG dictionary.
    card.innerHTML = `
      <div class="action-card-header">
        <span class="action-category">${iconSvg} ${action.category}</span>
        <div class="action-badges">
          <span class="badge diff-${action.difficulty}">${action.difficulty}</span>
          <span class="badge cost-${action.cost}">${action.cost === "free" ? "Free" : "Low Cost"}</span>
        </div>
      </div>
      <h3 class="action-title">${window.escapeHtml(action.title)}</h3>
      <p class="action-description">${window.escapeHtml(action.explanation)}</p>
      <div class="action-footer">
        <span class="action-saving">-${action.estimatedSavingKgMonthly} kg CO₂e/mo</span>
        <label class="checkbox-container">
          <input type="checkbox" class="action-checkbox" data-id="${action.id}" ${isCompleted ? "checked" : ""}>
          <span class="checkmark"></span>
          Commit
        </label>
      </div>
    `;

    const checkbox = card.querySelector(".action-checkbox");
    checkbox.addEventListener("change", (e) => {
      toggleActionCompletion(action.id, e.target.checked);
    });

    listContainer.appendChild(card);
  });

  window.updateProgressTracker();
};

/**
 * Toggle completed state for an action.
 */
function toggleActionCompletion(actionId, isChecked) {
  let completed = window.loadCompletedActions();

  if (isChecked) {
    if (!completed.includes(actionId)) {
      completed.push(actionId);
    }
  } else {
    completed = completed.filter(id => id !== actionId);
  }

  window.saveCompletedActions(completed);
  
  const checkboxes = document.querySelectorAll(`.action-checkbox[data-id="${actionId}"]`);
  checkboxes.forEach(cb => {
    cb.checked = isChecked;
    const card = cb.closest(".action-card");
    if (card) {
      if (isChecked) card.classList.add("completed");
      else card.classList.remove("completed");
    }
  });

  window.updateProgressTracker();
}

/**
 * Update the weekly progress percentage and progress bar.
 */
window.updateProgressTracker = function() {
  const percentageText = document.getElementById("tracker-progress-percentage");
  const progressBarFill = document.getElementById("tracker-progress-fill");
  const trackerStatusText = document.getElementById("tracker-status-text");

  if (!percentageText || !progressBarFill || !trackerStatusText) return;

  const completed = window.loadCompletedActions();
  const currentIds = window.currentActionIds || [];

  if (currentIds.length === 0) {
    percentageText.textContent = "0%";
    progressBarFill.style.width = "0%";
    trackerStatusText.textContent = "Complete your assessment to unlock suggestions!";
    return;
  }

  const completedCount = currentIds.filter(id => completed.includes(id)).length;
  const totalCount = currentIds.length;
  const percentage = Math.round((completedCount / totalCount) * 100);

  percentageText.textContent = `${percentage}%`;
  progressBarFill.style.width = `${percentage}%`;

  if (percentage === 100) {
    trackerStatusText.textContent = "Awesome job! You've committed to all weekly actions! 🌟";
  } else if (percentage > 0) {
    trackerStatusText.textContent = `You've committed to ${completedCount} of ${totalCount} actions this week. Keep going!`;
  } else {
    trackerStatusText.textContent = "Commit to actions below to start tracking your carbon reduction progress.";
  }
};

/**
 * Render a message bubble in the AI Chat.
 */
window.renderAssistantMessage = function(sender, text) {
  const fullHistory = document.getElementById("full-chat-history");
  const popupHistory = document.getElementById("popup-chat-history");

  let cleanText = window.escapeHtml(text);

  cleanText = cleanText.replace(/^### (.*$)/gim, '<h4 class="chat-header-styled">$1</h4>');

  cleanText = cleanText.replace(/^\*\*Observation:\*\*/gim, '<span class="label-bold obs">Observation:</span>');
  cleanText = cleanText.replace(/^\*\*Reason:\*\*/gim, '<span class="label-bold rsn">Reason:</span>');
  cleanText = cleanText.replace(/^\*\*Recommended Action:\*\*/gim, '<span class="label-bold act">Action:</span>');
  cleanText = cleanText.replace(/^\*\*Expected Impact:\*\*/gim, '<span class="label-bold imp">Impact:</span>');
  cleanText = cleanText.replace(/^\*\*Encouraging Line:\*\*/gim, '<span class="label-bold enc">Terra:</span>');

  cleanText = cleanText.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  cleanText = cleanText.replace(/\*(.*?)\*/g, '<em>$1</em>');
  cleanText = cleanText.replace(/^\s*-\s*(.*)/gim, '<li>$1</li>');

  if (cleanText.includes("<li>")) {
    const lines = cleanText.split("\n");
    let inList = false;
    let formattedLines = [];

    for (let line of lines) {
      if (line.trim().startsWith("<li>")) {
        if (!inList) {
          formattedLines.push("<ul>");
          inList = true;
        }
        formattedLines.push(line);
      } else {
        if (inList) {
          formattedLines.push("</ul>");
          inList = false;
        }
        formattedLines.push(line);
      }
    }
    if (inList) {
      formattedLines.push("</ul>");
    }
    cleanText = formattedLines.join("\n");
  }

  cleanText = cleanText.split("\n\n").map(p => {
    const trimmed = p.trim();
    if (!trimmed) return "";
    if (trimmed.startsWith("<h4") || trimmed.startsWith("<ul") || trimmed.startsWith("<ul>") || trimmed.startsWith("<li>")) {
      return trimmed;
    }
    return `<p>${trimmed.replace(/\n/g, "<br>")}</p>`;
  }).join("");

  if (fullHistory) {
    appendChatBubble(fullHistory, sender, cleanText);
  }
  if (popupHistory) {
    appendChatBubble(popupHistory, sender, cleanText);
  }
};

/**
 * Append bubble element to target history wrapper.
 */
function appendChatBubble(container, sender, htmlText) {
  const msgDiv = document.createElement("div");
  msgDiv.className = `chat-message ${sender === "user" ? "user-message" : "terra-message"}`;

  let avatarHTML = "";
  if (sender === "terra") {
    avatarHTML = `<div class="chat-avatar">
      <svg width="28" height="28" viewBox="0 0 96 96" fill="none" aria-hidden="true">
        <circle cx="48" cy="48" r="42" fill="#EAFBF0"/>
        <rect x="24" y="30" width="48" height="38" rx="18" fill="#FFFFFF" stroke="#1F8F4D" stroke-width="3"/>
        <circle cx="39" cy="48" r="4" fill="#1F2933"/>
        <circle cx="57" cy="48" r="4" fill="#1F2933"/>
        <path d="M39 58C44 62 52 62 57 58" fill="none" stroke="#1F2933" stroke-width="3" stroke-linecap="round"/>
        <path d="M58 18C68 15 75 21 73 31C63 32 57 27 58 18Z" fill="#1F8F4D"/>
      </svg>
    </div>`;
  } else {
    avatarHTML = `<div class="chat-avatar user">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
        <circle cx="12" cy="7" r="4"></circle>
      </svg>
    </div>`;
  }

  // Trusted avatar markup is static; message HTML was escaped before lightweight formatting.
  msgDiv.innerHTML = `
    ${sender === "terra" ? avatarHTML : ""}
    <div class="message-bubble">
      ${htmlText}
    </div>
    ${sender === "user" ? avatarHTML : ""}
  `;

  container.appendChild(msgDiv);
  
  setTimeout(() => {
    container.scrollTop = container.scrollHeight;
  }, 50);
}

/**
 * Handle form field validation display.
 */
window.showValidationError = function(fieldId, errorMessage) {
  const field = document.getElementById(fieldId);
  if (!field) return;

  let errDiv = field.parentNode.querySelector(".error-message");
  if (!errDiv && errorMessage) {
    errDiv = document.createElement("div");
    errDiv.className = "error-message";
    errDiv.style.color = "var(--color-danger)";
    errDiv.style.fontSize = "13px";
    errDiv.style.marginTop = "4px";
    field.parentNode.appendChild(errDiv);
  }

  if (errorMessage) {
    errDiv.textContent = errorMessage;
    field.classList.add("input-error");
  } else if (errDiv) {
    errDiv.remove();
    field.classList.remove("input-error");
  }
};
