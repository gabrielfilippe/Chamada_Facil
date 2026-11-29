import { montarIdRegistroPresenca, RegistroPresenca, ResumoFrequenciaAluno, SessaoChamada, StatusPresenca, Usuario } from '../types';

export interface LinhaPresenca {
  aluno: Usuario;
  status: StatusPresenca;
  registro: RegistroPresenca | null;
}

export interface ResumoChamada {
  total: number;
  presentes: number;
  ausentes: number;
}

function indexarPorAluno(registros: RegistroPresenca[]): Map<string, RegistroPresenca> {
  return new Map(registros.map((registro) => [registro.alunoId, registro]));
}

function ordenarPorNome(linhas: LinhaPresenca[]): LinhaPresenca[] {
  return [...linhas].sort((primeira, segunda) => primeira.aluno.nome.localeCompare(segunda.aluno.nome, 'pt-BR'));
}

// Aluno sem registro ainda não fez check-in; para o professor ele aparece como ausente
// até a chamada ser encerrada (quando o registro "ausente" é de fato gravado).
export function montarLinhasDaChamada(alunos: Usuario[], registros: RegistroPresenca[]): LinhaPresenca[] {
  const registrosPorAluno = indexarPorAluno(registros);
  const linhas = alunos.map((aluno): LinhaPresenca => {
    const registro = registrosPorAluno.get(aluno.uid) ?? null;
    return { aluno, registro, status: registro?.status ?? 'ausente' };
  });
  return ordenarPorNome(linhas);
}

export function resumirChamada(linhas: LinhaPresenca[]): ResumoChamada {
  const presentes = linhas.filter((linha) => linha.status === 'presente').length;
  return { total: linhas.length, presentes, ausentes: linhas.length - presentes };
}

function criarRegistroDeAusencia(sessao: SessaoChamada, aluno: Usuario, momento: Date): RegistroPresenca {
  return {
    id: montarIdRegistroPresenca(sessao.id, aluno.uid),
    sessaoId: sessao.id,
    disciplinaId: sessao.disciplinaId,
    alunoId: aluno.uid,
    alunoNome: aluno.nome,
    alunoMatricula: aluno.matricula ?? '',
    status: 'ausente',
    quantidadeAulas: sessao.quantidadeAulas,
    distanciaMetros: null,
    coordenadas: null,
    metodo: 'manual',
    registradoEm: momento,
  };
}

// Ao encerrar, quem não fez check-in vira "ausente" com o peso de aulas da sessão.
export function consolidarAusentes(sessao: SessaoChamada, alunos: Usuario[], registros: RegistroPresenca[]): RegistroPresenca[] {
  const registrosPorAluno = indexarPorAluno(registros);
  const momento = new Date();
  return alunos
    .filter((aluno) => !registrosPorAluno.has(aluno.uid))
    .map((aluno) => criarRegistroDeAusencia(sessao, aluno, momento));
}

// Troca presente <-> ausente. O registro vira "manual" porque a decisão passou a ser do
// professor, e limpamos distância/coordenadas para não sugerir que houve validação por GPS.
export function alternarStatusManual(sessao: SessaoChamada, linha: LinhaPresenca): RegistroPresenca {
  const novoStatus: StatusPresenca = linha.status === 'presente' ? 'ausente' : 'presente';
  const baseDoRegistro = linha.registro ?? criarRegistroDeAusencia(sessao, linha.aluno, new Date());
  return {
    ...baseDoRegistro,
    status: novoStatus,
    quantidadeAulas: sessao.quantidadeAulas,
    metodo: 'manual',
    distanciaMetros: null,
    coordenadas: null,
    registradoEm: new Date(),
  };
}

function somarAulasPorStatus(registros: RegistroPresenca[], status: StatusPresenca): number {
  return registros
    .filter((registro) => registro.status === status)
    .reduce((total, registro) => total + registro.quantidadeAulas, 0);
}

// Contagem ponderada: uma aula dupla ausente conta 2 faltas, não 1.
export function calcularFrequenciaDoAluno(alunoId: string, registros: RegistroPresenca[]): ResumoFrequenciaAluno {
  const registrosDoAluno = registros.filter((registro) => registro.alunoId === alunoId);
  return {
    alunoId,
    presencasPonderadas: somarAulasPorStatus(registrosDoAluno, 'presente'),
    faltasPonderadas: somarAulasPorStatus(registrosDoAluno, 'ausente'),
  };
}
