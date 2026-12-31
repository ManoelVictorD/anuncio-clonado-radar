// Fuzz deterministico: entradas hostis nao podem quebrar a vigilancia.
import { analisar } from "../src/lib/radar.js";
let semente = 20261226;
const rnd = () => { semente = (semente * 1103515245 + 12345) % 2147483648; return semente / 2147483648; };
const pedacos = ["lojaexemplo.com.br", ";", "anuncio", "preco", "logo", "https://x.example", "\u0000", "promo", "oficial", "|", "\n", "lojaexemp1o.com"];
for (let i = 0; i < 3000; i += 1) {
  const entrada = Array.from({ length: 1 + Math.floor(rnd() * 24) }, () => pedacos[Math.floor(rnd() * pedacos.length)]).join(" ");
  const r = analisar(entrada, { marca: "LojaExemplo", dominioOficial: "lojaexemplo.com.br" });
  if (typeof r.classificacao !== "string") throw new Error(`saida invalida na iteracao ${i}`);
  if (r.nota < 0 || r.nota > 100) throw new Error(`nota fora da faixa: ${r.nota}`);
}
console.log("fuzz: 3000 entradas hostis sem quebra");
