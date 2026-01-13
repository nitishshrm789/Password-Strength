// Get DOM Elements
const passwordInput = document.getElementById("password");
const toggleBtn = document.getElementById("toggleBtn");
const strengthMeter = document.getElementById("strengthMeter");
const strengthLabel = document.getElementById("strengthLabel");
const lengthValue = document.getElementById("lengthValue");
const scoreValue = document.getElementById("scoreValue");
const suggestionsDiv = document.getElementById("suggestions");

// Requirement elements
const requirements = {
  length: document.getElementById("req-length"),
  uppercase: document.getElementById("req-uppercase"),
  lowercase: document.getElementById("req-lowercase"),
  number: document.getElementById("req-number"),
  special: document.getElementById("req-special"),
};

// Regular expressions for validation
const patterns = {
  uppercase: /[A-Z]/,
  lowercase: /[a-z]/,
  number: /\d/,
  special: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/,
};

// Strength levels
const strengths = {
  "Very Weak": { label: "Very Weak", color: "very-weak", minScore: 0 },
  Weak: { label: "Weak", color: "weak", minScore: 20 },
  Fair: { label: "Fair", color: "fair", minScore: 40 },
  Good: { label: "Good", color: "good", minScore: 60 },
  Strong: { label: "Strong", color: "strong", minScore: 80 },
};

// Event Listeners
passwordInput.addEventListener("input", handlePasswordChange);
toggleBtn.addEventListener("click", togglePasswordVisibility);

// Main password change handler
function handlePasswordChange() {
  const password = passwordInput.value;

  // Update length
  lengthValue.textContent = password.length;

  // Check requirements
  checkRequirements(password);

  // Calculate strength
  const strength = calculateStrength(password);

  // Update UI
  updateStrengthUI(strength);

  // Update suggestions
  updateSuggestions(password, strength);
}

// Check individual requirements
function checkRequirements(password) {
  const checks = {
    length: password.length >= 8,
    uppercase: patterns.uppercase.test(password),
    lowercase: patterns.lowercase.test(password),
    number: patterns.number.test(password),
    special: patterns.special.test(password),
  };

  // Update requirement UI
  Object.keys(checks).forEach((key) => {
    const element = requirements[key];
    if (checks[key]) {
      element.classList.add("met");
    } else {
      element.classList.remove("met");
    }
  });

  return checks;
}

// Calculate password strength score
function calculateStrength(password) {
  if (password.length === 0) {
    return {
      score: 0,
      strength: "Very Weak",
      checks: {
        length: false,
        uppercase: false,
        lowercase: false,
        number: false,
        special: false,
      },
    };
  }

  let score = 0;
  const checks = {
    length: password.length >= 8,
    uppercase: patterns.uppercase.test(password),
    lowercase: patterns.lowercase.test(password),
    number: patterns.number.test(password),
    special: patterns.special.test(password),
  };

  // Length scoring
  if (password.length >= 8) score += 10;
  if (password.length >= 12) score += 10;
  if (password.length >= 16) score += 10;

  // Character type scoring
  if (checks.uppercase) score += 15;
  if (checks.lowercase) score += 15;
  if (checks.number) score += 15;
  if (checks.special) score += 20;

  // Variety scoring (bonus for mixing different types)
  const typeCount = Object.values(checks).filter(Boolean).length;
  if (typeCount >= 3) score += 10;
  if (typeCount === 5) score += 5;

  // Penalty for common patterns
  if (hasSequentialCharacters(password)) score -= 10;
  if (hasRepeatingCharacters(password)) score -= 5;

  // Normalize score to 0-100
  score = Math.min(100, Math.max(0, score));

  // Determine strength level
  let strength = "Very Weak";
  if (score >= 80) strength = "Strong";
  else if (score >= 60) strength = "Good";
  else if (score >= 40) strength = "Fair";
  else if (score >= 20) strength = "Weak";

  return { score, strength, checks };
}

// Check for sequential characters (e.g., "abc", "123")
function hasSequentialCharacters(password) {
  for (let i = 0; i < password.length - 2; i++) {
    const code = password.charCodeAt(i);
    const nextCode = password.charCodeAt(i + 1);
    const afterNextCode = password.charCodeAt(i + 2);

    if (nextCode === code + 1 && afterNextCode === code + 2) {
      return true;
    }
  }
  return false;
}

// Check for repeating characters (e.g., "aaa", "111")
function hasRepeatingCharacters(password) {
  return /(.)\1{2,}/.test(password);
}

// Update strength UI
function updateStrengthUI(strengthData) {
  const { score, strength } = strengthData;

  // Update meter
  strengthMeter.className = "strength-meter-fill";
  if (strength !== "-") {
    strengthMeter.classList.add(strengths[strength].color);
  }

  // Update label
  strengthLabel.textContent = strength;

  // Update score
  scoreValue.textContent = score + "%";
}

// Update suggestions
function updateSuggestions(password, strengthData) {
  if (password.length === 0) {
    suggestionsDiv.classList.remove("show", "warning", "success");
    suggestionsDiv.innerHTML = "";
    return;
  }

  const suggestions = [];

  if (strengthData.score >= 80) {
    suggestionsDiv.innerHTML = "✓ Great! Your password is very strong.";
    suggestionsDiv.className = "suggestions show success";
  } else {
    if (!strengthData.checks.length) {
      suggestions.push("• Add more characters (aim for 12+)");
    }
    if (!strengthData.checks.uppercase) {
      suggestions.push("• Include uppercase letters (A-Z)");
    }
    if (!strengthData.checks.lowercase) {
      suggestions.push("• Include lowercase letters (a-z)");
    }
    if (!strengthData.checks.number) {
      suggestions.push("• Add numbers (0-9)");
    }
    if (!strengthData.checks.special) {
      suggestions.push("• Add special characters (!@#$%^&*)");
    }

    if (suggestions.length > 0) {
      suggestionsDiv.innerHTML = suggestions.join("<br>");
      suggestionsDiv.className = "suggestions show warning";
    }
  }
}

// Toggle password visibility
function togglePasswordVisibility() {
  const isPassword = passwordInput.type === "password";

  if (isPassword) {
    passwordInput.type = "text";
    toggleBtn.innerHTML = '<span class="eye-icon">🙈</span>';
  } else {
    passwordInput.type = "password";
    toggleBtn.innerHTML = '<span class="eye-icon">👁️</span>';
  }
}

// Initialize
document.addEventListener("DOMContentLoaded", () => {
  // Set initial strength meter to empty
  strengthMeter.classList.remove("very-weak", "weak", "fair", "good", "strong");
});
