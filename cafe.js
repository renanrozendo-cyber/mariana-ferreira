// Convite para um café: o retrato se revela e a animação toca uma vez ao entrar na tela.
document.querySelectorAll(".retrato-motion").forEach((box) => {
  const video = box.querySelector("video"), btn = box.querySelector("[data-pausa]");
  const reduzir = matchMedia("(prefers-reduced-motion: reduce)");
  let visivel = false, pausado = false, revelado = false;
  function atualizar() {
    const executar = visivel && !pausado && !reduzir.matches && !video.ended;
    if (executar) {
      if (!video.src) video.src = video.dataset.src;
      video.muted = true;
      video.play().catch(() => {});
    } else video.pause();
    if (reduzir.matches) btn.hidden = true;
    else if (box.classList.contains("tem-video")) btn.hidden = false;
    btn.textContent = video.ended ? "Rever animação" : pausado ? "Retomar animação" : "Pausar animação";
  }
  video.addEventListener("playing", () => {
    box.classList.add("tem-video");
    if (!reduzir.matches) btn.hidden = false;
  });
  video.addEventListener("ended", atualizar);
  btn.addEventListener("click", () => {
    if (video.ended) { video.currentTime = 0; pausado = false; }
    else { pausado = !pausado; }
    atualizar();
  });
  if ("IntersectionObserver" in window) {
    if (!reduzir.matches) box.classList.add("preparado");
    new IntersectionObserver(([item]) => {
      visivel = item.isIntersecting;
      if (visivel && !revelado) {
        revelado = true;
        requestAnimationFrame(() => requestAnimationFrame(() => box.classList.add("visivel")));
      }
      atualizar();
    }, { threshold: 0.12 }).observe(box);
  } else { visivel = true; atualizar(); }
  if (reduzir.addEventListener) reduzir.addEventListener("change", atualizar);
});
