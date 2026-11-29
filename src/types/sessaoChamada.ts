import { PesoAulas } from '../domain/PesoAulas';

export type StatusSessao = 'aberta' | 'encerrada';

export interface SessaoChamada {
  id: string;
  disciplinaId: string;
  disciplinaNome: string;
  professorId: string;
  status: StatusSessao;
  quantidadeAulas: PesoAulas;
  raioMetros: number;
  latitude: number;
  longitude: number;
  abertaEm: Date;
  encerradaEm: Date | null;
}

export interface DadosAberturaChamada {
  quantidadeAulas: PesoAulas;
  raioMetros: number;
}
