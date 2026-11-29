import { repositorioSessoes, servicoHistorico } from '../config/container';
import { PesoAulas } from '../domain/PesoAulas';
import { SessaoChamada } from '../types';
import { useAcaoAssincrona } from './useAcaoAssincrona';
import { useObservacao } from './useObservacao';

export function useSessoesEncerradas(disciplinaId: string): SessaoChamada[] {
  return useObservacao<SessaoChamada[]>([], (aoMudar) => repositorioSessoes.observarEncerradasDaDisciplina(disciplinaId, aoMudar), [disciplinaId]);
}

export function useSessaoPorId(sessaoId: string): SessaoChamada | null {
  return useObservacao<SessaoChamada | null>(null, (aoMudar) => repositorioSessoes.observarPorId(sessaoId, aoMudar), [sessaoId]);
}

export function useAcoesDaSessao(sessaoId: string) {
  const { executar, processando, mensagemErro } = useAcaoAssincrona();
  const editarPeso = (peso: PesoAulas) => executar(() => servicoHistorico.editarPeso(sessaoId, peso));
  const excluir = () => executar(() => servicoHistorico.excluirSessao(sessaoId));
  return { editarPeso, excluir, processando, mensagemErro };
}
