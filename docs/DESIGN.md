# Design: Anúncio Clonado Radar

## Identidade

Jornal de alerta: papel quente (#f6efe6), vermelho de carimbo (#7f1d1d), trilho lateral com diagrama de anúncios chegando ao portão da marca e carimbo CLONADO animado.

## Referências de direção

Arsenal aplicado: projectdiscovery/nuclei (regra declarada com sinal nomeado e severidade, saída pronta para ação) e n8n-io/n8n (automação em etapas visíveis: vigiar, pontuar, montar pacote, denunciar). Evidência: src/lib/radar.js, bin/anuncio-clonado-radar.mjs e testes.

## Estados da interface

Vazio: nenhuma vigilância e nenhum suspeito têm texto próprio. Erro: marca ou domínio ausente nomeia o que falta. Carregamento: aria-busy durante a vigilância local.

## Práticas de UX (ESP)

Jornada da tarefa principal: entrada guiada até o resultado com fonte. Blueprint de serviço: interface local, núcleo puro, saída exportável. Percurso cognitivo: perguntas fechadas, sem campo de dado sensível. Divulgação progressiva: ajuda contextual e detalhe no resultado. Validação por tree testing registrada como hipótese.
