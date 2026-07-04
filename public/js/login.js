const form     = document.getElementById("loginForm");
const roleEl   = document.getElementById("role");
const emailEl  = document.getElementById("email");
const passEl   = document.getElementById("password");
const agreeEl  = document.getElementById("agree");
const errorMsg = document.getElementById("errorMsg");

form.addEventListener("submit", (e) => {
  errorMsg.textContent = "";

  const role     = roleEl.value.trim();
  const email    = emailEl.value.trim();
  const password = passEl.value;

  if (!role) {
    e.preventDefault();
    errorMsg.textContent = "Please choose a role.";
    roleEl.focus();
    return;
  }
  if (!email) {
    e.preventDefault();
    errorMsg.textContent = "Please enter your username or email.";
    emailEl.focus();
    return;
  }
  if (password.length < 8) {
    e.preventDefault();
    errorMsg.textContent = "Password must be at least 8 characters.";
    passEl.focus();
    return;
  }
  if (!agreeEl.checked) {
    e.preventDefault();
    errorMsg.textContent = "Please agree to the terms & conditions.";
    return;
  }

  // All checks passed — let the form POST to /login naturally (no preventDefault)
});
