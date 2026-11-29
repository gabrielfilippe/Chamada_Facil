import { StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { tema } from '../theme';

interface PropriedadesCampo extends TextInputProps {
  rotulo: string;
}

export function CampoTexto({ rotulo, style, ...restante }: PropriedadesCampo) {
  return (
    <View style={estilos.grupo}>
      <Text style={estilos.rotulo}>{rotulo}</Text>
      <TextInput placeholderTextColor={tema.cores.cinza} style={[estilos.campo, style]} {...restante} />
    </View>
  );
}

const estilos = StyleSheet.create({
  grupo: { gap: tema.espacamentos.extraPequeno },
  rotulo: { color: tema.cores.textoPrincipal, fontSize: tema.tamanhosFonte.corpo, fontWeight: tema.pesosFonte.semiNegrito },
  campo: {
    backgroundColor: tema.cores.branco,
    borderWidth: 1,
    borderColor: tema.cores.bordaSutil,
    borderRadius: tema.raiosBorda.cardCompacto,
    paddingHorizontal: tema.espacamentos.grande,
    paddingVertical: tema.espacamentos.medio,
    fontSize: tema.tamanhosFonte.destaque,
  },
});
