(() => {
  "use strict";

  window.createMouseHover = function createMouseHover(onDisabled) {
    const roots = new Set();
    const options = { capture: true, passive: true };
    let active = false;

    function update(event) {
      const next = event.pointerType === "mouse";
      if (next === active) return;
      active = next;
      for (const root of roots) root.toggleAttribute("data-mouse-hover", active);
      if (!active) onDisabled?.();
    }

    function watch(doc) {
      const root = doc.documentElement;
      if (roots.has(root)) return;
      roots.add(root);
      root.toggleAttribute("data-mouse-hover", active);
      // Touch can synthesize legacy mouse events, so only track Pointer Events.
      doc.addEventListener("pointerdown", update, options);
      doc.addEventListener("pointermove", update, options);
    }

    watch(document);
    return { watch, get active() { return active; } };
  };
})();
