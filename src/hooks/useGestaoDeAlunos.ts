import { servicoGestaoDeAlunos } from '../config/container';
import { useAcaoAssincrona } from './useAcaoAssincrona';

export function useGestaoDeAlunos(disciplinaId: string) {
  const { executar, processando, mensagemErro } = useAcaoAssincrona();

  const resetarFace = (alunoId: string) => executar(() => servicoGestaoDeAlunos.resetarCadastroFacial(alunoId));
  const remover = (alunoId: string) => executar(() => servicoGestaoDeAlunos.removerDaDisciplina(disciplinaId, alunoId));

  return { resetarFace, remover, processando, mensagemErro };
}
