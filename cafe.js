// No celular, o canvas independe da permissão para reproduzir ou buscar no MP4.
document.querySelectorAll(".cena-rolagem").forEach(secao => {
  const trilho = secao.querySelector(".trilho-cafe");
  const foto = trilho.querySelector("figure");
  const video = foto.querySelector("video");
  const fps = Number(video.dataset.fps);
  const pasta = video.dataset.src.slice(0,video.dataset.src.lastIndexOf("/"));
  const reduzir = matchMedia("(prefers-reduced-motion: reduce)");
  const canvas = foto.querySelector("canvas");
  const botao = foto.querySelector(".ativar-cafe");
  const convite = foto.querySelector(".convite-3d");
  const palavras = convite ? [...convite.children] : [];
  const ctx = canvas.getContext("2d");
  const celular = matchMedia("(max-width: 900px), (any-pointer: coarse)");
  const folhas = new Map();
  let semVideo = !video.canPlayType("video/mp4"), semQuadros = !ctx;
  let animar = false, sequencia = false, permitido = false;
  let destino = 0, posicao = 0, ultimo = 0, raf = 0, perto = false;
  let enviado = -1;

  // Borda do cabelo no vídeo, em coordenadas de 432 × 768. Cada linha
  // indica o quadro a 12 fps e o limite esquerdo a cada 16 px desde y=115.
  const perfis = [
    [24,224,208,200,198,201,206,210,210,207,205,205],
    [28,223,208,198,197,199,204,208,209,207,204,205],
    [32,229,210,205,203,205,210,212,212,209,206,207],
    [36,239,221,216,215,218,221,221,218,214,210,209],
    [40,244,235,231,230,231,229,226,222,218,214,213],
    [44,251,241,237,237,233,232,230,225,221,218,216],
    [50,256,246,241,239,235,233,232,228,222,218,216],
    [58,255,245,240,239,236,233,232,226,225,213,211],
    [64,251,241,237,237,234,230,231,226,218,215,214],
    [72,249,238,233,233,231,227,230,225,219,217,219]
  ];
  const limitar = v => Math.min(1, Math.max(0, v));
  function revelarConvite(quadro) {
    if (!convite) return;
    // A mão alcança a xícara no quadro 26. O último gesto se completa no 72.
    convite.classList.toggle("revelando", quadro >= 26);
    if (quadro < 26) return;
    const i = perfis.findIndex(p => p[0] >= quadro);
    const b = i < 0 ? perfis.at(-1) : perfis[i];
    const a = i < 1 ? b : perfis[i-1];
    const t = a === b ? 0 : (quadro-a[0])/(b[0]-a[0]);
    const borda = b.slice(1).map((x,j) => {
      const limite = a[j+1] + (x-a[j+1])*t - 3;
      return `${limite/432*100}% ${(115+j*16)/768*100}%`;
    });
    convite.style.clipPath = `polygon(0 0, 52% 0, ${borda.join(",")}, 47% 100%, 0 100%)`;
    palavras.forEach((palavra,j) => {
      const p = limitar((quadro-[26,35,45][j])/[20,21,27][j]);
      const recuo = 1-p*p*(3-2*p);
      palavra.style.opacity = limitar(p*4);
      palavra.style.transform = `translate3d(${75*recuo}%,${34*recuo}%,${-5*recuo}em) rotateY(${-56*recuo}deg) rotateX(${14*recuo}deg)`;
    });
  }

  // Cada folha contém oito quadros. Manter apenas a atual e as duas vizinhas.
  function carregar(i) {
    if (i < 0 || i >= 12) return;
    if (!folhas.has(i)) {
      const img = new Image();
      folhas.set(i,img);
      img.decoding = "async";
      img.onload = solicitar;
      img.onerror = () => {
        if (folhas.get(i)!==img) return;
        semQuadros = true;
        folhas.clear();
        configurar();
      };
      img.src = `${pasta}/quadros/${String(i).padStart(2,"0")}.webp`;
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
    revelarConvite(n);
  }
  function mostrar() {
    if (!animar || sequencia || video.seeking || video.readyState < 1) return;
    const quadro = Math.round(posicao * (Math.round(video.duration * fps) - 1));
    if (quadro === enviado) return;
    enviado = quadro;
    video.currentTime = (quadro + .25) / fps;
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
    posicao += (destino - posicao) * (1 - Math.exp(-dt / 72));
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
  video.addEventListener("seeked", () => {
    if (animar && !sequencia) revelarConvite(video.currentTime * 12);
    mostrar();
  });
  video.addEventListener("error", () => {
    semVideo = true;
    configurar();
  });
  function configurar() {
    sequencia = !semQuadros && (celular.matches || semVideo);
    animar = (!reduzir.matches || permitido) && (sequencia || !semVideo);
    botao.hidden = animar || !reduzir.matches || (semQuadros && semVideo);
    convite?.classList.remove("revelando");
    if (!animar && convite) {
      convite.style.removeProperty("clip-path");
      palavras.forEach(p => p.removeAttribute("style"));
    } else if (!sequencia && video.readyState>=2) {
      revelarConvite(video.currentTime*12);
    }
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
    }, {rootMargin:convite ? "130% 0px" : "10% 0px"}).observe(trilho);
  } else {
    perto = true;
    preparar();
  }
  reduzir.addEventListener("change", () => { permitido = false; configurar(); });
  celular.addEventListener("change", configurar);
  addEventListener("scroll", solicitar, {passive:true});
  addEventListener("resize", solicitar);
  new ResizeObserver(solicitar).observe(trilho);
});
