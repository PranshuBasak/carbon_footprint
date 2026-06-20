(function registerAssistant(app) {
  const { data, utils } = app;

  function detectIntent(message) {
    const text = String(message || "").toLowerCase().trim();

    if (text.includes("why") || text.includes("high") || text.includes("explain") || text.includes("reason")) return "explain";
    if (text.includes("free") || text.includes("cheap") || text.includes("budget") || text.includes("cost")) return "low_cost";
    if (text.includes("week") || text.includes("7 day") || text.includes("plan")) return "weekly_plan";
    if (text.includes("transport") || text.includes("car") || text.includes("bike") || text.includes("travel") || text.includes("commute") || text.includes("drive")) return "transport";
    if (text.includes("electricity") || text.includes("energy") || text.includes("ac") || text.includes("heater") || text.includes("light") || text.includes("power")) return "electricity";
    if (text.includes("food") || text.includes("diet") || text.includes("meat") || text.includes("vegan") || text.includes("vegetarian") || text.includes("eat")) return "food";
    if (text.includes("waste") || text.includes("recycle") || text.includes("trash") || text.includes("garbage") || text.includes("bin")) return "waste";
    if (text.includes("shopping") || text.includes("buy") || text.includes("purchase") || text.includes("clothes") || text.includes("order")) return "shopping";
    if (text.includes("flight") || text.includes("fly") || text.includes("plane") || text.includes("aviation")) return "flights";
    if (text.includes("reduce") || text.includes("first") || text.includes("start") || text.includes("biggest") || text.includes("highest")) return "reduce_highest";
    if (text.includes("hard") || text.includes("strug") || text.includes("difficult") || text.includes("discourage") || text.includes("give up") || text.includes("motivat")) return "motivation";

    return "general";
  }

  function generateAssistantReply(message, profile, result) {
    if (!result || !profile) {
      return `### Hello! I'm Terra, your climate companion.

**Observation:** I don't see your footprint results yet.
**Reason:** We need to calculate your current emissions before I can personalize my advice.
**Recommended Action:** Please navigate to the **Assess** page and complete the lifestyle questionnaire.
**Expected Impact:** Once you submit, I'll identify your highest emission categories and create custom savings recommendations.
**Encouraging Line:** It takes less than 5 minutes to start your sustainability journey!`;
    }

    const handlers = {
      explain: () => explainFootprint(result),
      low_cost: () => recommendLowCostActions(),
      weekly_plan: () => createWeeklyPlan(result),
      transport: () => generateCategoryAdvice("transport", result),
      electricity: () => generateCategoryAdvice("electricity", result),
      food: () => generateCategoryAdvice("food", result),
      waste: () => generateCategoryAdvice("waste", result),
      shopping: () => generateCategoryAdvice("shopping", result),
      flights: () => generateCategoryAdvice("flights", result),
      reduce_highest: () => generateCategoryAdvice(result.highestCategory, result),
      motivation: generateMotivationAdvice,
      general: () => generateGeneralAdvice(result)
    };

    return (handlers[detectIntent(message)] || handlers.general)();
  }

  function explainFootprint(result) {
    const highest = result.highestCategory;
    const highestEmissions = result.categories[highest];
    const percent = utils.calculatePercent(highestEmissions, result.totalMonthlyKg);

    return `### Detailed Footprint Analysis

**Observation:** Your estimated footprint is **${result.totalMonthlyKg} kg CO2e per month** (**${result.totalYearlyKg.toLocaleString()} kg CO2e per year**), and your highest emission category is **${highest}**.
**Reason:** Your **${highest}** accounts for **${highestEmissions} kg CO2e**, which is approximately **${percent}%** of your total monthly carbon footprint.
**Recommended Action:** Focus on optimizing habits related to **${highest}** first. For example, check the specific action cards suggested on your dashboard.
**Expected Impact:** Targeting your largest contributor is the fastest way to shrink your overall footprint and improve your Eco Score of **${result.ecoScore}/100**.
**Encouraging Line:** You don't need to tackle all categories at once. Focus on your largest source and make small, steady adjustments.`;
  }

  function recommendLowCostActions() {
    const lowCostActions = data.actionLibrary.filter((action) => action.cost === "free").slice(0, 3);
    const actionListMarkdown = lowCostActions
      .map((action) => `- **${action.title}** (${action.category}): saves ~${action.estimatedSavingKgMonthly} kg/month`)
      .join("\n");

    return `### Budget-Friendly Climate Actions

**Observation:** You are looking for free ways to reduce your environmental impact.
**Reason:** Climate action doesn't require expensive gadgets or solar installations to make a difference. Many of the most impactful habits cost nothing.
**Recommended Action:** Start with these zero-cost actions:
${actionListMarkdown}
**Expected Impact:** Adopting these three habits could save approximately **${lowCostActions.reduce((sum, action) => sum + action.estimatedSavingKgMonthly, 0)} kg CO2e per month** combined without spending money.
**Encouraging Line:** Protecting the planet can actually save you money. Let's make efficiency a habit.`;
  }

  function createWeeklyPlan(result) {
    return `### Your Custom 7-Day Sustainability Plan

**Observation:** You want a step-by-step weekly guide to jumpstart your climate action.
**Reason:** Having a clear, structured daily routine makes sustainable changes manageable and fun.
**Recommended Action:** Try this simple 7-day experiment:
- **Day 1 (Awareness):** Review your dashboard. Note the biggest contributor: **${result.highestCategory}**.
- **Day 2 (Energy):** Unplug standby electronics when sleeping or leaving home.
- **Day 3 (Travel):** Walk, cycle, or use public transport for a commute under 3 km.
- **Day 4 (Food):** Swap out meat or dairy for a plant-based meal today.
- **Day 5 (Shopping):** Clean out your digital shopping cart and wait 7 days before buying.
- **Day 6 (Waste):** Check local recycling rules and ensure food waste does not go to landfills.
- **Day 7 (Progress):** Check your Eco Tracker, check off completed steps, and celebrate.
**Expected Impact:** Following this routine helps build long-term green habits and saves around **5-15 kg CO2e** in a single week.
**Encouraging Line:** A greener future is built one day at a time. Let's see what you can achieve in a week!`;
  }

  function generateCategoryAdvice(category, result) {
    const emissions = result.categories[category] || 0;
    const percent = utils.calculatePercent(emissions, result.totalMonthlyKg);
    const advice = {
      electricity: [
        `Your home electricity emissions are **${emissions} kg CO2e/month** (${percent}% of total).`,
        "Electricity footprints depend heavily on cooling, heating, appliance efficiency, and fossil fuels in your local power grid.",
        "Set your thermostat 1 degree warmer in summer or cooler in winter, use power strips, and switch to LEDs.",
        "Saving just 15 kWh monthly can reduce emissions by about 10 kg CO2e."
      ],
      transport: [
        `Your transportation emissions are **${emissions} kg CO2e/month** (${percent}% of total).`,
        "Private vehicle travel has a high direct footprint per kilometer compared to shared transport.",
        "Replace 2 short private vehicle trips this week with walking, cycling, bus, or train transit.",
        "Saves around 8-15 kg CO2e per week depending on distance and vehicle type."
      ],
      food: [
        `Your diet contributes **${emissions} kg CO2e/month** (${percent}% of total).`,
        "Livestock agriculture, especially beef and lamb, uses substantial land and produces methane.",
        "Try plant-based dinners 2-3 times a week and plan meals to reduce food waste.",
        "Saves around 10-14 kg CO2e per month."
      ],
      waste: [
        `Your waste disposal leads to **${emissions} kg CO2e/month** (${percent}% of total).`,
        "Mixed landfill garbage decomposes without oxygen and can produce methane.",
        "Sort organic compost, paper, and plastic recyclables. Keep a reusable grocery bag ready.",
        "Saves around 3-5 kg CO2e per month."
      ],
      shopping: [
        `Your consumer shopping footprint is **${emissions} kg CO2e/month** (${percent}% of total).`,
        "Manufacturing, packaging, and shipping new items create substantial upstream emissions.",
        "Use a 7-day delay rule for non-essential purchases and look for second-hand alternatives.",
        "Saves around 7-18 kg CO2e per postponed purchase."
      ],
      flights: [
        `Your flight travel averages **${emissions} kg CO2e/month** (${percent}% of total).`,
        "Jet fuel combustion has a large impact per trip, especially for frequent short flights.",
        "Consider train alternatives for domestic trips, or choose virtual meetings when possible.",
        "Avoiding one round-trip flight can save around 250-500 kg CO2e."
      ]
    };

    const [observation, reason, action, impact] = advice[category] || [
      `Your footprint is **${result.totalMonthlyKg} kg CO2e/month**.`,
      "Every daily habit across home, travel, food, and purchases contributes to your profile.",
      "Review your dashboard and commit to the top recommended actions.",
      "This helps you target reductions where they are easiest."
    ];

    return `### ${utils.formatCategoryName(category)} Emissions Guide

**Observation:** ${observation}
**Reason:** ${reason}
**Recommended Action:** ${action}
**Expected Impact:** ${impact}
**Encouraging Line:** Small changes in this category will add up over time.`;
  }

  function generateMotivationAdvice() {
    const message = data.assistantReplies.motivation;
    return `### Staying Motivated

**Observation:** ${message.observation}
**Reason:** ${message.reason}
**Recommended Action:** ${message.action}
**Expected Impact:** ${message.impact}
**Encouraging Line:** ${message.encouragement}`;
  }

  function generateGeneralAdvice(result) {
    return `### General Climate Advice

**Observation:** Your total emissions are **${result.totalMonthlyKg} kg CO2e/month**, with **${result.highestCategory}** as the primary source.
**Reason:** Individual carbon footprints are dynamic and shaped by your local infrastructure and options.
**Recommended Action:** Focus on reducing **${result.highestCategory}** emissions, and complete the action items on your checklist.
**Expected Impact:** Consistently tracking and completing actions will steadily improve your Eco Score from **${result.ecoScore}/100**.
**Encouraging Line:** Every climate coach starts with one small habit. Let's make today your Day 1!`;
  }

  app.assistant = {
    detectIntent,
    generateAssistantReply,
    explainFootprint,
    recommendLowCostActions,
    createWeeklyPlan,
    generateCategoryAdvice,
    generateMotivationAdvice,
    generateGeneralAdvice
  };
})(window.CarbonCompanion);
