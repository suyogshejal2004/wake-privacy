(() => {
  const root = document.documentElement;
  const themeToggle = document.getElementById("themeToggle");
  const themeIcon = document.getElementById("themeIcon");
  const themeLabel = document.getElementById("themeLabel");
  const liveClock = document.getElementById("liveClock");
  const scrollProgress = document.getElementById("scrollProgress");
  const copyEmailBtn = document.getElementById("copyEmailBtn");
  const supportEmail = document.getElementById("supportEmail");

  // ── Theme Switcher (Dark Obsidian default, respects saved preference) ────
  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute("content", theme === "light" ? "#F6F5F1" : "#0E0F12");
    }
    if (themeIcon && themeLabel) {
      if (theme === "light") {
        themeIcon.textContent = "☾";
        themeLabel.textContent = "Dark";
      } else {
        themeIcon.textContent = "☀";
        themeLabel.textContent = "Light";
      }
    }
  }

  const savedTheme = localStorage.getItem("wake_privacy_theme");
  const initialTheme =
    savedTheme === "light" || savedTheme === "dark"
      ? savedTheme
      : window.matchMedia("(prefers-color-scheme: light)").matches
        ? "light"
        : "dark";
  applyTheme(initialTheme);

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
      localStorage.setItem("wake_privacy_theme", next);
    });
  }

  // ── Live Digital Alarm Clock Preview ──────────────────────────────────────
  function updateClock() {
    if (!liveClock) return;
    const now = new Date();
    liveClock.textContent = now.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  }
  updateClock();
  setInterval(updateClock, 15000);

  // ── Scroll Progress Bar ───────────────────────────────────────────────────
  function updateProgress() {
    if (!scrollProgress) return;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, (window.scrollY / docHeight) * 100) : 0;
    scrollProgress.style.width = `${pct}%`;
  }
  window.addEventListener("scroll", updateProgress, { passive: true });
  updateProgress();

  // ── Active TOC Section Highlighting ───────────────────────────────────────
  const tocLinks = Array.from(document.querySelectorAll(".toc-link"));
  const sections = Array.from(document.querySelectorAll(".policy-card"));

  if ("IntersectionObserver" in window && tocLinks.length && sections.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          const id = visible[0].target.getAttribute("id");
          tocLinks.forEach((link) => {
            link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
          });
        }
      },
      { rootMargin: "-20% 0px -65% 0px", threshold: 0.05 },
    );
    sections.forEach((sec) => observer.observe(sec));
  }

  // ── Copy Support Email ────────────────────────────────────────────────────
  if (copyEmailBtn && supportEmail) {
    copyEmailBtn.addEventListener("click", async () => {
      const email = supportEmail.textContent.trim();
      try {
        await navigator.clipboard.writeText(email);
        const original = copyEmailBtn.textContent;
        copyEmailBtn.textContent = "Copied!";
        setTimeout(() => {
          copyEmailBtn.textContent = original;
        }, 1800);
      } catch {
        window.location.href = `mailto:${email}`;
      }
    });
  }
})();
