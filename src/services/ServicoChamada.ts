import { criarPesoAulas } from '../domain/PesoAulas';
import { consolidarAusentes } from '../domain/frequencia';
import {
  RepositorioPresencas, RepositorioSessoes, RepositorioUsuarios, ServicoLocalizacao,
} from '../repositories/contratos';
import { DadosAberturaChamada, Disciplina, RegistroPresenca, SessaoChamada } from '../types';

// Orquestra o ciclo de vida da chamada (abrir/encerrar). Depende apenas dos contratos,
// então não sabe nada de Firebase nem de Expo (Inversão de Dependência).
export class ServicoChamada {
  constructor(
    private readonly sessoes: RepositorioSessoes,
    private readonly presencas: RepositorioPresencas,
    private readonly usuarios: RepositorioUsuarios,
    private readonly localizacao: ServicoLocalizacao,
  ) {}

  async abrir(disciplina: Disciplina, dados: DadosAberturaChamada): Promise<SessaoChamada> {
    const quantidadeAulas = criarPesoAulas(dados.quantidadeAulas);
    if (dados.raioMetros <= 0) {
      throw new Error('O raio precisa ser maior que zero.');
    }
    const posicao = await this.localizacao.obterPosicaoAtual();
    // Se o próprio professor estiver com GPS simulado, a âncora da sala seria falsa e
    // todos os check-ins ficariam comprometidos; por isso barramos já na abertura.
    if (posicao.simulada) {
      throw new Error('Localização simulada detectada. Desative o GPS falso para abrir a chamada.');
    }
    return this.sessoes.criar({ disciplina, quantidadeAulas, raioMetros: dados.raioMetros, ancora: posicao.coordenada });
  }

  // Encerrar consolida os ausentes primeiro e só depois fecha a sessão: se a gravação dos
  // ausentes falhar, a chamada continua aberta e o professor pode tentar de novo.
  async encerrar(sessao: SessaoChamada, disciplina: Disciplina, registrosAtuais: RegistroPresenca[]): Promise<void> {
    const alunos = await this.usuarios.buscarVarios(disciplina.alunosIds);
    const ausentes = consolidarAusentes(sessao, alunos, registrosAtuais);
    await this.presencas.salvarVarios(ausentes);
    await this.sessoes.marcarComoEncerrada(sessao.id);
  }
}
