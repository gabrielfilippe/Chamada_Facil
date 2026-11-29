import { StyleSheet, Text, View } from 'react-native';
import { tema } from '../theme';
import { ResumoChamada } from '../domain/frequencia';

type Destaque = 'neutro' | 'presente' | 'ausente';

const COR_DO_NUMERO: Record<Destaque, string> = {
  neutro: tema.cores.verdeEscuro,
  presente: tema.cores.verdeClaro,
  ausente: tema.cores.vermelho,
};

function CardMetrica({ numero, rotulo, destaque }: { numero: number; rotulo: string; destaque: Destaque }) {
  return (
    <View style={estilos.card}>
      <Text style={[estilos.numero, { color: COR_DO_NUMERO[destaque] }]}>{numero}</Text>
      <Text style={estilos.rotulo}>{rotulo}</Text>
    </View>
  );
}

export function CardResumoMetricas({ resumo }: { resumo: ResumoChamada }) {
  return (
    <View style={estilos.linha}>
      <CardMetrica numero={resumo.total} rotulo="Total" destaque="neutro" />
      <CardMetrica numero={resumo.presentes} rotulo="Presentes" destaque="presente" />
      <CardMetrica numero={resumo.ausentes} rotulo="Ausentes" destaque="ausente" />
    </View>
  );
}

const estilos = StyleSheet.create({
  linha: { flexDirection: 'row', gap: tema.espacamentos.medio, justifyContent: 'center' },
  card: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: tema.cores.branco,
    borderRadius: tema.raiosBorda.cardCompacto,
    paddingVertical: tema.espacamentos.medio,
    ...tema.sombraCard,
  },
  numero: { fontSize: tema.tamanhosFonte.numeroMetrica, fontWeight: tema.pesosFonte.negrito },
  rotulo: { color: tema.cores.cinza, fontSize: tema.tamanhosFonte.pequeno },
});
