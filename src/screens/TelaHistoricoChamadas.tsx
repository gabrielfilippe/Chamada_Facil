import { Pressable, StyleSheet, Text } from 'react-native';
import { BotaoPrimario } from '../components/BotaoPrimario';
import { TelaBase } from '../components/TelaBase';
import { useSessoesEncerradas } from '../hooks/useHistoricoDeChamadas';
import { tema } from '../theme';
import { formatarData, formatarHorario } from '../utils/formatadores';

interface PropriedadesTelaHistorico {
  disciplinaId: string;
  aoAbrirSessao: (sessaoId: string) => void;
  aoVoltar: () => void;
}

export function TelaHistoricoChamadas({ disciplinaId, aoAbrirSessao, aoVoltar }: PropriedadesTelaHistorico) {
  const sessoes = useSessoesEncerradas(disciplinaId);
  return (
    <TelaBase>
      <Text style={estilos.titulo}>Histórico de chamadas</Text>
      {sessoes.length === 0 ? <Text style={estilos.detalhe}>Nenhuma chamada encerrada ainda.</Text> : null}
      {sessoes.map((sessao) => (
        <Pressable key={sessao.id} style={estilos.card} onPress={() => aoAbrirSessao(sessao.id)}>
          <Text style={estilos.data}>{formatarData(sessao.abertaEm)} · {formatarHorario(sessao.abertaEm)}</Text>
          <Text style={estilos.detalhe}>{sessao.quantidadeAulas} aula(s)</Text>
        </Pressable>
      ))}
      <BotaoPrimario titulo="Voltar" variante="secundario" aoPressionar={aoVoltar} />
    </TelaBase>
  );
}

const estilos = StyleSheet.create({
  titulo: { color: tema.cores.verdeEscuro, fontSize: tema.tamanhosFonte.titulo, fontWeight: tema.pesosFonte.negrito },
  card: { backgroundColor: tema.cores.branco, borderRadius: tema.raiosBorda.cardCompacto, padding: tema.espacamentos.grande, ...tema.sombraCard },
  data: { color: tema.cores.verdeEscuro, fontSize: tema.tamanhosFonte.destaque, fontWeight: tema.pesosFonte.semiNegrito },
  detalhe: { color: tema.cores.cinza, fontSize: tema.tamanhosFonte.corpo },
});
