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
