const form     = document.getElementById("loginForm");
const roleEl   = document.getElementById("role");
const emailEl  = document.getElementById("email");
const passEl   = document.getElementById("password");
const agreeEl  = document.getElementById("agree");
const errorMsg = document.getElementById("errorMsg");

// Show server-side error if redirected back with ?error=
const params = new URLSearchParams(window.location.search);
if (params.get("error") === "invalid") {
  errorMsg.textContent = "Invalid email or password. Please try again.";
} else if (params.get("error") === "agree") {
  errorMsg.textContent = "You must agree to the terms & conditions.";
}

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
  if (!password) {
    e.preventDefault();
    errorMsg.textContent = "Please enter your password.";
    passEl.focus();
    return;
  }
  if (!agreeEl.checked) {
    e.preventDefault();
    errorMsg.textContent = "Please agree to the terms & conditions.";
    return;
  }
  // All good — let form POST to /login naturally
});
