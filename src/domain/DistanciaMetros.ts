// Distância sempre em metros e nunca negativa. Ter um tipo próprio evita misturar
// metros com quilômetros ou com o raio configurado pelo professor por engano.
export type DistanciaMetros = number & { readonly __marca: 'DistanciaMetros' };

export function criarDistanciaMetros(valor: number): DistanciaMetros {
  if (!Number.isFinite(valor) || valor < 0) {
    throw new Error(`Distância inválida: ${valor}. Deve ser um número não negativo.`);
  }
  return valor as DistanciaMetros;
}

export function estaDentroDoRaio(distancia: DistanciaMetros, raio: DistanciaMetros): boolean {
  return distancia <= raio;
}
