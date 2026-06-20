(function registerStorage(app) {
  const PROFILE_KEY = "carbon_companion_profile";
  const RESULT_KEY = "carbon_companion_result";
  const COMPLETED_ACTIONS_KEY = "carbon_companion_completed_actions";

  function saveJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error(`Failed to save ${key} to localStorage:`, error);
    }
  }

  function loadJson(key, fallback) {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : fallback;
    } catch (error) {
      return fallback;
    }
  }

  function removeKeys(keys) {
    try {
      keys.forEach((key) => localStorage.removeItem(key));
    } catch (error) {
      console.error("Failed to clear localStorage:", error);
    }
  }

  app.storage = {
    saveProfile(profile) {
      saveJson(PROFILE_KEY, profile);
    },
    loadProfile() {
      return loadJson(PROFILE_KEY, null);
    },
    saveResult(result) {
      saveJson(RESULT_KEY, result);
    },
    loadResult() {
      return loadJson(RESULT_KEY, null);
    },
    saveCompletedActions(actionIds) {
      saveJson(COMPLETED_ACTIONS_KEY, actionIds);
    },
    loadCompletedActions() {
      return loadJson(COMPLETED_ACTIONS_KEY, []);
    },
    clearAllData() {
      removeKeys([PROFILE_KEY, RESULT_KEY, COMPLETED_ACTIONS_KEY]);
    }
  };
})(window.CarbonCompanion);
