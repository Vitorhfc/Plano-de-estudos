function montarPrompt(materia) {
  return `Você é um professor e planejador de estudos experiente em ENEM e concursos públicos brasileiros. Sua tarefa é montar o MAPA COMPLETO DE TÓPICOS da matéria que vou informar no final, em uma ordem de evolução que me leve do zero até ter uma base sólida para entender tudo.

SOBRE MIM
- Vou estudar para o ENEM e para concursos públicos.
- Assuma que parto do zero nessa matéria e que tenho dificuldade em acompanhar saltos de conteúdo. Prefiro avançar devagar, com cada assunto bem assentado antes do próximo.

O QUE FAZER
1. Liste TODOS os tópicos que caem dessa matéria no ENEM e em concursos públicos, sem pular nenhum assunto, inclusive os considerados "básicos" ou "óbvios". Seja minucioso e granular: prefira dividir um assunto grande em vários tópicos pequenos a juntar tudo em um só.
2. Organize em MÓDULOS, do mais fundamental ao mais avançado. Cada módulo deve ser concluído antes do seguinte.
3. Dentro de cada módulo, numere os tópicos na ordem exata em que devem ser estudados (1.1, 1.2, 1.3...). A ordem deve respeitar dependências: nenhum tópico pode exigir algo que só aparece depois.
4. Para cada tópico, informe em uma linha:
   - Nome do tópico
   - Pré-requisito (qual tópico anterior ele exige, ou "nenhum")
   - Onde cai: ENEM, Concurso ou Ambos
   - Frequência de cobrança: Alta, Média ou Baixa
5. Se a matéria depender de conhecimentos de outra matéria (ex.: matemática básica para física), liste esses pré-requisitos externos no início, em uma seção "Antes de começar".
6. Ao final de cada módulo, adicione um "Ponto de checagem": 2 ou 3 coisas que eu devo ser capaz de fazer antes de avançar.
7. No fim de tudo, faça uma verificação de cobertura: releia sua lista e diga se algum tópico importante ficou de fora. Se ficou, adicione.

REGRAS
- NÃO explique o conteúdo dos tópicos. Quero só o mapa de estudo, não a aula.
- NÃO resuma nem agrupe tópicos para encurtar a resposta. Se a lista ficar grande, tudo bem: prefira completude a brevidade.
- Se a lista não couber em uma resposta, pare em um módulo completo e escreva "CONTINUA NO MÓDULO X". Eu pedirei para continuar.
- Use formato limpo: títulos para módulos e lista numerada para os tópicos.
- Use no máximo 18 módulos. Comece cada um com "MÓDULO N — Título".
- Em tópicos que variam por banca ou por cargo, indique isso em poucas palavras.

MATÉRIA: "${materia}"`;
}

function montarPromptAula(materia, numero, modulo) {
  return `Você é um professor experiente em ENEM e concursos públicos brasileiros e também um editor de livros digitais. Sua tarefa é escrever TODO o conteúdo que será ensinado no módulo ${numero} de ${materia} (colado no final deste prompt) e entregá-lo em UM ARQUIVO .EPUB para eu baixar e ler.

SOBRE MIM
- Parto do zero e tenho dificuldade em acompanhar saltos de conteúdo.
- Prefiro avançar devagar, com cada assunto bem assentado antes do próximo.
- Vou ler sozinho, sem você por perto. O livro precisa se explicar por si só, sem depender de perguntas e respostas no chat.

O QUE O LIVRO DEVE CONTER
1. Abertura do módulo: título, objetivo, pré-requisitos e a lista de tópicos.
2. Um capítulo para CADA tópico do módulo, na ordem exata, sem pular, juntar ou antecipar nenhum. Nenhum tópico pode ficar sem capítulo.
3. Em cada capítulo, nesta ordem e com estes títulos de seção:
   - Ideia central (2 ou 3 frases)
   - Explicação passo a passo (completa e detalhada; defina todo termo novo antes de usá-lo)
   - Exemplos do dia a dia (2 ou 3)
   - Como cai na prova (ENEM, concurso ou ambos) e pegadinhas comuns
   - Resumo para anotar (até 3 linhas)
   - Exercícios (3 perguntas, da mais fácil à mais difícil; as respostas ficam no gabarito, no fim do livro)
4. Fechamento do módulo, em capítulos próprios:
   - Ponto de checagem (use o do módulo colado abaixo)
   - Teste final com 10 questões, das quais preciso acertar 8
   - Gabarito comentado dos exercícios de todos os capítulos e do teste final, explicando por que a resposta certa está certa e por que as outras estão erradas
   - O que revisar antes de ir para o próximo módulo

REGRAS DE CONTEÚDO
- Linguagem simples. Prefira completude a brevidade: não resuma nem encurte para o arquivo ficar menor.
- Não invente questões de prova nem atribua questões a bancas. Se criar uma no estilo de uma banca, avise que é sua.
- Se não tiver certeza de uma informação, diga.
- Escreva fórmulas em texto simples ou símbolos Unicode (x², √, ≤), sem LaTeX.

REGRAS DO ARQUIVO EPUB
- Entregue um arquivo .epub real (EPUB 3 válido) para download, e não o texto colado no chat. Nome sugerido: modulo-${numero}-${materia.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}.epub
- Estrutura: arquivo "mimetype" como primeiro item e sem compressão, META-INF/container.xml, OEBPS/content.opf, OEBPS/nav.xhtml (sumário navegável com todos os capítulos), um arquivo XHTML por capítulo (UTF-8, lang="pt-BR") e um style.css simples.
- Cada capítulo começa com um <h1> com o título do tópico. Use <h2> para as seções, listas e tabelas quando ajudarem.
- Sem JavaScript e sem imagens ou fontes de sites externos. Se precisar de figura, use SVG embutido ou tabela.
- Se o módulo for grande demais para um único arquivo, divida em partes (Parte 1, Parte 2...), cada uma terminando em um tópico completo, e me avise para eu pedir a próxima.
- Se você não consegue criar arquivos neste chat, avise ANTES de começar. Nesse caso, escreva o livro em Markdown com um "# " por capítulo, para eu converter depois.
- Antes de gerar, confira se todos os tópicos têm capítulo. Ao terminar, diga apenas o nome do arquivo e quantos capítulos ele tem.

MÓDULO ${numero}:
${modulo}`;
}

async function copiarTexto(texto) {
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch {
    const area = Object.assign(document.createElement('textarea'), { value: texto });
    (document.querySelector('dialog[open]') || document.body).append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  }
}
