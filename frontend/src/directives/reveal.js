// v-reveal：元素進入視窗時淡入 + 位移。
//   v-reveal                     基本淡入上浮
//   v-reveal:left / :right / :scale   指定進場方向
//   v-reveal="{ delay: 120 }"    延遲毫秒
//   v-reveal="{ stagger: 90 }"   對「直接子元素」做逐一延遲（父層一起觸發）
//   v-reveal="{ stagger: 90, from: 'scale' }"
const prefersReducedMotion =
  typeof window !== "undefined" &&
  window.matchMedia &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let observer = null;

function ensureObserver() {
  if (observer) return observer;
  observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target;
        el.classList.add("is-visible");
        (el.__revealChildren || []).forEach((child) =>
          child.classList.add("is-visible"),
        );
        observer.unobserve(el);
      }
    },
    { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
  );
  return observer;
}

export const reveal = {
  mounted(el, binding) {
    if (prefersReducedMotion) return;

    const opts = binding.value || {};
    const from = binding.arg || opts.from;

    const applyFrom = (node) => {
      if (from === "left") node.setAttribute("data-reveal-from", "left");
      else if (from === "right") node.setAttribute("data-reveal-from", "right");
      else if (from === "scale") node.setAttribute("data-reveal-from", "scale");
    };

    el.setAttribute("data-reveal", "");
    applyFrom(el);
    if (opts.delay) el.style.transitionDelay = `${opts.delay}ms`;

    if (opts.stagger) {
      const children = Array.from(el.children);
      children.forEach((child, i) => {
        child.setAttribute("data-reveal", "");
        applyFrom(child);
        child.style.transitionDelay = `${(opts.delay || 0) + i * opts.stagger}ms`;
      });
      // 父層本身不再位移，交給子元素表演
      el.removeAttribute("data-reveal");
      el.removeAttribute("data-reveal-from");
      el.__revealChildren = children;
    }

    const revealNow = () => {
      el.classList.add("is-visible");
      (el.__revealChildren || []).forEach((c) => c.classList.add("is-visible"));
    };
    requestAnimationFrame(() => {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0) {
        revealNow();
        return;
      }
      ensureObserver().observe(el);
    });
  },
  unmounted(el) {
    if (observer) observer.unobserve(el);
    delete el.__revealChildren;
  },
};

// v-count：數字由 0 跑到目標值。用在儀表板數據。
//   v-count="1234"  或  v-count="{ value: 1234, duration: 1200, prefix: 'NT$ ' }"
export const count = {
  mounted(el, binding) {
    const cfg =
      typeof binding.value === "object" && binding.value !== null
        ? binding.value
        : { value: binding.value };
    const target = Number(cfg.value) || 0;
    const duration = cfg.duration ?? 1400;
    const prefix = cfg.prefix ?? "";
    const suffix = cfg.suffix ?? "";
    const format = (n) =>
      `${prefix}${Math.round(n).toLocaleString("en-US")}${suffix}`;

    if (prefersReducedMotion) {
      el.textContent = format(target);
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const tick = (now) => {
          const p = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = format(target * eased);
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    el.textContent = format(0);
    io.observe(el);
    el.__countIo = io;
  },
  unmounted(el) {
    el.__countIo?.disconnect();
  },
};
