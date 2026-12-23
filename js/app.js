var WEB3FORMS_ENDPOINT = "https://api.web3forms.com/submit";
var WEB3FORMS_ACCESS_KEY = "4b930bf3-cb1e-4c03-83ab-602eff5a0127";
var WEB3FORMS_SUBJECT = "New Inkline Waitlist Signup";
var WEB3FORMS_FROM_NAME = "Inkline Website";

(function () {
  var root = document.documentElement;
  var themeToggle = document.getElementById("theme-toggle");
  var themeText = themeToggle.querySelector(".theme-toggle-text");
  var status = document.getElementById("comfort-status");
  var textButtons = document.querySelectorAll("[data-text-size]");
  var paletteButtons = document.querySelectorAll(".swatch");

  var THEME_KEY = "inkline-theme";
  var TEXT_KEY = "inkline-text-size";
  var PALETTE_KEY = "inkline-palette";

  var TEXT_LABELS = {
    normal: "Normal",
    large: "Large",
    xlarge: "Extra Large",
  };

  var PALETTE_LABELS = {
    slate: "Soft Slate",
    sage: "Muted Sage",
    taupe: "Warm Taupe",
    indigo: "Dusty Indigo",
  };

  function announce(message) {
    status.textContent = message;
  }

  function currentTheme() {
    return root.getAttribute("data-theme") === "light" ? "light" : "dark";
  }

  function currentText() {
    var value = root.getAttribute("data-text");
    return TEXT_LABELS[value] ? value : "normal";
  }

  function currentPalette() {
    var value = root.getAttribute("data-palette");
    return PALETTE_LABELS[value] ? value : "slate";
  }

  function applyTheme(theme, persist) {
    root.setAttribute("data-theme", theme);
    var isLight = theme === "light";
    themeText.textContent = isLight ? "Warm Light" : "Calm Dark";
    themeToggle.setAttribute(
      "aria-label",
      isLight
        ? "Theme: Warm Light. Switch to Calm Dark."
        : "Theme: Calm Dark. Switch to Warm Light."
    );
    if (persist) {
      localStorage.setItem(THEME_KEY, theme);
    }
  }

  function applyText(size, persist) {
    root.setAttribute("data-text", size);
    textButtons.forEach(function (button) {
      var pressed = button.getAttribute("data-text-size") === size;
      button.setAttribute("aria-pressed", pressed ? "true" : "false");
    });
    if (persist) {
      localStorage.setItem(TEXT_KEY, size);
    }
  }

  function applyPalette(palette, persist) {
    root.setAttribute("data-palette", palette);
    paletteButtons.forEach(function (button) {
      var checked = button.getAttribute("data-palette") === palette;
      button.setAttribute("aria-checked", checked ? "true" : "false");
    });
    if (persist) {
      localStorage.setItem(PALETTE_KEY, palette);
    }
  }

  applyTheme(currentTheme(), false);
  applyText(currentText(), false);
  applyPalette(currentPalette(), false);

  themeToggle.addEventListener("click", function () {
    var next = currentTheme() === "dark" ? "light" : "dark";
    applyTheme(next, true);
    announce(next === "light" ? "Warm Light theme on." : "Calm Dark theme on.");
  });

  textButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      var size = button.getAttribute("data-text-size");
      applyText(size, true);
      announce("Text size set to " + TEXT_LABELS[size] + ".");
    });
  });

  paletteButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      var palette = button.getAttribute("data-palette");
      applyPalette(palette, true);
      announce("Color palette set to " + PALETTE_LABELS[palette] + ".");
    });
  });

  setupWaitlistForm();
})();

function setupWaitlistForm() {
  var form = document.getElementById("waitlist-form");
  if (!form) {
    return;
  }

  var emailInput = document.getElementById("waitlist-email");
  var honeypot = document.getElementById("waitlist-botcheck");
  var submitButton = form.querySelector(".waitlist-submit");
  var feedback = document.getElementById("waitlist-feedback");
  var defaultLabel = submitButton.textContent;

  function setFeedback(message, state) {
    feedback.textContent = message;
    if (state) {
      feedback.setAttribute("data-state", state);
    } else {
      feedback.removeAttribute("data-state");
    }
  }

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  emailInput.addEventListener("input", function () {
    emailInput.removeAttribute("aria-invalid");
    if (feedback.getAttribute("data-state") === "error") {
      setFeedback("", "");
    }
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    var email = emailInput.value.trim();
    emailInput.value = email;

    if (!email) {
      emailInput.setAttribute("aria-invalid", "true");
      setFeedback("Please enter your email address.", "error");
      emailInput.focus();
      return;
    }

    if (!isValidEmail(email)) {
      emailInput.setAttribute("aria-invalid", "true");
      setFeedback("Please enter a valid email address.", "error");
      emailInput.focus();
      return;
    }

    emailInput.removeAttribute("aria-invalid");

    if (honeypot && honeypot.checked) {
      emailInput.value = "";
      form.classList.add("is-success");
      setFeedback(
        "You're on the list — we'll let you know when Inkline launches.",
        "success"
      );
      return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "Sending…";
    setFeedback("Sending your note…", "");

    fetch(WEB3FORMS_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        access_key: WEB3FORMS_ACCESS_KEY,
        subject: WEB3FORMS_SUBJECT,
        from_name: WEB3FORMS_FROM_NAME,
        email: email,
        botcheck: Boolean(honeypot && honeypot.checked),
      }),
    })
      .then(function (response) {
        return response.json().then(function (data) {
          return { response: response, data: data };
        });
      })
      .then(function (result) {
        if (!(result.response.ok && result.data && result.data.success === true)) {
          throw new Error("Waitlist request failed");
        }
        emailInput.value = "";
        form.classList.add("is-success");
        setFeedback(
          "You're on the list — we'll let you know when Inkline launches.",
          "success"
        );
      })
      .catch(function () {
        submitButton.disabled = false;
        submitButton.textContent = defaultLabel;
        setFeedback(
          "We couldn't add you just now. Please try again in a moment.",
          "error"
        );
      });
  });
}
