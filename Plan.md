
# Product Specification: Carbon Companion AI

## 1. Product Name

**Carbon Companion AI**

Tagline:

> Your friendly climate coach for understanding, tracking, and reducing your daily carbon footprint.

## 2. Core Concept

Build a lightweight web app that behaves like an **AI-style sustainability companion**.

The app will:

1. Ask simple lifestyle questions.
2. Estimate the user’s carbon footprint.
3. Identify the biggest contributor.
4. Generate personalized suggestions.
5. Let users chat with a rule-based AI companion.
6. Track weekly actions and progress.
7. Use inline SVG graphics instead of external image assets.

The goal is not to build a complex scientific emissions tool. The goal is to show **smart decision-making**, personalization, practical recommendations, and clean implementation.

EPA’s household calculator also focuses on daily-life areas like home energy, transportation, and waste, so those should be core categories in the MVP. ([US EPA][4]) You can optionally include food and shopping as simplified lifestyle categories using clearly documented assumptions.

---

# 3. Build Constraint

## Technology Rules

Use only:

```text
HTML
CSS
Vanilla JavaScript
Inline SVG
localStorage
```

Avoid:

```text
React
Next.js
Tailwind
Bootstrap
Chart.js
External icon libraries
External AI APIs
Backend database
Large image files
```

## Why this is good for the challenge

| Requirement        | How this approach helps                      |
| ------------------ | -------------------------------------------- |
| Repo under 10 MB   | No packages, no build files, no node_modules |
| Public GitHub repo | Simple static project                        |
| One branch only    | Use only `main`                              |
| Clean code         | Split JS by responsibility                   |
| Security           | No API keys required                         |
| Accessibility      | Semantic HTML and proper labels              |
| Efficiency         | Very fast static app                         |
| Testing            | Easy manual and JS unit-style tests          |

---

# 4. Final Project Structure

```text
carbon-companion-ai/
  index.html
  style.css
  script.js
  README.md
  .gitignore
```

Optional if you want cleaner structure:

```text
carbon-companion-ai/
  index.html
  README.md
  .gitignore

  css/
    style.css

  js/
    data.js
    calculator.js
    assistant.js
    storage.js
    ui.js
    script.js
```

For the challenge, I recommend the second structure because it looks more maintainable while still staying minimal.

---

# 5. Page-Level Specification

## 5.1 Single Page App Layout

Use one `index.html` with sections:

```text
Header
Hero Section
Assessment Section
Results Dashboard
AI Companion Chat
Action Plan Section
What-if Simulator
About / Methodology
Footer
```

## 5.2 Header

### Purpose

Provide branding and quick navigation.

### Elements

```text
Logo SVG
App name: Carbon Companion AI
Navigation:
- Assess
- Results
- Companion
- Actions
- Methodology
```

### Acceptance Criteria

* Header remains simple.
* Logo is inline SVG.
* Navigation scrolls to sections.
* Works on mobile.

---

## 5.3 Hero Section

### Purpose

Explain the platform quickly.

### Content

```text
Understand your lifestyle carbon footprint in minutes.
Get personalized actions from your AI climate companion.
No login. No tracking. Runs in your browser.
```

### CTA Buttons

```text
Start Assessment
View Demo
```

### SVG Concept

Show a friendly planet + leaf companion.

Use this style:

```text
Round earth face
Leaf antenna
Small chat bubble
Soft green/blue visual theme
```

---

# 6. Visual Identity Specification

## 6.1 Design Theme

| Item            | Value                             |
| --------------- | --------------------------------- |
| Style           | Friendly, calm, clean, optimistic |
| Primary color   | Green                             |
| Secondary color | Blue                              |
| Accent color    | Yellow                            |
| Background      | Off-white / pale green            |
| Font            | System font only                  |
| Icons           | Inline SVG only                   |
| Charts          | CSS bars or SVG donut             |

## 6.2 CSS Variables

```css
:root {
  --color-bg: #f6fbf7;
  --color-surface: #ffffff;
  --color-primary: #1f8f4d;
  --color-primary-dark: #146c39;
  --color-secondary: #2f80ed;
  --color-warning: #f2c94c;
  --color-danger: #eb5757;
  --color-text: #1f2933;
  --color-muted: #64748b;
  --radius-lg: 24px;
  --radius-md: 16px;
  --shadow-soft: 0 12px 30px rgba(31, 41, 51, 0.08);
}
```

## 6.3 No External Fonts

Use:

```css
font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
```

This avoids extra network requests and keeps the repo small.

---

# 7. SVG Concept Pack

Use inline SVGs directly inside `index.html` or create JS functions that return SVG strings.

MDN notes that SVG can be embedded inside HTML and edited as text, which fits the minimal-dependency requirement. ([MDN Web Docs][5])

## 7.1 Logo SVG Concept

**Concept:** Small planet + leaf + smile.

```html
<svg class="logo-svg" width="48" height="48" viewBox="0 0 48 48" role="img" aria-label="Carbon Companion logo">
  <circle cx="24" cy="24" r="20" fill="#DFF7E8"/>
  <path d="M12 25C18 18 26 18 36 24" fill="none" stroke="#2F80ED" stroke-width="3" stroke-linecap="round"/>
  <path d="M17 32C23 27 29 27 36 31" fill="none" stroke="#1F8F4D" stroke-width="3" stroke-linecap="round"/>
  <circle cx="18" cy="22" r="2" fill="#1F2933"/>
  <circle cx="30" cy="22" r="2" fill="#1F2933"/>
  <path d="M20 29C22 31 26 31 28 29" fill="none" stroke="#1F2933" stroke-width="2" stroke-linecap="round"/>
  <path d="M28 8C35 6 39 10 37 17C30 18 27 15 28 8Z" fill="#1F8F4D"/>
</svg>
```

## 7.2 AI Companion Avatar

**Concept:** A friendly circular bot with a leaf badge.

```html
<svg class="companion-avatar" width="96" height="96" viewBox="0 0 96 96" role="img" aria-label="AI climate companion avatar">
  <circle cx="48" cy="48" r="42" fill="#EAFBF0"/>
  <rect x="24" y="30" width="48" height="38" rx="18" fill="#FFFFFF" stroke="#1F8F4D" stroke-width="3"/>
  <circle cx="39" cy="48" r="4" fill="#1F2933"/>
  <circle cx="57" cy="48" r="4" fill="#1F2933"/>
  <path d="M39 58C44 62 52 62 57 58" fill="none" stroke="#1F2933" stroke-width="3" stroke-linecap="round"/>
  <path d="M58 18C68 15 75 21 73 31C63 32 57 27 58 18Z" fill="#1F8F4D"/>
  <circle cx="72" cy="72" r="11" fill="#F2C94C"/>
  <path d="M67 72L71 76L78 68" fill="none" stroke="#1F2933" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
```

## 7.3 Category Icons

Create five small icons:

```text
Home Energy: house + lightning
Transport: car/bus
Food: plate + leaf
Waste: recycle bin
Shopping: bag
```

Keep them as simple line SVGs. Do not use icon libraries.

## 7.4 Dashboard Chart Concept

Use either:

### Option A: CSS bar chart

Recommended because it is easiest.

```html
<div class="bar-row">
  <span>Transport</span>
  <div class="bar-track">
    <div class="bar-fill" style="width: 65%"></div>
  </div>
  <strong>65 kg</strong>
</div>
```

### Option B: SVG ring meter

Use SVG circle with `stroke-dasharray`.

```html
<svg width="180" height="180" viewBox="0 0 180 180" role="img" aria-label="Carbon footprint score">
  <circle cx="90" cy="90" r="70" fill="none" stroke="#E2E8F0" stroke-width="16"/>
  <circle cx="90" cy="90" r="70" fill="none" stroke="#1F8F4D" stroke-width="16"
          stroke-linecap="round"
          stroke-dasharray="320 440"
          transform="rotate(-90 90 90)"/>
  <text x="90" y="86" text-anchor="middle" font-size="28" font-weight="700" fill="#1F2933">72</text>
  <text x="90" y="112" text-anchor="middle" font-size="14" fill="#64748B">Eco Score</text>
</svg>
```

---

# 8. Functional Requirement Specification

## FR-001: User Lifestyle Assessment

### Description

The user fills a simple questionnaire.

### Fields

| Field                     | Type   | Required | Example                         |
| ------------------------- | ------ | -------: | ------------------------------- |
| Household size            | Number |      Yes | 4                               |
| Country                   | Select |      Yes | India                           |
| Monthly electricity usage | Number |      Yes | 180 kWh                         |
| Commute mode              | Select |      Yes | Bike / Car / Bus / Train / Walk |
| Weekly commute distance   | Number |      Yes | 80 km                           |
| Diet type                 | Select |      Yes | Vegetarian                      |
| Flights per year          | Number |      Yes | 1                               |
| Recycling habit           | Select |      Yes | Low / Medium / High             |
| Shopping frequency        | Select |      Yes | Low / Medium / High             |

### Acceptance Criteria

* All fields have labels.
* Required fields validate before calculation.
* Invalid values show readable error messages.
* Form works with keyboard.
* Result updates after submit.

W3C accessibility guidance recommends labels and instructions that clearly identify form controls, so every input should use a real `<label>` and helpful instructions. ([W3C][6])

---

## FR-002: Carbon Footprint Calculation

### Description

Calculate estimated monthly and yearly footprint.

### Formula

```text
category emission = activity value × emission factor
total monthly = sum of monthly categories
total yearly = total monthly × 12 + yearly flight estimate
```

### Categories

```text
Electricity
Transport
Food
Flights
Waste
Shopping
```

### Output

```js
{
  totalMonthlyKg: 245,
  totalYearlyKg: 2940,
  categories: {
    electricity: 82,
    transport: 96,
    food: 42,
    flights: 12,
    waste: 6,
    shopping: 7
  },
  highestCategory: "transport"
}
```

### Acceptance Criteria

* All category values are calculated.
* Highest category is detected.
* Monthly and yearly totals are shown.
* Assumptions are visible in Methodology section.
* App clearly says estimates are educational.

---

## FR-003: Eco Score

### Description

Convert footprint into a simple score from 0 to 100.

### Example Logic

```text
Low footprint = higher score
High footprint = lower score
```

### Suggested Formula

```js
function calculateEcoScore(yearlyKg) {
  const max = 6000;
  const score = 100 - Math.min((yearlyKg / max) * 100, 100);
  return Math.round(score);
}
```

### Score Labels

|  Score | Label                 |
| -----: | --------------------- |
| 80–100 | Excellent             |
|  60–79 | Good                  |
|  40–59 | Needs attention       |
|   0–39 | High impact lifestyle |

### Acceptance Criteria

* Score updates after assessment.
* Score has a text explanation.
* Score is not presented as judgmental.

---

## FR-004: AI Companion Chat

### Description

A rule-based assistant that responds based on the user’s result.

This will behave like an AI companion without requiring an external LLM API.

### Assistant Name

**Terra**

### Assistant Personality

```text
Friendly
Encouraging
Simple
Non-judgmental
Practical
```

### Supported User Intents

| Intent                | Example User Input                   |
| --------------------- | ------------------------------------ |
| Explain footprint     | “Why is my footprint high?”          |
| Reduce biggest source | “What should I reduce first?”        |
| Low-cost plan         | “Give me free actions”               |
| Weekly plan           | “Make a 7-day plan”                  |
| Transport help        | “How can I reduce travel emissions?” |
| Electricity help      | “How can I reduce electricity?”      |
| Food help             | “What food changes help?”            |
| Motivation            | “I feel this is hard”                |

### Intent Matching

Use simple keyword matching.

```js
const intents = [
  {
    name: "explain",
    keywords: ["why", "high", "explain", "reason"],
    handler: explainFootprint
  },
  {
    name: "lowCost",
    keywords: ["free", "cheap", "low cost", "budget"],
    handler: recommendLowCost
  },
  {
    name: "weeklyPlan",
    keywords: ["week", "7 day", "plan"],
    handler: createWeeklyPlan
  }
];
```

### Assistant Response Format

Each response should include:

```text
Observation
Reason
Recommended action
Expected impact
Encouraging line
```

Example:

```text
Your biggest footprint area is transport. That usually happens when weekly travel distance is high or private vehicle use is frequent.

Start with one realistic change: replace two short trips this week with walking, cycling, public transport, or ride-sharing.

Small repeated changes matter more than one perfect week.
```

### Acceptance Criteria

* Assistant uses the latest calculated result.
* Assistant changes advice based on highest category.
* Assistant can answer at least 8 common prompts.
* Assistant gives specific actions, not generic climate facts.
* Assistant does not shame the user.

---

## FR-005: Personalized Recommendation Engine

### Description

Generate top actions based on highest emission category.

### Action Object

```js
{
  id: "transport_01",
  title: "Replace two short vehicle trips this week",
  category: "transport",
  difficulty: "easy",
  cost: "free",
  estimatedSavingKg: 8,
  reason: "Transport is your highest footprint category."
}
```

### Recommendation Logic

```js
if (highestCategory === "transport") {
  show transport actions first;
}

if (highestCategory === "electricity") {
  show energy actions first;
}

if (userPrefersLowCost) {
  sort by cost === "free";
}

if (userWantsEasyActions) {
  sort by difficulty === "easy";
}
```

### Acceptance Criteria

* Minimum 3 personalized recommendations.
* Recommendations change based on user data.
* Each recommendation has reason and estimated impact.
* User can mark action as completed.

---

## FR-006: Action Tracker

### Description

Users can mark actions as completed.

### UI

```text
[ ] Use public transport once this week
[ ] Reduce AC usage by 1 hour daily
[ ] Avoid one unnecessary online order
```

### Storage

Save completed actions in `localStorage`.

### Acceptance Criteria

* Completed actions remain after page reload.
* Progress percentage updates.
* User can reset progress.

---

## FR-007: What-if Simulator

### Description

Let users test lifestyle changes.

### Inputs

```text
Reduce electricity by: 5%, 10%, 20%
Reduce car/bike commute by: 1 day/week, 2 days/week
Diet shift: current → lower impact option
Shopping reduction: low/medium/high
```

### Output

```text
Estimated monthly saving: 34 kg CO₂e
Estimated yearly saving: 408 kg CO₂e
```

### Acceptance Criteria

* Simulator uses current result.
* User can compare current vs improved footprint.
* Result is shown visually with SVG or CSS bar.

---

## FR-008: Methodology Section

### Description

Explain assumptions transparently.

### Content

```text
This app provides educational estimates, not formal carbon accounting.
Emission estimates are simplified using activity × emission factor logic.
Actual emissions vary by location, energy source, vehicle type, and lifestyle details.
```

Use this section to show your factor table and any assumptions.

---

# 9. Data Specification

## 9.1 emissionFactors Object

Keep all factors in one place.

```js
const emissionFactors = {
  electricity: {
    defaultKgPerKwh: 0.7
  },
  transport: {
    carKgPerKm: 0.18,
    bikeKgPerKm: 0.08,
    busKgPerKm: 0.06,
    trainKgPerKm: 0.04,
    walkKgPerKm: 0,
    cycleKgPerKm: 0
  },
  foodMonthly: {
    vegan: 80,
    vegetarian: 100,
    mixed: 150,
    highMeat: 220
  },
  wasteMonthly: {
    low: 30,
    medium: 18,
    high: 10
  },
  shoppingMonthly: {
    low: 20,
    medium: 45,
    high: 90
  },
  flights: {
    averageKgPerFlight: 250
  }
};
```

Important: In README, mark these as **demo assumptions** and explain that a production version would use region-specific verified emission factors.

---

## 9.2 User Profile Object

```js
const userProfile = {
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
```

---

## 9.3 Footprint Result Object

```js
const footprintResult = {
  totalMonthlyKg: 245,
  totalYearlyKg: 3190,
  ecoScore: 72,
  highestCategory: "transport",
  categories: {
    electricity: 126,
    transport: 26,
    food: 100,
    flightsMonthlyAverage: 21,
    waste: 18,
    shopping: 45
  }
};
```

---

## 9.4 Action Object

```js
const action = {
  id: "energy_01",
  title: "Reduce AC or heater usage by 1 hour per day",
  category: "electricity",
  difficulty: "easy",
  cost: "free",
  estimatedSavingKgMonthly: 12,
  explanation: "Small electricity reductions repeated daily can reduce your monthly footprint."
};
```

---

# 10. JavaScript Module Specification

## 10.1 `data.js`

Contains:

```text
emissionFactors
actionLibrary
assistantKnowledgeBase
```

## 10.2 `calculator.js`

Functions:

```js
calculateElectricity(profile)
calculateTransport(profile)
calculateFood(profile)
calculateWaste(profile)
calculateShopping(profile)
calculateFlights(profile)
calculateTotalFootprint(profile)
calculateEcoScore(yearlyKg)
getHighestCategory(categories)
```

## 10.3 `assistant.js`

Functions:

```js
detectIntent(message)
generateAssistantReply(message, profile, result)
explainFootprint(result)
recommendLowCostActions(result)
createWeeklyPlan(result)
generateCategoryAdvice(category)
```

## 10.4 `storage.js`

Functions:

```js
saveProfile(profile)
loadProfile()
saveResult(result)
loadResult()
saveCompletedActions(actionIds)
loadCompletedActions()
clearAllData()
```

Use `localStorage` carefully and store only small JSON objects because Web Storage is synchronous and large reads/writes can affect performance. ([MDN Web Docs][7])

## 10.5 `ui.js`

Functions:

```js
renderDashboard(result)
renderCategoryBars(result)
renderRecommendations(actions)
renderAssistantMessage(role, message)
renderEcoScore(score)
updateProgressTracker()
showValidationError(field, message)
```

## 10.6 `script.js`

Main controller:

```js
document.addEventListener("DOMContentLoaded", initApp);

function initApp() {
  bindFormEvents();
  bindAssistantEvents();
  bindSimulatorEvents();
  loadSavedState();
}
```

---

# 11. Assistant Logic Specification

## 11.1 Intent Detection

```js
function detectIntent(message) {
  const text = message.toLowerCase();

  if (text.includes("why") || text.includes("high") || text.includes("explain")) {
    return "explain";
  }

  if (text.includes("free") || text.includes("cheap") || text.includes("budget")) {
    return "low_cost";
  }

  if (text.includes("week") || text.includes("7 day") || text.includes("plan")) {
    return "weekly_plan";
  }

  if (text.includes("transport") || text.includes("car") || text.includes("bike") || text.includes("travel")) {
    return "transport";
  }

  if (text.includes("electricity") || text.includes("energy") || text.includes("ac")) {
    return "electricity";
  }

  if (text.includes("food") || text.includes("diet") || text.includes("meat")) {
    return "food";
  }

  return "general";
}
```

## 11.2 Contextual Reply Logic

```js
function generateAssistantReply(message, profile, result) {
  const intent = detectIntent(message);

  switch (intent) {
    case "explain":
      return explainFootprint(result);

    case "low_cost":
      return recommendLowCostActions(result);

    case "weekly_plan":
      return createWeeklyPlan(result);

    case "transport":
      return generateCategoryAdvice("transport", result);

    case "electricity":
      return generateCategoryAdvice("electricity", result);

    case "food":
      return generateCategoryAdvice("food", result);

    default:
      return generateGeneralAdvice(result);
  }
}
```

## 11.3 Example Assistant Responses

### If Transport Is Highest

```text
Transport is currently your biggest footprint area. That usually means your travel distance or vehicle type has a strong impact.

A realistic first step is to replace two short trips this week with walking, cycling, public transport, or ride-sharing.

You do not need to change everything. Start with the trips that are easiest to replace.
```

### If Electricity Is Highest

```text
Electricity is your largest category. This may be due to cooling, heating, lighting, or high appliance usage.

Try reducing AC usage by one hour per day or switching off standby appliances at night.

Small daily energy habits can create meaningful monthly savings.
```

### If Food Is Highest

```text
Food is a major part of your estimate. You do not need a perfect diet change to make progress.

Try one lower-impact meal day this week and reduce food waste by planning meals before shopping.

The best action is the one you can repeat.
```

---

# 12. Recommendation Engine Specification

## 12.1 Action Library

```js
const actionLibrary = [
  {
    id: "transport_01",
    category: "transport",
    title: "Replace two short vehicle trips this week",
    difficulty: "easy",
    cost: "free",
    estimatedSavingKgMonthly: 8
  },
  {
    id: "transport_02",
    category: "transport",
    title: "Use public transport one day this week",
    difficulty: "medium",
    cost: "low",
    estimatedSavingKgMonthly: 15
  },
  {
    id: "electricity_01",
    category: "electricity",
    title: "Reduce AC usage by 1 hour per day",
    difficulty: "easy",
    cost: "free",
    estimatedSavingKgMonthly: 12
  },
  {
    id: "food_01",
    category: "food",
    title: "Choose one lower-impact meal day",
    difficulty: "easy",
    cost: "free",
    estimatedSavingKgMonthly: 10
  },
  {
    id: "waste_01",
    category: "waste",
    title: "Separate dry and wet waste this week",
    difficulty: "easy",
    cost: "free",
    estimatedSavingKgMonthly: 4
  },
  {
    id: "shopping_01",
    category: "shopping",
    title: "Delay one non-essential purchase by 7 days",
    difficulty: "easy",
    cost: "free",
    estimatedSavingKgMonthly: 6
  }
];
```

## 12.2 Sorting Logic

```js
function getRecommendations(result, preference) {
  const highest = result.highestCategory;

  return actionLibrary
    .map(action => ({
      ...action,
      priority: action.category === highest ? 1 : 2
    }))
    .sort((a, b) => {
      if (a.priority !== b.priority) return a.priority - b.priority;
      if (preference?.budget === "low" && a.cost === "free") return -1;
      if (preference?.effort === "easy" && a.difficulty === "easy") return -1;
      return b.estimatedSavingKgMonthly - a.estimatedSavingKgMonthly;
    })
    .slice(0, 3);
}
```

---

# 13. Screen Specification

## Screen 1: Landing

### Components

```text
Header
Hero text
Companion SVG
Start button
Three feature cards
```

### Feature Cards

```text
Calculate
Understand
Reduce
```

---

## Screen 2: Assessment

### Components

```text
Questionnaire card
Progress indicator
Input groups
Submit button
```

### UX Rule

Keep the form in grouped sections:

```text
Home
Travel
Food
Lifestyle
Preferences
```

W3C recommends grouping related form controls to make forms easier to understand. ([W3C][8])

---

## Screen 3: Result Dashboard

### Components

```text
Total footprint card
Eco score ring
Category breakdown bars
Biggest contributor insight
Comparison text
```

### Example Dashboard Text

```text
Your estimated yearly footprint is 3,190 kg CO₂e.
Your biggest contributor is electricity.
Your Eco Score is 72 / 100.
```

---

## Screen 4: AI Companion

### Components

```text
Avatar SVG
Chat message area
Input box
Quick prompt buttons
```

### Quick Prompts

```text
Why is my footprint high?
What should I reduce first?
Give me free actions
Create a 7-day plan
```

---

## Screen 5: Action Plan

### Components

```text
Top 3 action cards
Impact estimate
Difficulty badge
Cost badge
Complete checkbox
Progress percentage
```

---

## Screen 6: What-if Simulator

### Components

```text
Electricity reduction slider
Commute reduction selector
Shopping reduction selector
Recalculate button
Savings result card
```

Use native HTML controls:

```html
<input type="range">
<select>
<button>
```

No slider library required.

---

# 14. Accessibility Specification

## Requirements

| Requirement           | Implementation                |
| --------------------- | ----------------------------- |
| Labels                | Use `<label for="">`          |
| Keyboard support      | All buttons and inputs native |
| Color contrast        | Dark text on light background |
| Screen reader support | Add `aria-label` where needed |
| Charts accessible     | Show text values beside bars  |
| Error handling        | Use visible messages          |
| Motion                | Avoid heavy animation         |

## Example Input

```html
<label for="electricity">Monthly electricity usage in kWh</label>
<input id="electricity" name="electricity" type="number" min="0" required>
<p class="hint">You can find this on your electricity bill.</p>
```

---

# 15. Security and Privacy Specification

## Requirements

```text
No login required
No exact address required
No API key
No external tracking
No third-party scripts
No personal data sent to server
Data stored only in browser localStorage
```

## Privacy Message

```text
Your data stays in your browser. This demo does not send your lifestyle inputs to any server.
```

---

# 16. Minimal Dependency Strategy

## Dependency Decision Table

| Need         | External Library? | Vanilla Alternative  |
| ------------ | ----------------: | -------------------- |
| Charts       |                No | CSS bars / SVG rings |
| Icons        |                No | Inline SVG           |
| Storage      |                No | localStorage         |
| Routing      |                No | Section anchors      |
| Assistant    |                No | Rule-based JS        |
| Styling      |                No | CSS variables        |
| Build system |                No | Direct HTML/CSS/JS   |
| Deployment   |                No | GitHub Pages         |

---

# 17. README Specification

Your README should include:

```text
Project title
Challenge vertical
Problem statement
Solution overview
Features
How the AI companion works
Calculation methodology
Assumptions
Tech stack
How to run locally
Repository constraints
Accessibility considerations
Security/privacy notes
Future improvements
```

## README Summary Example

```text
Carbon Companion AI is a lightweight browser-based sustainability assistant that helps individuals estimate, understand, and reduce their lifestyle carbon footprint.

The app uses a simple activity × emission factor model and a rule-based AI companion to provide personalized recommendations. It runs completely in the browser using HTML, CSS, JavaScript, inline SVG, and localStorage.
```

---

# 18. Submission Checklist

Before submitting:

```text
Repository is public
Only one branch exists
Repo size is under 10 MB
No node_modules
No build folder
No large image/video files
README is complete
index.html works directly
All form fields have labels
Assistant gives contextual answers
Actions save after refresh
Methodology and assumptions are visible
```

---

# 19. Development Milestones

## Milestone 1: Static UI

```text
Create index.html
Create style.css
Add hero section
Add assessment form
Add SVG logo/avatar
```

## Milestone 2: Calculator

```text
Create emission factor data
Read form values
Calculate category emissions
Calculate total footprint
Detect highest category
```

## Milestone 3: Dashboard

```text
Render total footprint
Render eco score
Render category bars
Render biggest insight
```

## Milestone 4: AI Companion

```text
Add chat UI
Add quick prompt buttons
Add intent detection
Add contextual responses
```

## Milestone 5: Actions and Storage

```text
Generate recommendations
Add action checkboxes
Save progress in localStorage
Add reset button
```

## Milestone 6: Polish

```text
Responsive design
Accessibility review
README
Final test
GitHub Pages deploy
```

---

# 20. Final Build Recommendation

Build it as a **static AI-style companion**, not a normal calculator.

The strongest version is:

```text
Carbon Companion AI
= Carbon calculator
+ Personalized insight engine
+ Rule-based AI chat companion
+ Weekly action tracker
+ What-if simulator
+ Inline SVG visual identity
```

This will look complete, stay under the repo size limit, avoid external dependencies, and still satisfy the challenge expectation of a “smart, dynamic assistant.”

[1]: https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages?utm_source=chatgpt.com "What is GitHub Pages?"
[2]: https://developer.mozilla.org/en-US/docs/Web/SVG?utm_source=chatgpt.com "SVG: Scalable Vector Graphics - MDN Web Docs"
[3]: https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage?utm_source=chatgpt.com "Window: localStorage property - Web APIs | MDN"
[4]: https://www.epa.gov/ghgemissions/carbon-footprint-calculator "Carbon Footprint Calculator | US EPA"
[5]: https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/svg?utm_source=chatgpt.com "<svg> - SVG - MDN Web Docs"
[6]: https://www.w3.org/WAI/tutorials/forms/labels/?utm_source=chatgpt.com "Labeling Controls | Web Accessibility Initiative (WAI)"
[7]: https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API?utm_source=chatgpt.com "Web Storage API - MDN Web Docs - Mozilla"
[8]: https://www.w3.org/WAI/tutorials/forms/grouping/?utm_source=chatgpt.com "Grouping Controls | Web Accessibility Initiative (WAI)"
