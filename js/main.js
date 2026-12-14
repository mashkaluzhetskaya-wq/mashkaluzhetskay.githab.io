(function () {
  "use strict";

  var header = document.getElementById("site-header");
  var burgerBtn = document.getElementById("burger-btn");
  var mainNav = document.getElementById("main-nav");
  var navLinks = document.querySelectorAll(".nav-link");
  var anchorLinks = document.querySelectorAll('a[href^="#"]');

  // --- Мобильное бургер-меню ---
  function setMenuOpen(isOpen) {
    if (!burgerBtn || !mainNav) return;
    burgerBtn.setAttribute("aria-expanded", String(isOpen));
    burgerBtn.setAttribute(
      "aria-label",
      isOpen ? "Закрыть меню навигации" : "Открыть меню навигации"
    );
    mainNav.classList.toggle("is-open", isOpen);
  }

  if (burgerBtn && mainNav) {
    burgerBtn.addEventListener("click", function () {
      var currentlyOpen = burgerBtn.getAttribute("aria-expanded") === "true";
      setMenuOpen(!currentlyOpen);
    });

    navLinks.forEach(function (link) {
      link.addEventListener("click", function () {
        setMenuOpen(false);
      });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth >= 768) {
        setMenuOpen(false);
      }
    });
  }

  // --- Плавная прокрутка с учётом высоты фиксированной шапки ---
  anchorLinks.forEach(function (link) {
    link.addEventListener("click", function (event) {
      var targetId = link.getAttribute("href");
      if (!targetId || targetId === "#") return;

      var targetEl = document.querySelector(targetId);
      if (!targetEl) return;

      event.preventDefault();
      var headerHeight = header ? header.offsetHeight : 0;
      var targetTop =
        targetEl.getBoundingClientRect().top + window.pageYOffset - headerHeight;

      window.scrollTo({
        top: Math.max(0, targetTop),
        behavior: "smooth"
      });

      if (window.history && typeof window.history.replaceState === "function") {
        window.history.replaceState(null, "", targetId);
      }
    });
  });

  // --- Валидация контактной формы ---
  var form = document.getElementById("contact-form");
  var nameInput = document.getElementById("contact-name");
  var emailInput = document.getElementById("contact-email");
  var messageInput = document.getElementById("contact-message");
  var formStatus = document.getElementById("form-status");

  var fields = [
    {
      input: nameInput,
      errorEl: document.getElementById("error-name"),
      validate: function (value) {
        if (!value) {
          return "Пожалуйста, укажите ваше имя.";
        }
        return "";
      }
    },
    {
      input: emailInput,
      errorEl: document.getElementById("error-email"),
      validate: function (value) {
        if (!value) {
          return "Пожалуйста, введите адрес электронной почты.";
        }
        var atIndex = value.indexOf("@");
        if (atIndex === -1) {
          return "Email должен содержать символ «@».";
        }
        var localPart = value.slice(0, atIndex);
        var domainPart = value.slice(atIndex + 1);
        if (!localPart || !domainPart || /\s/.test(value)) {
          return "Укажите корректный email: текст до и после «@» без пробелов.";
        }
        return "";
      }
    },
    {
      input: messageInput,
      errorEl: document.getElementById("error-message"),
      validate: function (value) {
        if (!value) {
          return "Пожалуйста, напишите сообщение о задаче.";
        }
        return "";
      }
    }
  ];

  function showFieldError(field, errorText) {
    if (!field.input || !field.errorEl) return;
    field.errorEl.textContent = errorText;
    field.input.classList.toggle("is-invalid", Boolean(errorText));
    field.input.setAttribute("aria-invalid", errorText ? "true" : "false");
  }

  if (form) {
    fields.forEach(function (field) {
      if (!field.input) return;
      field.input.addEventListener("input", function () {
        if (field.input.classList.contains("is-invalid")) {
          var err = field.validate(field.input.value.trim());
          showFieldError(field, err);
        }
        if (formStatus && formStatus.textContent) {
          formStatus.textContent = "";
          formStatus.classList.remove("is-success");
        }
      });
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      var firstInvalid = null;
      var hasErrors = false;

      fields.forEach(function (field) {
        if (!field.input) return;
        var err = field.validate(field.input.value.trim());
        showFieldError(field, err);
        if (err) {
          hasErrors = true;
          if (!firstInvalid) {
            firstInvalid = field.input;
          }
        }
      });

      if (hasErrors) {
        if (formStatus) {
          formStatus.textContent = "";
          formStatus.classList.remove("is-success");
        }
        if (firstInvalid) {
          firstInvalid.focus();
        }
        return;
      }

      form.reset();
      fields.forEach(function (field) {
        showFieldError(field, "");
      });
      if (formStatus) {
        formStatus.textContent = "Спасибо! Сообщение отправлено";
        formStatus.classList.add("is-success");
      }
    });
  }
})();
