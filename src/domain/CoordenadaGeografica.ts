// Tipo semântico para um ponto na Terra. Validamos na criação para que nenhuma
// parte do app trabalhe com latitude/longitude fora do intervalo físico possível.
export interface CoordenadaGeografica {
  readonly latitude: number;
  readonly longitude: number;
}

const LATITUDE_MAXIMA = 90;
const LONGITUDE_MAXIMA = 180;

function estaDentroDoIntervalo(valor: number, limite: number): boolean {
  return Number.isFinite(valor) && Math.abs(valor) <= limite;
}

export function criarCoordenadaGeografica(latitude: number, longitude: number): CoordenadaGeografica {
  if (!estaDentroDoIntervalo(latitude, LATITUDE_MAXIMA)) {
    throw new Error(`Latitude inválida: ${latitude}. Use um valor entre -90 e 90.`);
  }
  if (!estaDentroDoIntervalo(longitude, LONGITUDE_MAXIMA)) {
    throw new Error(`Longitude inválida: ${longitude}. Use um valor entre -180 e 180.`);
  }
  return { latitude, longitude };
}
