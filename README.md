# Mapa de Estudos

Abra o `index.html` no navegador. Não precisa de build nem de servidor.

## Como usar
1. Informe o tema (e o objetivo, se quiser).
2. **Copiar prompt**, cole em qualquer IA e traga o JSON de volta. Ou use **Gerar com Gemini**, com a chave cadastrada em Configurações.
3. No mapa: faça o teste de domínio. **Já sei** pula o módulo; **Estudar** copia o prompt de ensino com o módulo; cole em uma IA que gere arquivos para receber a aula em PDF ou EPUB (escolha no topo do mapa).
4. Módulos com **Expandir** geram um submapa ligado ao original.

Para testar sem IA, abra `exemplos/mapa-exemplo.json` pela tela inicial.

## Arquivos
| Arquivo | Conteúdo |
|---|---|
| `js/prompt.js` | Prompts padrão |
| `js/mapa.js` | Montagem do prompt, validação do JSON e progresso |
| `js/store.js` | LocalStorage e backup |
| `js/gemini.js` | Chamada à API e modelo padrão |
| `js/app.js` | Telas |

## Atenção
- Os dados ficam no navegador. Exporte um backup em Configurações de vez em quando.
- A chave da API fica no LocalStorage deste navegador. Não a escreva no código.
