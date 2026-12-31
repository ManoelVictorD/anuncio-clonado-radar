// Mutacao dirigida: cada caso precisa mudar o veredito conhecido.
import { analisar } from "../src/lib/radar.js";
const opcoes = { marca: "LojaExemplo", dominioOficial: "lojaexemplo.com.br" };
const casos = [
  { entrada: "lojaexemplo-oficial.com.br; LojaExemplo off; preco logo", codigo: "R01" },
  { entrada: "lojaexemplo.com.br; Canal oficial;", codigo: null },
  { entrada: "lojaexemlo.com.br; oferta;", codigo: "R03" },
  { entrada: "padaria.com.br; pao quente;", codigo: null },
];
const thresholds = { break: 100 };
let mortos = 0;
for (const caso of casos) {
  const r = analisar(caso.entrada, opcoes);
  const achou = caso.codigo ? r.achados.some((a) => a.codigo === caso.codigo) : r.achados.length === 0;
  if (achou) mortos += 1;
  else console.log("caso nao sensivel:", caso.entrada, r.achados);
}
const score = Math.round((mortos / casos.length) * 100);
console.log(`mutacao dirigida: ${mortos}/${casos.length} vereditos sensiveis a regra, score ${score} de break ${thresholds.break}`);
process.exit(score >= thresholds.break ? 0 : 1);
