// auth.js
document.addEventListener("DOMContentLoaded", () => {

  // ======================
  // AUTO REDIRECT
  // ======================
  if (localStorage.getItem("loggedIn") === "true") {
    const page = window.location.pathname;
    if (page.includes("login.html") || page.includes("signup.html")) {
      window.location.href = "main.html";
      return;
    }
  }

  // ======================
  // LOCAL DATABASE
  // ======================
  function saveUser(user) {
    localStorage.setItem("user", JSON.stringify(user));
  }

  function getUser() {
    return JSON.parse(localStorage.getItem("user"));
  }

  // ======================
  // SIGNUP
  // ======================
  const signupBtn = document.getElementById("signupBtn");
  if (signupBtn) {
    signupBtn.addEventListener("click", () => {

      const name = document.getElementById("signName").value.trim();
      const email = document.getElementById("signEmail").value.trim();
      const pass = document.getElementById("signPass").value;
      const cpass = document.getElementById("signCPass").value;
      const msg = document.getElementById("authMessage");

      if (!name || !email || !pass || !cpass) {
        msg.textContent = "All fields are required";
        msg.style.color = "red";
        return;
      }

      if (pass !== cpass) {
        msg.textContent = "Passwords do not match";
        msg.style.color = "red";
        return;
      }

      saveUser({
        name,
        email,
        pass: btoa(pass) // demo only
      });

      msg.textContent = "Signup successful! Redirecting...";
      msg.style.color = "green";

      setTimeout(() => {
        window.location.href = "login.html";
      }, 1000);
    });
  }

  // ======================
  // LOGIN
  // ======================
  const loginBtn = document.getElementById("loginBtn");
  if (loginBtn) {
    loginBtn.addEventListener("click", () => {

      const email = document.getElementById("loginEmail").value.trim();
      const pass = document.getElementById("loginPassword").value;
      const msg = document.getElementById("authMessage");

      const user = getUser();

      if (!email || !pass) {
        msg.textContent = "Enter email and password";
        msg.style.color = "red";
        return;
      }

      if (!user) {
        msg.textContent = "No account found. Please sign up.";
        msg.style.color = "red";
        return;
      }

      if (email === user.email && btoa(pass) === user.pass) {
        localStorage.setItem("loggedIn", "true");
        localStorage.setItem("authToken", "demo-token"); // safeguard for auth guard

        msg.textContent = "Login successful! Redirecting...";
        msg.style.color = "green";

        setTimeout(() => {
          window.location.href = "main.html";
        }, 800);
      } else {
        msg.textContent = "Invalid email or password";
        msg.style.color = "red";
      }
    });
  }

  // ======================
  // FORGOT PASSWORD (DEMO)
  // ======================
  const forgotBtn = document.getElementById("forgotBtn");
  const closeForgot = document.getElementById("closeForgot");

  if (forgotBtn) {
    forgotBtn.addEventListener("click", () => {
      const user = getUser();
      if (!user) return;

      document.getElementById("recoveredPass").textContent = atob(user.pass);
      document.getElementById("forgotPanel").style.display = "block";
    });
  }

  if (closeForgot) {
    closeForgot.addEventListener("click", () => {
      document.getElementById("forgotPanel").style.display = "none";
    });
  }

});

// ======================
// SHOW / HIDE PASSWORD
// ======================
function togglePassword(inputId, icon) {
  const input = document.getElementById(inputId);
  if (input.type === "password") {
    input.type = "text";
    icon.textContent = "🙈";
  } else {
    input.type = "password";
    icon.textContent = "👁️";
  }
}
