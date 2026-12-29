// As duas metades do símbolo giram em torno da junção das asas.
(() => {
  const origem = document.querySelector(".brand img");
  const chegada = document.querySelector(".assinatura img");
  const reduzir = matchMedia("(prefers-reduced-motion: reduce)");
  const borboleta = document.createElement("div");
  borboleta.className = "borboleta";
  borboleta.setAttribute("aria-hidden", "true");
  borboleta.hidden = true;
  borboleta.innerHTML = "<i></i><i></i>";
  document.body.append(borboleta);
  const [esquerda, direita] = borboleta.children;
  const limitar = n => Math.max(0, Math.min(1, n));
  const misturar = (a,b,t) => a + (b-a)*t;
  let percurso, fim, ultimo, alvo, atual, frame, fase = 0, ritmo = 0;
  let sobre, terapia, duvidas, contato;

  function medir() {
    const w = document.documentElement.clientWidth;
    const h = innerHeight;
    fim = Math.max(0, document.documentElement.scrollHeight-h);
    [sobre, terapia, duvidas, contato] = ["sobre","terapia","duvidas","contato"].map(id =>
      document.getElementById(id).getBoundingClientRect().top + scrollY);
    const a = origem.getBoundingClientRect(), b = chegada.getBoundingClientRect();
    const pequeno = w < 760;
    const tamanho = pequeno ? 29 : Math.min(54,w*.038);
    const margemWrap = document.querySelector(".wrap")?.getBoundingClientRect().left || w*.065;
    const margem = Math.max(14, Math.min(w*.033, margemWrap - tamanho*.72));
    const inicio = [0,a.left+a.width/2,a.top+scrollY+a.height/2,a.width];
    const pouso = [fim,b.left+b.width/2,b.top+scrollY-fim+b.height/2,b.width];
    const trecho = duvidas - terapia - h;
    // As curvas partem da esquerda e se abrem nos espaços livres das fotos.
    const pontos = [
      [sobre*.085, margem, h*.16],
      [sobre*.22, w*.24, h*.29],
      [sobre*.44, margem, h*.50],
      [sobre*.67, w*.20, h*.62],
      [sobre, w*.13, h*.32],
      [misturar(sobre,terapia,.44), w*.34, h*.63],
      [terapia-h*.22, w*.16, h*.43],
      [terapia, w*.22, h*.24],
      [terapia+trecho*.17, w*.33, h*.20],
      [terapia+trecho*.31, w*.09, h*.34],
      [terapia+trecho*.43, margem, h*.57],
      [terapia+trecho*.55, w*.25, h*.71],
      [terapia+trecho*.69, w*.34, h*.75],
      [terapia+trecho*.82, w*.12, h*.64],
      [terapia+trecho, margem, h*.32],
      [duvidas-h*.65, w*.26, h*.21],
      [duvidas-h*.42, w*.14, h*.39],
      [duvidas, margem, h*.26],
      [misturar(duvidas,contato,.28), w*.13, h*.56],
      [misturar(duvidas,contato,.55), margem, h*.34],
      [misturar(duvidas,contato,.79), w*.11, h*.64],
      [contato-h*.16, margem, h*.46],
      [contato, margem, h*.29],
      [misturar(contato,fim,.66), w*.15, h*.61],
      [fim-35, Math.max(margem,pouso[1]-24), pouso[2]-50]
    ];
    percurso = [inicio];
    for (const [s,x,y] of pontos) {
      if (s > percurso.at(-1)[0]+15 && s < fim-15)
        percurso.push([s,x,y,tamanho]);
    }
    percurso.push(pouso);
    alvo = atual = Math.min(fim,Math.max(0,scrollY));
    pedir();
  }

  // Interpolação cúbica para atravessar cada ponto sem quinas.
  function posicao(s) {
    let i = 0;
    while (i < percurso.length-2 && percurso[i+1][0] < s) i++;
    const a = percurso[Math.max(0,i-1)], b = percurso[i];
    const c = percurso[i+1], d = percurso[Math.min(percurso.length-1,i+2)];
    const t = limitar((s-b[0])/(c[0]-b[0]));
    return [1,2,3].map(k => {
      const v = (c[k]-a[k])*.4, u = (d[k]-b[k])*.4;
      return misturar(b[k],c[k],t*t*(3-2*t)) + t*(1-t)*((1-t)*v-t*u);
    });
  }
  function pousar() {
    borboleta.hidden = true;
    document.body.classList.remove("em-voo");
    ritmo = 0;
    ultimo = null;
  }
  const seletor = "p,h1,h2:not(#temas),h3,a:not(.brand,.skip-link),button,summary,label,textarea,address,.brand span,.assinatura span,.retrato-motion";
  // Só consultar os elementos das seções que o voo atravessa neste quadro.
  const grupos = [...document.querySelectorAll("header,main>section,footer,.atalhos")].map(secao => ({
    secao, elementos:[...secao.querySelectorAll(seletor)]
  }));
  // O título dos temas ocupa a tela inteira, mas só o texto central é obstáculo.
  const titulo = document.createRange();
  titulo.selectNodeContents(document.querySelector("#temas"));
  grupos.find(g => g.secao.id==="terapia").elementos.push(titulo);
  const barra = document.querySelector(".atalhos");

  function contornar(x,y,tamanho,giro) {
    const w = document.documentElement.clientWidth;
    const teto = barra.getBoundingClientRect();
    const faixa = teto.width >= w*.9 ? teto.top : innerHeight;
    const angulo = Math.abs(giro)*Math.PI/180;
    const raio = (Math.cos(angulo)+47/56*Math.sin(angulo))/2;
    const folga = tamanho*.66+3;
    y = Math.max(folga,Math.min(y,faixa-folga));
    let limite = w;
    const curva = Math.max(140,w*.25);
    const alcance = folga+Math.sqrt(curva*(x+folga));
    for (const {secao,elementos} of grupos) {
      const area = secao===barra ? teto : secao.getBoundingClientRect();
      if (area.top>y+alcance || area.bottom<y-alcance) continue;
      for (const el of elementos) {
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height || r.left >= limite) continue;
        const livre = Math.max(0,r.top-y-folga,y-r.bottom-folga);
        limite = Math.min(limite,r.left+livre*livre/curva);
      }
    }
    const largura = Math.min(tamanho,Math.max(12,limite-3)/(2*raio));
    const meio = largura*raio;
    const piso = meio + 8;
    return [Math.max(piso,Math.min(x,Math.max(piso,limite-meio-12))),y,largura];
  }
  function desenhar(tempo) {
    frame = null;
    if (reduzir.matches || !fim || document.documentElement.clientWidth < 760) return pousar();
    const dt = ultimo ? Math.min(48,tempo-ultimo) : 16;
    ultimo = tempo;
    const delta = alvo-atual;
    atual += delta*(1-Math.exp(-dt/85));
    if (Math.abs(delta)<.35) atual = alvo;
    if (atual===0 || atual===fim) return pousar();
    const voo = limitar(Math.min(atual,fim-atual)/55);
    ritmo = misturar(ritmo,limitar(Math.abs(delta)/30),1-Math.exp(-dt/90));
    fase += dt*(.016+.012*ritmo+.002*Math.sin(tempo/340));
    const [x,y,tam] = posicao(atual);
    const [proximo] = posicao(Math.min(fim,atual+5));
    const giro = Math.tanh((proximo-x)*delta/90)*26*voo;
    const altura = y + Math.sin(fase*.5)*ritmo*voo*7;
    const dobra = voo*ritmo*(34-32*Math.cos(fase));
    const [cx,cy,largura] = contornar(x,altura,tam*(1-.12*ritmo),giro);
    borboleta.hidden = false;
    document.body.classList.add("em-voo");
    borboleta.style.transform = `translate3d(${cx-28}px,${cy-23.5}px,0) rotate(${giro}deg) scale(${largura/56})`;
    esquerda.style.transform = `rotateY(${dobra}deg)`;
    direita.style.transform = `rotateY(${-dobra}deg)`;
    if (atual!==alvo || ritmo>.005) pedir();
    else ultimo = null;
  }
  function pedir() {
    if (!frame) frame = requestAnimationFrame(desenhar);
  }
  addEventListener("scroll",() => {
    alvo = Math.min(fim, Math.max(0,scrollY));
    pedir();
  },{passive:true});
  addEventListener("resize",medir);
  addEventListener("pageshow",medir);
  reduzir.addEventListener("change",medir);
  new ResizeObserver(medir).observe(document.body);
  document.fonts.ready.then(medir);
  medir();
})();
