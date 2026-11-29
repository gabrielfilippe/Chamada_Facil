import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { tema } from '../theme';

interface PropriedadesMoldura {
  children: ReactNode;
  legenda?: string;
}

const LADO_DA_MOLDURA = 280;

// Guia pontilhada verde igual à do protótipo: ajuda o usuário a centralizar o rosto.
export function MolduraCameraFacial({ children, legenda }: PropriedadesMoldura) {
  return (
    <View style={estilos.contenedor}>
      <View style={estilos.moldura}>{children}</View>
      {legenda ? <Text style={estilos.legenda}>{legenda}</Text> : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: { alignItems: 'center', gap: tema.espacamentos.grande },
  moldura: {
    width: LADO_DA_MOLDURA,
    height: LADO_DA_MOLDURA,
    borderRadius: tema.raiosBorda.card,
    borderWidth: 3,
    borderStyle: 'dashed',
    borderColor: tema.cores.verdeClaro,
    backgroundColor: tema.cores.branco,
    overflow: 'hidden',
  },
  legenda: { color: tema.cores.cinza, fontSize: tema.tamanhosFonte.corpo, textAlign: 'center' },
});
