import { DistanciaMetros } from '../../domain/DistanciaMetros';
import { PosicaoDoDispositivo } from '../../repositories/contratos';
import { RegistroPresenca, SessaoChamada } from '../../types';

export interface ContextoCheckin {
  sessao: SessaoChamada;
  posicao: PosicaoDoDispositivo;
  distancia: DistanciaMetros;
  registroExistente: RegistroPresenca | null;
}

// Cada validador devolve a mensagem do bloqueio ou null se está tudo certo. Para criar uma
// nova regra de check-in basta acrescentar um item à lista (Aberto/Fechado).
export type ValidadorCheckin = (contexto: ContextoCheckin) => string | null;

const validarSessaoAberta: ValidadorCheckin = ({ sessao }) =>
  sessao.status === 'aberta' ? null : 'Essa chamada já foi encerrada.';

// Cláusula de guarda contra coordenadas simuladas (Fake GPS) antes mesmo de ligar a câmera,
// economizando processamento e evitando fraudes.
const validarLocalizacaoReal: ValidadorCheckin = ({ posicao }) =>
  posicao.simulada ? 'Localização simulada detectada. Desative o GPS falso para registrar presença.' : null;

const validarDentroDoRaio: ValidadorCheckin = ({ sessao, distancia }) =>
  distancia <= sessao.raioMetros
    ? null
    : `Você está a ${Math.round(distancia)} m da sala, fora do raio de ${sessao.raioMetros} m.`;

const validarPresencaInedita: ValidadorCheckin = ({ registroExistente }) =>
  registroExistente ? 'Sua presença nessa chamada já foi registrada.' : null;

export const VALIDADORES_PADRAO: ValidadorCheckin[] = [
  validarSessaoAberta,
  validarLocalizacaoReal,
  validarDentroDoRaio,
  validarPresencaInedita,
];

export function executarValidadores(validadores: ValidadorCheckin[], contexto: ContextoCheckin): void {
  const bloqueio = validadores.map((validador) => validador(contexto)).find((mensagem) => mensagem !== null);
  if (bloqueio) {
    throw new Error(bloqueio);
  }
}
