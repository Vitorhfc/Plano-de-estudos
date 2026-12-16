# OBJETIVO DO PRODUTO — PLANO DE ESTUDOS

## 1. Visão geral

O **Plano de Estudos** é uma aplicação web desenvolvida para organizar, planejar e acompanhar jornadas de aprendizagem.

Seu propósito é permitir que o estudante transforme objetivos de estudo em estruturas organizadas de matérias, módulos e tópicos, reunindo planejamento, materiais didáticos, leitura e acompanhamento de progresso em um único ambiente.

A aplicação deverá funcionar como um ambiente pessoal de estudos, oferecendo flexibilidade para diferentes objetivos:

- ENEM;
- Vestibulares;
- Concursos públicos;
- Graduação;
- Estudos independentes;
- Preparação para certificações.

O sistema deve priorizar organização, autonomia e continuidade, permitindo que o estudante saiba o que precisa estudar, onde parou e quais são seus próximos passos.

## 2. Objetivos principais

O sistema deverá atender aos seguintes objetivos:

1. **Organização:** estruturar matérias em módulos e tópicos, permitindo visualizar o conteúdo necessário para determinado objetivo.
2. **Planejamento:** permitir definir prioridades, dificuldades e acompanhar a evolução dos estudos.
3. **Personalização:** adaptar a organização e os materiais às necessidades individuais.
4. **Produção de conteúdo:** facilitar a criação de materiais didáticos com auxílio de ferramentas de inteligência artificial.
5. **Centralização:** reunir materiais, documentos, anotações e conteúdos em uma biblioteca.
6. **Continuidade:** preservar o progresso e permitir retomar os estudos de onde foram interrompidos.
7. **Flexibilidade:** permitir diferentes formatos de estudo e fontes de armazenamento.

## 3. Organização dos estudos

### 3.1. Matérias

O estudante deverá conseguir cadastrar e administrar matérias.

Cada matéria poderá possuir informações como:

- Nome;
- Descrição;
- Objetivo ou tipo de prova;
- Prioridade;
- Nível de dificuldade;
- Status;
- Módulos associados.

O sistema deverá permitir criar, editar, consultar e remover matérias, respeitando os relacionamentos com os demais registros.

### 3.2. Módulos e tópicos

Cada matéria poderá ser dividida em módulos, que representam grandes grupos de conteúdo.

Cada módulo poderá conter diversos tópicos, permitindo organizar o conteúdo de maneira progressiva.

O estudante deverá conseguir:

- Criar e editar módulos;
- Organizar a ordem dos módulos;
- Adicionar tópicos;
- Alterar a ordem dos tópicos;
- Marcar módulos como concluídos;
- Identificar o módulo atual;
- Consultar o progresso da matéria.

A quantidade de módulos não deverá ser limitada artificialmente. A estrutura deve se adaptar à extensão e à complexidade de cada matéria.

O sistema também deverá permitir estudar conteúdos fora da ordem originalmente definida, sem comprometer o acompanhamento do progresso.

### 3.3. Progresso

O progresso deverá ser calculado com base nos módulos concluídos e na estrutura da matéria.

O estudante deverá conseguir identificar:

- Progresso individual de cada matéria;
- Progresso geral;
- Módulos concluídos;
- Módulos pendentes;
- Módulo atual;
- Próximos conteúdos a estudar.

O sistema não deverá confundir a posição atual de estudo com a conclusão efetiva de um módulo.

## 4. Inteligência artificial e geração de conteúdo

A aplicação deverá facilitar a utilização de ferramentas externas de inteligência artificial para auxiliar na organização e produção de materiais de estudo.

### 4.1. Geração de mapas de estudo

O sistema deverá disponibilizar prompts que permitam solicitar a uma IA a criação de estruturas de matérias, módulos e tópicos.

Fluxo esperado:

1. O estudante seleciona ou informa a matéria.
2. O sistema reúne as informações necessárias.
3. O sistema monta um prompt contextualizado.
4. O estudante copia o prompt e utiliza em uma ferramenta de IA.
5. A resposta é inserida novamente na aplicação.
6. O sistema valida a estrutura recebida.
7. O estudante visualiza uma prévia.
8. Após a confirmação, os dados são incorporados ao planejamento.

A importação deverá validar os dados recebidos e apresentar mensagens claras quando houver informações inválidas ou incompletas.

Quando uma estrutura existente for atualizada, o sistema deverá preservar o progresso sempre que houver correspondências seguras entre os conteúdos antigos e novos.

### 4.2. Geração de materiais didáticos

O sistema deverá disponibilizar prompts para auxiliar na produção de conteúdos relacionados às matérias, módulos e tópicos.

Os prompts deverão considerar as características da matéria e as necessidades de aprendizagem.

Os conteúdos poderão ser organizados em diferentes formatos:

- PDF;
- EPUB;
- Markdown;
- Modo guiado.

A aplicação deverá facilitar a preparação, organização e utilização desses materiais.

A geração efetiva poderá ocorrer por meio de ferramentas externas de inteligência artificial. A aplicação não deverá apresentar uma geração como concluída quando tiver apenas preparado ou copiado um prompt.

### 4.3. Personalização dos prompts

O estudante deverá conseguir administrar os prompts disponibilizados pelo sistema.

Operações esperadas:

- Consultar;
- Editar;
- Duplicar;
- Restaurar modelos originais;
- Importar;
- Exportar.

Os prompts deverão permitir a utilização de variáveis, possibilitando preencher automaticamente informações relacionadas à matéria, ao módulo e aos tópicos.

O sistema deverá informar quais variáveis estão disponíveis e identificar problemas antes da utilização do prompt.

## 5. Biblioteca de materiais

A aplicação deverá possuir uma biblioteca centralizada para organizar os materiais utilizados durante os estudos.

Os materiais poderão ser associados a matérias e módulos.

A biblioteca deverá permitir:

- Importar materiais;
- Consultar materiais cadastrados;
- Organizar por matéria;
- Identificar o formato;
- Abrir materiais;
- Retomar a leitura;
- Remover materiais;
- Identificar a origem e a disponibilidade dos arquivos.

Formatos previstos:

- PDF;
- EPUB;
- Markdown.

O sistema deverá distinguir materiais armazenados localmente daqueles disponíveis em serviços externos.

## 6. Leitor de materiais

A aplicação deverá oferecer uma experiência de leitura integrada.

Cada formato deverá utilizar os recursos adequados às suas características, mantendo uma interface consistente.

### 6.1. Recursos de leitura

Sempre que tecnicamente aplicável, o leitor deverá oferecer:

- Navegação por páginas ou seções;
- Sumário;
- Retomada da última posição;
- Ajuste de tamanho;
- Ajuste de tema;
- Controle de progresso;
- Navegação por teclado.

No caso de documentos PDF, o ajuste de tamanho deverá funcionar como zoom.

O sistema deverá informar limitações de documentos digitalizados ou de arquivos que não permitam determinadas operações.

### 6.2. Anotações

O leitor deverá permitir registrar informações importantes durante o estudo.

Recursos previstos:

- Grifos;
- Cores para grifos;
- Marcadores;
- Anotações;
- Notas associadas a trechos ou posições.

As anotações deverão permanecer associadas ao material e ser recuperadas quando o estudante retornar à leitura.

Quando não for possível recuperar uma posição com segurança, o sistema deverá sinalizar o problema em vez de aplicar a anotação em um local incorreto.

## 7. Painel inicial

A página inicial deverá apresentar uma visão geral da situação dos estudos.

Entre as informações que poderão ser exibidas estão:

- Matérias cadastradas;
- Progresso geral;
- Progresso por matéria;
- Módulos concluídos;
- Próximos módulos;
- Última atividade;
- Atalhos para funcionalidades principais.

O painel deverá priorizar informações úteis para a tomada de decisão, evitando excesso de indicadores sem finalidade prática.

## 8. Armazenamento e sincronização

A aplicação deverá permitir trabalhar com dados locais e serviços externos.

Fontes previstas:

- Armazenamento local;
- Google Drive;
- Google Sheets.

O estudante deverá conseguir utilizar as funcionalidades locais sem depender obrigatoriamente de uma conta externa.

Quando houver integração com serviços externos, o sistema deverá informar claramente a origem dos dados e o estado da sincronização.

A aplicação deverá tratar falhas de conexão, conflitos e operações incompletas sem provocar perda silenciosa de informações.

## 9. Experiência do usuário

A aplicação deverá oferecer uma interface:

- Em português brasileiro;
- Responsiva;
- Organizada;
- Consistente;
- Acessível;
- Intuitiva.

Deverá funcionar em computadores, tablets e celulares.

As operações deverão apresentar estados claros de carregamento, sucesso, erro e ausência de dados.

Ações destrutivas deverão solicitar confirmação quando necessário.

O estudante deverá conseguir compreender o resultado de suas ações sem precisar conhecer detalhes técnicos da implementação.

## 10. Critérios gerais de aceitação

O produto deverá permitir que o estudante realize os seguintes fluxos:

1. Acessar a aplicação e utilizar uma fonte de dados disponível.
2. Criar e configurar matérias.
3. Organizar matérias em módulos e tópicos.
4. Criar e importar estruturas de estudo utilizando prompts.
5. Visualizar e atualizar o progresso.
6. Gerar prompts para materiais didáticos.
7. Importar materiais para a biblioteca.
8. Associar materiais às respectivas matérias e módulos.
9. Abrir materiais nos leitores correspondentes.
10. Retomar a leitura.
11. Criar e recuperar anotações, grifos e marcadores nos formatos suportados.
12. Exportar e recuperar dados por meio de mecanismos de backup.
13. Utilizar os serviços externos configurados.
14. Identificar e tratar falhas de armazenamento ou sincronização.

Cada fluxo deverá ser validado individualmente.

A existência de uma tela ou de um botão não significa que a funcionalidade esteja concluída. O critério de conclusão é o funcionamento real da operação.

## 11. Limites do escopo

Não devem ser presumidas funcionalidades que não estejam definidas neste documento ou aprovadas posteriormente.

Em especial:

- Integração automática com provedores de IA não deve ser presumida.
- OCR de documentos digitalizados não deve ser prometido sem implementação.
- Migração de dados antigos deverá ser planejada e validada separadamente.
- Compartilhamento público de materiais não faz parte do escopo automaticamente.
- Novas funcionalidades que alterem o comportamento do produto deverão ser discutidas antes da implementação.

## 12. Relação com a documentação técnica

Este documento define o comportamento esperado do produto.

Os demais documentos possuem responsabilidades complementares:

- `CONTEXTO.md`: descreve a arquitetura geral, os fluxos, os contratos técnicos, as estruturas de dados, as integrações, a organização dos arquivos e o estado do desenvolvimento.
- `CONTEXTO-JS.md`: documenta detalhadamente os arquivos JavaScript, suas funções, parâmetros, processamentos, retornos, efeitos colaterais e dependências.
- `CONTEXTO-CSS.md`: documenta detalhadamente os arquivos CSS, classes, IDs, seletores, propriedades, animações e regras responsivas.
- `PROMPT_DESENVOLVIMENTO.md`: estabelece o procedimento de trabalho que a IA deverá seguir durante a implementação.

Alterações técnicas não devem modificar silenciosamente os objetivos funcionais definidos neste documento.

A implementação poderá evoluir gradualmente, mas qualquer mudança no comportamento esperado do produto deverá ser discutida e aprovada antes de ser incorporada a este documento.