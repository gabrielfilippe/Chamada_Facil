// O peso diz quantas aulas valem uma chamada (ex.: aula dupla = 2). Limitamos de 1 a 4
// porque é o máximo de aulas seguidas que a escola combina em um mesmo bloco.
export type PesoAulas = 1 | 2 | 3 | 4;

export const OPCOES_PESO_AULAS: readonly PesoAulas[] = [1, 2, 3, 4];

export function ehPesoAulasValido(valor: number): valor is PesoAulas {
  return (OPCOES_PESO_AULAS as readonly number[]).includes(valor);
}

export function criarPesoAulas(valor: number): PesoAulas {
  if (!ehPesoAulasValido(valor)) {
    throw new Error(`Peso de aulas inválido: ${valor}. Escolha entre 1 e 4.`);
  }
  return valor;
}
