import * as Location from 'expo-location';
import { criarCoordenadaGeografica } from '../domain/CoordenadaGeografica';
import { PosicaoDoDispositivo, ServicoLocalizacao } from '../repositories/contratos';

export class ServicoLocalizacaoExpo implements ServicoLocalizacao {
  async obterPosicaoAtual(): Promise<PosicaoDoDispositivo> {
    const permissao = await Location.requestForegroundPermissionsAsync();
    if (!permissao.granted) {
      throw new Error('Precisamos da permissão de localização para continuar.');
    }
    const posicao = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
    return {
      coordenada: criarCoordenadaGeografica(posicao.coords.latitude, posicao.coords.longitude),
      // No Android o sistema marca `mocked` quando um app de GPS falso está ativo.
      simulada: posicao.mocked === true,
    };
  }
}
