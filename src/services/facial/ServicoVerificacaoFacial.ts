import { ComparadorFacial, DesafioProvaDeVida, DetectorFacial, FotoCapturada, RostoDetectado } from '../../domain/facial';

const LIMIAR_OLHOS_ABERTOS = 0.6;
const LIMIAR_SEM_SORRISO = 0.4;
const MARGEM_CENTRALIZACAO = 0.2;

function estaCentralizado(rosto: RostoDetectado, foto: FotoCapturada): boolean {
  const centroHorizontal = (rosto.enquadramento.esquerda + rosto.enquadramento.largura / 2) / foto.largura;
  const centroVertical = (rosto.enquadramento.topo + rosto.enquadramento.altura / 2) / foto.altura;
  const horizontalOk = Math.abs(centroHorizontal - 0.5) <= MARGEM_CENTRALIZACAO;
  const verticalOk = Math.abs(centroVertical - 0.5) <= MARGEM_CENTRALIZACAO;
  return horizontalOk && verticalOk;
}

export class ServicoVerificacaoFacial {
  constructor(
    private readonly detector: DetectorFacial,
    private readonly comparador: ComparadorFacial,
  ) {}

  private async detectarRostoValido(foto: FotoCapturada): Promise<RostoDetectado> {
    const rosto = await this.detector.detectar(foto);
    if (!rosto) {
      throw new Error('Não encontramos exatamente um rosto na foto. Tente de novo com boa iluminação.');
    }
    if (!estaCentralizado(rosto, foto)) {
      throw new Error('Centralize o rosto na moldura.');
    }
    return rosto;
  }

  // Foto 1 (neutra, olhos abertos, sem sorrir) é comparada com a selfie de cadastro. Foto 2
  // precisa cumprir o desafio. Uma foto impressa não consegue mudar de expressão entre as duas,
  // e é isso que caracteriza a prova de vida.
  async verificar(
    referencia: FotoCapturada,
    fotoNeutra: FotoCapturada,
    fotoDoDesafio: FotoCapturada,
    desafio: DesafioProvaDeVida,
  ): Promise<void> {
    const rostoNeutro = await this.detectarRostoValido(fotoNeutra);
    if (rostoNeutro.probabilidadeOlhosAbertos < LIMIAR_OLHOS_ABERTOS || rostoNeutro.probabilidadeSorriso > LIMIAR_SEM_SORRISO) {
      throw new Error('Na primeira foto, olhe para a câmera com os olhos abertos e sem sorrir.');
    }
    const rostoDoDesafio = await this.detectarRostoValido(fotoDoDesafio);
    if (!desafio.foiAtendido(rostoDoDesafio)) {
      throw new Error('Prova de vida não confirmada. Siga a instrução e tente novamente.');
    }
    await this.confirmarIdentidade(referencia, rostoNeutro);
  }

  private async confirmarIdentidade(referencia: FotoCapturada, rostoNeutro: RostoDetectado): Promise<void> {
    const rostoReferencia = await this.detector.detectar(referencia);
    const assinaturaReferencia = rostoReferencia?.assinaturaGeometrica;
    const assinaturaCapturada = rostoNeutro.assinaturaGeometrica;
    if (!assinaturaReferencia || !assinaturaCapturada) {
      throw new Error('Não foi possível analisar o rosto. Tente novamente.');
    }
    if (!this.comparador.saoDaMesmaPessoa(assinaturaReferencia, assinaturaCapturada)) {
      throw new Error('O rosto não confere com o cadastro.');
    }
  }
}
