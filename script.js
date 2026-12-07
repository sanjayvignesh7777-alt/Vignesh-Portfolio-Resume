/* ==========================================================================
   S. Vignesh Portfolio — Interactive Logic
   Zero external dependencies, safe for both file:// and HTTP hosting
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const htmlEl = document.documentElement;
  const THEME_STORAGE_KEY = "sv_portfolio_theme";
  const VALID_THEMES = ["red-black", "pure-black", "navy-blue"];

  /* ------------------------------------------------------------------------
     1. Theme Switcher
     ------------------------------------------------------------------------ */
  const themeButtons = document.querySelectorAll(".theme-btn[data-theme-value]");

  function applyTheme(themeName) {
    const safeTheme = VALID_THEMES.includes(themeName) ? themeName : "red-black";
    htmlEl.setAttribute("data-theme", safeTheme);

    themeButtons.forEach((btn) => {
      const isActive = btn.dataset.themeValue === safeTheme;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-pressed", String(isActive));
    });

    try {
      localStorage.setItem(THEME_STORAGE_KEY, safeTheme);
    } catch (_) {
      // Storage may be restricted in private/local contexts; ignore gracefully.
    }
  }

  let savedTheme = "red-black";
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    if (stored && VALID_THEMES.includes(stored)) {
      savedTheme = stored;
    }
  } catch (_) {
    savedTheme = "red-black";
  }
  applyTheme(savedTheme);

  themeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      applyTheme(btn.dataset.themeValue);
    });
  });

  /* ------------------------------------------------------------------------
     2. Responsive Mobile Navigation
     ------------------------------------------------------------------------ */
  const navToggle = document.getElementById("navToggle");
  const mainNav = document.getElementById("mainNav");
  const navLinks = document.querySelectorAll(".nav-link");

  function setMenuOpen(isOpen) {
    if (!navToggle || !mainNav) return;
    mainNav.classList.toggle("open", isOpen);
    navToggle.setAttribute("aria-expanded", String(isOpen));
  }

  if (navToggle && mainNav) {
    navToggle.addEventListener("click", () => {
      const isCurrentlyOpen = mainNav.classList.contains("open");
      setMenuOpen(!isCurrentlyOpen);
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });

    document.addEventListener("click", (event) => {
      if (
        mainNav.classList.contains("open") &&
        !mainNav.contains(event.target) &&
        !navToggle.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Smooth Anchor Navigation, Scroll Progress & Active Section Highlighting
     ------------------------------------------------------------------------ */
  const prefersReducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const headerEl = document.getElementById("siteHeader");

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (event) => {
      const targetId = anchor.getAttribute("href");
      if (!targetId || targetId === "#") return;
      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;

      event.preventDefault();
      const headerOffset = headerEl ? headerEl.offsetHeight + 10 : 84;
      const topPos =
        targetId === "#home"
          ? 0
          : Math.max(0, targetEl.getBoundingClientRect().top + window.scrollY - headerOffset);

      window.scrollTo({
        top: topPos,
        behavior: prefersReducedMotion ? "auto" : "smooth"
      });

      if (history.replaceState) {
        history.replaceState(null, "", targetId);
      }
    });
  });

  const scrollProgress = document.getElementById("scrollProgress");
  const sections = document.querySelectorAll("main section[id]");

  function updateScrollProgress() {
    if (!scrollProgress) return;
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const percent = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
    scrollProgress.style.width = `${percent.toFixed(2)}%`;
  }

  window.addEventListener("scroll", updateScrollProgress, { passive: true });
  updateScrollProgress();

  if ("IntersectionObserver" in window && sections.length > 0) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("id");
            navLinks.forEach((link) => {
              link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
            });
          }
        });
      },
      {
        rootMargin: "-35% 0px -55% 0px",
        threshold: 0
      }
    );

    sections.forEach((sec) => navObserver.observe(sec));
  }

  /* ------------------------------------------------------------------------
     4. Smooth Reveal Animations
     ------------------------------------------------------------------------ */
  const revealElements = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.08,
        rootMargin: "0px 0px -24px 0px"
      }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add("is-visible"));
  }

  /* ------------------------------------------------------------------------
     5. Project Category Filters
     ------------------------------------------------------------------------ */
  const filterButtons = document.querySelectorAll(".filter-btn[data-filter]");
  const projectCards = document.querySelectorAll(".project-card[data-category]");

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const selected = btn.dataset.filter;

      filterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });

      projectCards.forEach((card) => {
        const matches = selected === "all" || card.dataset.category === selected;
        card.classList.toggle("is-hidden", !matches);
      });
    });
  });

  /* ------------------------------------------------------------------------
     6. Project Visual Preview Modal
     ------------------------------------------------------------------------ */
  const previewModal = document.getElementById("previewModal");
  const modalImage = document.getElementById("modalImage");
  const modalTitle = document.getElementById("modalTitle");
  const modalCloseBtn = document.getElementById("modalCloseBtn");
  const zoomButtons = document.querySelectorAll(".preview-zoom-btn");

  function closeModal() {
    if (!previewModal) return;
    previewModal.hidden = true;
    document.body.style.overflow = "";
  }

  zoomButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!previewModal || !modalImage || !modalTitle) return;
      modalImage.src = btn.dataset.previewSrc || "";
      modalTitle.textContent = btn.dataset.previewTitle || "Project Visual Preview";
      previewModal.hidden = false;
      document.body.style.overflow = "hidden";
      if (modalCloseBtn) modalCloseBtn.focus();
    });
  });

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener("click", closeModal);
  }

  if (previewModal) {
    previewModal.addEventListener("click", (event) => {
      if (event.target === previewModal) {
        closeModal();
      }
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      setMenuOpen(false);
      closeModal();
    }
  });

  /* ------------------------------------------------------------------------
     7. Copy to Clipboard Helpers
     ------------------------------------------------------------------------ */
  const copyButtons = document.querySelectorAll(".copy-btn[data-copy]");

  async function copyText(value) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(value);
      return true;
    }
    const temp = document.createElement("textarea");
    temp.value = value;
    temp.setAttribute("readonly", "");
    temp.style.position = "fixed";
    temp.style.opacity = "0";
    document.body.appendChild(temp);
    temp.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (_) {
      ok = false;
    }
    document.body.removeChild(temp);
    return ok;
  }

  copyButtons.forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.dataset.copy || "";
      const originalLabel = btn.textContent;
      const success = await copyText(value);
      btn.textContent = success ? "Copied!" : "Failed";
      setTimeout(() => {
        btn.textContent = originalLabel;
      }, 1800);
    });
  });

  /* ------------------------------------------------------------------------
     8. Frontend-Only Demo Contact Form
     ------------------------------------------------------------------------ */
  const contactForm = document.getElementById("contactForm");
  const formFeedback = document.getElementById("formFeedback");

  const inputs = {
    name: document.getElementById("senderName"),
    email: document.getElementById("senderEmail"),
    subject: document.getElementById("mailSubject"),
    message: document.getElementById("mailMessage")
  };

  const errors = {
    name: document.getElementById("errorName"),
    email: document.getElementById("errorEmail"),
    subject: document.getElementById("errorSubject"),
    message: document.getElementById("errorMessage")
  };

  function clearFormErrors() {
    Object.values(errors).forEach((el) => {
      if (el) el.textContent = "";
    });
  }

  function validateForm() {
    clearFormErrors();
    let isValid = true;

    const nameVal = inputs.name ? inputs.name.value.trim() : "";
    const emailVal = inputs.email ? inputs.email.value.trim() : "";
    const subjectVal = inputs.subject ? inputs.subject.value.trim() : "";
    const messageVal = inputs.message ? inputs.message.value.trim() : "";

    if (nameVal.length < 2) {
      if (errors.name) errors.name.textContent = "Please enter your name (at least 2 characters).";
      isValid = false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailVal)) {
      if (errors.email) errors.email.textContent = "Please enter a valid email address.";
      isValid = false;
    }

    if (subjectVal.length < 3) {
      if (errors.subject) errors.subject.textContent = "Please enter a short subject.";
      isValid = false;
    }

    if (messageVal.length < 10) {
      if (errors.message) errors.message.textContent = "Please write a message of at least 10 characters.";
      isValid = false;
    }

    return {
      isValid,
      nameVal,
      emailVal,
      subjectVal,
      messageVal
    };
  }

  if (contactForm && formFeedback) {
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const result = validateForm();
      if (!result.isValid) {
        formFeedback.hidden = true;
        return;
      }

      formFeedback.textContent = "";

      const summaryPara = document.createElement("p");
      const strongTitle = document.createElement("strong");
      strongTitle.textContent = "Demo Validation Complete (Not Sent to a Server): ";
      summaryPara.appendChild(strongTitle);
      summaryPara.appendChild(
        document.createTextNode(
          `Thank you, ${result.nameVal}. Because this portfolio runs purely on the frontend with no backend server, your message was validated locally only.`
        )
      );

      const actionPara = document.createElement("p");
      actionPara.appendChild(document.createTextNode("To actually send this message, "));
      const mailtoLink = document.createElement("a");
      const bodyText = `Name: ${result.nameVal}\nEmail: ${result.emailVal}\n\n${result.messageVal}`;
      mailtoLink.href = `mailto:sanjayvignesh7777@gmail.com?subject=${encodeURIComponent(result.subjectVal)}&body=${encodeURIComponent(bodyText)}`;
      mailtoLink.textContent = "click here to open it in your email client";
      actionPara.appendChild(mailtoLink);
      actionPara.appendChild(document.createTextNode("."));

      formFeedback.appendChild(summaryPara);
      formFeedback.appendChild(actionPara);
      formFeedback.hidden = false;
    });

    contactForm.addEventListener("reset", () => {
      clearFormErrors();
      formFeedback.hidden = true;
      formFeedback.textContent = "";
    });
  }

  /* ------------------------------------------------------------------------
     9. Dynamic Footer Year
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById("currentYear");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
});
