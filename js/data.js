(function registerData(app) {
  app.data.emissionFactors = {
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

  app.data.actionLibrary = [
    {
      id: "transport_01",
      category: "transport",
      title: "Replace two short vehicle trips this week",
      difficulty: "easy",
      cost: "free",
      estimatedSavingKgMonthly: 8,
      explanation: "Walking or cycling for short trips instead of driving is one of the easiest ways to cut fuel emissions immediately."
    },
    {
      id: "transport_02",
      category: "transport",
      title: "Use public transport one day this week",
      difficulty: "medium",
      cost: "low",
      estimatedSavingKgMonthly: 15,
      explanation: "Buses and trains emit significantly less CO2 per passenger mile. Leaving your car home once a week makes a real difference."
    },
    {
      id: "transport_03",
      category: "transport",
      title: "Carpool or ride-share for your commutes",
      difficulty: "easy",
      cost: "free",
      estimatedSavingKgMonthly: 20,
      explanation: "Sharing rides divides the travel footprint among all passengers and reduces traffic congestion."
    },
    {
      id: "electricity_01",
      category: "electricity",
      title: "Reduce AC or heater usage by 1 hour daily",
      difficulty: "easy",
      cost: "free",
      estimatedSavingKgMonthly: 12,
      explanation: "Heating and cooling are the heaviest power consumers in homes. Small duration changes scale up to significant savings."
    },
    {
      id: "electricity_02",
      category: "electricity",
      title: "Switch out 5 primary bulbs to LEDs",
      difficulty: "easy",
      cost: "low",
      estimatedSavingKgMonthly: 6,
      explanation: "LEDs use up to 75% less energy than standard incandescent bulbs, and they last much longer."
    },
    {
      id: "electricity_03",
      category: "electricity",
      title: "Turn off standby power switches",
      difficulty: "easy",
      cost: "free",
      estimatedSavingKgMonthly: 4,
      explanation: "Appliances on standby, also called phantom load, consume power. Switch them off at the outlet when not in use."
    },
    {
      id: "food_01",
      category: "food",
      title: "Swap beef or lamb for a plant meal twice a week",
      difficulty: "easy",
      cost: "free",
      estimatedSavingKgMonthly: 14,
      explanation: "Red meat requires substantial land and water resources. Shifting meals reduces carbon and methane generation."
    },
    {
      id: "food_02",
      category: "food",
      title: "Commit to a zero-food-waste week",
      difficulty: "medium",
      cost: "free",
      estimatedSavingKgMonthly: 10,
      explanation: "Planning meals and using leftovers prevents organic waste, which otherwise produces greenhouse gases in landfills."
    },
    {
      id: "waste_01",
      category: "waste",
      title: "Separate wet compostables and dry recyclables",
      difficulty: "easy",
      cost: "free",
      estimatedSavingKgMonthly: 5,
      explanation: "Proper sorting ensures recyclables do not end up in landfills, and organic waste can be converted into compost."
    },
    {
      id: "waste_02",
      category: "waste",
      title: "Refuse single-use shopping bags completely",
      difficulty: "easy",
      cost: "low",
      estimatedSavingKgMonthly: 3,
      explanation: "Plastic bags require fossil fuel production and are highly persistent. Bring your own reusable cloth bags instead."
    },
    {
      id: "shopping_01",
      category: "shopping",
      title: "Delay non-essential online shopping by 7 days",
      difficulty: "easy",
      cost: "free",
      estimatedSavingKgMonthly: 7,
      explanation: "A cooling-off period eliminates impulse buying, reducing manufacturing demand and individual packaging waste."
    },
    {
      id: "shopping_02",
      category: "shopping",
      title: "Buy pre-loved or second-hand items",
      difficulty: "easy",
      cost: "free",
      estimatedSavingKgMonthly: 18,
      explanation: "Buying second-hand recirculates existing materials, bypassing the carbon footprint of manufacturing and shipping new goods."
    },
    {
      id: "flights_01",
      category: "flights",
      title: "Replace one domestic flight with train travel",
      difficulty: "hard",
      cost: "low",
      estimatedSavingKgMonthly: 20,
      explanation: "Trains emit far less CO2 per kilometer than commercial aviation, making them a strong choice for mid-range travel."
    }
  ];

  app.data.assistantReplies = {
    greetings: [
      "Hello! I am Terra, your friendly climate coach. How can I help you understand or reduce your carbon footprint today?",
      "Hi there! Terra here. Ready to make some positive climate choices? Ask me anything about your carbon results or how to save energy!",
      "Welcome! I am Terra. I can explain your footprint breakdown, suggest free actions, or create a 7-day sustainability plan. What's on your mind?"
    ],
    motivation: {
      observation: "Changing lifestyle habits can feel overwhelming, and nobody expects you to be perfect.",
      reason: "Sustained, small habits adopted by many people are far more impactful than a few people doing things perfectly.",
      action: "Pick just one easy and free action from your action plan and try it for a week.",
      impact: "Successfully completing one action builds momentum and creates consistent carbon savings.",
      encouragement: "You've got this! Every kg of CO2e saved is a win for the planet."
    },
    fallback: {
      observation: "I'm not quite sure about that exact question, but I'm here to help with your sustainability goals.",
      reason: "My knowledge is focused on household energy, transport, waste, food, shopping, and flights.",
      action: "Try asking me: 'Why is my footprint high?', 'What should I reduce first?', 'Give me free actions', or 'Make a 7-day plan'.",
      impact: "Focusing on these core areas will give you the most practical steps to reduce emissions.",
      encouragement: "Let's explore one of these areas together."
    }
  };
})(window.CarbonCompanion);
