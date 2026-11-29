import { repositorioSessoes } from '../config/container';
import { SessaoChamada } from '../types';
import { useObservacao } from './useObservacao';

export function useSessaoAbertaDaDisciplina(disciplinaId: string): SessaoChamada | null {
  return useObservacao<SessaoChamada | null>(
    null,
    (aoMudar) => repositorioSessoes.observarAbertaDaDisciplina(disciplinaId, aoMudar),
    [disciplinaId],
  );
}
