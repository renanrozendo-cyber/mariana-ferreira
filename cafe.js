// O vídeo fica pausado. A rolagem controla o quadro exibido nos dois sentidos.
(() => {
  const secao = document.querySelector("#cafe");
  const trilho = secao.querySelector(".trilho-cafe");
  const foto = trilho.querySelector("figure");
  const video = foto.querySelector("video");
  const reduzir = matchMedia("(prefers-reduced-motion: reduce)");
  const fps = 48;
  let destino = 0, posicao = 0, ultimo = 0, raf = 0, perto = false;
  let enviado = -1;

  // Não interromper uma busca em andamento: manter apenas a posição mais recente.
  function mostrar() {
    if (video.seeking || video.readyState < 1 || reduzir.matches) return;
    const quadro = Math.round(posicao);
    if (quadro === enviado) return;
    enviado = quadro;
    video.currentTime = (quadro + .25) / fps;
  }
  function desenhar(agora) {
    raf = 0;
    if (!perto || reduzir.matches || !Number.isFinite(video.duration)) return;
    const altura = trilho.offsetHeight - foto.offsetHeight;
    const inicio = parseFloat(getComputedStyle(foto).top) || 0;
    const percorrido = inicio - trilho.getBoundingClientRect().top;
    const progresso = Math.max(0, Math.min(1, percorrido / Math.max(1, altura)));
    destino = progresso * (Math.round(video.duration * fps) - 1);
    // Amortecimento independente da taxa de atualização e do tipo de rolagem.
    const dt = ultimo ? Math.min(50, agora - ultimo) : 16;
    ultimo = agora;
    posicao += (destino - posicao) * (1 - Math.exp(-dt / 100));
    if (Math.abs(destino - posicao) < .12) posicao = destino;
    mostrar();
    if (posicao !== destino) solicitar();
    else ultimo = 0;
  }
  function solicitar() {
    if (perto && !raf && !reduzir.matches) raf = requestAnimationFrame(desenhar);
  }
  function preparar() {
    if (!perto || reduzir.matches) return;
    if (!video.src) {
      video.preload = "auto";
      video.src = video.dataset.src;
    }
    solicitar();
  }
  video.addEventListener("loadedmetadata", solicitar);
  video.addEventListener("loadeddata", () => foto.classList.add("pronto"));
  video.addEventListener("seeked", mostrar);
  video.addEventListener("error", () => {
    foto.classList.remove("pronto");
    secao.classList.remove("com-movimento");
  });
  if (!video.canPlayType("video/mp4")) return;
  secao.classList.add("com-movimento");
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entrada]) => {
      perto = entrada.isIntersecting;
      preparar();
    }, {rootMargin:"130% 0px"}).observe(trilho);
  } else {
    perto = true;
    preparar();
  }
  reduzir.addEventListener("change", preparar);
  addEventListener("scroll", solicitar, {passive:true});
  addEventListener("resize", solicitar);
  new ResizeObserver(solicitar).observe(trilho);
})();
