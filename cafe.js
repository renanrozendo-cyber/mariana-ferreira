// No celular, o canvas independe da permissão para reproduzir ou buscar no MP4.
(() => {
  const secao = document.querySelector("#cafe");
  const trilho = secao.querySelector(".trilho-cafe");
  const foto = trilho.querySelector("figure");
  const video = foto.querySelector("video");
  const reduzir = matchMedia("(prefers-reduced-motion: reduce)");
  const canvas = foto.querySelector("canvas");
  const botao = foto.querySelector(".ativar-cafe");
  const ctx = canvas.getContext("2d");
  const celular = matchMedia("(max-width: 900px), (any-pointer: coarse)");
  const folhas = new Map();
  let semVideo = !video.canPlayType("video/mp4");
  let animar = false, sequencia = false, permitido = false;
  let destino = 0, posicao = 0, ultimo = 0, raf = 0, perto = false;
  let enviado = -1;

  // Cada folha contém oito quadros. Manter apenas a atual e as duas vizinhas.
  function carregar(i) {
    if (i < 0 || i >= 12) return;
    if (!folhas.has(i)) {
      const img = new Image();
      folhas.set(i,img);
      img.decoding = "async";
      img.onload = solicitar;
      img.onerror = () => {
        if (!folhas.has(i)) return;
        if (!semVideo) {
          sequencia = false;
          folhas.clear();
          preparar();
        } else secao.classList.remove("com-movimento");
      };
      img.src = `assets/cafe/quadros/${String(i).padStart(2,"0")}.webp`;
    }
    const img = folhas.get(i);
    return img.complete && img.naturalWidth ? img : null;
  }
  function pintar() {
    const n = posicao * 95;
    const inteiro = Math.floor(n);
    const pagina = Math.floor(inteiro/8);
    for (const i of folhas.keys()) if (Math.abs(i-pagina)>1) folhas.delete(i);
    const atual = carregar(pagina);
    carregar(pagina+1);
    carregar(pagina-1);
    if (!atual) return;
    function copiar(img,k,alpha) {
      ctx.globalAlpha = alpha;
      ctx.drawImage(img,(k%4)*432,(Math.floor(k/4)%2)*768,432,768,0,0,432,768);
    }
    copiar(atual,inteiro,1);
    const seguinte = carregar(Math.floor((inteiro+1)/8));
    if (seguinte && n>inteiro) copiar(seguinte,inteiro+1,n-inteiro);
    foto.classList.add("sequencia");
  }
  function mostrar() {
    if (!animar || sequencia || video.seeking || video.readyState < 1) return;
    const quadro = Math.round(posicao * (Math.round(video.duration * 48) - 1));
    if (quadro === enviado) return;
    enviado = quadro;
    video.currentTime = (quadro + .25) / 48;
  }
  function desenhar(agora) {
    raf = 0;
    if (!perto || !animar) return;
    const altura = trilho.offsetHeight - foto.offsetHeight;
    const inicio = parseFloat(getComputedStyle(foto).top) || 0;
    const percorrido = inicio - trilho.getBoundingClientRect().top;
    // Iniciar o gesto enquanto o retrato entra na tela.
    const entrada = sequencia ? foto.offsetHeight * .42 : 0;
    destino = Math.max(0, Math.min(1, (percorrido+entrada) / Math.max(1, altura+entrada)));
    // Amortecimento independente da taxa de atualização e do tipo de rolagem.
    const dt = ultimo ? Math.min(50, agora - ultimo) : 16;
    ultimo = agora;
    posicao += (destino - posicao) * (1 - Math.exp(-dt / 100));
    if (Math.abs(destino - posicao) < .0003) posicao = destino;
    if (sequencia) pintar();
    else mostrar();
    if (posicao !== destino) solicitar();
    else ultimo = 0;
  }
  function solicitar() {
    if (perto && !raf && animar) raf = requestAnimationFrame(desenhar);
  }
  function preparar() {
    if (!perto || !animar) return;
    if (!sequencia && !video.src) {
      video.preload = "auto";
      video.src = video.dataset.src;
    }
    solicitar();
  }
  video.addEventListener("loadedmetadata", solicitar);
  video.addEventListener("loadeddata", () => foto.classList.toggle("pronto",animar && !sequencia));
  video.addEventListener("seeked", mostrar);
  video.addEventListener("error", () => {
    semVideo = true;
    configurar();
  });
  function configurar() {
    sequencia = Boolean(ctx && (celular.matches || semVideo));
    animar = (!reduzir.matches || permitido) && (sequencia || !semVideo);
    botao.hidden = animar || !reduzir.matches;
    secao.classList.toggle("com-movimento",animar);
    foto.classList.remove("sequencia");
    foto.classList.toggle("pronto",animar && !sequencia && video.readyState>=2);
    preparar();
  }
  botao.onclick = () => { permitido = true; configurar(); };
  configurar();
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entrada]) => {
      perto = entrada.isIntersecting;
      if (!perto) folhas.clear();
      preparar();
    }, {rootMargin:"130% 0px"}).observe(trilho);
  } else {
    perto = true;
    preparar();
  }
  reduzir.addEventListener("change", () => { permitido = false; configurar(); });
  celular.addEventListener("change", configurar);
  addEventListener("scroll", solicitar, {passive:true});
  addEventListener("resize", solicitar);
  new ResizeObserver(solicitar).observe(trilho);
})();
