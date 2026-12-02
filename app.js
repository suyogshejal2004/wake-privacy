(() => {
  const root = document.documentElement;
  const themeToggle = document.getElementById("themeToggle");
  const themeIcon = document.getElementById("themeIcon");
  const themeLabel = document.getElementById("themeLabel");
  const liveClock = document.getElementById("liveClock");
  const scrollProgress = document.getElementById("scrollProgress");
  const copyEmailBtn = document.getElementById("copyEmailBtn");
  const supportEmail = document.getElementById("supportEmail");

  // ── Theme Switcher (saved preference, else system setting) ────
  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute("content", "#17123D");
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

  applyTheme(root.getAttribute("data-theme") || "light");

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
      try {
        localStorage.setItem("wake_privacy_theme", next);
      } catch {
        /* storage blocked: theme still applies for this visit */
      }
    });
  }

  // ── Live Alarm Clock ──────────────────────────────────────────────────────
  const handH = document.getElementById("handH");
  const handM = document.getElementById("handM");
  function updateClock() {
    const now = new Date();
    if (liveClock) {
      liveClock.textContent = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    }
    if (handH && handM) {
      handM.style.transform = `rotate(${now.getMinutes() * 6}deg)`;
      handH.style.transform = `rotate(${(now.getHours() % 12) * 30 + now.getMinutes() / 2}deg)`;
    }
  }
  updateClock();
  setInterval(updateClock, 15000);

  // ── Wake Mission Demo (silent; nothing is stored or sent) ─────────────────
  const alarm = document.getElementById("alarm");
  const status = document.getElementById("missionStatus");
  const sum = document.getElementById("missionSum");
  const options = document.getElementById("missionOptions");
  const again = document.getElementById("missionAgain");
  let ringTimer;

  const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

  function ring(seconds = 12) {
    clearTimeout(ringTimer);
    alarm.dataset.state = "ringing";
    // stop moving after a while so it does not distract from reading
    ringTimer = setTimeout(() => (alarm.dataset.state = "idle"), seconds * 1000);
  }

  function newMission() {
    const a = randomInt(12, 48);
    const b = randomInt(13, 49);
    const answer = a + b;
    const choices = [answer, answer + 10, answer - randomInt(1, 3)].sort(() => Math.random() - 0.5);
    sum.textContent = `${a} + ${b}`;
    status.textContent = "Ringing. Solve this to stop it.";
    sum.hidden = options.hidden = false;
    again.hidden = true;
    options.replaceChildren(
      ...choices.map((value) => {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = value;
        button.addEventListener("click", () => {
          if (value === answer) {
            clearTimeout(ringTimer);
            alarm.dataset.state = "solved";
            status.textContent = "Alarm stopped. Good morning!";
            sum.hidden = options.hidden = true;
            again.hidden = false;
            again.focus({ preventScroll: true });
          } else {
            newMission();
            ring();
            status.textContent = "Wrong answer. Still ringing!";
            options.firstElementChild.focus({ preventScroll: true });
            if (navigator.vibrate) navigator.vibrate(200);
          }
        });
        return button;
      }),
    );
  }

  if (alarm && status && sum && options && again) {
    newMission();
    ring();
    again.addEventListener("click", () => {
      newMission();
      ring();
      options.firstElementChild.focus({ preventScroll: true });
    });
  }

  // ── Scroll Progress Bar ───────────────────────────────────────────────────
  function updateProgress() {
    if (!scrollProgress) return;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, (window.scrollY / docHeight) * 100) : 0;
    scrollProgress.style.width = `${pct}%`;
  }
  window.addEventListener("scroll", updateProgress, { passive: true });
  updateProgress();

  // ── Active Section Highlighting ───────────────────────────────────────────
  const tocLinks = Array.from(document.querySelectorAll(".toc-link"));
  const sections = Array.from(document.querySelectorAll(".policy-card"));
  const tocList = document.querySelector(".toc ul");
  let activeId = "";

  function updateActive() {
    if (!sections.length || !tocList) return;
    const line = window.innerHeight * 0.35;
    const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    const current = atEnd
      ? sections[sections.length - 1]
      : sections.filter((sec) => sec.getBoundingClientRect().top <= line).pop() || sections[0];
    if (current.id === activeId) return;
    activeId = current.id;
    tocLinks.forEach((link) => {
      const on = link.getAttribute("href") === `#${activeId}`;
      link.classList.toggle("active", on);
      if (on) {
        link.setAttribute("aria-current", "true");
        // keep the active chip visible in the swipeable phone menu
        const delta = link.getBoundingClientRect().left - tocList.getBoundingClientRect().left;
        tocList.scrollTo({ left: tocList.scrollLeft + delta - 16 });
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }
  window.addEventListener("scroll", updateActive, { passive: true });
  window.addEventListener("resize", updateActive);
  updateActive();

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
