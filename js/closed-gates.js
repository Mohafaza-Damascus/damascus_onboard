(() => {
  "use strict";

  const initClosedGatesPage = () => {
    const page = document.querySelector(".closed-gates-page:not(.cg-detail-page)");
    if (!page) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const revealItems = Array.from(page.querySelectorAll(".cg-card, .cg-method-note"));

    if (!reducedMotion && "IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries, currentObserver) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-visible");
            currentObserver.unobserve(entry.target);
          });
        },
        { threshold: 0.08, rootMargin: "0px 0px -35px 0px" },
      );

      revealItems.forEach((item) => {
        item.classList.add("cg-reveal");
        observer.observe(item);
      });
    }

    page.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener("click", (event) => {
        const targetId = link.getAttribute("href").slice(1);
        const target = targetId ? document.getElementById(targetId) : null;
        if (!target) return;

        event.preventDefault();
        target.scrollIntoView({
          behavior: reducedMotion ? "auto" : "smooth",
          block: "start",
        });
      });
    });
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initClosedGatesPage, { once: true });
  } else {
    initClosedGatesPage();
  }
})();
