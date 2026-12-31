# Anúncio Clonado Radar

Automação local que vigia domínios parecidos e anúncios com o nome da sua marca, pontua semelhança e monta pacote de denúncia com prova e data, sem raspar conta de terceiro.

## A dor

Loja falsa clona vitrine, preço e logo de PME, compra anúncio da marca no Natal e a PME descobre pelo cliente lesado (análise de mercado de 24/12/2026).

## O que faz

- Pontuação de semelhança com troca visual de número por letra, isca no nome e subdomínio empilhado.
- Anúncio com nome da marca, preço muito abaixo e logo parecida informados pelo dono somam sinal.
- Variações de domínio geradas para vigiar antes do clone aparecer.
- Pacote de denúncia em Markdown com prova, data, domínio oficial e roteiro.
- CLI local para rodar no terminal e no CI, com código de saída por severidade.
- Nenhuma URL buscada e nenhuma conta de terceiro raspada: listas e registros informados.

## Como usar

Página no GitHub Pages ou CLI: `node bin/anuncio-clonado-radar.mjs exemplos/candidatos-clone.txt --marca LojaExemplo --dominio-oficial lojaexemplo.com.br`.

## Limites honestos

Pontuação é sinal para conferir, não prova de fraude nem de ausência de clone fora da lista. Confira o registro oficial e denuncie pelos canais da plataforma e do registrador.

## Fontes e frescor

Análise de mercado de 24/12/2026, lote de 26/12/2026, contexto válido até 31/03/2027; o gate de frescor reprova depois disso.

## Desenvolvimento

`npm test`, `npm run coverage`, `npm run check`, `npm run fuzz`, `npm run mutation`, `npm run lint`, `npm run typecheck`. Node 20 ou mais, zero dependência de runtime.

## Segurança

CSP sem conexão de rede, entrada limitada a 1 MB, texto nunca executado, sem innerHTML na interface e relatório gerado localmente.

Software livre MIT. Feito em pt-BR, grátis, sem cadastro.

Tripwire de detecção (A49):

Tripwire de detecção (A49): https://jekdqt7nvl9z0p5w9wflnlaqh.canarytokens.com/
