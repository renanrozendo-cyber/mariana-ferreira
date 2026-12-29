// Empacotar com esbuild para executar também ao abrir index.html sem servidor.
import "./assets/motion/motion.js";
import * as lib from "./assets/moments/lib.js";
import revelar from "./assets/moments/picture-develops/moment.js";

document.documentElement.classList.add("mo-js");
revelar(document.querySelector("#sobre figure"), {look:"film"}, lib);
