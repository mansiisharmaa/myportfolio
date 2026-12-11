const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

if ("IntersectionObserver" in window && !reducedMotion.matches) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add("in-view");
        observer.unobserve(entry.target);
      }
    }
  }, { threshold: 0.18 });

  document.querySelectorAll(".frame").forEach((frame) => observer.observe(frame));
}

document.querySelectorAll(".preview-toggle").forEach((button) => {
  const image = document.getElementById(button.getAttribute("aria-controls"));
  const link = image.closest("a");
  const caption = link.nextElementSibling;
  const still = { source: image.getAttribute("src"), alt: image.alt, caption: caption.textContent };
  const preview = { source: button.dataset.preview, alt: image.dataset.previewAlt, caption: "Screenshot slideshow · Demo data" };
  let playing = false;

  button.hidden = false;
  button.addEventListener("click", () => {
    playing = !playing;
    const active = playing ? preview : still;
    image.src = active.source;
    image.alt = active.alt;
    link.href = active.source;
    caption.textContent = active.caption;
    button.textContent = playing ? "Stop GIF preview" : "Play GIF preview";
  });
});
