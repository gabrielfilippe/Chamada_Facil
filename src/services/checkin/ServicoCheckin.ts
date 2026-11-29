import { criarCoordenadaGeografica } from '../../domain/CoordenadaGeografica';
import { RepositorioPresencas, ServicoLocalizacao } from '../../repositories/contratos';
import { montarIdRegistroPresenca, RegistroPresenca, SessaoChamada, Usuario } from '../../types';
import { calcularDistanciaEmMetros } from '../../utils/calcularDistanciaEmMetros';
import { ContextoCheckin, executarValidadores, ValidadorCheckin, VALIDADORES_PADRAO } from './validadoresCheckin';

export class ServicoCheckin {
  constructor(
    private readonly localizacao: ServicoLocalizacao,
    private readonly presencas: RepositorioPresencas,
    private readonly validadores: ValidadorCheckin[] = VALIDADORES_PADRAO,
  ) {}

  // Etapa 1 do check-in: GPS. Só depois de aprovado o app libera a câmera.
  async validarLocalizacao(sessao: SessaoChamada, aluno: Usuario): Promise<ContextoCheckin> {
    const posicao = await this.localizacao.obterPosicaoAtual();
    const ancora = criarCoordenadaGeografica(sessao.latitude, sessao.longitude);
    const distancia = calcularDistanciaEmMetros(posicao.coordenada, ancora);
    const registroExistente = await this.presencas.buscar(sessao.id, aluno.uid);
    const contexto: ContextoCheckin = { sessao, posicao, distancia, registroExistente };
    executarValidadores(this.validadores, contexto);
    return contexto;
  }

  // Chamado somente depois da verificação facial. O ID composto sessao_aluno impede duplicidade.
  async registrarPresenca(aluno: Usuario, contexto: ContextoCheckin): Promise<RegistroPresenca> {
    const { sessao, posicao, distancia } = contexto;
    const registro: RegistroPresenca = {
      id: montarIdRegistroPresenca(sessao.id, aluno.uid),
      sessaoId: sessao.id,
      disciplinaId: sessao.disciplinaId,
      alunoId: aluno.uid,
      alunoNome: aluno.nome,
      alunoMatricula: aluno.matricula ?? '',
      status: 'presente',
      quantidadeAulas: sessao.quantidadeAulas,
      distanciaMetros: Math.round(distancia),
      coordenadas: { lat: posicao.coordenada.latitude, lng: posicao.coordenada.longitude },
      metodo: 'facial_gps',
      registradoEm: new Date(),
    };
    await this.presencas.salvarVarios([registro]);
    return registro;
  }
}
