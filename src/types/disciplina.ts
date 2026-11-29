export interface Disciplina {
  id: string;
  nome: string;
  turma: string;
  codigoAcesso: string;
  inscricoesAbertas: boolean;
  raioPadraoMetros: number;
  professorId: string;
  professorNome: string;
  alunosIds: string[];
  criadaEm: Date;
}

export interface DadosNovaDisciplina {
  nome: string;
  turma: string;
  raioPadraoMetros: number;
}

export type DadosEdicaoDisciplina = Partial<DadosNovaDisciplina> & {
  inscricoesAbertas?: boolean;
};
