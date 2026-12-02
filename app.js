const root = document.documentElement;
const themeToggle = document.querySelector("#theme-toggle");
const themeIcon = document.querySelector(".theme-icon");
const contactForm = document.querySelector("#contact-form");
const formStatus = document.querySelector("#form-status");
const scrollProgress = document.querySelector("#scroll-progress");
const siteNav = document.querySelector(".site-nav");
const toastEl = document.querySelector("#toast-feedback");
const scrollTopFab = document.querySelector("#scroll-top-fab");
const liveDateEl = document.querySelector("#live-date");
const liveClockEl = document.querySelector("#live-clock");
const timeGreetingEl = document.querySelector("#time-greeting");

document.querySelector("#year").textContent = new Date().getFullYear();

// Live professional Date & Time in Hero
function updateLiveDateTime() {
  const now = new Date();
  if (liveDateEl) {
    liveDateEl.textContent = new Intl.DateTimeFormat("en-US", {
      weekday: "short",
      month: "short",
      day: "2-digit",
      year: "numeric",
    })
      .format(now)
      .toUpperCase();
  }
  if (liveClockEl) {
    liveClockEl.textContent = new Intl.DateTimeFormat("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    }).format(now);
  }
  if (timeGreetingEl) {
    const hour = now.getHours();
    timeGreetingEl.textContent =
      hour < 12 ? "GOOD MORNING" : hour < 17 ? "GOOD AFTERNOON" : "GOOD EVENING";
  }
}

updateLiveDateTime();
setInterval(updateLiveDateTime, 1000);

let toastTimer;
function showToast(message) {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.classList.add("is-shown");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove("is-shown");
  }, 2400);
}

function setTheme(theme) {
  root.dataset.theme = theme;
  const isDark = theme === "dark";
  themeToggle.setAttribute("aria-label", `Switch to ${isDark ? "light" : "dark"} mode`);
  themeIcon.textContent = isDark ? "☼" : "☾";
  document.querySelector('meta[name="theme-color"]').setAttribute("content", isDark ? "#09090c" : "#ffffff");
}

setTheme(localStorage.getItem("portfolio-theme-v2") || "light");
themeToggle.addEventListener("click", () => {
  const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
  setTheme(nextTheme);
  localStorage.setItem("portfolio-theme-v2", nextTheme);
  showToast(`Switched to ${nextTheme} mode`);
});

// Scroll progress bar, navbar shadow & floating back-to-top
function updateScrollState() {
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const percent = docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0;
  if (scrollProgress) scrollProgress.style.width = `${percent}%`;
  if (siteNav) siteNav.classList.toggle("is-scrolled", window.scrollY > 18);
  if (scrollTopFab) scrollTopFab.classList.toggle("is-visible", window.scrollY > 420);
}

window.addEventListener("scroll", updateScrollState, { passive: true });
updateScrollState();

if (scrollTopFab) {
  scrollTopFab.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

// Active navigation link scroll-spy
const navLinks = Array.from(document.querySelectorAll('#site-menu .nav-link[href^="#"]'));
const trackedSections = navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

const spyObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const id = `#${entry.target.id}`;
      navLinks.forEach((link) => {
        link.classList.toggle("is-active", link.getAttribute("href") === id);
      });
    });
  },
  { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
);

trackedSections.forEach((section) => spyObserver.observe(section));

// Scroll reveal animation
const revealObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  },
  { threshold: 0.14 }
);

document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

// Count-up stat numbers
const countObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = Number(el.dataset.target || 0);
      const suffix = el.dataset.suffix || "";
      const pad = Number(el.dataset.pad || 0);
      const duration = 850;
      const start = performance.now();

      function tick(now) {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(target * eased);
        const text = pad ? String(current).padStart(pad, "0") : String(current);
        el.textContent = `${text}${suffix}`;
        if (progress < 1) {
          requestAnimationFrame(tick);
        } else {
          const finalText = pad ? String(target).padStart(pad, "0") : String(target);
          el.textContent = `${finalText}${suffix}`;
        }
      }

      requestAnimationFrame(tick);
      observer.unobserve(el);
    });
  },
  { threshold: 0.4 }
);

document.querySelectorAll(".count-up").forEach((el) => countObserver.observe(el));

// Skill progress bars animation
const skillObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const value = Number(entry.target.dataset.progress);
      const bar = entry.target.matches(".skill-track") ? entry.target.querySelector("i") : entry.target;
      bar.style.width = `${Math.max(0, Math.min(value, 100))}%`;
      observer.unobserve(entry.target);
    });
  },
  { threshold: 0.25 }
);

document.querySelectorAll(".skill-card [data-progress]").forEach((bar) => skillObserver.observe(bar));

// Skill card cursor spotlight glow
document.querySelectorAll(".skill-card").forEach((card) => {
  card.addEventListener("pointermove", (event) => {
    const rect = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
    card.style.setProperty("--my", `${event.clientY - rect.top}px`);
  });
});

// Project filtering
document.querySelectorAll(".filter-btn").forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    document.querySelectorAll(".filter-btn").forEach((item) => {
      const active = item === button;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    document.querySelectorAll(".project-item").forEach((project) => {
      const matches = filter === "all" || project.dataset.category === filter;
      project.classList.toggle("is-hidden", !matches);
      if (matches) project.classList.add("is-visible");
    });
  });
});

// Project details modal
const projectCatalog = {
  portfolio: {
    category: "01 / FULL-STACK PERSONAL PROJECT",
    title: "Md. Rabbi Hasan — Developer Portfolio",
    summary:
      "My personal responsive portfolio website built to showcase my frontend design work, IT support experience, and ongoing Node.js backend journey.",
    highlights: [
      "Role: Solo Developer — UI design, responsive Bootstrap 5 layout, animations, and Express.js backend.",
      "Includes interactive terminal tabs, project filtering, CV preview/print modal, and dark/light themes.",
      "Connected to a rate-limited Express + Mongoose contact API (/api/contact).",
    ],
    tags: ["HTML5", "CSS3", "Bootstrap 5", "JavaScript", "Node.js", "Express", "MongoDB"],
  },
  csi: {
    category: "02 / ASSISTANT FRONTEND DEVELOPER",
    title: "Cyber Surveillance Intelligence (CSI)",
    summary:
      "Worked as an Assistant Frontend Developer and Junior Developer contributing to the frontend design and user interface of Cyber Surveillance Intelligence.",
    highlights: [
      "Role: Assistant Frontend Developer / Junior Developer (Frontend Design).",
      "Contributed to page structure, responsive layout sections, and clean visual styling.",
      "Collaborated to ensure clear presentation and smooth navigation across devices.",
    ],
    tags: ["Assistant Frontend Developer", "HTML5", "CSS3", "JavaScript", "Responsive UI"],
    liveUrl: "https://abujakariya.github.io/csi",
  },
  legion: {
    category: "03 / ASSISTANT FRONTEND DEVELOPER",
    title: "Legion of Darknet",
    summary:
      "Contributed as an Assistant Frontend Developer on the Legion of Darknet web project, focusing on frontend layout, styling, and interactive presentation.",
    highlights: [
      "Role: Assistant Frontend Developer.",
      "Built and refined responsive UI blocks, styling consistency, and section layouts.",
      "Tested frontend behavior and layout alignment across desktop and mobile screens.",
    ],
    tags: ["Assistant Frontend Developer", "HTML5", "CSS3", "JavaScript", "Frontend Design"],
    liveUrl: "https://abujakariya.github.io/legionofdarknet",
  },
};

const projectModalEl = document.querySelector("#projectModal");
const projectInquireBtn = document.querySelector("#projectInquireBtn");
const projectLiveBtn = document.querySelector("#projectLiveBtn");
let activeProjectTitle = "";

document.querySelectorAll(".project-trigger").forEach((trigger) => {
  trigger.addEventListener("click", () => {
    const key = trigger.dataset.project;
    const item = projectCatalog[key];
    if (!item || !projectModalEl) return;

    activeProjectTitle = item.title;
    document.querySelector("#projectModalCategory").textContent = item.category;
    document.querySelector("#projectModalTitle").textContent = item.title;
    document.querySelector("#projectModalSummary").textContent = item.summary;

    const highlightsEl = document.querySelector("#projectModalHighlights");
    highlightsEl.innerHTML = "";
    item.highlights.forEach((line) => {
      const li = document.createElement("li");
      li.textContent = line;
      highlightsEl.appendChild(li);
    });

    const tagsEl = document.querySelector("#projectModalTags");
    tagsEl.innerHTML = "";
    item.tags.forEach((tag) => {
      const span = document.createElement("span");
      span.textContent = tag;
      tagsEl.appendChild(span);
    });

    if (projectLiveBtn) {
      if (item.liveUrl) {
        projectLiveBtn.href = item.liveUrl;
        projectLiveBtn.hidden = false;
      } else {
        projectLiveBtn.href = "#";
        projectLiveBtn.hidden = true;
      }
    }

    if (typeof bootstrap !== "undefined") {
      bootstrap.Modal.getOrCreateInstance(projectModalEl).show();
    }
  });
});

if (projectInquireBtn) {
  projectInquireBtn.addEventListener("click", () => {
    if (typeof bootstrap !== "undefined") {
      const modalInstance = bootstrap.Modal.getInstance(projectModalEl);
      if (modalInstance) modalInstance.hide();
    }

    const subjectInput = document.querySelector("#contact-subject");
    if (subjectInput && activeProjectTitle) {
      subjectInput.value = `Inquiry about ${activeProjectTitle}`;
    }
    const contactSection = document.querySelector("#contact");
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: "smooth" });
      setTimeout(() => {
        document.querySelector("#contact-name")?.focus({ preventScroll: true });
      }, 450);
    }
  });
}

// Print CV button inside CV modal
const printCvBtn = document.querySelector("#printCvBtn");
if (printCvBtn) {
  printCvBtn.addEventListener("click", () => {
    window.print();
  });
}

// Copy-to-clipboard chips
document.querySelectorAll(".copy-chip").forEach((button) => {
  button.addEventListener("click", async () => {
    const value = button.dataset.copy;
    const label = button.dataset.label || "Value";
    try {
      await navigator.clipboard.writeText(value);
      const original = button.textContent;
      button.textContent = "Copied!";
      showToast(`${label} copied: ${value}`);
      setTimeout(() => {
        button.textContent = original;
      }, 1800);
    } catch {
      showToast(`Copy manually: ${value}`);
    }
  });
});

// Close mobile navbar on link click
document.querySelectorAll("#site-menu .nav-link, .mobile-nav-cta").forEach((link) => {
  link.addEventListener("click", () => {
    const menu = document.querySelector("#site-menu");
    if (menu.classList.contains("show") && typeof bootstrap !== "undefined") {
      bootstrap.Collapse.getOrCreateInstance(menu).hide();
    }
  });
});

// Quick topic chips for contact/feedback form
const topicChips = document.querySelectorAll(".topic-chip");
const subjectField = document.querySelector("#contact-subject");
const messageField = document.querySelector("#contact-message");

topicChips.forEach((chip) => {
  chip.addEventListener("click", () => {
    topicChips.forEach((btn) => btn.classList.remove("is-active"));
    chip.classList.add("is-active");
    if (subjectField) subjectField.value = chip.dataset.topic || "";
    if (messageField) messageField.focus({ preventScroll: true });
  });
});

// Contact form submission
contactForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  formStatus.textContent = "";
  formStatus.className = "form-status";
  const submitButton = contactForm.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  submitButton.querySelector("span:first-child").textContent = "Sending...";

  const payload = Object.fromEntries(new FormData(contactForm).entries());
  try {
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const result = await response.json();
    if (!response.ok) {
      const details = result.errors ? Object.values(result.errors).join(" ") : result.message;
      throw new Error(details || "Your message couldn't be sent. Please try again.");
    }
    formStatus.textContent = result.message;
    formStatus.classList.add("is-success");
    contactForm.reset();
    topicChips.forEach((btn) => btn.classList.remove("is-active"));
    showToast("Message sent successfully!");
  } catch (error) {
    formStatus.textContent = error.message || "Connection error. Please try again.";
    formStatus.classList.add("is-error");
  } finally {
    submitButton.disabled = false;
    submitButton.querySelector("span:first-child").textContent = "Send your message";
  }
});

