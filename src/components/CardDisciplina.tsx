import { Pressable, StyleSheet, Text, View } from 'react-native';
import { tema } from '../theme';
import { Disciplina } from '../types';

interface PropriedadesCardDisciplina {
  disciplina: Disciplina;
  aoPressionar: () => void;
  exibirProfessor?: boolean;
}

export function CardDisciplina({ disciplina, aoPressionar, exibirProfessor = false }: PropriedadesCardDisciplina) {
  return (
    <Pressable onPress={aoPressionar} style={estilos.card}>
      <Text style={estilos.nome}>{disciplina.nome}</Text>
      <Text style={estilos.detalhe}>{disciplina.turma}</Text>
      {exibirProfessor ? <Text style={estilos.detalhe}>Prof. {disciplina.professorNome}</Text> : null}
      <View style={estilos.rodape}>
        <Text style={estilos.detalhe}>{disciplina.alunosIds.length} aluno(s)</Text>
      </View>
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  card: {
    backgroundColor: tema.cores.branco,
    borderRadius: tema.raiosBorda.card,
    padding: tema.espacamentos.grande,
    gap: tema.espacamentos.extraPequeno,
    ...tema.sombraCard,
  },
  nome: { color: tema.cores.verdeEscuro, fontSize: tema.tamanhosFonte.destaque, fontWeight: tema.pesosFonte.negrito },
  detalhe: { color: tema.cores.cinza, fontSize: tema.tamanhosFonte.corpo },
  rodape: { flexDirection: 'row', justifyContent: 'space-between' },
});
