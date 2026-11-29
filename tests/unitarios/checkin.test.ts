import { describe, expect, it } from 'vitest';
import { criarDistanciaMetros } from '../../src/domain/DistanciaMetros';
import { ContextoCheckin, executarValidadores, VALIDADORES_PADRAO } from '../../src/services/checkin/validadoresCheckin';
import { ComparadorFacialPorProporcoes } from '../../src/services/facial/ComparadorFacialPorProporcoes';
import { ServicoVerificacaoFacial } from '../../src/services/facial/ServicoVerificacaoFacial';
import { desafioPiscar, desafioSorrir } from '../../src/services/facial/desafiosProvaDeVida';
import { DetectorFacial, FotoCapturada, RostoDetectado } from '../../src/domain/facial';

function criarContexto(alteracoes: Partial<ContextoCheckin> = {}): ContextoCheckin {
  return {
    sessao: {
      id: 's1', disciplinaId: 'd1', disciplinaNome: 'X', professorId: 'p', status: 'aberta', quantidadeAulas: 1,
      raioMetros: 50, latitude: 0, longitude: 0, abertaEm: new Date(), encerradaEm: null,
    },
    posicao: { coordenada: { latitude: 0, longitude: 0 }, simulada: false },
    distancia: criarDistanciaMetros(10),
    registroExistente: null,
    ...alteracoes,
  };
}

describe('validadores de check-in (etapa 1: GPS)', () => {
  it('aprova aluno dentro do raio com GPS real', () => {
    expect(() => executarValidadores(VALIDADORES_PADRAO, criarContexto())).not.toThrow();
  });

  it('barra GPS simulado', () => {
    const contexto = criarContexto({ posicao: { coordenada: { latitude: 0, longitude: 0 }, simulada: true } });
    expect(() => executarValidadores(VALIDADORES_PADRAO, contexto)).toThrow(/simulada/i);
  });

  it('barra aluno fora do raio', () => {
    const contexto = criarContexto({ distancia: criarDistanciaMetros(51) });
    expect(() => executarValidadores(VALIDADORES_PADRAO, contexto)).toThrow(/fora do raio/);
  });

  it('barra presença duplicada e sessão encerrada', () => {
    const registro = { id: 'r' } as ContextoCheckin['registroExistente'];
    expect(() => executarValidadores(VALIDADORES_PADRAO, criarContexto({ registroExistente: registro }))).toThrow(/já foi registrada/);
    const encerrada = criarContexto();
    encerrada.sessao.status = 'encerrada';
    expect(() => executarValidadores(VALIDADORES_PADRAO, encerrada)).toThrow(/encerrada/);
  });
});

const foto: FotoCapturada = { caminhoLocal: 'x', largura: 1000, altura: 1000 };

function criarRosto(alteracoes: Partial<RostoDetectado> = {}): RostoDetectado {
  return {
    enquadramento: { esquerda: 400, topo: 400, largura: 200, altura: 200 },
    probabilidadeOlhosAbertos: 0.95,
    probabilidadeSorriso: 0.05,
    assinaturaGeometrica: [0.5, 1.2, 0.7, 0.9, 0.9],
    ...alteracoes,
  };
}

function criarServico(rostos: (RostoDetectado | null)[]): ServicoVerificacaoFacial {
  const fila = [...rostos];
  const detector: DetectorFacial = { detectar: async () => fila.shift() ?? null };
  return new ServicoVerificacaoFacial(detector, new ComparadorFacialPorProporcoes());
}

describe('verificação facial com prova de vida (etapa 2)', () => {
  // A ordem das detecções no serviço é: foto neutra, foto do desafio, referência.
  it('aprova quando o desafio é cumprido e o rosto confere', async () => {
    const servico = criarServico([criarRosto(), criarRosto({ probabilidadeSorriso: 0.95 }), criarRosto()]);
    await expect(servico.verificar(foto, foto, foto, desafioSorrir)).resolves.toBeUndefined();
  });

  it('reprova quando o aluno não sorri (foto impressa não muda de expressão)', async () => {
    const servico = criarServico([criarRosto(), criarRosto(), criarRosto()]);
    await expect(servico.verificar(foto, foto, foto, desafioSorrir)).rejects.toThrow(/Prova de vida/);
  });

  it('aceita o desafio de piscar', async () => {
    const servico = criarServico([criarRosto(), criarRosto({ probabilidadeOlhosAbertos: 0.05 }), criarRosto()]);
    await expect(servico.verificar(foto, foto, foto, desafioPiscar)).resolves.toBeUndefined();
  });

  it('reprova rosto diferente do cadastro', async () => {
    const outraPessoa = criarRosto({ assinaturaGeometrica: [0.9, 1.9, 1.3, 1.5, 1.5] });
    const servico = criarServico([criarRosto(), criarRosto({ probabilidadeSorriso: 0.95 }), outraPessoa]);
    await expect(servico.verificar(foto, foto, foto, desafioSorrir)).rejects.toThrow(/não confere/);
  });

  it('reprova rosto fora do centro ou ausente', async () => {
    const descentralizado = criarRosto({ enquadramento: { esquerda: 0, topo: 0, largura: 100, altura: 100 } });
    await expect(criarServico([descentralizado]).verificar(foto, foto, foto, desafioSorrir)).rejects.toThrow(/Centralize/);
    await expect(criarServico([null]).verificar(foto, foto, foto, desafioSorrir)).rejects.toThrow(/exatamente um rosto/);
  });
});
