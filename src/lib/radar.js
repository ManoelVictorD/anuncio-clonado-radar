// Anuncio Clonado Radar: nucleo puro, sem rede e sem DOM.
// Dor: loja falsa clona vitrine, preco e logo de PME, compra anuncio
// da marca no Natal e a PME descobre pelo cliente lesado (analise de
// mercado de 24/12/2026). Aqui a automacao local vigia dominios
// parecidos e anuncios com o nome da marca a partir de listas e
// registros informados pelo dono, pontua semelhanca e monta pacote
// de denuncia com prova e data. Nada raspa conta de terceiro e
// nenhuma URL informada e buscada: tudo e lido como texto.

export const FONTE_CASO = Object.freeze({
  titulo: "Loja falsa clona vitrine de PME e compra anuncio da marca no Natal",
  fonte: "Analise de mercado de 24/12/2026, lote de 26/12/2026",
  dataPublicacao: "2026-12-24",
  validoAte: "2027-03-31",
  aviso:
    "Pontuacao de semelhanca e sinal para conferir, nao prova de fraude. Confira o registro oficial e denuncie pelos canais da plataforma e do registrador.",
});

const TROCAS_VISUAIS = Object.freeze({
  0: "o", 1: "l", 3: "e", 4: "a", 5: "s", 7: "t", "@": "a",
});

export function normalizarTexto(texto) {
  return String(texto ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]/g, "");
}

export function normalizarVisual(texto) {
  return [...normalizarTexto(texto)].map((c) => TROCAS_VISUAIS[c] ?? c).join("");
}

export function distancia(a, b) {
  const x = String(a); const y = String(b);
  const linha = Array.from({ length: y.length + 1 }, (_, j) => j);
  for (let i = 1; i <= x.length; i += 1) {
    let anterior = linha[0];
    linha[0] = i;
    for (let j = 1; j <= y.length; j += 1) {
      const custo = x[i - 1] === y[j - 1] ? 0 : 1;
      const atual = Math.min(linha[j] + 1, linha[j - 1] + 1, anterior + custo);
      anterior = linha[j];
      linha[j] = atual;
    }
  }
  return linha[y.length];
}

export function semelhanca(a, b) {
  const x = normalizarVisual(a); const y = normalizarVisual(b);
  if (!x || !y) return 0;
  if (x === y) return 100;
  const maior = Math.max(x.length, y.length);
  const base = Math.round((1 - distancia(x, y) / maior) * 100);
  const contem = x.includes(y) || y.includes(x) ? 85 : 0;
  return Math.max(base, contem);
}

export function hostDeUrl(bruta) {
  const texto = String(bruta ?? "").trim().toLowerCase();
  const semProtocolo = texto.replace(/^[a-z][a-z0-9+.-]*:\/\//, "");
  const host = semProtocolo.split(/[/?#]/)[0].split("@").pop().split(":")[0];
  return host.replace(/^www\./, "");
}

export function nomeDoDominio(host) {
  const partes = hostDeUrl(host).split(".").filter(Boolean);
  if (partes.length <= 1) return partes[0] ?? "";
  return partes.slice(0, -1).join("");
}

const PALAVRAS_ISCA = Object.freeze([
  "oficial", "loja", "promo", "promocao", "oferta", "desconto", "outlet",
  "brasil", "online", "shop", "store", "natal", "black", "friday",
]);

export function sinaisDoDominio(marca, dominioOficial, candidato) {
  const host = hostDeUrl(candidato);
  const oficial = hostDeUrl(dominioOficial);
  const nome = nomeDoDominio(host);
  const marcaNorm = normalizarVisual(marca);
  const sinais = [];
  if (host && host === oficial) return { host, sinais, oficial: true };
  if (normalizarVisual(nome) === marcaNorm) sinais.push("nome identico em outro dominio");
  else if (semelhanca(nome, marca) >= 80) sinais.push("nome muito parecido com a marca");
  else if (semelhanca(nome, marca) >= 60) sinais.push("nome parecido com a marca");
  if (normalizarVisual(nome).includes(marcaNorm) && nome !== marcaNorm) {
    sinais.push("marca dentro do nome do dominio");
  }
  for (const palavra of PALAVRAS_ISCA) {
    if (normalizarTexto(nome).includes(palavra) && normalizarVisual(nome).includes(marcaNorm)) {
      sinais.push(`isca no nome: ${palavra}`);
      break;
    }
  }
  if (/[0-9]/.test(nome) && normalizarVisual(nome).includes(marcaNorm)) {
    sinais.push("numero trocado por letra no nome");
  }
  if (host.split(".").length >= 4) sinais.push("subdominio empilhado para imitar endereco");
  return { host, sinais, oficial: false };
}

export function pontuarCandidato(marca, dominioOficial, candidato) {
  const { host, sinais, oficial } = sinaisDoDominio(marca, dominioOficial, candidato?.dominio ?? candidato);
  if (oficial) {
    return { dominio: host, pontos: 0, nivel: "oficial", sinais: ["dominio oficial declarado"] };
  }
  let pontos = Math.round(semelhanca(nomeDoDominio(host), marca) * 0.6);
  pontos += sinais.length * 12;
  const textoAnuncio = normalizarTexto(candidato?.anuncio ?? "");
  if (textoAnuncio && textoAnuncio.includes(normalizarTexto(marca))) {
    pontos += 20;
    sinais.push("anuncio usa o nome da marca");
  }
  if (candidato?.precoMuitoAbaixo) {
    pontos += 10;
    sinais.push("preco muito abaixo do oficial informado");
  }
  if (candidato?.logoParecida) {
    pontos += 10;
    sinais.push("logo parecida informada pelo dono");
  }
  pontos = Math.min(100, pontos);
  const nivel = pontos >= 75 ? "critico" : pontos >= 55 ? "alto" : pontos >= 35 ? "medio" : "baixo";
  return { dominio: host, pontos, nivel, sinais };
}

export function gerarVariacoes(marca, dominioOficial) {
  const base = normalizarTexto(marca);
  const tld = hostDeUrl(dominioOficial).split(".").slice(1).join(".") || "com.br";
  const variacoes = new Set();
  for (const isca of ["oficial", "loja", "promo", "oferta", "brasil", "online"]) {
    variacoes.add(`${base}${isca}.${tld}`);
    variacoes.add(`${isca}${base}.${tld}`);
    variacoes.add(`${base}-${isca}.${tld}`);
  }
  const trocas = [["o", "0"], ["l", "1"], ["e", "3"], ["a", "4"], ["s", "5"]];
  for (const [letra, numero] of trocas) {
    if (base.includes(letra)) variacoes.add(`${base.replace(letra, numero)}.${tld}`);
  }
  for (let i = 0; i < base.length - 1; i += 1) {
    const trocado = base.slice(0, i) + base[i + 1] + base[i] + base.slice(i + 2);
    if (trocado !== base) variacoes.add(`${trocado}.${tld}`);
  }
  variacoes.delete(hostDeUrl(dominioOficial));
  return [...variacoes].sort();
}

export function extrairCandidatos(bruto) {
  const texto = String(bruto ?? "");
  const candidatos = [];
  for (const linha of texto.split(/\r?\n/)) {
    const limpa = linha.trim();
    if (!limpa) continue;
    const partes = limpa.split(/[;|]/).map((p) => p.trim());
    const dominio = hostDeUrl(partes[0]);
    if (!dominio || !dominio.includes(".")) continue;
    candidatos.push({
      dominio,
      anuncio: partes[1] ?? "",
      precoMuitoAbaixo: /preco|barato|desconto/i.test(partes[2] ?? ""),
      logoParecida: /logo/i.test(partes[2] ?? ""),
      registroOriginal: limpa.slice(0, 300),
    });
  }
  return candidatos.slice(0, 500);
}

export function analisar(entrada, opcoes = {}) {
  const marca = String(opcoes.marca ?? "").trim();
  const dominioOficial = hostDeUrl(opcoes.dominioOficial ?? "");
  if (!marca || !dominioOficial) {
    return { erro: "Informe a marca e o dominio oficial para vigiar." };
  }
  const texto = typeof entrada === "string" ? entrada : "";
  if (texto.length > 1024 * 1024) return { erro: "Entrada maior que 1 MB recusada." };
  const candidatos = extrairCandidatos(texto);
  const avaliados = candidatos
    .map((c) => ({ ...pontuarCandidato(marca, dominioOficial, c), registroOriginal: c.registroOriginal, anuncio: c.anuncio }))
    .sort((a, b) => b.pontos - a.pontos);
  const achados = avaliados.filter((a) => a.nivel === "critico" || a.nivel === "alto" || a.nivel === "medio")
    .map((a) => ({
      codigo: a.nivel === "critico" ? "R01" : a.nivel === "alto" ? "R02" : "R03",
      severidade: a.nivel,
      titulo: `Dominio suspeito: ${a.dominio} (${a.pontos}/100)`,
      alvo: a.dominio,
      detalhe: a.sinais.join("; ") || "semelhanca com a marca",
    }));
  const pior = avaliados[0]?.pontos ?? 0;
  const nota = Math.max(0, 100 - pior);
  const classificacao = achados.some((a) => a.severidade === "critico")
    ? "clone provavel para denunciar"
    : achados.length ? "suspeitos para conferir" : "nenhum suspeito na lista informada";
  return {
    marca, dominioOficial, nota, classificacao,
    formato: "lista-de-candidatos",
    resumo: {
      candidatos: avaliados.length,
      criticos: avaliados.filter((a) => a.nivel === "critico").length,
      altos: avaliados.filter((a) => a.nivel === "alto").length,
      oficiais: avaliados.filter((a) => a.nivel === "oficial").length,
    },
    itens: avaliados,
    achados,
    variacoes: gerarVariacoes(marca, dominioOficial),
    roteiro: roteiroDenuncia(achados),
  };
}

export function roteiroDenuncia(achados) {
  if (!achados.length) {
    return [
      "Guarde a lista vigiada e repita a conferencia na semana de pico de vendas.",
      "Avise clientes no canal oficial qual e o unico dominio da loja.",
    ];
  }
  return [
    "Guarde a prova com data: captura da pagina e do anuncio, endereco completo e horario.",
    "Denuncie o anuncio na plataforma onde ele aparece, anexando a prova e o dominio oficial.",
    "Denuncie o dominio ao registrador e ao provedor de hospedagem como imitacao de marca.",
    "Avise clientes no canal oficial: unico dominio, sem link de pagamento fora dele.",
    "Registre boletim e guarde relatos de clientes lesados para o pacote juridico.",
    "Repita a vigilancia toda semana no pico: clone derrubado costuma voltar com nome novo.",
  ];
}

export function relatorioMarkdown(resultado, dataIso) {
  if (resultado.erro) return `# Anuncio Clonado Radar\n\nErro: ${resultado.erro}\n`;
  const linhas = [
    "# Anuncio Clonado Radar: pacote de denuncia",
    "",
    `Data da conferencia: ${dataIso}`,
    `Marca: ${resultado.marca}`,
    `Dominio oficial: ${resultado.dominioOficial}`,
    `Nota: ${resultado.nota}/100 (${resultado.classificacao})`,
    "",
    "## Candidatos avaliados",
    "",
  ];
  for (const item of resultado.itens) {
    linhas.push(`- ${item.dominio}: ${item.pontos}/100 (${item.nivel}) - ${item.sinais.join("; ")}`);
  }
  if (!resultado.itens.length) linhas.push("- Nenhum candidato na lista informada.");
  linhas.push("", "## Achados", "");
  for (const achado of resultado.achados) {
    linhas.push(`- [${achado.severidade}] ${achado.codigo} ${achado.titulo}: ${achado.detalhe}`);
  }
  if (!resultado.achados.length) linhas.push("- Nenhum suspeito acima do limiar.");
  linhas.push("", "## Variacoes para vigiar", "");
  for (const variacao of resultado.variacoes.slice(0, 40)) linhas.push(`- ${variacao}`);
  linhas.push("", "## Roteiro de denuncia", "");
  resultado.roteiro.forEach((passo, i) => linhas.push(`${i + 1}. ${passo}`));
  linhas.push("", `Fonte da dor: ${FONTE_CASO.fonte}. ${FONTE_CASO.aviso}`);
  return linhas.join("\n") + "\n";
}
