import { Pressable, StyleSheet, Text, View } from 'react-native';
import { OPCOES_PESO_AULAS, PesoAulas } from '../domain/PesoAulas';
import { tema } from '../theme';

interface PropriedadesSeletor {
  valor: PesoAulas;
  aoSelecionar: (peso: PesoAulas) => void;
}

export function SeletorPesoAulas({ valor, aoSelecionar }: PropriedadesSeletor) {
  return (
    <View style={estilos.linha}>
      {OPCOES_PESO_AULAS.map((peso) => (
        <Pressable key={peso} onPress={() => aoSelecionar(peso)} style={[estilos.opcao, peso === valor && estilos.selecionada]}>
          <Text style={[estilos.texto, peso === valor && estilos.textoSelecionado]}>{peso}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const estilos = StyleSheet.create({
  linha: { flexDirection: 'row', gap: tema.espacamentos.medio },
  opcao: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: tema.espacamentos.medio,
    borderRadius: tema.raiosBorda.cardCompacto,
    backgroundColor: tema.cores.branco,
    borderWidth: 1,
    borderColor: tema.cores.bordaSutil,
  },
  selecionada: { backgroundColor: tema.cores.verdeEscuro, borderColor: tema.cores.verdeEscuro },
  texto: { color: tema.cores.textoPrincipal, fontSize: tema.tamanhosFonte.destaque, fontWeight: tema.pesosFonte.semiNegrito },
  textoSelecionado: { color: tema.cores.branco },
});
