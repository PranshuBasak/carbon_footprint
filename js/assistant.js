/**
 * Detect user intent based on keyword matching.
 */
window.detectIntent = function(message) {
  const text = message.toLowerCase().trim();

  if (text.includes("why") || text.includes("high") || text.includes("explain") || text.includes("reason")) {
    return "explain";
  }
  if (text.includes("free") || text.includes("cheap") || text.includes("budget") || text.includes("cost")) {
    return "low_cost";
  }
  if (text.includes("week") || text.includes("7 day") || text.includes("plan")) {
    return "weekly_plan";
  }
  if (text.includes("transport") || text.includes("car") || text.includes("bike") || text.includes("travel") || text.includes("commute") || text.includes("drive")) {
    return "transport";
  }
  if (text.includes("electricity") || text.includes("energy") || text.includes("ac") || text.includes("heater") || text.includes("light") || text.includes("power")) {
    return "electricity";
  }
  if (text.includes("food") || text.includes("diet") || text.includes("meat") || text.includes("vegan") || text.includes("vegetarian") || text.includes("eat")) {
    return "food";
  }
  if (text.includes("waste") || text.includes("recycle") || text.includes("trash") || text.includes("garbage") || text.includes("bin")) {
    return "waste";
  }
  if (text.includes("shopping") || text.includes("buy") || text.includes("purchase") || text.includes("clothes") || text.includes("order")) {
    return "shopping";
  }
  if (text.includes("flight") || text.includes("fly") || text.includes("plane") || text.includes("aviation")) {
    return "flights";
  }
  if (text.includes("reduce") || text.includes("first") || text.includes("start") || text.includes("biggest") || text.includes("highest")) {
    return "reduce_highest";
  }
  if (text.includes("hard") || text.includes("strug") || text.includes("difficult") || text.includes("discourage") || text.includes("give up") || text.includes("motivat")) {
    return "motivation";
  }

  return "general";
};

/**
 * Generate a contextual reply based on user intent and footprint result.
 */
window.generateAssistantReply = function(message, profile, result) {
  if (!result || !profile) {
    return `### Hello! I'm Terra, your climate companion.
    
**Observation:** I don't see your footprint results yet.
**Reason:** We need to calculate your current emissions before I can personalize my advice.
**Recommended Action:** Please navigate to the **Assess** page and complete the lifestyle questionnaire.
**Expected Impact:** Once you submit, I'll identify your highest emission categories and create custom savings recommendations.
**Encouraging Line:** It takes less than 5 minutes to start your sustainability journey!`;
  }

  const intent = window.detectIntent(message);

  switch (intent) {
    case "explain":
      return window.explainFootprint(result);
    case "low_cost":
      return window.recommendLowCostActions(result);
    case "weekly_plan":
      return window.createWeeklyPlan(result);
    case "transport":
      return window.generateCategoryAdvice("transport", result);
    case "electricity":
      return window.generateCategoryAdvice("electricity", result);
    case "food":
      return window.generateCategoryAdvice("food", result);
    case "waste":
      return window.generateCategoryAdvice("waste", result);
    case "shopping":
      return window.generateCategoryAdvice("shopping", result);
    case "flights":
      return window.generateCategoryAdvice("flights", result);
    case "reduce_highest":
      return window.generateCategoryAdvice(result.highestCategory, result);
    case "motivation":
      return window.generateMotivationAdvice();
    default:
      return window.generateGeneralAdvice(result);
  }
};

/**
 * Explains the footprint result breakdown.
 */
window.explainFootprint = function(result) {
  const highest = result.highestCategory;
  const highestEmissions = result.categories[highest];
  const percent = Math.round((highestEmissions / result.totalMonthlyKg) * 100);

  return `### Detailed Footprint Analysis
  
**Observation:** Your estimated footprint is **${result.totalMonthlyKg} kg CO₂e per month** (**${result.totalYearlyKg.toLocaleString()} kg CO₂e per year**), and your highest emission category is **${highest}**.
**Reason:** Your **${highest}** accounts for **${highestEmissions} kg CO₂e**, which is approximately **${percent}%** of your total monthly carbon footprint.
**Recommended Action:** Focus on optimizing habits related to **${highest}** first. For example, check the specific action cards suggested on your dashboard.
**Expected Impact:** Targeting your largest contributor is the fastest way to shrink your overall footprint and improve your Eco Score of **${result.ecoScore}/100**.
**Encouraging Line:** You don't need to tackle all categories at once. Focus on your largest source and make small, steady adjustments.`;
};

/**
 * Recommends low cost / free actions.
 */
window.recommendLowCostActions = function(result) {
  const lowCostActions = window.actionLibrary.filter(a => a.cost === "free").slice(0, 3);
  const actionListMarkdown = lowCostActions.map(a => `- **${a.title}** (${a.category}): saves ~${a.estimatedSavingKgMonthly} kg/month`).join("\n");

  return `### Budget-Friendly Climate Actions
  
**Observation:** You are looking for free ways to reduce your environmental impact.
**Reason:** Climate action doesn't require expensive gadgets or solar installations to make a difference. Many of the most impactful habits cost nothing.
**Recommended Action:** Start with these zero-cost actions:
${actionListMarkdown}
**Expected Impact:** Adopting these three habits could save approximately **${lowCostActions.reduce((sum, a) => sum + a.estimatedSavingKgMonthly, 0)} kg CO₂e per month** combined without spending a cent!
**Encouraging Line:** Protecting the planet can actually save you money. Let's make efficiency a habit.`;
};

/**
 * Creates a custom 7-day plan.
 */
window.createWeeklyPlan = function(result) {
  const highest = result.highestCategory;
  
  return `### Your Custom 7-Day Sustainability Plan
  
**Observation:** You want a step-by-step weekly guide to jumpstart your climate action.
**Reason:** Having a clear, structured daily routine makes sustainable changes manageable and fun.
**Recommended Action:** Try this simple 7-day experiment:
- **Day 1 (Awareness):** Review your dashboard. Note the biggest contributor: **${highest}**.
- **Day 2 (Energy):** Unplug standby electronics when sleeping or leaving home.
- **Day 3 (Travel):** Walk, cycle, or use public transport for a commute under 3 km.
- **Day 4 (Food):** Swap out meat/dairy for a plant-based meal today.
- **Day 5 (Shopping):** Clean out your digital shopping cart and wait 7 days before buying.
- **Day 6 (Waste):** Check local recycling rules and ensure no food waste goes to landfills.
- **Day 7 (Progress):** Check your Eco Tracker, check off completed steps, and celebrate!
**Expected Impact:** Following this routine helps build long-term green habits and saves around **5–15 kg CO₂e** in a single week.
**Encouraging Line:** A greener future is built one day at a time. Let's see what you can achieve in a week!`;
};

/**
 * Generates advice for a specific category.
 */
window.generateCategoryAdvice = function(category, result) {
  const emissions = result.categories[category] || 0;
  const total = result.totalMonthlyKg;
  const percent = total > 0 ? Math.round((emissions / total) * 100) : 0;
  
  let obs = "";
  let reason = "";
  let action = "";
  let impact = "";
  
  switch (category) {
    case "electricity":
      obs = `Your home electricity emissions are **${emissions} kg CO₂e/month** (${percent}% of total).`;
      reason = "Electricity footprints depend heavily on cooling, heating, appliance efficiency, and fossil fuels in your local power grid.";
      action = "Set your thermostat 1°C warmer in summer/cooler in winter, use power strips to shut down standby devices, and switch to LEDs.";
      impact = "Saving just 15 kWh monthly can reduce emissions by ~10 kg CO₂e.";
      break;
    case "transport":
      obs = `Your transportation emissions are **${emissions} kg CO₂e/month** (${percent}% of total).`;
      reason = "Private vehicle travel (especially in fossil-fuel combustion cars) has a high direct footprint per kilometer compared to collective transport.";
      action = "Replace 2 short private vehicle trips this week with walking or cycling, or plan to use bus/train transit for one commute.";
      impact = "Saves ~8–15 kg CO₂e per week depending on distance and vehicle type.";
      break;
    case "food":
      obs = `Your diet contributes **${emissions} kg CO₂e/month** (${percent}% of total).`;
      reason = "Livestock agriculture (especially beef and lamb) uses vast land, water, and generates methane emissions.";
      action = "Integrate a plant-based dinner 2–3 times a week and map out a weekly meal plan to prevent grocery decay.";
      impact = "Saves ~10–14 kg CO₂e per month.";
      break;
    case "waste":
      obs = `Your waste disposal leads to **${emissions} kg CO₂e/month** (${percent}% of total).`;
      reason = "Mixed landfill garbage decomposes anaerobically to produce methane, whereas recycling and composting recirculate materials.";
      action = "Sort organic compost, paper, and plastic recyclables. Keep a reusable grocery bag in your backpack or car.";
      impact = "Saves ~3–5 kg CO₂e per month.";
      break;
    case "shopping":
      obs = `Your consumer shopping footprint is **${emissions} kg CO₂e/month** (${percent}% of total).`;
      reason = "Manufacturing, packaging, and air-shipping new items create substantial upstream industrial greenhouse gases.";
      action = "Institute a 7-day delay rule for non-essential online purchases. Look for high-quality second-hand alternatives.";
      impact = "Saves ~7–18 kg CO₂e per postponed purchase.";
      break;
    case "flights":
      obs = `Your flight travel averages **${emissions} kg CO₂e/month** (${percent}% of total).`;
      reason = "High-altitude jet engine combustion releases greenhouse gases directly into the upper atmosphere, amplifying warming.";
      action = "Consider a domestic train alternative for business travel, or choose virtual meetings when possible.";
      impact = "Avoiding one single round-trip flight saves ~250–500 kg CO₂e!";
      break;
    default:
      obs = `Your footprint is **${total} kg CO₂e/month**.`;
      reason = "Every daily habit (home, transit, food, purchases) aggregates into your footprint profile.";
      action = "Examine your dashboard breakdown and check off the top recommended actions.";
      impact = "Allows you to target reductions where they are easiest for you.";
  }

  return `### ${category.charAt(0).toUpperCase() + category.slice(1)} Emissions Guide
  
**Observation:** ${obs}
**Reason:** ${reason}
**Recommended Action:** ${action}
**Expected Impact:** ${impact}
**Encouraging Line:** Small changes in this category will add up to a big reduction over time!`;
};

/**
 * Returns motivational advice.
 */
window.generateMotivationAdvice = function() {
  const m = window.assistantReplies.motivation;
  return `### Staying Motivated
  
**Observation:** ${m.observation}
**Reason:** ${m.reason}
**Recommended Action:** ${m.action}
**Expected Impact:** ${m.impact}
**Encouraging Line:** ${m.encouragement}`;
};

/**
 * Default general advice.
 */
window.generateGeneralAdvice = function(result) {
  const highest = result.highestCategory;
  return `### General Climate Advice
  
**Observation:** Your total emissions are **${result.totalMonthlyKg} kg CO₂e/month**, with **${highest}** as the primary source.
**Reason:** Individual carbon footprints are dynamic and shaped by your unique local infrastructure and options.
**Recommended Action:** Focus on reducing **${highest}** emissions, and complete the action items on your check list.
**Expected Impact:** Consistently tracking and completing actions will steadily improve your Eco Score from **${result.ecoScore}/100**.
**Encouraging Line:** Every climate coach starts with one small habit. Let's make today your Day 1!`;
};
