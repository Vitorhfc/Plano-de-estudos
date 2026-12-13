# Contexto para IA

## Estrutura
- `index.html`: marcação e diálogos
- `css/style.css`: estilos
- `js/config.js`: nomes das colunas e listas suspensas
- `js/api.js`: comunicação com o Apps Script
- `js/ui.js`: renderização
- `js/app.js`: estado, filtros e eventos

## Contrato da API
POST com corpo JSON em `text/plain`: `{ token, action, materia?, dados?, modulos? }`.
Resposta: `{ ok, data }` ou `{ ok: false, error }`.
Actions: listar, obter, resumo, criar, atualizar, modulos, remover.
O front usa listar, criar, atualizar e remover.

## Planilha
Colunas: Matéria (chave), Prova, Prioridade, Status, Tópicos principais, Próximo tópico, MÓDULO 1 a 18.
- Prova: ENEM, Ambos, Concurso
- Prioridade: Alta, Média, Baixa
- Status: Não iniciado, Estudando

## Regras
- Scripts clássicos (sem módulos ES), para funcionar abrindo o arquivo direto.
- Nunca colocar o token no código.
- Mudou uma coluna ou opção: atualizar `js/config.js` e o script.

## Importação
- `js/prompt.js`: texto do prompt
- `js/parser.js`: separa módulos e monta as colunas
- `js/importar.js`: modal e gravação
- Tópicos principais = títulos dos módulos; Próximo tópico = primeiro tópico (se vazio); Prova = derivada de "Onde cai"; matéria nova: Prioridade Média e Status Não iniciado.
