import { repositorioDisciplinas } from '../config/container';
import { criarCodigoDisciplina } from '../domain/CodigoDisciplina';
import { useAcaoAssincrona } from './useAcaoAssincrona';

export function useIngressoPorCodigo(alunoId: string) {
  const { executar, processando, mensagemErro } = useAcaoAssincrona();

  function ingressar(textoDigitado: string): Promise<boolean> {
    return executar(async () => {
      // criarCodigoDisciplina normaliza (maiúsculas) e rejeita formato inválido antes de
      // gastar uma consulta no banco.
      const codigo = criarCodigoDisciplina(textoDigitado);
      await repositorioDisciplinas.ingressarPorCodigo(alunoId, codigo);
    });
  }

  return { ingressar, processando, mensagemErro };
}
