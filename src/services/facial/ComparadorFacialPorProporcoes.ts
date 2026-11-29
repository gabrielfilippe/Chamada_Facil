import { ComparadorFacial } from '../../domain/facial';

// Diferença média máxima aceita entre as proporções do rosto de referência e do capturado.
const TOLERANCIA_MEDIA = 0.12;

// Comparação leve, 100% no aparelho, baseada na geometria do rosto. É uma verificação
// de consistência, não biometria de nível bancário: a interface ComparadorFacial existe
// justamente para trocarmos por um modelo de embeddings (ex.: MobileFaceNet) no futuro.
export class ComparadorFacialPorProporcoes implements ComparadorFacial {
  saoDaMesmaPessoa(assinaturaReferencia: number[], assinaturaCapturada: number[]): boolean {
    if (assinaturaReferencia.length !== assinaturaCapturada.length) {
      return false;
    }
    const diferencas = assinaturaReferencia.map((valor, indice) => Math.abs(valor - assinaturaCapturada[indice]));
    const diferencaMedia = diferencas.reduce((soma, diferenca) => soma + diferenca, 0) / diferencas.length;
    return diferencaMedia <= TOLERANCIA_MEDIA;
  }
}
