const form = document.getElementById("registrationForm");
const reviewBtn = document.getElementById("reviewBtn");
const resetBtn = document.getElementById("resetBtn");
const painLevel = document.getElementById("painLevel");
const painValue = document.getElementById("painValue");
const userId = document.getElementById("userId");
const password = document.getElementById("password");
const confirmPassword = document.getElementById("confirmPassword");
const dob = document.getElementById("dob");
const todayDate = document.getElementById("todayDate");

function init() {
  if (!form || !reviewBtn || !resetBtn || !painLevel || !painValue || !userId || !password || !confirmPassword || !dob || !todayDate) {
    console.error("One or more required HTML elements were not found. Check your IDs and file links.");
    return;
  }

  setTodayDate();
  setDobLimits();
  updatePainValue();

  painLevel.addEventListener("input", updatePainValue);

  userId.addEventListener("input", () => {
    userId.value = userId.value.toLowerCase().replace(/\s+/g, "");
    validateField(userId);
    validatePasswordRules();
  });

  password.addEventListener("input", () => {
    validateField(password);
    validatePasswordRules();
  });

  confirmPassword.addEventListener("input", validatePasswordRules);

  const fields = form.querySelectorAll("input, select, textarea");
  fields.forEach((field) => {
    field.addEventListener("blur", () => validateField(field));

    if (field.type !== "checkbox" && field.type !== "radio") {
      field.addEventListener("input", () => {
        if (field.id !== "password" && field.id !== "confirmPassword" && field.id !== "userId") {
          validateField(field);
        }
      });
    }
  });

  reviewBtn.addEventListener("click", handleReview);
  form.addEventListener("submit", handleSubmit);
  resetBtn.addEventListener("click", handleReset);
}

function setTodayDate() {
  const now = new Date();
  const formatted = now.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric"
  });
  todayDate.textContent = `Today's Date: ${formatted}`;
}

function setDobLimits() {
  const today = new Date();
  dob.max = formatDateInput(today);

  const minDate = new Date();
  minDate.setFullYear(today.getFullYear() - 120);
  dob.min = formatDateInput(minDate);
}

function formatDateInput(dateObj) {
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, "0");
  const day = String(dateObj.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function updatePainValue() {
  painValue.textContent = painLevel.value;
}

function handleReview() {
  const allValid = validateEntireForm();
  displayReview(allValid);
}

function handleSubmit(event) {
  event.preventDefault();
  const allValid = validateEntireForm();
  displayReview(allValid);

  if (!allValid) {
    alert("Please fix the errors before submitting.");
    return;
  }

  alert("Form is valid and ready for submission.");
}

function handleReset() {
  setTimeout(() => {
    clearAllErrors();

    const fields = form.querySelectorAll("input, select, textarea");
    fields.forEach((field) => {
      field.classList.remove("invalid", "valid");
    });

    painLevel.value = 5;
    updatePainValue();

    document.getElementById("reviewTable").classList.add("hidden");
    document.getElementById("reviewMessage").innerHTML =
      'Click <strong>Review</strong> to display the form information here.';
  }, 0);
}

function validateEntireForm() {
  let valid = true;

  const fields = form.querySelectorAll("input, select, textarea");
  fields.forEach((field) => {
    if (field.type === "button" || field.type === "submit" || field.type === "reset") {
      return;
    }

    if (field.type === "checkbox" || field.type === "radio") {
      return;
    }

    const fieldValid = validateField(field);
    if (!fieldValid) {
      valid = false;
    }
  });

  if (!validateConditions()) valid = false;
  if (!validateVaccinated()) valid = false;
  if (!validatePasswordRules()) valid = false;

  return valid;
}

function validateField(field) {
  if (!field.id) return true;

  let errorMessage = "";
  const value = field.value.trim();

  if (field.id === "address2") {
    if (value !== "" && value.length < 2) {
      errorMessage = "If entered, Address Line 2 must be 2 to 30 characters.";
    }
  } else if (field.id === "dob") {
    errorMessage = validateDob();
  } else if (field.id === "symptoms") {
    if (field.value.includes('"')) {
      errorMessage = 'Symptoms cannot contain double quotes.';
    }
  } else if (field.id === "state") {
    if (field.value === "") {
      errorMessage = "Please select a state.";
    }
  } else if (field.required && value === "") {
    errorMessage = "This field is required.";
  } else if (value !== "" && !field.checkValidity()) {
    errorMessage = getGenericError(field);
  }

  setFieldState(field, `${field.id}Error`, errorMessage);
  return errorMessage === "";
}

function validateDob() {
  if (dob.value.trim() === "") {
    return "Date of birth is required.";
  }

  const selectedDate = new Date(`${dob.value}T00:00:00`);
  const today = new Date();
  const oldest = new Date();
  oldest.setFullYear(today.getFullYear() - 120);

  if (selectedDate > today) {
    return "Date of birth cannot be in the future.";
  }

  if (selectedDate < oldest) {
    return "Date of birth cannot be more than 120 years ago.";
  }

  return "";
}

function validateConditions() {
  const checked = document.querySelectorAll('input[name="conditions"]:checked');
  const errorEl = document.getElementById("conditionsError");

  if (checked.length === 0) {
    errorEl.textContent = "Please select at least one condition.";
    return false;
  }

  errorEl.textContent = "";
  return true;
}

function validateVaccinated() {
  const selected = document.querySelector('input[name="vaccinated"]:checked');
  const errorEl = document.getElementById("vaccinatedError");

  if (!selected) {
    errorEl.textContent = "Please select a vaccination status.";
    return false;
  }

  errorEl.textContent = "";
  return true;
}

function validatePasswordRules() {
  let valid = true;
  let passwordError = "";
  let confirmError = "";

  const pass = password.value;
  const confirm = confirmPassword.value;
  const uid = userId.value.toLowerCase();
  const firstName = document.getElementById("firstName").value.trim().toLowerCase();
  const lastName = document.getElementById("lastName").value.trim().toLowerCase();

  const passwordPattern =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#%^&*()\-_=+\\/<>.,`~])[A-Za-z\d!@#%^&*()\-_=+\\/<>.,`~]{8,30}$/;

  if (pass.trim() === "") {
    passwordError = "Password is required.";
    valid = false;
  } else if (pass.includes('"')) {
    passwordError = 'Password cannot contain double quotes.';
    valid = false;
  } else if (!passwordPattern.test(pass)) {
    passwordError =
      "Password must be 8-30 characters and include uppercase, lowercase, number, and special character.";
    valid = false;
  } else if (uid && pass.toLowerCase() === uid) {
    passwordError = "Password cannot equal the User ID.";
    valid = false;
  } else if (uid && pass.toLowerCase().includes(uid)) {
    passwordError = "Password cannot contain the User ID.";
    valid = false;
  } else if (firstName && pass.toLowerCase().includes(firstName)) {
    passwordError = "Password cannot contain your first name.";
    valid = false;
  } else if (lastName && pass.toLowerCase().includes(lastName)) {
    passwordError = "Password cannot contain your last name.";
    valid = false;
  }

  if (confirm.trim() === "") {
    confirmError = "Please re-enter your password.";
    valid = false;
  } else if (pass !== confirm) {
    confirmError = "Passwords do not match.";
    valid = false;
  }

  setFieldState(password, "passwordError", passwordError);
  setFieldState(confirmPassword, "confirmPasswordError", confirmError);

  return valid;
}

function getGenericError(field) {
  switch (field.id) {
    case "firstName":
      return "First name must be 1-30 characters using letters, apostrophes, or dashes only.";
    case "middleInitial":
      return "Middle initial must be one letter only.";
    case "lastName":
      return "Last name must be 1-30 valid characters.";
    case "idNumber":
      return "ID number must be 4-20 letters or numbers.";
    case "email":
      return "Enter a valid email in the format name@domain.tld.";
    case "phone":
      return "Phone must be in the format 000-000-0000.";
    case "address1":
      return "Address Line 1 must be 2-30 characters.";
    case "city":
      return "City must be 2-30 characters.";
    case "zip":
      return "Zip must be 12345 or 12345-6789.";
    case "userId":
      return "User ID must be 5-30 characters, start with a letter, and contain no spaces.";
    default:
      return "Please correct this field.";
  }
}

function setFieldState(field, errorId, message) {
  const errorEl = document.getElementById(errorId);
  if (!errorEl) return;

  errorEl.textContent = message;

  field.classList.remove("invalid", "valid");

  if (message) {
    field.classList.add("invalid");
  } else if (field.value.trim() !== "" || (field.tagName === "SELECT" && field.value !== "")) {
    field.classList.add("valid");
  }
}

function clearAllErrors() {
  const errorEls = document.querySelectorAll(".error");
  errorEls.forEach((el) => {
    el.textContent = "";
  });
}

function displayReview(allValid) {
  const reviewTable = document.getElementById("reviewTable");
  const reviewMessage = document.getElementById("reviewMessage");

  reviewTable.classList.remove("hidden");
  reviewMessage.innerHTML = allValid
    ? '<span class="pass">All required fields currently pass validation.</span>'
    : '<span class="fail">Some fields have errors. Review the status column.</span>';

  const fullName = [
    document.getElementById("firstName").value.trim(),
    document.getElementById("middleInitial").value.trim(),
    document.getElementById("lastName").value.trim()
  ]
    .filter(Boolean)
    .join(" ");

  const zipValue = document.getElementById("zip").value.trim();
  const truncatedZip = zipValue.substring(0, 5);

  const addressLines = [
    document.getElementById("address1").value.trim(),
    document.getElementById("address2").value.trim(),
    `${document.getElementById("city").value.trim()}, ${document.getElementById("state").value} ${truncatedZip}`
  ].filter(Boolean);

  const checkedConditions = Array.from(
    document.querySelectorAll('input[name="conditions"]:checked')
  ).map((item) => item.value);

  const vaccinated = document.querySelector('input[name="vaccinated"]:checked');
  const symptoms = document.getElementById("symptoms").value.trim() || "No symptoms entered.";
  const maskedId = "*".repeat(Math.max(document.getElementById("idNumber").value.length, 4));
  const maskedPassword = "*".repeat(Math.max(password.value.length, 8));

  setReviewRow("reviewName", fullName || "N/A", "reviewNameStatus", buildStatusText("firstName", "middleInitial", "lastName"));
  setReviewRow("reviewDob", formatReviewDate(dob.value), "reviewDobStatus", buildSingleStatus("dob"));
  setReviewRow("reviewIdNumber", maskedId, "reviewIdNumberStatus", buildSingleStatus("idNumber"));
  setReviewRow("reviewEmail", document.getElementById("email").value.trim(), "reviewEmailStatus", buildSingleStatus("email"));
  setReviewRow("reviewPhone", document.getElementById("phone").value.trim(), "reviewPhoneStatus", buildSingleStatus("phone"));
  setReviewRow("reviewAddress", addressLines.join("\n"), "reviewAddressStatus", buildAddressStatus());
  setReviewRow("reviewConditions", checkedConditions.length ? checkedConditions.join(", ") : "None selected", "reviewConditionsStatus", getConditionsStatus());
  setReviewRow("reviewVaccinated", vaccinated ? vaccinated.value : "None selected", "reviewVaccinatedStatus", getVaccinatedStatus());
  setReviewRow("reviewPain", `${painLevel.value} / 10`, "reviewPainStatus", statusMarkup(true, "PASS"));
  setReviewRow("reviewSymptoms", symptoms, "reviewSymptomsStatus", buildSingleStatus("symptoms", true));
  setReviewRow("reviewUserId", userId.value.trim(), "reviewUserIdStatus", buildSingleStatus("userId"));
  setReviewRow("reviewPassword", maskedPassword, "reviewPasswordStatus", getPasswordStatus());
}

function setReviewRow(valueId, valueText, statusId, statusHtml) {
  document.getElementById(valueId).textContent = valueText;
  document.getElementById(statusId).innerHTML = statusHtml;
}

function buildStatusText(...fieldIds) {
  for (const id of fieldIds) {
    const errorEl = document.getElementById(`${id}Error`);
    if (errorEl && errorEl.textContent.trim() !== "") {
      return statusMarkup(false, `ERROR: ${errorEl.textContent}`);
    }
  }
  return statusMarkup(true, "PASS");
}

function buildSingleStatus(fieldId, optional = false) {
  const field = document.getElementById(fieldId);
  const errorEl = document.getElementById(`${fieldId}Error`);
  const errorText = errorEl ? errorEl.textContent.trim() : "";

  if (optional && field.value.trim() === "" && errorText === "") {
    return statusMarkup(true, "PASS");
  }

  return errorText ? statusMarkup(false, `ERROR: ${errorText}`) : statusMarkup(true, "PASS");
}

function buildAddressStatus() {
  const ids = ["address1", "address2", "city", "state", "zip"];
  for (const id of ids) {
    const errorEl = document.getElementById(`${id}Error`);
    if (errorEl && errorEl.textContent.trim() !== "") {
      return statusMarkup(false, `ERROR: ${errorEl.textContent}`);
    }
  }
  return statusMarkup(true, "PASS");
}

function getConditionsStatus() {
  const errorText = document.getElementById("conditionsError").textContent.trim();
  return errorText ? statusMarkup(false, `ERROR: ${errorText}`) : statusMarkup(true, "PASS");
}

function getVaccinatedStatus() {
  const errorText = document.getElementById("vaccinatedError").textContent.trim();
  return errorText ? statusMarkup(false, `ERROR: ${errorText}`) : statusMarkup(true, "PASS");
}

function getPasswordStatus() {
  const passwordErr = document.getElementById("passwordError").textContent.trim();
  const confirmErr = document.getElementById("confirmPasswordError").textContent.trim();

  if (passwordErr) return statusMarkup(false, `ERROR: ${passwordErr}`);
  if (confirmErr) return statusMarkup(false, `ERROR: ${confirmErr}`);

  return statusMarkup(true, "PASS");
}

function statusMarkup(isPass, text) {
  return `<span class="${isPass ? "pass" : "fail"}">${text}</span>`;
}

function formatReviewDate(dateValue) {
  if (!dateValue) return "N/A";
  const [year, month, day] = dateValue.split("-");
  return `${month}/${day}/${year}`;
}

init();