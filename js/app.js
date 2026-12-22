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
})();
