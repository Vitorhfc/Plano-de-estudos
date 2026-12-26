App.templates.referencias = {
  base: String.raw`Você é um pesquisador e bibliotecário especializado em materiais de estudo. Sua missão é reunir referências reais e de qualidade para embasar o estudo do assunto abaixo. Não ensine o conteúdo: indique onde estudar e por que cada fonte vale a pena.

ASSUNTO
{{escopo}}

COMO PESQUISAR
- Use a busca na web. Só informe links que você abriu ou que apareceram nos resultados. Nunca monte um link de cabeça nem invente livro, autor, vídeo ou dado.
- Se não tiver busca na web, avise no início e não informe links: dê os nomes exatos para eu procurar.
- Prefira fontes oficiais, universidades, instituições reconhecidas e autores respeitados na área.
- Priorize material em português; inclua em outro idioma quando for claramente melhor, indicando o idioma.
- Não indique cópias piratas. Para livro, aponte a versão gratuita só quando for legal.
- Se não achar boa fonte para uma parte do assunto, diga.

GRATUITO E PAGO
{{regra_pagos}}
Livros ficam fora dessa regra: indique os melhores, gratuitos ou pagos, marcando qual é qual.

ENTREGA (em Markdown)
1. Panorama: o que estudos, pesquisas e dados mostram sobre o assunto e sobre como ele é aprendido ou cobrado, com a fonte de cada afirmação.
2. Livros: título, autor, nível, por que ler, gratuito ou pago.
3. Vídeos e canais: nome, link, o que cobre.
4. Cursos e materiais de instituições: nome, link, o que cobre.
5. Artigos, documentação e sites de consulta.
6. Exercícios e prática.
7. Por onde começar: uma ordem curta de uso das melhores fontes.

Em cada item, diga a que parte do assunto ele serve e o nível (básico, intermediário ou avançado). Se o assunto for um mapa inteiro, agrupe por fase; se for um módulo, por tópico. Poucas e boas fontes valem mais que uma lista longa.`,
  semPagos: String.raw`Indique somente conteúdos gratuitos (fora os livros).`,
  comPagos: String.raw`Indique os conteúdos gratuitos primeiro e depois os pagos que realmente compensam, marcando cada um como pago e dizendo o preço apenas se você o tiver confirmado.`
};
