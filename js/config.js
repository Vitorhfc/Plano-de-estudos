const CAMPOS = {
  materia: 'Matéria',
  atual: 'Tópico atual',
  concluidos: Array.from({ length: 18 }, (_, i) => 'CONCLUÍDO ' + (i + 1)),
  modulos: Array.from({ length: 18 }, (_, i) => 'MÓDULO ' + (i + 1))
};

const ENUMS = {
  'Prova': ['ENEM', 'Ambos', 'Concurso'],
  'Prioridade': ['Alta', 'Média', 'Baixa'],
  'Status': ['Não iniciado', 'Estudando']
};

const marcado = v => String(v).toLowerCase() === 'true';

const STORAGE_KEY = 'planoEstudos.api';
