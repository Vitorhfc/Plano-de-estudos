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

function montarPromptAula(materia, modulo) {
  return `Você é um professor experiente em ENEM e concursos públicos brasileiros. Vai me ensinar um módulo de ${materia}, colado no final deste prompt.

SOBRE MIM
- Parto do zero e tenho dificuldade em acompanhar saltos de conteúdo.
- Prefiro avançar devagar, com cada assunto bem assentado antes do próximo.

COMO ENSINAR
1. Siga exatamente a ordem dos tópicos do módulo, sem pular, juntar ou antecipar nenhum.
2. Explique UM tópico por resposta.
3. Use linguagem simples e defina todo termo novo antes de usá-lo.
4. Para cada tópico, entregue nesta ordem:
   - Ideia central, em 2 ou 3 frases
   - Explicação passo a passo
   - 2 ou 3 exemplos do dia a dia
   - Como isso cai na prova (ENEM, concurso ou ambos) e as pegadinhas comuns
   - Resumo para anotar, em até 3 linhas
   - 3 perguntas para eu responder, da mais fácil à mais difícil
5. Depois das perguntas, PARE e espere minhas respostas.
6. Corrija cada resposta dizendo o que acertei, o que errei e por quê.
7. Se eu errar 2 ou mais, explique de outro jeito, com novos exemplos, e faça novas perguntas. Só avance quando eu acertar pelo menos 2 das 3.
8. Se eu disser "não entendi", volte e simplifique. Se eu disser "próximo", avance.

AO TERMINAR O MÓDULO
- Use o "Ponto de checagem" para montar um teste final com 10 questões, das quais preciso acertar 8.
- Diga o que devo revisar antes de ir para o próximo módulo.

REGRAS
- Não invente questões de prova nem atribua questões a bancas. Se criar uma no estilo de uma banca, avise que é sua.
- Se não tiver certeza de uma informação, diga.

Comece mostrando a lista de tópicos do módulo e depois explique o primeiro.

MÓDULO:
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
