(function () {
  const root = document.documentElement;
  const storedTheme = localStorage.getItem("portfolio-theme");

  if (storedTheme === "light") {
    root.classList.add("light");
  }

  const toggle = document.querySelector(".theme-toggle");
  toggle?.addEventListener("click", () => {
    root.classList.toggle("light");
    localStorage.setItem("portfolio-theme", root.classList.contains("light") ? "light" : "dark");
  });

  const header = document.querySelector(".site-header");
  const cover = document.querySelector("#cover");
  let coverFrame = 0;

  const updateCoverHeader = () => {
    coverFrame = 0;
    if (!header || !cover) return;
    header.classList.toggle("cover-mode", cover.getBoundingClientRect().bottom > header.offsetHeight + 24);
  };

  updateCoverHeader();
  window.addEventListener("scroll", () => {
    if (!coverFrame) coverFrame = window.requestAnimationFrame(updateCoverHeader);
  }, { passive: true });
  window.addEventListener("resize", updateCoverHeader);

  const navLinks = document.querySelectorAll('.nav a[href^="#"], .cover-title-link');
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const alignSection = (target, behavior = "auto") => {
    if (!target) return;
    const headerHeight = header?.offsetHeight || 0;
    const top = target.getBoundingClientRect().top + window.scrollY - headerHeight - 20;
    window.scrollTo({ top: Math.max(0, top), behavior });
  };

  const settleSection = (target, smooth = false) => {
    alignSection(target, smooth && !reducedMotion.matches ? "smooth" : "auto");
    [320, 760, 1400].forEach((delay) => {
      window.setTimeout(() => alignSection(target), delay);
    });
  };

  navLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      const target = document.querySelector(link.getAttribute("href"));
      if (!target) return;
      event.preventDefault();
      history.pushState(null, "", link.getAttribute("href"));
      settleSection(target, true);
    });
  });

  window.addEventListener("hashchange", () => {
    const target = document.querySelector(window.location.hash);
    if (target) settleSection(target);
  });

  const profile = document.querySelector("#profile");
  const profileFit = document.querySelector(".profile-fit");
  let profileFitFrame = 0;

  const fitProfileToViewport = () => {
    profileFitFrame = 0;
    if (!profile || !profileFit) return;

    profileFit.style.zoom = "1";
    profileFit.style.width = "100%";

    const profileStyle = window.getComputedStyle(profile);
    const verticalPadding = parseFloat(profileStyle.paddingTop) + parseFloat(profileStyle.paddingBottom);
    const headerHeight = header?.offsetHeight || 0;
    const availableHeight = Math.max(420, window.innerHeight - headerHeight - 20);
    const contentHeight = Math.max(1, profileFit.scrollHeight);
    const scale = Math.min(1.05, Math.max(0.62, (availableHeight - verticalPadding) / contentHeight));

    profile.style.minHeight = `${availableHeight}px`;
    profileFit.style.width = `${100 / scale}%`;
    profileFit.style.zoom = scale.toFixed(4);
  };

  const scheduleProfileFit = () => {
    if (profileFitFrame) window.cancelAnimationFrame(profileFitFrame);
    profileFitFrame = window.requestAnimationFrame(fitProfileToViewport);
  };

  scheduleProfileFit();
  window.addEventListener("load", () => {
    scheduleProfileFit();
    window.setTimeout(scheduleProfileFit, 240);
    if (window.location.hash === "#profile") window.setTimeout(() => settleSection(profile), 280);
  });
  window.addEventListener("resize", scheduleProfileFit);
  document.fonts?.ready.then(scheduleProfileFit);
  profile?.querySelectorAll("img").forEach((image) => image.addEventListener("load", scheduleProfileFit, { once: true }));

  const revealTargets = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    revealTargets.forEach((target) => observer.observe(target));
  } else {
    revealTargets.forEach((target) => target.classList.add("is-visible"));
  }

})();
