import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import { tema } from '../theme';

type Variante = 'primario' | 'secundario' | 'perigo';

interface PropriedadesBotao {
  titulo: string;
  aoPressionar: () => void;
  variante?: Variante;
  carregando?: boolean;
  desabilitado?: boolean;
}

const COR_DE_FUNDO: Record<Variante, string> = {
  primario: tema.cores.verdeEscuro,
  secundario: tema.cores.cinza,
  perigo: tema.cores.vermelho,
};

export function BotaoPrimario({ titulo, aoPressionar, variante = 'primario', carregando = false, desabilitado = false }: PropriedadesBotao) {
  const inativo = carregando || desabilitado;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={aoPressionar}
      disabled={inativo}
      style={[estilos.botao, { backgroundColor: COR_DE_FUNDO[variante] }, inativo && estilos.inativo]}
    >
      {carregando ? <ActivityIndicator color={tema.cores.branco} /> : <Text style={estilos.texto}>{titulo}</Text>}
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  botao: {
    paddingVertical: tema.espacamentos.medio + 2,
    paddingHorizontal: tema.espacamentos.extraGrande,
    borderRadius: tema.raiosBorda.botao,
    alignItems: 'center',
  },
  inativo: { opacity: 0.6 },
  texto: { color: tema.cores.branco, fontSize: tema.tamanhosFonte.destaque, fontWeight: tema.pesosFonte.semiNegrito },
});
