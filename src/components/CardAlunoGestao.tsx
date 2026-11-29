import { StyleSheet, Text, View } from 'react-native';
import { tema } from '../theme';
import { ResumoFrequenciaAluno, Usuario } from '../types';
import { BotaoPrimario } from './BotaoPrimario';

interface PropriedadesCardAluno {
  aluno: Usuario;
  frequencia: ResumoFrequenciaAluno | undefined;
  aoResetarFace: () => void;
  aoRemover: () => void;
}

export function CardAlunoGestao({ aluno, frequencia, aoResetarFace, aoRemover }: PropriedadesCardAluno) {
  return (
    <View style={estilos.card}>
      <Text style={estilos.nome}>{aluno.nome}</Text>
      <Text style={estilos.detalhe}>Matrícula: {aluno.matricula ?? '—'}</Text>
      <Text style={estilos.detalhe}>
        Presenças: {frequencia?.presencasPonderadas ?? 0} · Faltas: {frequencia?.faltasPonderadas ?? 0}
      </Text>
      <Text style={estilos.detalhe}>Biometria: {aluno.faceRegistered ? 'cadastrada' : 'pendente'}</Text>
      <BotaoPrimario titulo="Resetar biometria facial" variante="secundario" desabilitado={!aluno.faceRegistered} aoPressionar={aoResetarFace} />
      <BotaoPrimario titulo="Remover da disciplina" variante="perigo" aoPressionar={aoRemover} />
    </View>
  );
}

const estilos = StyleSheet.create({
  card: {
    backgroundColor: tema.cores.branco,
    borderRadius: tema.raiosBorda.card,
    padding: tema.espacamentos.grande,
    gap: tema.espacamentos.pequeno,
    ...tema.sombraCard,
  },
  nome: { color: tema.cores.verdeEscuro, fontSize: tema.tamanhosFonte.destaque, fontWeight: tema.pesosFonte.negrito },
  detalhe: { color: tema.cores.cinza, fontSize: tema.tamanhosFonte.corpo },
});
