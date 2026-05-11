// Regular expressions used to validate form values
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^\d{10}$/;
const cityPattern = /^[A-Za-z\s]+$/;
const passwordPattern = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*#?&]{8,}$/;

// Get registered users from localStorage
const getStoredUsers = () => JSON.parse(localStorage.getItem("travelMateUsers")) || [];

// Save registered users in localStorage
const saveUsers = (users) => {
  localStorage.setItem("travelMateUsers", JSON.stringify(users));
};

// Show an error message and red border for invalid inputs
const showError = (input, errorId, message) => {
  const errorElement = document.getElementById(errorId);
  input.classList.remove("is-valid");
  input.classList.add("is-invalid");
  if (errorElement) {
    errorElement.textContent = message;
  }
  return false;
};

// Clear error message and show green border for valid inputs
const showSuccess = (input, errorId) => {
  const errorElement = document.getElementById(errorId);
  input.classList.remove("is-invalid");
  input.classList.add("is-valid");
  if (errorElement) {
    errorElement.textContent = "";
  }
  return true;
};

// Check if a required field is empty
const validateRequired = (input, errorId, label) => {
  if (!input.value.trim()) {
    return showError(input, errorId, `${label} is required.`);
  }
  return showSuccess(input, errorId);
};

// Validate email format
const validateEmail = (input, errorId) => {
  if (!input.value.trim()) {
    return showError(input, errorId, "Email address is required.");
  }
  if (!emailPattern.test(input.value.trim())) {
    return showError(input, errorId, "Enter a valid email address.");
  }
  return showSuccess(input, errorId);
};

// Validate phone number with exactly 10 digits
const validatePhone = (input) => {
  if (!input.value.trim()) {
    return showError(input, "phoneError", "Phone number is required.");
  }
  if (!phonePattern.test(input.value.trim())) {
    return showError(input, "phoneError", "Phone number must contain exactly 10 digits.");
  }
  return showSuccess(input, "phoneError");
};

// Validate city/location with alphabets only
const validateCity = (input) => {
  if (!input.value.trim()) {
    return showError(input, "cityError", "Location or city is required.");
  }
  if (!cityPattern.test(input.value.trim())) {
    return showError(input, "cityError", "City must contain alphabets only.");
  }
  return showSuccess(input, "cityError");
};

// Validate password with at least 8 characters, letters and numbers
const validatePassword = (input, errorId) => {
  if (!input.value.trim()) {
    return showError(input, errorId, "Password is required.");
  }
  if (!passwordPattern.test(input.value.trim())) {
    return showError(input, errorId, "Password must be at least 8 characters with letters and numbers.");
  }
  return showSuccess(input, errorId);
};

// Check whether password and confirm password are same
const validateConfirmPassword = (passwordInput, confirmInput) => {
  if (!confirmInput.value.trim()) {
    return showError(confirmInput, "confirmPasswordError", "Confirm password is required.");
  }
  if (passwordInput.value !== confirmInput.value) {
    return showError(confirmInput, "confirmPasswordError", "Passwords do not match.");
  }
  return showSuccess(confirmInput, "confirmPasswordError");
};

// Show or hide password when eye button is clicked
const setupPasswordToggles = () => {
  document.querySelectorAll(".toggle-password").forEach((button) => {
    button.addEventListener("click", () => {
      const input = document.getElementById(button.dataset.target);
      const icon = button.querySelector("i");
      const isHidden = input.type === "password";

      input.type = isHidden ? "text" : "password";
      button.setAttribute("aria-label", isHidden ? "Hide password" : "Show password");
      icon.classList.toggle("bi-eye", !isHidden);
      icon.classList.toggle("bi-eye-slash", isHidden);
    });
  });
};

// Signup form validation and user registration
const setupSignupForm = () => {
  const form = document.getElementById("signupForm");
  if (!form) {
    return;
  }

  const fullName = document.getElementById("fullName");
  const email = document.getElementById("signupEmail");
  const phone = document.getElementById("phone");
  const city = document.getElementById("city");
  const password = document.getElementById("signupPassword");
  const confirmPassword = document.getElementById("confirmPassword");

  // Real-time validation while the user types
  fullName.addEventListener("input", () => validateRequired(fullName, "fullNameError", "Full name"));
  email.addEventListener("input", () => validateEmail(email, "signupEmailError"));
  phone.addEventListener("input", () => validatePhone(phone));
  city.addEventListener("input", () => validateCity(city));
  password.addEventListener("input", () => {
    validatePassword(password, "signupPasswordError");
    if (confirmPassword.value) {
      validateConfirmPassword(password, confirmPassword);
    }
  });
  confirmPassword.addEventListener("input", () => validateConfirmPassword(password, confirmPassword));

  // Validate all fields when signup form is submitted
  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const isValid =
      validateRequired(fullName, "fullNameError", "Full name") &&
      validateEmail(email, "signupEmailError") &&
      validatePhone(phone) &&
      validateCity(city) &&
      validatePassword(password, "signupPasswordError") &&
      validateConfirmPassword(password, confirmPassword);

    if (!isValid) {
      return;
    }

    const users = getStoredUsers();
    const normalizedEmail = email.value.trim().toLowerCase();
    const existingUser = users.find((user) => user.email === normalizedEmail);

    // Stop duplicate registration with the same email
    if (existingUser) {
      showError(email, "signupEmailError", "This email is already registered. Please sign in.");
      return;
    }

    // Store the new registered user
    users.push({
      fullName: fullName.value.trim(),
      email: normalizedEmail,
      phone: phone.value.trim(),
      city: city.value.trim(),
      password: password.value
    });

    saveUsers(users);
    alert("Registration successful. Please sign in with your registered email.");
    window.location.href = "SignIn.html";
  });
};

// Signin form validation and authentication
const setupSigninForm = () => {
  const form = document.getElementById("signinForm");
  if (!form) {
    return;
  }

  const email = document.getElementById("signinEmail");
  const password = document.getElementById("signinPassword");
  const message = document.getElementById("signinMessage");

  // Real-time validation while the user types
  email.addEventListener("input", () => {
    message.classList.add("d-none");
    validateEmail(email, "signinEmailError");
  });
  password.addEventListener("input", () => {
    message.classList.add("d-none");
    validateRequired(password, "signinPasswordError", "Password");
  });

  // Validate signin details when form is submitted
  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const isValid =
      validateEmail(email, "signinEmailError") &&
      validateRequired(password, "signinPasswordError", "Password");

    if (!isValid) {
      return;
    }

    const users = getStoredUsers();
    const normalizedEmail = email.value.trim().toLowerCase();
    const registeredUser = users.find((user) => user.email === normalizedEmail);

    // Check if email is already registered
    if (!registeredUser) {
      showError(email, "signinEmailError", "This email is not registered. Please create an account first.");
      message.classList.add("d-none");
      return;
    }

    // Check if entered password matches signup password
    if (registeredUser.password !== password.value) {
      showSuccess(email, "signinEmailError");
      showError(password, "signinPasswordError", "Incorrect password. Please enter your signup password.");
      message.classList.add("d-none");
      return;
    }

    // Redirect to tourist landing page after successful signin
    showSuccess(email, "signinEmailError");
    showSuccess(password, "signinPasswordError");
    message.classList.remove("d-none", "alert-danger");
    message.classList.add("alert-success");
    message.textContent = "Sign in successful. Redirecting to Tourist Landing Page...";

    setTimeout(() => {
      window.location.href = "travelapp.html";
    }, 800);
  });
};

// Start JavaScript after the HTML page is loaded
document.addEventListener("DOMContentLoaded", () => {
  setupPasswordToggles();
  setupSignupForm();
  setupSigninForm();
});
