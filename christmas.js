(() => {
  const decorations = document.querySelector(".christmas");
  const control = decorations.querySelector(".snow-control");
  const snowfall = decorations.querySelector(".snowfall");
  const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
  let midnightTimer;

  function createFlake() {
    const flake = document.createElement("span");
    const shape = Math.random();
    if (shape < .16) flake.className = "crystal";
    else if (shape < .36) flake.className = "sparkle";

    // Nearer flakes look larger and cross the screen faster, with some variation.
    const depth = Math.random() ** 1.5;
    const fall = 62 - 42 * depth + Math.random() * 8;
    const sway = 3 + Math.random() * 5;
    flake.style.left = Math.random() * 100 + "%";
    flake.style.scale = .45 + depth * .65;
    flake.style.opacity = .13 + depth * .16;
    flake.style.setProperty("--drift", 6 + Math.random() * 18 + "px");
    flake.style.animationDuration = `${fall}s, ${sway}s`;
    flake.style.animationDelay = `-${Math.random() * fall}s, -${Math.random() * sway * 2}s`;
    return flake;
  }

  function sizeSnowfall() {
    const area = snowfall.clientWidth * snowfall.clientHeight;
    const count = motion.matches ? Math.min(380, Math.ceil(area / 3000)) : 0;
    // Keep existing flakes in flight when the viewport changes size.
    while (snowfall.childElementCount < count) snowfall.append(createFlake());
    while (snowfall.childElementCount > count) snowfall.lastElementChild.remove();
  }

  function updateSeason() {
    const today = new Date();
    const december = today.getMonth() === 11;
    const newYearsDay = today.getMonth() === 0 && today.getDate() === 1;
    decorations.hidden = !(december || newYearsDay);

    const midnight = new Date(today);
    midnight.setHours(24, 0, 0, 0);
    clearTimeout(midnightTimer);
    midnightTimer = setTimeout(updateSeason, midnight - today);
  }

  control.addEventListener("click", () => {
    const paused = decorations.classList.toggle("paused");
    const label = paused ? "Resume Christmas animations" : "Pause Christmas animations";
    control.setAttribute("aria-label", label);
    control.title = label;
  });

  updateSeason();
  new ResizeObserver(sizeSnowfall).observe(snowfall);
  motion.addEventListener("change", sizeSnowfall);
  window.addEventListener("pageshow", updateSeason);
  document.addEventListener("visibilitychange", updateSeason);
})();
