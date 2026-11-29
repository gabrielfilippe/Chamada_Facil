import { PesoAulas } from '../domain/PesoAulas';
import { RepositorioPresencas, RepositorioSessoes } from '../repositories/contratos';

// Operações sobre chamadas já realizadas. Mexem em duas coleções (sessão e registros), por
// isso ficam num serviço e não espalhadas pelas telas.
export class ServicoHistorico {
  constructor(
    private readonly sessoes: RepositorioSessoes,
    private readonly presencas: RepositorioPresencas,
  ) {}

  async editarPeso(sessaoId: string, quantidadeAulas: PesoAulas): Promise<void> {
    await this.presencas.atualizarPesoDaSessao(sessaoId, quantidadeAulas);
    await this.sessoes.atualizarPeso(sessaoId, quantidadeAulas);
  }

  // Apagamos os registros antes da sessão: se falhar no meio, a sessão ainda existe e dá para tentar de novo.
  async excluirSessao(sessaoId: string): Promise<void> {
    await this.presencas.excluirDaSessao(sessaoId);
    await this.sessoes.excluir(sessaoId);
  }
}
