import { repositorioPresencas } from '../config/container';
import { alternarStatusManual, LinhaPresenca } from '../domain/frequencia';
import { SessaoChamada } from '../types';
import { useAcaoAssincrona } from './useAcaoAssincrona';

// Alternância manual Presente/Ausente, usada tanto na chamada aberta quanto nas passadas.
export function useEdicaoDePresenca(sessao: SessaoChamada | null) {
  const { executar, mensagemErro } = useAcaoAssincrona();

  async function alternar(linha: LinhaPresenca): Promise<void> {
    if (!sessao) {
      return;
    }
    await executar(() => repositorioPresencas.salvarVarios([alternarStatusManual(sessao, linha)]));
  }

  return { alternar, mensagemErro };
}
