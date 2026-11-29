import * as ArmazenamentoLocal from 'expo-file-system/legacy';
import { FotoCapturada } from '../../domain/facial';

const NOME_ARQUIVO_TEMPORARIO = 'foto-referencia.jpg';

// O ML Kit só lê arquivos locais, então baixamos a selfie de cadastro para o cache do app.
// As dimensões não são usadas na referência (ela não precisa ser checada quanto ao centro).
export async function baixarFotoDeReferencia(urlFoto: string): Promise<FotoCapturada> {
  const destino = `${ArmazenamentoLocal.cacheDirectory}${NOME_ARQUIVO_TEMPORARIO}`;
  const resultado = await ArmazenamentoLocal.downloadAsync(urlFoto, destino);
  return { caminhoLocal: resultado.uri, largura: 0, altura: 0 };
}
