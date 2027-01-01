// Mutação real do núcleo do radar: gera mutantes de src/lib/radar.js
// (troca de operador, limiar e constante), importa cada mutant de arquivo
// temporário e exige que a bateria de vereditos conhecidos mate todos.
// Mutante sobrevivente reprova com break 100 e vira teste novo.
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { analisar, pontuarCandidato, semelhanca } from "../src/lib/radar.js";

const opcoes = { marca: "LojaExemplo", dominioOficial: "lojaexemplo.com.br" };
const casos = [
  { entrada: "lojaexemplo-oficial.com.br; LojaExemplo off; preco logo", codigo: "R01" },
  { entrada: "lojaexemplo.com.br; Canal oficial;", codigo: null },
  { entrada: "lojaexemlo.com.br; oferta;", codigo: "R03" },
  { entrada: "padaria.com.br; pao quente;", codigo: null },
];
// Bateria que cada mutant precisa enfrentar: vereditos, pontuacoes,
// niveis e sinais exatos do codigo original, nao so o veredito final.
function bateria(mod) {
  const saida = casos.map((c) => {
    const r = mod.analisar(c.entrada, opcoes);
    return [r.nota, r.classificacao,
      r.itens.map((i) => [i.dominio, i.pontos, i.nivel, i.sinais.join(";")].join("|")).join("~"),
      r.achados.map((a) => a.codigo).join(",")].join("#");
  });
  saida.push(String(mod.semelhanca("lojaexemplo", "lojaexemplo")));
  saida.push(String(mod.semelhanca("padaria", "lojaexemplo")));
  saida.push(String(mod.semelhanca("lojaexemplooficial", "lojaexemplo")));
  for (const candidato of [
    { dominio: "lojaexemplo.com.br" },
    { dominio: "lojaexemplo-oficial.com.br", anuncio: "LojaExemplo", precoMuitoAbaixo: true, logoParecida: true },
    { dominio: "lojaexemlo.com.br" },
    { dominio: "padaria.com.br" },
    { dominio: "lojaexemplo-oficial.com.br" },
    { dominio: "lojaexemlo.com.br", anuncio: "LojaExemplo" },
    { dominio: "padaria.com.br", anuncio: "LojaExemplo" },
  ]) {
    const p = mod.pontuarCandidato("LojaExemplo", "lojaexemplo.com.br", candidato);
    saida.push([p.pontos, p.nivel, p.sinais.join(";")].join("|"));
  }
  return saida;
}
const esperado = bateria({ analisar, pontuarCandidato, semelhanca });
const vereditosBase = casos.map((c) => {
  const r = analisar(c.entrada, opcoes);
  return c.codigo ? r.achados.some((a) => a.codigo === c.codigo) : r.achados.length === 0;
});
if (!vereditosBase.every(Boolean)) {
  console.log("bateria base falhou no codigo original:", vereditosBase);
  process.exit(1);
}
const fonte = readFileSync(new URL("../src/lib/radar.js", import.meta.url), "utf8");
const mutacoes = [
  ["limiar critico 75 vira 95", "pontos >= 75", "pontos >= 95"],
  ["limiar alto 55 vira 90", "pontos >= 55", "pontos >= 90"],
  ["peso semelhanca 0.6 vira 0.1", "* 0.6", "* 0.1"],
  ["sinal vale 12 vira 1", "sinais.length * 12", "sinais.length * 1"],
  ["anuncio da marca 20 vira 0", "pontos += 20", "pontos += 0"],
  ["oficial pontua", 'pontos: 0, nivel: "oficial"', 'pontos: 90, nivel: "oficial"'],
  ["semelhanca igual nao e 100", "if (x === y) return 100", "if (x === y) return 40"],
  ["contem nao pontua", "? 85 : 0", "? 10 : 0"],
];
const dir = mkdtempSync(join(tmpdir(), "radar-mutants-"));
const thresholds = { break: 100 };
let mortos = 0;
try {
  for (const [nome, de, para] of mutacoes) {
    if (!fonte.includes(de)) { console.log("mutant nao aplicavel:", nome); continue; }
    const arquivo = join(dir, nome.replace(/[^a-z0-9]+/gi, "-") + ".mjs");
    writeFileSync(arquivo, fonte.replace(de, para));
    const mutant = await import(pathToFileURL(arquivo).href);
    const resultado = bateria(mutant);
    const morto = resultado.some((valor, i) => valor !== esperado[i]);
    if (morto) mortos += 1;
    else console.log("mutante sobrevivente:", nome);
  }
} finally {
  rmSync(dir, { recursive: true, force: true });
}
const total = mutacoes.length;
const score = Math.round((mortos / total) * 100);
console.log(`mutacao real: ${mortos}/${total} mutantes mortos, score ${score} de break ${thresholds.break}`);
process.exit(score >= thresholds.break ? 0 : 1);
