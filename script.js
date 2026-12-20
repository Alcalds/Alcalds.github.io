const menuButton = document.getElementById("menuButton");
const navMenu = document.getElementById("navMenu");
const themeButton = document.getElementById("themeButton");
const currentYear = document.getElementById("currentYear");

if (currentYear) currentYear.textContent = new Date().getFullYear();

function closeMenu() {
  if (!navMenu || !menuButton) return;
  navMenu.classList.remove("open");
  menuButton.classList.remove("open");
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-label", "Open navigation menu");
  document.body.classList.remove("menu-open");
}

menuButton?.addEventListener("click", () => {
  const willOpen = !navMenu.classList.contains("open");
  navMenu.classList.toggle("open", willOpen);
  menuButton.classList.toggle("open", willOpen);
  menuButton.setAttribute("aria-expanded", String(willOpen));
  menuButton.setAttribute("aria-label", willOpen ? "Close navigation menu" : "Open navigation menu");
  document.body.classList.toggle("menu-open", willOpen);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuButton?.getAttribute("aria-expanded") === "true") {
    closeMenu();
    menuButton.focus();
  }
});

document.querySelectorAll(".nav-menu a").forEach((link) => {
  link.addEventListener("click", closeMenu);
});

window.addEventListener("resize", () => {
  if (window.innerWidth > 960) closeMenu();
});

let savedTheme; try { savedTheme = localStorage.getItem("joselito-portfolio-theme"); } catch (_) {}
if (savedTheme === "dark") {
  document.body.classList.add("dark");
}

function syncThemeState() {
  const dark = document.body.classList.contains("dark");
  themeButton?.setAttribute("aria-pressed", String(dark));
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#18221f" : "#f7f4eb");
}
syncThemeState();

themeButton?.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  syncThemeState();
  try { localStorage.setItem(
    "joselito-portfolio-theme",
    document.body.classList.contains("dark") ? "dark" : "light"
  ); } catch (_) {}
});

document.querySelector('.skip-link')?.addEventListener('click', () => {
  document.getElementById('main-content')?.focus({preventScroll:true});
});

const revealElements = document.querySelectorAll(".reveal");
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);

revealElements.forEach((element) => revealObserver.observe(element));

const sections = document.querySelectorAll("main section[id]");
const navLinks = document.querySelectorAll('.nav-menu > a[href^="#"]');

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => {
        link.classList.toggle(
          "active",
          link.getAttribute("href") === `#${entry.target.id}`
        );
      });
    });
  },
  { rootMargin: "-40% 0px -50% 0px" }
);

sections.forEach((section) => sectionObserver.observe(section));


// Contact-form intent links.
const inquiryType = document.getElementById("inquiryType");
const contactSubject = document.getElementById("contactSubject");
const contactMessage = document.getElementById("contactMessage");

// Update subject suggestions when inquiry type changes.
if (inquiryType && contactSubject) {
  inquiryType.addEventListener("change", () => {
    const suggestions = {
      "Job opportunity": "Job Opportunity for Joselito Alcalde",
      "Data and reporting support": "Data and Reporting Support Inquiry",
      "Workflow automation support": "Workflow Automation Support Inquiry",
      "Operations and documentation support": "Operations and Documentation Support Inquiry",
      "Request detailed CV": "Request for Joselito Alcalde's Detailed CV",
      "Website or digital project": "Website or Digital Project Inquiry",
      "Wix Studio website development": "Wix Studio Website Development Inquiry",
      "Website maintenance / Wix Bookings": "Website Maintenance and Bookings Inquiry",
      "Project collaboration": "Project Collaboration Inquiry",
      "General inquiry": "General Portfolio Inquiry"
    };

    if (!contactSubject.value.trim() ||
        Object.values(suggestions).includes(contactSubject.value)) {
      contactSubject.value = suggestions[inquiryType.value] || "";
    }
  });
}

// Copy-email fallback that works even when no mail application is configured.
const copyEmailButton = document.getElementById("copyEmailButton");
const copyStatus = document.getElementById("copyStatus");
const emailAddress = "joselitoalcalde@gmail.com";

async function copyPortfolioEmail() {
  try {
    await navigator.clipboard.writeText(emailAddress);
    copyStatus.textContent = "Email address copied.";
  } catch (error) {
    const temporaryInput = document.createElement("textarea");
    temporaryInput.value = emailAddress;
    temporaryInput.setAttribute("readonly", "");
    temporaryInput.style.position = "fixed";
    temporaryInput.style.opacity = "0";
    document.body.appendChild(temporaryInput);
    temporaryInput.select();
    let copied = false;
    try { copied = document.execCommand("copy"); } catch (_) {}
    temporaryInput.remove();
    copyEmailButton.focus({ preventScroll: true });
    copyStatus.textContent = copied ? "Email address copied." : "Copy unavailable. Select the email address to copy manually.";
  }

  window.setTimeout(() => {
    copyStatus.textContent = "";
  }, 3000);
}

if (copyEmailButton) {
  copyEmailButton.addEventListener("click", copyPortfolioEmail);
}
