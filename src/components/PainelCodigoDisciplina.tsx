import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import { BotaoPrimario } from './BotaoPrimario';
import { tema } from '../theme';
import { Disciplina } from '../types';

interface PropriedadesPainelCodigo {
  disciplina: Disciplina;
  aoAlternarInscricoes: (abertas: boolean) => void;
}

const DURACAO_AVISO_COPIADO_MS = 2000;

export function PainelCodigoDisciplina({ disciplina, aoAlternarInscricoes }: PropriedadesPainelCodigo) {
  const [copiado, setCopiado] = useState(false);

  async function copiarCodigo(): Promise<void> {
    await Clipboard.setStringAsync(disciplina.codigoAcesso);
    setCopiado(true);
    setTimeout(() => setCopiado(false), DURACAO_AVISO_COPIADO_MS);
  }

  return (
    <View style={estilos.card}>
      <Text style={estilos.rotulo}>Código de acesso</Text>
      <Text style={estilos.codigo}>{disciplina.codigoAcesso}</Text>
      <BotaoPrimario titulo={copiado ? 'Copiado!' : 'Copiar código'} variante="secundario" aoPressionar={copiarCodigo} />
      <View style={estilos.linhaInscricoes}>
        <Text style={estilos.rotuloInscricoes}>Novas inscrições {disciplina.inscricoesAbertas ? 'abertas' : 'fechadas'}</Text>
        <Switch
          value={disciplina.inscricoesAbertas}
          onValueChange={aoAlternarInscricoes}
          trackColor={{ true: tema.cores.verdeClaro, false: tema.cores.cinza }}
        />
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  card: {
    backgroundColor: tema.cores.branco,
    borderRadius: tema.raiosBorda.card,
    padding: tema.espacamentos.grande,
    gap: tema.espacamentos.medio,
    alignItems: 'center',
    ...tema.sombraCard,
  },
  rotulo: { color: tema.cores.cinza, fontSize: tema.tamanhosFonte.corpo },
  codigo: { color: tema.cores.verdeEscuro, fontSize: 32, fontWeight: tema.pesosFonte.negrito, letterSpacing: 6 },
  linhaInscricoes: { flexDirection: 'row', alignItems: 'center', gap: tema.espacamentos.medio },
  rotuloInscricoes: { color: tema.cores.textoPrincipal, fontSize: tema.tamanhosFonte.corpo },
});
