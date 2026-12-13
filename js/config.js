const CAMPOS = {
  materia: 'Matéria',
  topicos: 'Tópicos principais',
  proximo: 'Próximo tópico',
  modulos: Array.from({ length: 18 }, (_, i) => 'MÓDULO ' + (i + 1))
};

const ENUMS = {
  'Prova': ['ENEM', 'Ambos', 'Concurso'],
  'Prioridade': ['Alta', 'Média', 'Baixa'],
  'Status': ['Não iniciado', 'Estudando']
};

const STORAGE_KEY = 'planoEstudos.api';
