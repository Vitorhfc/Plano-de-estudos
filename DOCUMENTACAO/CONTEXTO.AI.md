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
