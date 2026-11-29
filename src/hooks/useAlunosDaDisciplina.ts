import { useEffect, useState } from 'react';
import { repositorioUsuarios } from '../config/container';
import { Disciplina, Usuario } from '../types';

// Busca os perfis dos alunos sempre que a lista de inscritos muda (entrada/remoção).
export function useAlunosDaDisciplina(disciplina: Disciplina): Usuario[] {
  const [alunos, setAlunos] = useState<Usuario[]>([]);
  const chaveDosAlunos = disciplina.alunosIds.join(',');
  useEffect(() => {
    if (disciplina.alunosIds.length === 0) {
      setAlunos([]);
      return;
    }
    repositorioUsuarios.buscarVarios(disciplina.alunosIds).then(setAlunos);
  }, [chaveDosAlunos]);
  return alunos;
}
