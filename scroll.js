(() => {
  const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
  let frame = 0;
  let position = 0;
  let destination = 0;
  let lastTime = 0;

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
  }

  function advance(time) {
    const elapsed = Math.max(0, time - lastTime);
    lastTime = time;
    position += (destination - position) * (1 - Math.exp(-elapsed / 75));
    if (Math.abs(destination - position) < 1) position = destination;
    window.scrollTo({ top: position, behavior: "instant" });
    frame = position === destination ? 0 : requestAnimationFrame(advance);
  }

  function onWheel(event) {
    // Ease line-based wheel steps and common whole-notch pixel deltas.
    // Fractional gestures, horizontal scrolling and browser shortcuts stay native.
    const mode = event.deltaMode;
    const amount = Math.abs(event.deltaY);
    const stepped = mode === WheelEvent.DOM_DELTA_LINE ||
      (mode === WheelEvent.DOM_DELTA_PIXEL && (amount % 100 === 0 || amount % 120 === 0));
    if (!motion.matches || !stepped || !amount || event.deltaX || event.ctrlKey || event.shiftKey ||
        event.metaKey || event.altKey || !event.cancelable || event.defaultPrevented) {
      stop();
      return;
    }

    const step = mode === WheelEvent.DOM_DELTA_LINE
      ? event.deltaY * parseFloat(getComputedStyle(document.body).lineHeight)
      : event.deltaY;
    const limit = document.scrollingElement.scrollHeight - document.documentElement.clientHeight;
    // Reverse immediately when the next notch points back the other way.
    const start = frame && (destination - position) * step > 0 ? destination : window.scrollY;
    const next = Math.max(0, Math.min(limit, start + step));
    if (next === window.scrollY) {
      stop();
      return;
    }

    event.preventDefault();
    destination = next;
    if (!frame) {
      position = window.scrollY;
      lastTime = performance.now();
      frame = requestAnimationFrame(advance);
    }
  }

  function applyPreference() {
    stop();
    if (motion.matches) {
      window.addEventListener("wheel", onWheel, { passive: false });
    } else {
      window.removeEventListener("wheel", onWheel);
    }
  }

  window.addEventListener("pointerdown", stop, { passive: true });
  window.addEventListener("keydown", stop);
  window.addEventListener("hashchange", stop);
  window.addEventListener("pagehide", stop);
  motion.addEventListener("change", applyPreference);
  applyPreference();
})();
