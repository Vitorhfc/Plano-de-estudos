# Plano de Estudos

Aplicação web estática para acompanhamento de matérias, mapas de tópicos e leitura de EPUB.

## Executar localmente

Os arquivos JSON de prompts são carregados via `fetch`; por isso, não abra `index.html` diretamente por `file://`. Sirva a pasta do projeto por HTTP, por exemplo:

```bash
python -m http.server 8000
```

Depois acesse `http://localhost:8000/`. Também pode publicar a pasta em uma hospedagem estática.

## Gerenciador de prompts

Abra **Prompts de IA** no cabeçalho ou acesse `prompts.html`. Os prompts-base ficam em `prompts/*.json`; edições feitas pelo gerenciador são salvas no `localStorage` do navegador. Use **Exportar JSON** para transportar as personalizações e **Importar JSON** no outro navegador/ambiente. Para atualizar os padrões distribuídos com o projeto, substitua os arquivos JSON em `prompts/`.

Os marcadores `{{materia}}`, `{{numero}}`, `{{modulo}}` e `{{nome_arquivo}}` são substituídos pelo código quando o prompt é utilizado. Preserve-os para manter a geração funcionando.
