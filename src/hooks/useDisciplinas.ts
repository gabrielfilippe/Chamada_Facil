import { repositorioDisciplinas } from '../config/container';
import { Disciplina } from '../types';
import { useObservacao } from './useObservacao';

export function useDisciplinasDoProfessor(professorId: string): Disciplina[] {
  return useObservacao<Disciplina[]>([], (aoMudar) => repositorioDisciplinas.observarDoProfessor(professorId, aoMudar), [professorId]);
}

export function useDisciplinasDoAluno(alunoId: string): Disciplina[] {
  return useObservacao<Disciplina[]>([], (aoMudar) => repositorioDisciplinas.observarDoAluno(alunoId, aoMudar), [alunoId]);
}

export function useDisciplina(disciplinaId: string): Disciplina | null {
  return useObservacao<Disciplina | null>(null, (aoMudar) => repositorioDisciplinas.observarPorId(disciplinaId, aoMudar), [disciplinaId]);
}
