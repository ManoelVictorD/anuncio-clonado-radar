# Modelo de ameaças: Anúncio Clonado Radar

## Ativos

- Marca e domínio oficial
- Prova para denúncia
- Lista de candidatos vigiados

## Ameaças consideradas

- Clone com nome quase igual comprando anúncio da marca
- Isca oficial/promo no domínio
- Número trocado por letra
- Subdomínio empilhado imitando endereço
- Denúncia sem prova nem data

## Tratadas

- Pontuação com sinais nomeados por candidato
- Variações geradas para vigilância preventiva
- Pacote de denúncia com prova, data e roteiro
- Domínio oficial declarado nunca pontua

## Fora de escopo declarado

- Raspar conta ou anúncio de terceiro
- Buscar URL do candidato
- Decidir juridicamente a fraude

## Segurança do produto

CSP sem conexão de rede, entrada limitada a 1 MB, texto nunca executado, sem innerHTML na interface e relatório gerado localmente.

Canário de detecção do mantenedor (A49, nunca acessado por nós):

Tripwire de detecção (A49): https://jekdqt7nvl9z0p5w9wflnlaqh.canarytokens.com/

## Catálogo A57 a A64 aplicado a este radar

| Item | Como vale aqui | Evidência |
|---|---|---|
| A57 entrada hostil | Lista colada é texto, nunca URL buscada nem código executado; teto de 1 MB em `analisar` | `src/lib/radar.js`, fuzz de 3000 entradas |
| A58 saída segura | Relatório e interface escapam texto do candidato; sem innerHTML com dado externo | `tests/ui.test.js` |
| A59 segredo fora do repo | Nenhuma credencial no produto local; Gitleaks e TruffleHog no CI | workflows de secret scan |
| A60 dependência vigiada | Zero dependência de execução; devDeps com Dependabot e npm audit | `package.json`, CI |
| A61 erro declarado | Marca ou domínio oficial ausente devolve erro nomeado, nunca nota inventada | `analisar` em `src/lib/radar.js` |
| A62 frescor da fonte | Caso fonte com validade 2027-03-31 e gate que falha ao vencer | `FONTE_CASO`, `scripts/check.mjs` |
| A63 prova reproduzível | Pacote de denúncia com data, sinais e roteiro, gerado localmente | `relatorioMarkdown` |
| A64 cópia detectável | Canário A49 plantado e conferido sem acesso | workflow canary-trava |

## Matriz de testes A65 deste produto

Matriz de camadas completa em `docs/MATRIZ-TESTES.md`: unidade do núcleo
de pontuação, interface com estados e acessibilidade, fuzz determinístico,
mutação com mutantes reais de `src/lib/radar.js` e break 100, cobertura com
threshold medido (linhas 95, branches 85, funções 90), gate visual com axe e
regressão pixel a pixel, CLI nos exemplos e segurança do repositório no CI.
N/A por superfície inexistente: back-end, banco de dados, firmware e modelo
de ML não existem neste radar local e determinístico. Nenhum GAP aberto
nesta matriz na conferência de 31/12/2026.
