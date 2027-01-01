# Operação do Anúncio Clonado Radar

Este radar não tem servidor para subir: ele é uma página estática no
GitHub Pages mais uma CLI local em `bin/anuncio-clonado-radar.mjs`, e a
análise roda inteira na máquina de quem cola a lista de candidatos.
Operar, aqui, é manter três coisas fiéis: a página publicada, a fonte do
caso que sustenta a dor e o pacote de denúncia que a PME leva à
plataforma.

## Subida e republicação da página

A publicação sai do workflow de Pages a cada push no `main`. Antes de
empurrar qualquer mudança de interface, rode `npm test` e
`npm run gate-visual` localmente: o gate confere axe, regressão visual
com baseline, console silencioso e a matriz de larguras. Mudança no
núcleo de pontuação (`src/lib/radar.js`) exige também `npm run mutation`,
porque limiar mexido sem mutante morto é limiar sem prova.

## Saúde: o que olhar toda semana

O workflow `uptime.yml` confere a página de hora em hora e abre issue se
o Pages parar de responder. O sinal que importa de verdade é outro: o
frescor do caso fonte. `FONTE_CASO` em `src/lib/radar.js` vence em
2027-03-31 e `scripts/check.mjs` reprova o CI depois dessa data, para a
dor de dezembro de 2026 não virar número apodrecido na vitrine. SLO e
orçamento de peso estão em `docs/SLO.md` e `scripts/perf-budget.mjs`.

## Diagnóstico por sintoma

Clone óbvio pontuando baixo: reproduza com a lista de
`examples/candidatos-clone.txt` e confira os sinais nomeados em
`sinaisDoDominio` antes de mexer em limiar; sinal faltando é defeito de
regra, limiar é só calibragem. Domínio oficial pontuando: é regressão
grave, o teste de oficial em `tests/radar.test.js` tem que estar
vermelho; não publique com ele verde por acidente. Página quebrada no
celular: capture em 320 e 390 px pelo gate visual e compare com as
baselines em `public/screenshots/` antes de culpar o CSS.

## Rollback sem drama

Página: republicar o commit anterior pelo workflow de Pages devolve a
vitrine em minutos, e o drill em `scripts/drill-rollback.mjs` mede esse
retorno no CI. Núcleo: reverter o commit da regra e rodar a bateria
inteira, porque pontuação errada silenciosa é pior que página fora do
ar. Release publicada nunca é reescrita: correção sai em versão nova
pela tag, com SBOM do `release.yml`.

## Escalação e registro

Defeito comum vira issue com a lista de candidatos que reproduz, sem
dado de cliente. Suspeita de segurança segue o relato privado do
`SECURITY.md`. Incidente fechado ganha postmortem neste repositório com
impacto, linha do tempo e ação preventiva com dono e prazo, no espírito
do capítulo 15 do Google SRE Book: a falha é do sistema, não da pessoa.
O mantenedor é o dono do repositório e quem decide limiar novo.
