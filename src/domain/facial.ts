// Tipos do domínio facial: ficam independentes do ML Kit para podermos trocar a tecnologia
// de detecção/comparação sem mexer nas regras de check-in.
export interface FotoCapturada {
  caminhoLocal: string;
  largura: number;
  altura: number;
}

export interface EnquadramentoDoRosto {
  esquerda: number;
  topo: number;
  largura: number;
  altura: number;
}

export interface RostoDetectado {
  enquadramento: EnquadramentoDoRosto;
  probabilidadeOlhosAbertos: number;
  probabilidadeSorriso: number;
  // Proporções entre pontos do rosto (independentes de distância/zoom). Null se o detector
  // não conseguiu localizar os pontos.
  assinaturaGeometrica: number[] | null;
}

export interface DetectorFacial {
  detectar(foto: FotoCapturada): Promise<RostoDetectado | null>;
}

export interface ComparadorFacial {
  saoDaMesmaPessoa(assinaturaReferencia: number[], assinaturaCapturada: number[]): boolean;
}

// Cada desafio de prova de vida é uma estratégia: para criar "piscar", "virar a cabeça" etc.
// basta uma nova implementação, sem alterar o serviço de verificação (Aberto/Fechado).
export interface DesafioProvaDeVida {
  instrucao: string;
  foiAtendido(rosto: RostoDetectado): boolean;
}
