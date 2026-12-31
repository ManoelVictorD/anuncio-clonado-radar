// ESP-14: tabela de decisao do risco de clone.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { pontuarCandidato, semelhanca } from "../src/lib/radar.js";

describe("tabela de decisao: dominio clonado", () => {
  it("oficial nao pontua", () => {
    assert.equal(pontuarCandidato("LojaExemplo", "lojaexemplo.com.br",
      { dominio: "lojaexemplo.com.br" }).pontos, 0);
  });
  it("nome igual em outro dominio pontua alto", () => {
    const r = pontuarCandidato("LojaExemplo", "lojaexemplo.com.br",
      { dominio: "lojaexemplo.com" });
    assert.ok(r.pontos >= 55, String(r.pontos));
  });
  it("nome distante fica baixo", () => {
    assert.equal(pontuarCandidato("LojaExemplo", "lojaexemplo.com.br",
      { dominio: "padaria.com.br" }).nivel, "baixo");
  });
  it("semelhanca visual troca numero por letra", () => {
    assert.equal(semelhanca("lojaexemp1o", "lojaexemplo"), 100);
  });
});
