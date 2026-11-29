import { DesafioProvaDeVida } from '../../domain/facial';

const LIMIAR_SORRISO = 0.7;
const LIMIAR_OLHOS_FECHADOS = 0.25;

export const desafioSorrir: DesafioProvaDeVida = {
  instrucao: 'Agora sorria para a câmera',
  foiAtendido: (rosto) => rosto.probabilidadeSorriso >= LIMIAR_SORRISO,
};

export const desafioPiscar: DesafioProvaDeVida = {
  instrucao: 'Agora feche os olhos e tire a foto',
  foiAtendido: (rosto) => rosto.probabilidadeOlhosAbertos <= LIMIAR_OLHOS_FECHADOS,
};
