import { CoordenadaGeografica } from '../domain/CoordenadaGeografica';
import { criarDistanciaMetros, DistanciaMetros } from '../domain/DistanciaMetros';

const RAIO_TERRA_EM_METROS = 6_371_000;

function converterGrausParaRadianos(graus: number): number {
  return (graus * Math.PI) / 180;
}

// Usamos a fórmula de Haversine para calcular a distância real em metros entre o
// celular do aluno e a sala, já que coordenadas GPS estão em graus na esfera terrestre
// e um simples teorema de Pitágoras daria resultados errados.
export function calcularDistanciaEmMetros(origem: CoordenadaGeografica, destino: CoordenadaGeografica): DistanciaMetros {
  const diferencaLatitude = converterGrausParaRadianos(destino.latitude - origem.latitude);
  const diferencaLongitude = converterGrausParaRadianos(destino.longitude - origem.longitude);
  const latitudeOrigem = converterGrausParaRadianos(origem.latitude);
  const latitudeDestino = converterGrausParaRadianos(destino.latitude);

  const termoHaversine =
    Math.sin(diferencaLatitude / 2) ** 2 +
    Math.cos(latitudeOrigem) * Math.cos(latitudeDestino) * Math.sin(diferencaLongitude / 2) ** 2;

  const distancia = 2 * RAIO_TERRA_EM_METROS * Math.asin(Math.sqrt(termoHaversine));
  return criarDistanciaMetros(distancia);
}
