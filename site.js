// Configure com DDI, DDD e número, somente dígitos.
const whatsapp = "5544998605053";
const mensagem = document.querySelector("#mensagem");
const enviar = document.querySelector("#enviar");
const aviso = document.querySelector("#status");
if (whatsapp) enviar.querySelector("span").textContent = "Abrir no WhatsApp";
mensagem.oninput = () => aviso.textContent = "";
enviar.onclick = async () => {
  const texto = mensagem.value.trim();
  if (!texto) {
    aviso.textContent = "Escreva sua mensagem antes de continuar.";
    mensagem.focus();
    return;
  }
  if (whatsapp) {
    location.href = `https://wa.me/${whatsapp}?text=${encodeURIComponent(texto)}`;
    return;
  }
  try {
    await navigator.clipboard.writeText(texto);
    aviso.textContent = "Mensagem copiada. Cole na conversa com Mariana para enviar.";
  } catch {
    mensagem.select();
    aviso.textContent = "Use a opção Copiar do seu dispositivo para copiar o texto selecionado.";
  }
};

const menu = document.querySelector(".menu");
const header = document.querySelector("header");
function alternar(aberto) {
  header.classList.toggle("open", aberto);
  menu.setAttribute("aria-expanded", String(aberto));
  menu.setAttribute("aria-label", aberto ? "Fechar menu" : "Abrir menu");
}
menu.onclick = () => alternar(!header.classList.contains("open"));
header.querySelectorAll("a").forEach(a => a.onclick = () => alternar(false));
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && header.classList.contains("open")) {
    alternar(false);
    menu.focus();
  }
});
matchMedia("(max-width:740px)").onchange = () => alternar(false);

// A mancha usa ruído em várias escalas, calculado uma vez numa tela pequena.
function aquarela(retrato) {
  const tela = document.createElement("canvas");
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
  planos.forEach((plano,i) => {
    const y = distancia * [.32,.18,.035][i];
    const zoom = 1 + distancia/altura * [.08,.14,.23][i];
    plano.style.transform = `translate3d(0,${y}px,0) scale(${zoom})`;
  });
  if (topo < innerHeight && !revelar) revelar = aquarela(retrato);
  revelar?.(Math.max(0,Math.min(1,(innerHeight-topo)/Math.min(innerHeight*.68,retrato.offsetHeight*.88))));
}
function atualizar() {
  if (!quadro) quadro = requestAnimationFrame(animar);
}
addEventListener("scroll",atualizar,{passive:true});
addEventListener("resize",atualizar);
reduzir.addEventListener("change",atualizar);
atualizar();

// Ruído filtrado com modulação lenta simula o vai e vem das ondas.
const som = document.querySelector("#som");
let audio, volume, pausa;
function ondas() {
  audio = new AudioContext();
  const buffer = audio.createBuffer(2, audio.sampleRate * 12, audio.sampleRate);
  for (let i = 0; i < 2; i++) {
    const canal = buffer.getChannelData(i);
    for (let j = 0; j < canal.length; j++) canal[j] = Math.random() * 2 - 1;
  }
  const fonte = audio.createBufferSource();
  fonte.buffer = buffer;
  fonte.loop = true;
  const filtro = audio.createBiquadFilter();
  filtro.frequency.value = 640;
  const ciclo = audio.createOscillator();
  ciclo.frequency.value = .105;
  const profundidade = audio.createGain();
  profundidade.gain.value = 440;
  ciclo.connect(profundidade).connect(filtro.frequency);
  volume = audio.createGain();
  volume.gain.value = 0;
  fonte.connect(filtro).connect(volume).connect(audio.destination);
  ciclo.start();
  fonte.start();
}
som.onclick = () => {
  if (!audio) ondas();
  const ligado = som.getAttribute("aria-pressed") !== "true";
  clearTimeout(pausa);
  if (ligado) audio.resume();
  else pausa = setTimeout(() => audio.suspend(), 700);
  volume.gain.setTargetAtTime(ligado ? .32 : 0, audio.currentTime, ligado ? .6 : .1);
  som.setAttribute("aria-pressed", String(ligado));
};
