import { analisar, relatorioMarkdown } from "./lib/radar.js";

// Exemplos sinteticos e seguros: marca e dominios de exemplo.
const EXEMPLOS = {
  vulneravel: [
    "lojaexemplo-oficial.com.br; Anuncio LojaExemplo com 80% off; preco logo",
    "lojaexemp1o.com.br; LojaExemplo oficial no Natal; preco",
    "promo-lojaexemplo.com; LojaExemplo outlet; logo",
    "outra-loja.com.br; calcados em oferta;",
  ].join("\n"),
  seguro: [
    "lojaexemplo.com.br; Canal oficial da LojaExemplo;",
    "parceiro-confiavel.com.br; revendedor autorizado;",
  ].join("\n"),
  lockfile: [
    "lojaexemplo-brasil.com; LojaExemplo Brasil oficial; preco logo",
    "lojaexemplo.com.br; Canal oficial;",
  ].join("\n"),
};

const $ = (id) => document.getElementById(id);
const entrada = $("entrada"), estado = $("estado"), resultado = $("resultado");
let ultimoRelatorio = "";

function definirEstado(classe, textoEstado) {
  estado.className = `estado ${classe}`.trim();
  estado.textContent = textoEstado;
}
function elemento(tag, classe, textoConteudo) {
  const el = document.createElement(tag);
  if (classe) el.className = classe;
  if (textoConteudo !== undefined) el.textContent = textoConteudo;
  return el;
}
function linhas(id) {
  return $(id).value.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
}

function renderizar(r) {
  $("vazio").hidden = true;
  $("painel").hidden = false;
  $("nota-numero").textContent = String(r.nota);
  $("classificacao").textContent = r.classificacao;
  $("resumo").textContent = `${r.resumo.candidatos} candidato(s), ${r.resumo.criticos} critico(s), ${r.resumo.altos} alto(s), ${r.resumo.oficiais} oficial(is), ${r.achados.length} achado(s).`;
  const barra = $("barra-preenchida");
  barra.style.width = `${r.nota}%`;
  barra.className = r.nota < 40 ? "baixa" : "";

  const inventario = $("inventario");
  inventario.replaceChildren();
  for (const i of r.itens) {
    inventario.append(elemento("li", "", `${i.dominio} · ${i.pontos}/100 (${i.nivel}) · ${i.sinais.join("; ")}`));
  }
  if (!inventario.children.length) inventario.append(elemento("li", "", "Nenhum candidato na lista."));

  const achados = $("achados");
  achados.replaceChildren();
  if (!r.achados.length) {
    const li = elemento("li", "baixo");
    li.append(elemento("p", "etiqueta", "Sem suspeitos acima do limiar"),
      elemento("p", "", "Isso não prova ausência de clone: prova que a lista informada não exibiu suspeitos. Repita a vigilância no pico de vendas."));
    achados.append(li);
  }
  for (const a of r.achados) {
    const li = elemento("li", a.severidade);
    const titulo = elemento("p", "", a.titulo);
    titulo.style.fontWeight = "700";
    li.append(
      elemento("p", "etiqueta", `${a.codigo} · ${{ critico: "crítico", alto: "alto", medio: "médio", baixo: "baixo" }[a.severidade]} · ${a.alvo}`),
      titulo,
      elemento("p", "", a.detalhe),
      elemento("p", "", "Prova e denúncia no roteiro abaixo."),
    );
    achados.append(li);
  }

  const roteiro = $("roteiro");
  roteiro.replaceChildren();
  const atualizarProgresso = () => {
    const caixas = [...roteiro.querySelectorAll("input")];
    const feitos = caixas.filter((c) => c.checked).length;
    $("progresso").textContent = `Progresso do roteiro: ${feitos} de ${caixas.length} passos concluídos.`;
  };
  r.roteiro.forEach((passo, i) => {
    const li = elemento("li");
    const rotulo = elemento("label");
    const caixa = document.createElement("input");
    caixa.type = "checkbox";
    caixa.setAttribute("aria-label", `Passo ${i + 1}: ${passo}`);
    caixa.addEventListener("change", () => { li.className = caixa.checked ? "feito" : ""; atualizarProgresso(); });
    rotulo.append(caixa, elemento("span", "", passo));
    li.append(rotulo);
    roteiro.append(li);
  });
  atualizarProgresso();
  ultimoRelatorio = relatorioMarkdown(r, new Date().toISOString().slice(0, 10));
}

function auditar() {
  resultado.setAttribute("aria-busy", "true");
  definirEstado("", "Estado: varrendo localmente, sem rede e sem executar código algum.");
  $("analisar").disabled = true;
  setTimeout(() => {
    try {
      const r = analisar(entrada.value, {
        marca: $("sw-conhecidos").value.trim(),
        dominioOficial: $("hosts-confiaveis").value.trim(),
      });
      if (r.erro) {
        definirEstado("erro", `Estado: erro de entrada. ${r.erro}`);
        $("painel").hidden = true;
        $("vazio").hidden = false;
      } else {
        renderizar(r);
        definirEstado("sucesso", `Estado: vigilância concluída com nota ${r.nota}/100 (${r.classificacao}). Relatório pronto para baixar ou copiar.`);
      }
    } finally {
      resultado.setAttribute("aria-busy", "false");
      $("analisar").disabled = false;
    }
  }, 30);
}

$("analisar").addEventListener("click", auditar);
$("limpar").addEventListener("click", () => {
  entrada.value = "";
  $("painel").hidden = true;
  $("vazio").hidden = false;
  ultimoRelatorio = "";
  definirEstado("", "Estado: aguardando entrada. Nenhum dado foi enviado a lugar algum.");
  entrada.focus();
});
document.querySelectorAll("[data-exemplo]").forEach((botao) => {
  botao.addEventListener("click", () => {
    entrada.value = EXEMPLOS[botao.dataset.exemplo] || "";
    $("sw-conhecidos").value = "LojaExemplo"; $("hosts-confiaveis").value = "lojaexemplo.com.br";
    auditar();
  });
});
$("arquivo").addEventListener("change", async (evento) => {
  const arquivo = evento.target.files[0];
  if (!arquivo) return;
  if (arquivo.size > 1024 * 1024) { definirEstado("erro", "Estado: arquivo maior que 1 MB recusado por segurança. Cole só a lista de domínios e anúncios, ou divida o arquivo em partes menores que 1 MB."); return; }
  entrada.value = await arquivo.text();
  auditar();
});
$("baixar").addEventListener("click", () => {
  if (!ultimoRelatorio) return;
  const url = URL.createObjectURL(new Blob([ultimoRelatorio], { type: "text/markdown" }));
  const a = document.createElement("a");
  a.href = url; a.download = "anuncio-clonado-radar-relatorio.md"; a.click();
  URL.revokeObjectURL(url);
});
$("copiar").addEventListener("click", async () => {
  if (!ultimoRelatorio) return;
  try {
    await navigator.clipboard.writeText(ultimoRelatorio);
    definirEstado("sucesso", "Estado: relatório copiado. Confira antes de compartilhar: ele descreve os candidatos vigiados.");
  } catch {
    definirEstado("erro", "Estado: o navegador recusou a cópia. Use o botão de baixar o relatório.");
  }
});

const exemploInicial = new URLSearchParams(location.search).get("exemplo");
if (exemploInicial && EXEMPLOS[exemploInicial]) {
  entrada.value = EXEMPLOS[exemploInicial];
  $("sw-conhecidos").value = "LojaExemplo"; $("hosts-confiaveis").value = "lojaexemplo.com.br";
  auditar();
}

// PWA instalável: registra o service worker da casca, conhecido e
// versionado neste repositório. Sem suporte, a ferramenta abre igual.
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").catch(() => { /* a varredura funciona sem service worker; so o uso fora de linha se perde */ });
}
