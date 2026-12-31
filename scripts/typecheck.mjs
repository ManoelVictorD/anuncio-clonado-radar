// Contrato de tipos do nucleo, executavel e sem dependencia.
import { analisar, pontuarCandidato, semelhanca, FONTE_CASO, relatorioMarkdown } from "../src/lib/radar.js";
let falhas = 0;
const ok = (cond, msg) => { console.log(`${cond ? "ok" : "FALHA"} - ${msg}`); if (!cond) falhas += 1; };
const ehTexto = (v) => typeof v === "string";
const ehNumero = (v) => typeof v === "number" && Number.isFinite(v);
ok(ehTexto(FONTE_CASO.fonte) && ehTexto(FONTE_CASO.validoAte), "FONTE_CASO com tipos declarados");
ok(semelhanca("lojaexemp1o", "lojaexemplo") === 100, "semelhanca visual devolve 100");
ok(pontuarCandidato("LojaExemplo", "lojaexemplo.com.br", { dominio: "lojaexemplo.com.br" }).pontos === 0,
  "oficial nao pontua");
const casos = [
  "lojaexemplo-oficial.com.br; LojaExemplo off; preco logo",
  "lojaexemplo.com.br; Canal oficial;",
  "",
  "linha sem dominio",
];
for (const [indice, entrada] of casos.entries()) {
  const r = analisar(entrada, { marca: "LojaExemplo", dominioOficial: "lojaexemplo.com.br" });
  ok(r !== null && typeof r === "object", `caso ${indice}: resultado e objeto`);
  ok(Array.isArray(r.achados) && Array.isArray(r.itens), `caso ${indice}: achados e itens sao listas`);
  ok(ehNumero(r.nota) && r.nota >= 0 && r.nota <= 100, `caso ${indice}: nota entre 0 e 100`);
  ok(r.achados.every((a) => ehTexto(a.codigo) && ehTexto(a.severidade) && ehTexto(a.titulo) && ehTexto(a.detalhe) && ehTexto(a.alvo)),
    `caso ${indice}: achado com campos textuais`);
  ok(r.itens.every((i) => ehTexto(i.dominio) && ehNumero(i.pontos)), `caso ${indice}: item com dominio e pontos`);
  ok(ehTexto(relatorioMarkdown(r, "2026-12-31")), `caso ${indice}: relatorio textual`);
}
console.log(falhas ? `typecheck: ${falhas} falha(s) de contrato` : "typecheck: contrato de tipos do nucleo verde");
process.exit(falhas ? 1 : 0);
