const PROFILE_KEY = "carbon_companion_profile";
const RESULT_KEY = "carbon_companion_result";
const COMPLETED_ACTIONS_KEY = "carbon_companion_completed_actions";

/**
 * Save user profile to localStorage.
 */
window.saveProfile = function(profile) {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch (e) {
    console.error("Failed to save profile to localStorage:", e);
  }
};

/**
 * Load user profile from localStorage. Returns null if not found.
 */
window.loadProfile = function() {
  try {
    const data = localStorage.getItem(PROFILE_KEY);
    return data ? JSON.parse(data) : null;
  } catch (e) {
    console.error("Failed to load profile from localStorage:", e);
    return null;
  }
};

/**
 * Save footprint calculation results to localStorage.
 */
window.saveResult = function(result) {
  try {
    localStorage.setItem(RESULT_KEY, JSON.stringify(result));
  } catch (e) {
    console.error("Failed to save result to localStorage:", e);
  }
};

/**
 * Load footprint calculation results from localStorage. Returns null if not found.
 */
window.loadResult = function() {
  try {
    const data = localStorage.getItem(RESULT_KEY);
    return data ? JSON.parse(data) : null;
  } catch (e) {
    console.error("Failed to load result from localStorage:", e);
    return null;
  }
};

/**
 * Save completed action IDs array to localStorage.
 */
window.saveCompletedActions = function(actionIds) {
  try {
    localStorage.setItem(COMPLETED_ACTIONS_KEY, JSON.stringify(actionIds));
  } catch (e) {
    console.error("Failed to save completed actions to localStorage:", e);
  }
};

/**
 * Load completed action IDs array from localStorage. Returns empty array if not found.
 */
window.loadCompletedActions = function() {
  try {
    const data = localStorage.getItem(COMPLETED_ACTIONS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error("Failed to load completed actions from localStorage:", e);
    return [];
  }
};

/**
 * Clear all data stored in localStorage for this app.
 */
window.clearAllData = function() {
  try {
    localStorage.removeItem(PROFILE_KEY);
    localStorage.removeItem(RESULT_KEY);
    localStorage.removeItem(COMPLETED_ACTIONS_KEY);
  } catch (e) {
    console.error("Failed to clear localStorage:", e);
  }
};
