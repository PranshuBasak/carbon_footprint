/**
 * Calculate monthly electricity emissions in kg CO2e.
 * Formula: (electricityKwh * factor) / householdSize
 */
window.calculateElectricity = function(profile) {
  const kwh = parseFloat(profile.electricityKwh) || 0;
  const householdSize = Math.max(1, parseInt(profile.householdSize) || 1);
  const factor = window.emissionFactors.electricity.defaultKgPerKwh;
  return Math.round((kwh * factor) / householdSize);
};

/**
 * Calculate monthly transport emissions in kg CO2e.
 * Formula: weeklyCommuteKm * factor * (52 / 12)
 */
window.calculateTransport = function(profile) {
  const distance = parseFloat(profile.weeklyCommuteKm) || 0;
  const mode = profile.commuteMode || "walk";
  
  let factorKey = "walkKgPerKm";
  if (mode === "car") factorKey = "carKgPerKm";
  else if (mode === "bike") factorKey = "bikeKgPerKm";
  else if (mode === "bus") factorKey = "busKgPerKm";
  else if (mode === "train") factorKey = "trainKgPerKm";
  else if (mode === "walk") factorKey = "walkKgPerKm";
  else if (mode === "cycle") factorKey = "cycleKgPerKm";

  const factor = window.emissionFactors.transport[factorKey] !== undefined 
    ? window.emissionFactors.transport[factorKey] 
    : 0;

  const weeksPerMonth = 52 / 12;
  return Math.round(distance * factor * weeksPerMonth);
};

/**
 * Calculate monthly food emissions in kg CO2e.
 */
window.calculateFood = function(profile) {
  const diet = profile.dietType || "mixed";
  return window.emissionFactors.foodMonthly[diet] || 150;
};

/**
 * Calculate monthly waste emissions in kg CO2e.
 */
window.calculateWaste = function(profile) {
  const habit = profile.recyclingHabit || "medium";
  return window.emissionFactors.wasteMonthly[habit] || 18;
};

/**
 * Calculate monthly shopping emissions in kg CO2e.
 */
window.calculateShopping = function(profile) {
  const freq = profile.shoppingFrequency || "medium";
  return window.emissionFactors.shoppingMonthly[freq] || 45;
};

/**
 * Calculate monthly average flight emissions in kg CO2e.
 * Formula: (flightsPerYear * factor) / 12
 */
window.calculateFlights = function(profile) {
  const flights = parseFloat(profile.flightsPerYear) || 0;
  const factor = window.emissionFactors.flights.averageKgPerFlight;
  return Math.round((flights * factor) / 12);
};

/**
 * Calculate Eco Score from 0 to 100.
 * Formula: 100 - Math.min((yearlyKg / 6000) * 100, 100)
 */
window.calculateEcoScore = function(yearlyKg) {
  const max = 6000;
  const score = 100 - Math.min((yearlyKg / max) * 100, 100);
  return Math.round(score);
};

/**
 * Identify the category with the highest emission.
 */
window.getHighestCategory = function(categories) {
  let highestKey = "";
  let highestVal = -1;

  for (const [key, val] of Object.entries(categories)) {
    if (val > highestVal) {
      highestVal = val;
      highestKey = key;
    }
  }

  return highestKey;
};

/**
 * Calculate the total monthly and yearly footprint.
 * Returns a result object.
 */
window.calculateTotalFootprint = function(profile) {
  const electricity = window.calculateElectricity(profile);
  const transport = window.calculateTransport(profile);
  const food = window.calculateFood(profile);
  const waste = window.calculateWaste(profile);
  const shopping = window.calculateShopping(profile);
  const flightsMonthlyAverage = window.calculateFlights(profile);

  const categories = {
    electricity,
    transport,
    food,
    waste,
    shopping,
    flights: flightsMonthlyAverage
  };

  const totalMonthlyKg = electricity + transport + food + waste + shopping + flightsMonthlyAverage;
  const totalYearlyKg = totalMonthlyKg * 12;
  const ecoScore = window.calculateEcoScore(totalYearlyKg);
  const highestCategory = window.getHighestCategory(categories);

  return {
    totalMonthlyKg,
    totalYearlyKg,
    ecoScore,
    highestCategory,
    categories
  };
};
