import { repositorioPresencas } from '../config/container';
import { RegistroPresenca } from '../types';
import { useObservacao } from './useObservacao';

export function useRegistrosDaSessao(sessaoId: string): RegistroPresenca[] {
  return useObservacao<RegistroPresenca[]>([], (aoMudar) => repositorioPresencas.observarDaSessao(sessaoId, aoMudar), [sessaoId]);
}
