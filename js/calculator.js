(function registerCalculator(app) {
  const { data, utils } = app;

  function calculateElectricity(profile) {
    const kwh = utils.toNonNegativeNumber(profile.electricityKwh);
    const householdSize = utils.toPositiveInteger(profile.householdSize);
    const factor = data.emissionFactors.electricity.defaultKgPerKwh;
    return utils.roundKg((kwh * factor) / householdSize);
  }

  function calculateTransport(profile) {
    const distance = utils.toNonNegativeNumber(profile.weeklyCommuteKm);
    const factorKeysByMode = {
      car: "carKgPerKm",
      bike: "bikeKgPerKm",
      bus: "busKgPerKm",
      train: "trainKgPerKm",
      walk: "walkKgPerKm",
      cycle: "cycleKgPerKm"
    };
    const factorKey = factorKeysByMode[profile.commuteMode || "walk"] || "walkKgPerKm";
    const factor = data.emissionFactors.transport[factorKey] ?? 0;
    return utils.roundKg(distance * factor * (52 / 12));
  }

  function calculateFood(profile) {
    return data.emissionFactors.foodMonthly[profile.dietType || "mixed"] || 150;
  }

  function calculateWaste(profile) {
    return data.emissionFactors.wasteMonthly[profile.recyclingHabit || "medium"] || 18;
  }

  function calculateShopping(profile) {
    return data.emissionFactors.shoppingMonthly[profile.shoppingFrequency || "medium"] || 45;
  }

  function calculateFlights(profile) {
    const flights = utils.toNonNegativeNumber(profile.flightsPerYear);
    const factor = data.emissionFactors.flights.averageKgPerFlight;
    return utils.roundKg((flights * factor) / 12);
  }

  function calculateEcoScore(yearlyKg) {
    const safeYearlyKg = utils.toNonNegativeNumber(yearlyKg);
    const score = 100 - Math.min((safeYearlyKg / 6000) * 100, 100);
    return Math.round(score);
  }

  function getHighestCategory(categories) {
    return Object.entries(categories).reduce(
      (highest, [key, value]) => (value > highest.value ? { key, value } : highest),
      { key: "", value: -1 }
    ).key;
  }

  function calculateTotalFootprint(profile) {
    const categories = {
      electricity: calculateElectricity(profile),
      transport: calculateTransport(profile),
      food: calculateFood(profile),
      waste: calculateWaste(profile),
      shopping: calculateShopping(profile),
      flights: calculateFlights(profile)
    };

    const totalMonthlyKg = Object.values(categories).reduce((sum, value) => sum + value, 0);
    const totalYearlyKg = totalMonthlyKg * 12;

    return {
      totalMonthlyKg,
      totalYearlyKg,
      ecoScore: calculateEcoScore(totalYearlyKg),
      highestCategory: getHighestCategory(categories),
      categories
    };
  }

  app.calculator = {
    calculateElectricity,
    calculateTransport,
    calculateFood,
    calculateWaste,
    calculateShopping,
    calculateFlights,
    calculateEcoScore,
    getHighestCategory,
    calculateTotalFootprint
  };
})(window.CarbonCompanion);
