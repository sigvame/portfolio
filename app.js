let currentLang = localStorage.getItem("portfolio_lang") || "en";
let currentFilter = "all";

function getNestedValue(obj, path) {
  return path.split(".").reduce((acc, part) => acc && acc[part], obj);
}

function applyLanguage(lang) {
  const dict = window.TRANSLATIONS[lang];
  if (!dict) return;

  currentLang = lang;
  localStorage.setItem("portfolio_lang", lang);
  document.documentElement.lang = lang;

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    const value = getNestedValue(dict, key);
    if (value) el.textContent = value;
  });

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.lang === lang);
  });

  renderEducation(dict.education.items);
  renderSkills(dict.skills.items);
  renderFilters(dict.projects);
  renderProjects(dict.projects);
}

function renderEducation(items) {
  const grid = document.getElementById("educationGrid");
  grid.innerHTML = items
    .map(
      (item) => `
      <div class="col-12 col-md-4">
        <article class="project-card">
          <div>
            <div class="project-tag">${item.period}</div>
            <h3 class="project-title">${item.place}</h3>
            <p class="project-desc mb-0">${item.role}</p>
          </div>
        </article>
      </div>
    `
    )
    .join("");
}

function renderSkills(skills) {
  const grid = document.getElementById("skillsGrid");
  grid.innerHTML = skills.map((skill) => `<div class="skill-chip">${skill}</div>`).join("");
}

function renderFilters(projectsData) {
  const tabs = document.getElementById("filterTabs");
  const filterEntries = Object.entries(projectsData.filters);

  let html = `<button class="filter-btn ${currentFilter === "all" ? "active" : ""}" data-filter="all">${projectsData.filterAll}</button>`;
  html += filterEntries
    .map(
      ([key, label]) =>
        `<button class="filter-btn ${currentFilter === key ? "active" : ""}" data-filter="${key}">${label}</button>`
    )
    .join("");

  tabs.innerHTML = html;

  tabs.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      currentFilter = btn.dataset.filter;
      renderFilters(window.TRANSLATIONS[currentLang].projects);
      renderProjects(window.TRANSLATIONS[currentLang].projects);
    });
  });
}

function renderProjects(projectsData) {
  const grid = document.getElementById("projectsGrid");
  const filtered =
    currentFilter === "all"
      ? projectsData.items
      : projectsData.items.filter((item) => item.category === currentFilter);

  grid.innerHTML = filtered
    .map((project) => {
      const actionHtml = project.link
        ? `<a href="${project.link}" target="_blank" rel="noopener noreferrer" class="project-link">${projectsData.viewLabel}</a>`
        : `<span class="text-secondary small">${projectsData.noDemoLabel}</span>`;

      return `
        <div class="col-12 col-md-6 col-lg-4">
          <article class="project-card">
            <div>
              <div class="project-tag">${project.categoryLabel}</div>
              <h3 class="project-title">${project.title}</h3>
              <p class="project-desc">${project.description}</p>
            </div>
            <div class="project-footer">
              ${actionHtml}
            </div>
          </article>
        </div>
      `;
    })
    .join("");
}

document.querySelectorAll(".lang-btn").forEach((btn) => {
  btn.addEventListener("click", () => applyLanguage(btn.dataset.lang));
});

// cursow glow (on touch devises css animation works)
const glow = document.getElementById("cursorGlow");
const isTouchDevice = window.matchMedia("(hover: none) and (pointer: coarse)").matches;

if (!isTouchDevice) {
  window.addEventListener("mousemove", (e) => {
    glow.style.left = `${e.clientX}px`;
    glow.style.top = `${e.clientY}px`;
  });
}

// liquid glass btns 
function initLiquidButtons() {
  document.querySelectorAll(".liquid-btn").forEach((btn) => {
    const updateStretch = (clientX, clientY, isPressed) => {
      const rect = btn.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;

      btn.style.setProperty("--gx", `${x}px`);
      btn.style.setProperty("--gy", `${y}px`);

      const dx = (x - rect.width / 2) / (rect.width / 2);
      const dy = (y - rect.height / 2) / (rect.height / 2);

      const strength = isPressed ? 10 : 6;
      const moveX = dx * strength;
      const moveY = dy * strength;
      const scale = isPressed ? 1.07 : 1.04;
      const stretchX = isPressed ? 1 + Math.abs(dx) * 0.04 : 1;
      const stretchY = isPressed ? 1 + Math.abs(dy) * 0.04 : 1;

      btn.style.transform = `translate3d(${moveX}px, ${moveY}px, 0) scale(${scale * stretchX}, ${scale * stretchY})`;
    };

    const resetButton = () => {
      btn.classList.remove("is-dragging", "is-pressed");
      btn.style.transform = "translate3d(0px, 0px, 0) scale(1)";
    };

    btn.addEventListener("pointerenter", (e) => {
      if (e.pointerType === "mouse") btn.classList.add("is-dragging");
    });

    btn.addEventListener("pointerdown", (e) => {
      btn.classList.add("is-dragging", "is-pressed");
      updateStretch(e.clientX, e.clientY, true);
    });

    btn.addEventListener("pointermove", (e) => {
      const pressed = btn.classList.contains("is-pressed");
      if (pressed || e.pointerType === "mouse") {
        updateStretch(e.clientX, e.clientY, pressed);
      }
    });

    btn.addEventListener("pointerup", resetButton);
    btn.addEventListener("pointercancel", resetButton);
    btn.addEventListener("pointerleave", resetButton);
  });
}

// appearence when scroll
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("visible");
    });
  },
  { threshold: 0.12 }
);

document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

applyLanguage(currentLang);
initLiquidButtons();