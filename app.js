(function () {
  "use strict";

  // ── Apply branding from branding.js ────────────────────────
  const b = window.BRANDING;
  const c = b.colors;

  // Inject CSS custom properties
  const root = document.documentElement.style;
  root.setProperty("--color-primary",       c.primary);
  root.setProperty("--color-secondary",     c.secondary);
  root.setProperty("--color-accent",        c.accent);
  root.setProperty("--color-splash-text",   c.splashText);
  root.setProperty("--color-card-bg",       c.cardBackground);
  root.setProperty("--color-page-bg",       c.pageBackground);
  root.setProperty("--color-input-border",  c.inputBorder);
  root.setProperty("--color-input-focus",   c.inputFocusBorder || c.accent);
  root.setProperty("--splash-fade-duration", b.splash.fadeDuration + "ms");

  // ── DOM refs ───────────────────────────────────────────────
  const splash         = document.getElementById("splash");
  const loginPage      = document.getElementById("login-page");
  const splashLogoArea = document.getElementById("splash-logo-area");
  const cardLogoArea   = document.getElementById("card-logo-area");
  const splashName     = document.getElementById("splash-name");
  const cardName       = document.getElementById("card-company-name");
  const splashTagline  = document.getElementById("splash-tagline");
  const footerText     = document.getElementById("footer-text");
  const loginForm      = document.getElementById("login-form");
  const loginBtn       = document.getElementById("login-btn");
  const statusMsg      = document.getElementById("status-msg");
  const pwdInput       = document.getElementById("password");
  const togglePwd      = document.getElementById("toggle-pwd");
  const eyeShow        = document.getElementById("eye-show");
  const eyeHide        = document.getElementById("eye-hide");
  const forgotLink     = document.getElementById("forgot-link");

  // ── Populate text ──────────────────────────────────────────
  splashName.textContent = b.companyName;
  cardName.textContent   = b.companyName;
  document.title         = "Login – " + b.companyName;

  if (b.tagline) {
    splashTagline.textContent = b.tagline;
  } else {
    splashTagline.remove();
  }

  footerText.textContent =
    "© " + new Date().getFullYear() + " " + b.companyName + ". All rights reserved.";

  // ── Logo helper ────────────────────────────────────────────
  function buildLogoPlaceholder(cls, svgSize) {
    const wrap = document.createElement("div");
    wrap.className = cls;
    wrap.innerHTML =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ' +
      'style="width:' + svgSize + 'px;height:' + svgSize + 'px;fill:currentColor">' +
      '<path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>' +
      '</svg>';
    return wrap;
  }

  if (b.logoSrc) {
    // Splash logo
    const splashImg = document.createElement("img");
    splashImg.src = b.logoSrc;
    splashImg.alt = b.logoAlt;
    splashImg.className = "splash-logo";
    splashLogoArea.appendChild(splashImg);

    // Card logo
    const cardImg = document.createElement("img");
    cardImg.src = b.logoSrc;
    cardImg.alt = b.logoAlt;
    cardImg.className = "card-logo";
    cardLogoArea.appendChild(cardImg);
  } else {
    splashLogoArea.appendChild(buildLogoPlaceholder("splash-logo-placeholder", 56));
    cardLogoArea.appendChild(buildLogoPlaceholder("card-logo-placeholder", 28));
  }

  // ── Splash → Login transition ──────────────────────────────
  function showLogin() {
    splash.classList.add("hidden");
    loginPage.setAttribute("aria-hidden", "false");
    loginPage.classList.add("fade-in");
    document.body.style.overflow = "";
    // Focus the first input once the page appears
    setTimeout(function () {
      document.getElementById("company").focus();
    }, 200);
  }

  setTimeout(showLogin, b.splash.displayDuration);

  // Allow clicking the splash to skip it
  splash.addEventListener("click", function () {
    clearTimeout(this._splashTimer);
    showLogin();
  });

  // ── Password toggle ────────────────────────────────────────
  togglePwd.addEventListener("click", function () {
    const isHidden = pwdInput.type === "password";
    pwdInput.type = isHidden ? "text" : "password";
    eyeShow.style.display = isHidden ? "none"  : "";
    eyeHide.style.display = isHidden ? ""      : "none";
    togglePwd.setAttribute("aria-label", isHidden ? "Hide password" : "Show password");
  });

  // ── Forgot password ────────────────────────────────────────
  forgotLink.addEventListener("click", function (e) {
    e.preventDefault();
    showStatus("Password reset link sent to your registered email.", "success");
  });

  // ── Form submission ────────────────────────────────────────
  loginForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const company  = document.getElementById("company").value.trim();
    const employee = document.getElementById("employee").value.trim();
    const password = pwdInput.value;

    // Basic client-side validation
    if (!company || !employee || !password) {
      showStatus("Please fill in all fields.", "error");
      return;
    }

    // Simulate async sign-in (replace this block with your real auth call)
    loginBtn.disabled = true;
    loginBtn.textContent = "Signing in…";
    clearStatus();

    setTimeout(function () {
      // TODO: replace with real authentication logic
      if (password.length < 4) {
        showStatus("Invalid credentials. Please try again.", "error");
      } else {
        showStatus("Login successful! Redirecting…", "success");
        // TODO: redirect to dashboard, e.g. window.location.href = "/dashboard";
      }
      loginBtn.disabled = false;
      loginBtn.textContent = "Sign In";
    }, 1200);
  });

  // ── Helpers ────────────────────────────────────────────────
  function showStatus(msg, type) {
    statusMsg.textContent = msg;
    statusMsg.className = "status-msg " + type;
  }

  function clearStatus() {
    statusMsg.textContent = "";
    statusMsg.className = "status-msg";
  }
})();
