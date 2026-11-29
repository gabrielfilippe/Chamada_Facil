import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { tema } from '../theme';

interface PropriedadesCabecalho {
  titulo?: string;
  acaoDireita?: ReactNode;
}

export function CabecalhoInstitucional({ titulo = 'Chamada Fácil', acaoDireita }: PropriedadesCabecalho) {
  return (
    <View style={estilos.barra}>
      <Text style={estilos.titulo}>{titulo}</Text>
      {acaoDireita}
    </View>
  );
}

const estilos = StyleSheet.create({
  barra: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: tema.cores.verdeEscuro,
    paddingHorizontal: tema.espacamentos.grande + 4,
    paddingVertical: tema.espacamentos.grande,
  },
  titulo: { color: tema.cores.branco, fontSize: tema.tamanhosFonte.subtitulo, fontWeight: tema.pesosFonte.negrito },
});
