import { StyleSheet, Text, View } from 'react-native';
import { tema } from '../theme';
import { RegistroPresenca } from '../types';
import { formatarDistanciaEmMetros, formatarHorario } from '../utils/formatadores';

interface PropriedadesComprovante {
  registro: RegistroPresenca;
  disciplinaNome: string;
}

function LinhaDoComprovante({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <Text style={estilos.linha}>
      <Text style={estilos.rotulo}>{rotulo}: </Text>
      {valor}
    </Text>
  );
}

export function ComprovantePresenca({ registro, disciplinaNome }: PropriedadesComprovante) {
  return (
    <View style={estilos.card}>
      <Text style={estilos.icone}>✔</Text>
      <Text style={estilos.titulo}>Presença registrada!</Text>
      <LinhaDoComprovante rotulo="Aluno" valor={registro.alunoNome} />
      <LinhaDoComprovante rotulo="Disciplina" valor={disciplinaNome} />
      <LinhaDoComprovante rotulo="Horário" valor={formatarHorario(registro.registradoEm)} />
      <LinhaDoComprovante rotulo="Peso de aulas" valor={String(registro.quantidadeAulas)} />
      <LinhaDoComprovante rotulo="Distância validada" valor={formatarDistanciaEmMetros(registro.distanciaMetros ?? 0)} />
    </View>
  );
}

const estilos = StyleSheet.create({
  card: {
    backgroundColor: tema.cores.branco,
    borderRadius: tema.raiosBorda.card,
    padding: tema.espacamentos.extraGrande,
    alignItems: 'center',
    gap: tema.espacamentos.pequeno,
    ...tema.sombraCard,
  },
  icone: { color: tema.cores.verdeClaro, fontSize: 36 },
  titulo: { color: tema.cores.verdeEscuro, fontSize: tema.tamanhosFonte.subtitulo, fontWeight: tema.pesosFonte.negrito },
  linha: { color: tema.cores.textoPrincipal, fontSize: tema.tamanhosFonte.corpo },
  rotulo: { fontWeight: tema.pesosFonte.negrito },
});
