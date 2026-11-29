import { useMemo } from 'react';
import { repositorioPresencas } from '../config/container';
import { calcularFrequenciaDoAluno } from '../domain/frequencia';
import { RegistroPresenca, ResumoFrequenciaAluno } from '../types';
import { useObservacao } from './useObservacao';

export function useFrequenciaDaDisciplina(disciplinaId: string, alunosIds: string[]): ResumoFrequenciaAluno[] {
  const registros = useObservacao<RegistroPresenca[]>(
    [],
    (aoMudar) => repositorioPresencas.observarDaDisciplina(disciplinaId, aoMudar),
    [disciplinaId],
  );
  return useMemo(() => alunosIds.map((alunoId) => calcularFrequenciaDoAluno(alunoId, registros)), [alunosIds, registros]);
}
