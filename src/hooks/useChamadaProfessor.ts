import { useEffect, useMemo, useState } from 'react';
import { repositorioPresencas, repositorioSessoes, servicoChamada } from '../config/container';
import { montarLinhasDaChamada, resumirChamada } from '../domain/frequencia';
import { DadosAberturaChamada, Disciplina, RegistroPresenca, SessaoChamada } from '../types';
import { useAcaoAssincrona } from './useAcaoAssincrona';
import { useAlunosDaDisciplina } from './useAlunosDaDisciplina';
import { useObservacao } from './useObservacao';

// Reúne tudo o que o painel ao vivo do professor precisa: sessão aberta, registros em tempo
// real (onSnapshot), linhas, resumo e as ações de abrir/encerrar.
export function useChamadaProfessor(disciplina: Disciplina) {
  const { executar, processando, mensagemErro } = useAcaoAssincrona();
  const sessaoAberta = useObservacao<SessaoChamada | null>(
    null,
    (aoMudar) => repositorioSessoes.observarAbertaDaDisciplina(disciplina.id, aoMudar),
    [disciplina.id],
  );
  const sessaoId = sessaoAberta?.id ?? null;
  const [registros, setRegistros] = useState<RegistroPresenca[]>([]);
  const alunos = useAlunosDaDisciplina(disciplina);

  useEffect(() => {
    if (!sessaoId) {
      setRegistros([]);
      return;
    }
    return repositorioPresencas.observarDaSessao(sessaoId, setRegistros);
  }, [sessaoId]);

  const linhas = useMemo(() => montarLinhasDaChamada(alunos, registros), [alunos, registros]);
  const resumo = useMemo(() => resumirChamada(linhas), [linhas]);

  function abrirChamada(dados: DadosAberturaChamada): Promise<boolean> {
    return executar(async () => {
      await servicoChamada.abrir(disciplina, dados);
    });
  }

  async function encerrarChamada(): Promise<boolean> {
    if (!sessaoAberta) {
      return false;
    }
    return executar(() => servicoChamada.encerrar(sessaoAberta, disciplina, registros));
  }

  return { sessaoAberta, linhas, resumo, abrirChamada, encerrarChamada, processando, mensagemErro };
}
