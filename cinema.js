// A posição de rolagem controla a câmera, a fusão entre planos e os indicadores.
(() => {
  const sequencia = document.querySelector("#terapia");
  const palco = sequencia.querySelector(".palco");
  const capa = document.querySelector("#inicio");
  const cenas = [...palco.querySelectorAll(".cena")];
  const botoes = [...palco.querySelectorAll("button")];
  const movimento = matchMedia("(prefers-reduced-motion:no-preference) and (min-height:480px)");
  const limitar = n => Math.max(0, Math.min(1,n));
  const suavizar = n => n*n*(3-2*n);

  function trilhas(pai, abertura) {
    const trilha = document.createElementNS("http://www.w3.org/2000/svg","svg");
    trilha.setAttribute("viewBox","0 0 1440 900");
    trilha.setAttribute("preserveAspectRatio","none");
    trilha.setAttribute("aria-hidden","true");
    trilha.classList.add("tracado");
    const curvas = abertura
      ? ["M780 980 C700 635 1310 820 1170 522 S1120 245 1600 120","M620 960 Q955 542 1550 696"]
      : ["M-90 630 C470 880 1230 672 1282 392 S791 119 490 -90","M100 960 C104 610 625 702 1087 750 S1550 587 1500 100","M-140 420 Q165 80 770 181 T1550 15"];
    const linhas = curvas.map(d => {
      const path = document.createElementNS(trilha.namespaceURI,"path");
      path.setAttribute("d",d);
      trilha.append(path);
      return path;
    });
    const leitura = document.createElement("span");
    leitura.className = "leitura";
    leitura.setAttribute("aria-hidden","true");
    pai.append(trilha,leitura);
    let ultimo;
    return t => {
      if (t === ultimo) return;
      ultimo = t;
      linhas.forEach((linha,i) => {
        linha.style.strokeDashoffset = -t*(250+i*130);
        linha.setAttribute("transform",`translate(${t*(i%2?75:-80)} ${t*(20+i*34)})`);
      });
      leitura.textContent = `${(t*100).toFixed(1).padStart(5,"0")}%`;
      leitura.style.transform = `translateY(${-42*t}px)`;
    };
  }
  const inicio = trilhas(capa,true);
  const contar = trilhas(palco,false);
  let quadro, anterior;
  function renderizar() {
    quadro = null;
    if (!movimento.matches) return;
    const {top,height} = sequencia.getBoundingClientRect();
    const t = limitar(-top / (height-palco.offsetHeight));
    inicio(limitar(-capa.getBoundingClientRect().top/capa.offsetHeight));
    if (t===anterior) return;
    anterior = t;
    contar(t);
    const pos = t*cenas.length;
    const ativa = Math.min(cenas.length-1, Math.floor(pos));
    cenas.forEach((cena,i) => {
      const local = pos-i;
      const fusao = suavizar(limitar((local+.18)/.36));
      const camera = limitar((local+.18)/1.36);
      cena.style.setProperty("--fusao",i ? fusao : 1);
      cena.querySelector("img").style.transform =
        `scale(${1.09+.24*camera}) translate3d(${(camera-.5)*(i%2?-7:7)}%,${2-camera*5}%,0)`;
      cena.classList.toggle("ativa",i===ativa);
      botoes[i].setAttribute("aria-pressed",String(i===ativa));
      botoes[i].style.setProperty("--avance",limitar(local));
    });
  }
  function agendar() {
    if (!quadro && movimento.matches) quadro = requestAnimationFrame(renderizar);
  }
  function montar() {
    anterior = null;
    sequencia.classList.toggle("projetando",movimento.matches);
    if (movimento.matches) renderizar();
    else cenas.forEach(cena => {
      cena.style.removeProperty("--fusao");
      cena.querySelector("img").style.removeProperty("transform");
    });
  }
  botoes.forEach((botao,i) => botao.addEventListener("click",() => {
    const {top,height} = sequencia.getBoundingClientRect();
    const destino = scrollY + top + (height-palco.offsetHeight)*(i+.5)/cenas.length;
    scrollTo({top:destino,behavior:"smooth"});
  }));
  movimento.addEventListener("change",montar);
  addEventListener("scroll",agendar,{passive:true});
  addEventListener("resize",agendar);
  addEventListener("pageshow",agendar);
  montar();
})();
