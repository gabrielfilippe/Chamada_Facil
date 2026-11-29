import { StyleSheet, Text } from 'react-native';
import { tema } from '../theme';
import { StatusPresenca } from '../types';

const ESTILO_POR_STATUS = {
  presente: { fundo: tema.cores.verdeSuave, texto: tema.cores.verdeClaro, rotulo: 'Presente' },
  ausente: { fundo: tema.cores.vermelhoSuave, texto: tema.cores.vermelho, rotulo: 'Ausente' },
} as const;

export function BadgeStatusPresenca({ status }: { status: StatusPresenca }) {
  const aparencia = ESTILO_POR_STATUS[status];
  return <Text style={[estilos.badge, { backgroundColor: aparencia.fundo, color: aparencia.texto }]}>{aparencia.rotulo}</Text>;
}

const estilos = StyleSheet.create({
  badge: {
    paddingVertical: tema.espacamentos.extraPequeno,
    paddingHorizontal: tema.espacamentos.medio,
    borderRadius: tema.raiosBorda.pilula,
    fontSize: tema.tamanhosFonte.pequeno,
    fontWeight: tema.pesosFonte.semiNegrito,
    overflow: 'hidden',
  },
});
