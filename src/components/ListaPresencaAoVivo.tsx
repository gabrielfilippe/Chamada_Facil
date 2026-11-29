import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinhaPresenca } from '../domain/frequencia';
import { tema } from '../theme';
import { BadgeStatusPresenca } from './BadgeStatusPresenca';

interface PropriedadesLista {
  linhas: LinhaPresenca[];
  // Quando informado, tocar no badge alterna manualmente entre Presente e Ausente.
  aoAlternarStatus?: (linha: LinhaPresenca) => void;
}

export function ListaPresencaAoVivo({ linhas, aoAlternarStatus }: PropriedadesLista) {
  if (linhas.length === 0) {
    return <Text style={estilos.vazio}>Nenhum aluno inscrito ainda.</Text>;
  }
  return (
    <View style={estilos.lista}>
      {linhas.map((linha) => (
        <View key={linha.aluno.uid} style={estilos.linha}>
          <Text style={estilos.nome}>{linha.aluno.nome}</Text>
          <Pressable disabled={!aoAlternarStatus} onPress={() => aoAlternarStatus?.(linha)}>
            <BadgeStatusPresenca status={linha.status} />
          </Pressable>
        </View>
      ))}
    </View>
  );
}

const estilos = StyleSheet.create({
  lista: {
    backgroundColor: tema.cores.branco,
    borderRadius: tema.raiosBorda.cardCompacto,
    paddingHorizontal: tema.espacamentos.grande,
    ...tema.sombraCard,
  },
  linha: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: tema.espacamentos.medio,
    borderBottomWidth: 1,
    borderBottomColor: tema.cores.cinzaClaro,
  },
  nome: { color: tema.cores.textoPrincipal, fontSize: tema.tamanhosFonte.corpo, flexShrink: 1 },
  vazio: { color: tema.cores.cinza, textAlign: 'center' },
});
