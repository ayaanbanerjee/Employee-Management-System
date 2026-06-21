const form = document.getElementById("loginForm");
const roleEl = document.getElementById("role");
const emailEl = document.getElementById("email");
const passEl = document.getElementById("password");
const agreeEl = document.getElementById("agree");
const errorMsg = document.getElementById("errorMsg");

/**
 * Demo auth rules (client-side only):
 * - Any valid email and password >= 6 characters works.
 * - Role is set from the dropdown (admin/user).
 * Replace with a real backend later if needed.
 */
form.addEventListener("submit", (e) => {
  e.preventDefault();
  errorMsg.textContent = "";

  const role = roleEl.value; // "admin" or "user"
  const email = emailEl.value.trim();
  const password = passEl.value;

  if (!role) {
    errorMsg.textContent = "Please choose a role.";
    roleEl.focus();
    return;
  }
  if (!email) {
    errorMsg.textContent = "Please enter your username or email.";
    emailEl.focus();
    return;
  }
  const pwdPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/;
  if (!pwdPattern.test(password)) {
    errorMsg.textContent = "Password must be at least 8 characters and include uppercase, lowercase, number, and special character (@$!%*?&).";
    passEl.focus();
    return;
  }
  if (!agreeEl.checked) {
    errorMsg.textContent = "Please agree to the terms & conditions.";
    agreeEl.focus();
    return;
  }

  // Save session + role
  localStorage.setItem("ems_logged_in", "true");
  localStorage.setItem("ems_role", role);
  localStorage.setItem("ems_user_email", email);

  // Redirect to app (same page for both roles by default)
  window.location.href = "index.html";
});
