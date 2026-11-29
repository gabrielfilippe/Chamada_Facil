import { StyleSheet, Text } from 'react-native';
import { tema } from '../theme';

export function MensagemErro({ mensagem }: { mensagem: string | null }) {
  if (!mensagem) {
    return null;
  }
  return <Text style={estilos.texto}>{mensagem}</Text>;
}

const estilos = StyleSheet.create({
  texto: { color: tema.cores.vermelho, fontSize: tema.tamanhosFonte.corpo, textAlign: 'center' },
});
