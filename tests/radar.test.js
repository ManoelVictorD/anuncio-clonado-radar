import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  analisar, distancia, extrairCandidatos, gerarVariacoes, hostDeUrl,
  nomeDoDominio, normalizarTexto, normalizarVisual, pontuarCandidato,
  relatorioMarkdown, semelhanca, sinaisDoDominio, FONTE_CASO,
} from "../src/lib/radar.js";

const MARCA = "LojaExemplo";
const OFICIAL = "lojaexemplo.com.br";

test("normalizacao, distancia e semelhanca", () => {
  assert.equal(normalizarTexto("Loja Exemplo!"), "lojaexemplo");
  assert.equal(normalizarVisual("l0jaexemp1o"), "lojaexemplo");
  assert.equal(distancia("loja", "loja"), 0);
  assert.equal(distancia("loja", "lojs"), 1);
  assert.equal(semelhanca("lojaexemplo", "lojaexemplo"), 100);
  assert.ok(semelhanca("lojaexemplo-oficial", "lojaexemplo") >= 85);
  assert.equal(semelhanca("", "loja"), 0);
});

test("host e nome do dominio", () => {
  assert.equal(hostDeUrl("https://www.lojaexemplo.com.br/pagina?x=1"), "lojaexemplo.com.br");
  assert.equal(hostDeUrl("lojaexemplo.com.br:443"), "lojaexemplo.com.br");
  assert.equal(nomeDoDominio("lojaexemplo.com.br"), "lojaexemplocom");
  assert.equal(nomeDoDominio("localhost"), "localhost");
});

test("oficial nunca pontua e clone pontua alto", () => {
  assert.equal(pontuarCandidato(MARCA, OFICIAL, { dominio: OFICIAL }).nivel, "oficial");
  const clone = pontuarCandidato(MARCA, OFICIAL, {
    dominio: "lojaexemplo-oficial.com.br", anuncio: "LojaExemplo 80% off",
    precoMuitoAbaixo: true, logoParecida: true,
  });
  assert.ok(clone.pontos >= 75, String(clone.pontos));
  assert.equal(clone.nivel, "critico");
  const longe = pontuarCandidato(MARCA, OFICIAL, { dominio: "padaria-do-bairro.com.br" });
  assert.equal(longe.nivel, "baixo");
});

test("sinais: isca, numero trocado, subdominio empilhado", () => {
  const isca = sinaisDoDominio(MARCA, OFICIAL, "lojaexemplo-promo.com");
  assert.ok(isca.sinais.some((s) => s.includes("isca")));
  const numero = sinaisDoDominio(MARCA, OFICIAL, "1ojaexemplo.com.br");
  assert.ok(numero.sinais.length >= 1);
  const empilhado = sinaisDoDominio(MARCA, OFICIAL, "lojaexemplo.com.br.evil.example.com");
  assert.ok(empilhado.sinais.some((s) => s.includes("subdominio")));
  assert.equal(sinaisDoDominio(MARCA, OFICIAL, OFICIAL).oficial, true);
});

test("variacoes para vigiar sem o oficial", () => {
  const variacoes = gerarVariacoes(MARCA, OFICIAL);
  assert.ok(variacoes.includes("lojaexemplooficial.com.br"));
  assert.ok(variacoes.includes("1ojaexemplo.com.br"));
  assert.ok(!variacoes.includes(OFICIAL));
  assert.equal(new Set(variacoes).size, variacoes.length);
});

test("extrair candidatos da lista informada", () => {
  const lista = extrairCandidatos([
    "lojaexemplo-oficial.com.br; Anuncio da marca; preco logo",
    "linha sem dominio",
    "",
    "outra.com.br",
  ].join("\n"));
  assert.equal(lista.length, 2);
  assert.equal(lista[0].precoMuitoAbaixo, true);
  assert.equal(lista[0].logoParecida, true);
});

test("analisar ordena, classifica e monta roteiro", () => {
  const r = analisar([
    "lojaexemplo-oficial.com.br; LojaExemplo 80% off; preco logo",
    "lojaexemplo.com.br; Canal oficial;",
    "padaria.com.br; pao quente;",
  ].join("\n"), { marca: MARCA, dominioOficial: OFICIAL });
  assert.equal(r.resumo.candidatos, 3);
  assert.equal(r.resumo.oficiais, 1);
  assert.ok(r.achados.length >= 1);
  assert.match(r.classificacao, /clone|suspeitos/);
  assert.ok(r.roteiro.some((p) => p.includes("Denuncie o anuncio")));
  assert.ok(r.nota < 100);
});

test("analisar sem marca ou dominio e erro nomeado", () => {
  assert.match(analisar("x.com", {}).erro, /marca/);
  assert.match(analisar("x".repeat(1024 * 1024 + 1), { marca: MARCA, dominioOficial: OFICIAL }).erro, /1 MB/);
  const vazio = analisar("", { marca: MARCA, dominioOficial: OFICIAL });
  assert.equal(vazio.nota, 100);
  assert.match(vazio.classificacao, /nenhum suspeito/);
});

test("relatorio e pacote de denuncia com prova e data", () => {
  const r = analisar("lojaexemplo-oficial.com.br; LojaExemplo off; preco logo",
    { marca: MARCA, dominioOficial: OFICIAL });
  const md = relatorioMarkdown(r, "2026-12-31");
  assert.match(md, /pacote de denuncia/);
  assert.match(md, /2026-12-31/);
  assert.match(md, /lojaexemplo-oficial/);
  assert.match(relatorioMarkdown({ erro: "x" }, "2026-12-31"), /Erro: x/);
  assert.equal(FONTE_CASO.validoAte, "2027-03-31");
});

test("nucleo sem rede e sem execucao", () => {
  for (const f of ["src/lib/radar.js", "src/main.js"]) {
    const conteudo = readFileSync(f, "utf8");
    assert.ok(!conteudo.includes("fetch("), f);
    assert.ok(!conteudo.includes("eval("), f);
  }
});
