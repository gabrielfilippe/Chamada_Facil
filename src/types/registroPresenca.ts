import { PesoAulas } from '../domain/PesoAulas';

export type StatusPresenca = 'presente' | 'ausente';
export type MetodoRegistro = 'facial_gps' | 'manual';

export interface CoordenadasRegistro {
  lat: number;
  lng: number;
}

export interface RegistroPresenca {
  id: string;
  sessaoId: string;
  disciplinaId: string;
  alunoId: string;
  alunoNome: string;
  alunoMatricula: string;
  status: StatusPresenca;
  quantidadeAulas: PesoAulas;
  distanciaMetros: number | null;
  coordenadas: CoordenadasRegistro | null;
  metodo: MetodoRegistro;
  registradoEm: Date;
}

export interface ResumoFrequenciaAluno {
  alunoId: string;
  presencasPonderadas: number;
  faltasPonderadas: number;
}

// O ID composto garante no próprio banco que um aluno só tenha um registro por sessão,
// mesmo que ele toque duas vezes no botão de check-in.
export function montarIdRegistroPresenca(sessaoId: string, alunoId: string): string {
  return `${sessaoId}_${alunoId}`;
}
