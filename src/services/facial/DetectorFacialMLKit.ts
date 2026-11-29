import FaceDetection, { Face, LandmarkType, Point } from '@react-native-ml-kit/face-detection';
import { DetectorFacial, FotoCapturada, RostoDetectado } from '../../domain/facial';

function distanciaEntre(primeiro: Point, segundo: Point): number {
  return Math.hypot(primeiro.x - segundo.x, primeiro.y - segundo.y);
}

function pontoMedio(primeiro: Point, segundo: Point): Point {
  return { x: (primeiro.x + segundo.x) / 2, y: (primeiro.y + segundo.y) / 2 };
}

function posicaoDoPonto(rosto: Face, tipo: LandmarkType): Point | null {
  return rosto.landmarks?.[tipo]?.position ?? null;
}

// Converte pontos do rosto em proporções dividindo pela distância entre os olhos: assim a
// assinatura não muda se o aluno estiver mais perto ou mais longe da câmera.
function calcularAssinatura(rosto: Face): number[] | null {
  const olhoEsquerdo = posicaoDoPonto(rosto, 'leftEye');
  const olhoDireito = posicaoDoPonto(rosto, 'rightEye');
  const nariz = posicaoDoPonto(rosto, 'noseBase');
  const bocaEsquerda = posicaoDoPonto(rosto, 'mouthLeft');
  const bocaDireita = posicaoDoPonto(rosto, 'mouthRight');
  const bocaBaixo = posicaoDoPonto(rosto, 'mouthBottom');
  if (!olhoEsquerdo || !olhoDireito || !nariz || !bocaEsquerda || !bocaDireita || !bocaBaixo) {
    return null;
  }
  const distanciaEntreOlhos = distanciaEntre(olhoEsquerdo, olhoDireito);
  const centroDosOlhos = pontoMedio(olhoEsquerdo, olhoDireito);
  return [
    distanciaEntre(centroDosOlhos, nariz) / distanciaEntreOlhos,
    distanciaEntre(centroDosOlhos, bocaBaixo) / distanciaEntreOlhos,
    distanciaEntre(nariz, bocaBaixo) / distanciaEntreOlhos,
    // A largura da boca varia com o sorriso, mas a distância olho->canto da boca se mantém.
    distanciaEntre(olhoEsquerdo, bocaEsquerda) / distanciaEntreOlhos,
    distanciaEntre(olhoDireito, bocaDireita) / distanciaEntreOlhos,
  ];
}

function converterParaRostoDetectado(rosto: Face): RostoDetectado {
  return {
    enquadramento: {
      esquerda: rosto.frame.left,
      topo: rosto.frame.top,
      largura: rosto.frame.width,
      altura: rosto.frame.height,
    },
    probabilidadeOlhosAbertos: Math.min(rosto.leftEyeOpenProbability ?? 0, rosto.rightEyeOpenProbability ?? 0),
    probabilidadeSorriso: rosto.smilingProbability ?? 0,
    assinaturaGeometrica: calcularAssinatura(rosto),
  };
}

export class DetectorFacialMLKit implements DetectorFacial {
  async detectar(foto: FotoCapturada): Promise<RostoDetectado | null> {
    const rostos = await FaceDetection.detect(foto.caminhoLocal, {
      performanceMode: 'accurate',
      landmarkMode: 'all',
      classificationMode: 'all',
    });
    // Mais de um rosto na imagem é ambíguo (pode ser outra pessoa ao fundo): tratamos como falha.
    if (rostos.length !== 1) {
      return null;
    }
    return converterParaRostoDetectado(rostos[0]);
  }
}
