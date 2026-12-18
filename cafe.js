// O vídeo avança e recua conforme a rolagem passa pela seção do café.
(() => {
  const box = document.querySelector(".retrato-motion");
  if (!box) return;
  const video = box.querySelector("video");
  const reduzir = matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = n => Math.max(0, Math.min(1, n));
  let pronto = false, quadro = null;
  function renderizar() {
    quadro = null;
    if (reduzir.matches) return;
    if (!pronto) {
      if (video.readyState >= 1) {
        pronto = true;
        box.classList.add("pronto");
      } else {
        video.addEventListener("loadedmetadata", agendar, { once: true });
        return;
      }
    }
    const r = box.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const alvo = clamp((innerHeight - r.top) / (innerHeight + r.height)) * video.duration;
    if (Math.abs(alvo - video.currentTime) > .03) video.currentTime = alvo;
  }
  function agendar() {
    if (!quadro && !reduzir.matches) quadro = requestAnimationFrame(renderizar);
  }
  addEventListener("scroll", agendar, { passive: true });
  addEventListener("resize", agendar);
  video.addEventListener("loadedmetadata", agendar);
  agendar();
})();
