const direto = document.querySelector("#direto");
document.querySelectorAll("[data-direto]").forEach(a => a.href = direto.href);
const mensagem = document.querySelector("#mensagem");
const enviar = document.querySelector("#enviar");
const aviso = document.querySelector("#status");
enviar.hidden = false;
mensagem.oninput = () => aviso.textContent = "";
enviar.onclick = () => {
  const texto = mensagem.value.trim();
  if (!texto) {
    aviso.textContent = "Escreva sua mensagem antes de continuar.";
    mensagem.focus();
    return;
  }
  const url = new URL(direto.href);
  url.searchParams.set("text",texto);
  location.href = url.href;
};

const menu = document.querySelector(".menu");
const header = document.querySelector("header");
const atalhos = document.querySelector(".atalhos");
const navegacao = header.querySelector("nav");
const primeiro = navegacao.querySelector("a");
const menuMovel = matchMedia("(max-width:740px)");
const fundo = document.querySelectorAll("main,footer,.atalhos,.brand,.skip-link");
function alternar(aberto) {
  navegacao.inert = menuMovel.matches && !aberto;
  fundo.forEach(el => el.inert = aberto);
  header.classList.toggle("open", aberto);
  menu.setAttribute("aria-expanded", String(aberto));
  menu.setAttribute("aria-label", aberto ? "Fechar menu" : "Abrir menu");
  if (aberto) primeiro.focus({preventScroll:true});
}
menu.onclick = () => alternar(!header.classList.contains("open"));
header.querySelectorAll("a").forEach(a => a.onclick = () => alternar(false));
document.addEventListener("keydown", e => {
  if (e.key === "Tab" && header.classList.contains("open") &&
      document.activeElement === (e.shiftKey ? primeiro : menu)) {
    e.preventDefault();
    (e.shiftKey ? menu : primeiro).focus();
  }
  if (e.key === "Escape" && header.classList.contains("open")) {
    alternar(false);
    menu.focus();
  }
});
menuMovel.onchange = () => alternar(false);
alternar(false);

// A seção visível marca o link correspondente no menu.
const secoes = [...document.querySelectorAll("main > section[id]")];
const linksMenu = [...navegacao.querySelectorAll('a[href^="#"]')];
const proporcao = new Map();
if ("IntersectionObserver" in window) {
  const vigia = new IntersectionObserver(entradas => {
    for (const e of entradas) proporcao.set(e.target.id, e.isIntersecting ? e.intersectionRatio : 0);
    let atual = "", maior = 0;
    for (const s of secoes) {
      const r = proporcao.get(s.id) || 0;
      if (r > maior) { maior = r; atual = s.id; }
    }
    if (!atual) return;
    for (const a of linksMenu) {
      if (a.getAttribute("href") === "#" + atual) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    }
  }, { threshold: [0.25, 0.5, 0.75] });
  secoes.forEach(s => vigia.observe(s));
}

// A mancha usa ruído em várias escalas, calculado uma vez numa tela pequena.
function aquarela(retrato) {
  const tela = document.createElement("canvas");
  tela.setAttribute("aria-hidden","true");
  const w = tela.width = 256, h = tela.height = 320;
  const ctx = tela.getContext("2d");
  if (!ctx) return () => {};
  const tinta = ctx.createImageData(w, h);
  const campo = new Float32Array(w*h);
  for (let i=0; i<campo.length; i++) {
    campo[i] = Math.hypot(i%w/w-.48, Math.floor(i/w)/h-.34);
    tinta.data.set([236,235,231,0],i*4);
  }
  for (let passo=64; passo>=2; passo/=2) {
    const n = w/passo+1;
    const ruido = Float32Array.from({length:n*(h/passo+1)},()=>Math.random()-.5);
    for (let y=0; y<h; y++) for (let x=0; x<w; x++) {
      const u=x%passo/passo, v=y%passo/passo;
      const a=Math.floor(x/passo)+n*Math.floor(y/passo);
      const topo=ruido[a]*(1-u)+ruido[a+1]*u;
      const base=ruido[a+n]*(1-u)+ruido[a+n+1]*u;
      campo[y*w+x]+=(topo*(1-v)+base*v)*.32*(passo/64)**.61;
    }
  }
  retrato.append(tela);
  let anterior;
  return progresso => {
    if (anterior===progresso) return;
    anterior=progresso;
    tela.hidden = progresso>=1;
    if (tela.hidden) return;
    for (let i=0;i<campo.length;i++) {
      tinta.data[i*4+3]=Math.min(240,(campo[i]+.1-progresso*1.18)*1750);
    }
    ctx.putImageData(tinta,0,0);
  };
}
const reduzir = matchMedia("(prefers-reduced-motion: reduce)");
const abertura = document.querySelector("#inicio");
const planos = [...document.querySelectorAll(".landscape")];
const retrato = document.querySelector("#sobre figure");
const apresentacao = document.querySelector("#sobre .copy");
const blocos = [...apresentacao.children];
function revelarTexto() {
  // Medir a posição original, sem incluir o deslocamento animado.
  const topo = apresentacao.parentElement.getBoundingClientRect().top;
  const altura = innerHeight;
  const faixa = Math.min(180,altura*.22);
  const progresso = blocos.map((bloco,i) => {
    const entrada = topo + bloco.offsetTop;
    const inicio = altura*.94 - i*altura*.018;
    const t = Math.max(0,Math.min(1,(inicio-entrada)/faixa));
    return t*t*(3-2*t);
  });
  blocos.forEach((bloco,i) => {
    const valor = progresso[i].toFixed(3);
    if (bloco.style.getPropertyValue("--entrada-sobre")===valor) return;
    bloco.style.setProperty("--entrada-sobre",valor);
    bloco.classList.toggle("aguardando",progresso[i]<.2);
  });
}
let revelar, quadro;
function animar() {
  quadro = null;
  if (reduzir.matches) {
    planos.forEach(p => p.style.transform = "");
    revelar?.(1);
    return;
  }
  const altura = abertura.offsetHeight;
  const distancia = Math.min(altura, Math.max(0, -abertura.getBoundingClientRect().top));
  const topo = retrato.getBoundingClientRect().top;
  revelarTexto();
  if (distancia < altura) planos.forEach((plano,i) => {
    const t = distancia/altura;
    const y = distancia * [.42,.22,.035][i];
    const zoom = 1 + t * [.09,.18,.32][i];
    plano.style.transform = `translate3d(${-t*[1,3,7][i]}%,${y}px,0) scale(${zoom})`;
  });
  if (topo < innerHeight && topo > -retrato.offsetHeight && !revelar) revelar = aquarela(retrato);
  revelar?.(Math.max(0,Math.min(1,(innerHeight-topo)/Math.min(innerHeight*.68,retrato.offsetHeight*.88))));
}
function atualizar() {
  if (!quadro) quadro = requestAnimationFrame(animar);
}
addEventListener("scroll",atualizar,{passive:true});
addEventListener("resize",atualizar);
addEventListener("pageshow",atualizar);
new ResizeObserver(atualizar).observe(apresentacao);
reduzir.addEventListener("change",atualizar);
atualizar();

// Trilha em ré maior pentatônica, vento contínuo e brisa que responde à rolagem.
const som = document.querySelector("#som");
const Contexto = window.AudioContext || window.webkitAudioContext;
let audio, volume, pausa, silencioso = true;
const controle = document.querySelector("#volume");
controle.oninput = () => volume?.gain.setTargetAtTime(controle.valueAsNumber,audio.currentTime,.05);
atalhos.hidden = false;
const observar = new IntersectionObserver(entradas => {
  for (const item of entradas) atalhos.classList.toggle(item.target.id,item.isIntersecting);
});
observar.observe(document.querySelector("#inicio"));
observar.observe(document.querySelector("#contato"));

function melodia() {
  // A cauda das últimas notas volta ao início para não haver corte na repetição.
  const taxa = 22050;
  const buffer = audio.createBuffer(1, 64 * taxa, taxa);
  const dados = buffer.getChannelData(0);
  const notas = [293.66,440,493.88,369.99,329.63,440,587.33,493.88,
                 369.99,293.66,329.63,440,493.88,587.33,440,329.63];
  function nota(inicio, hz, ganho, ataque, duracao) {
    const offset = Math.round(inicio * taxa);
    const passo = 2 * Math.PI * hz / taxa;
    for (let i = 0; i < duracao * taxa; i++) {
      const t = i / taxa;
      const envelope = (1-Math.exp(-t/ataque)) * (1-t/duracao)**3;
      const fase = passo*i;
      const timbre = Math.sin(fase) + .23*Math.sin(fase*1.002)
                   + .12*Math.sin(fase*2.001)*Math.exp(-t);
      dados[(offset+i)%dados.length] += ganho*envelope*timbre;
    }
  }
  notas.forEach((hz,i) => nota(i*4+[0,.5,0,-.25][i%4],hz,.29,.16,11));
  [146.83,110,123.47,146.83,110,123.47,146.83,110].forEach((hz,i) => {
    nota(i*8,hz,.22,1.5,21);
    nota(i*8+.5,hz*1.5,.13,1.8,20);
  });
  const musica = audio.createBufferSource();
  musica.buffer = buffer;
  musica.loop = true;
  musica.connect(volume);
  musica.start();
}
function ondas() {
  const buffer = audio.createBuffer(2, 22050 * 12, 22050);
  for (let i = 0; i < 2; i++) {
    const canal = buffer.getChannelData(i);
    for (let j = 0; j < canal.length; j++) canal[j] = Math.random() * 2 - 1;
  }
  const fonte = audio.createBufferSource();
  fonte.buffer = buffer;
  fonte.loop = true;
  const filtro = audio.createBiquadFilter();
  filtro.frequency.value = 440;
  const ciclo = audio.createOscillator();
  ciclo.frequency.value = .08;
  const profundidade = audio.createGain();
  profundidade.gain.value = 210;
  ciclo.connect(profundidade).connect(filtro.frequency);
  const fundo = audio.createGain();
  fundo.gain.value = .16;
  fonte.connect(filtro).connect(fundo).connect(volume);
  ciclo.start();
  fonte.start();
}
// Vento calmo: ruído marrom filtrado, com uma brisa que cresce ao rolar a tela.
let ventoGanho, ventoAlvo = 0, ventoNivel = 0, ventoTimer = null;
function vento() {
  const taxa = 22050;
  const buffer = audio.createBuffer(1, taxa * 10, taxa);
  const dados = buffer.getChannelData(0);
  let ultimo = 0;
  for (let i = 0; i < dados.length; i++) {
    const branco = Math.random() * 2 - 1;
    ultimo = (ultimo + .018 * branco) / 1.018;
    dados[i] = ultimo * 3.2;
  }
  const fonte = audio.createBufferSource();
  fonte.buffer = buffer;
  fonte.loop = true;
  const filtro = audio.createBiquadFilter();
  filtro.type = "lowpass";
  filtro.Q.value = .5;
  filtro.frequency.value = 620;
  const brisa = audio.createOscillator();
  brisa.frequency.value = .05;
  const amplitude = audio.createGain();
  amplitude.gain.value = 150;
  brisa.connect(amplitude).connect(filtro.frequency);
  ventoGanho = audio.createGain();
  ventoGanho.gain.value = 0;
  fonte.connect(filtro).connect(ventoGanho).connect(volume);
  fonte.start();
  brisa.start();
}
function nivelVento() {
  ventoNivel += (ventoAlvo - ventoNivel) * .08;
  if (ventoNivel < .002) {
    ventoNivel = 0;
    if (ventoTimer) { clearInterval(ventoTimer); ventoTimer = null; }
  }
  if (ventoGanho) ventoGanho.gain.setTargetAtTime(ventoNivel * .13, audio.currentTime, .16);
}
let ultimoY = scrollY, ultimoInstante = 0;
function brisaAoRolar() {
  if (silencioso || audio?.state !== "running") return;
  const agora = performance.now();
  const deslocamento = Math.abs(scrollY - ultimoY);
  const intervalo = Math.max(16, agora - ultimoInstante);
  ventoAlvo = Math.max(ventoAlvo, Math.min(1, deslocamento / intervalo / 1.3));
  if (!ventoTimer) ventoTimer = setInterval(() => { ventoAlvo *= .82; nivelVento(); }, 110);
  ultimoY = scrollY;
  ultimoInstante = agora;
}
function estadoSom() {
  const ligado = !silencioso && audio?.state === "running";
  som.setAttribute("aria-pressed", String(ligado));
  som.title = ligado ? "Silenciar som ambiente" : "Ativar som ambiente";
  if (ligado && !volume) {
    volume = audio.createGain();
    volume.gain.value = 0;
    volume.connect(audio.destination);
    melodia();
    ondas();
    vento();
    volume.gain.setTargetAtTime(controle.valueAsNumber,audio.currentTime,.8);
  }
}
function tocar() {
  if (silencioso || !Contexto) return;
  clearTimeout(pausa);
  try {
    if (!audio) {
      audio = new Contexto();
      audio.onstatechange = estadoSom;
    }
    if (volume) volume.gain.setTargetAtTime(controle.valueAsNumber,audio.currentTime,.6);
    if (audio.state !== "running") audio.resume().then(estadoSom,estadoSom);
    estadoSom();
  } catch { estadoSom(); }
}
som.onclick = () => {
  silencioso = som.getAttribute("aria-pressed") === "true";
  if (!silencioso) return tocar();
  volume.gain.setTargetAtTime(0,audio.currentTime,.08);
  pausa = setTimeout(() => audio.suspend(),550);
  estadoSom();
};
if (Contexto) {
  addEventListener("scroll",brisaAoRolar,{passive:true});
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) audio?.suspend();
    else if (!silencioso) tocar();
  });
} else som.hidden = true;
