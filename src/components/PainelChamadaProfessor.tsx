import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useEdicaoDePresenca } from '../hooks/useEdicaoDePresenca';
import { useChamadaProfessor } from '../hooks/useChamadaProfessor';
import { tema } from '../theme';
import { DadosAberturaChamada, Disciplina } from '../types';
import { formatarHorario } from '../utils/formatadores';
import { BotaoPrimario } from './BotaoPrimario';
import { CardResumoMetricas } from './CardResumoMetricas';
import { ListaPresencaAoVivo } from './ListaPresencaAoVivo';
import { MensagemErro } from './MensagemErro';
import { ModalAberturaChamada } from './ModalAberturaChamada';

// Painel da chamada na tela da disciplina: mostra o botão de abrir quando não há chamada e o
// dashboard em tempo real (com "Encerrar chamada") quando há uma sessão aberta.
export function PainelChamadaProfessor({ disciplina }: { disciplina: Disciplina }) {
  const [modalVisivel, setModalVisivel] = useState(false);
  const { sessaoAberta, linhas, resumo, abrirChamada, encerrarChamada, processando, mensagemErro } = useChamadaProfessor(disciplina);

  const { alternar } = useEdicaoDePresenca(sessaoAberta);

  async function confirmarAbertura(dados: DadosAberturaChamada): Promise<void> {
    const abriu = await abrirChamada(dados);
    setModalVisivel(!abriu);
  }

  if (!sessaoAberta) {
    return (
      <View style={estilos.bloco}>
        <BotaoPrimario titulo="Abrir chamada" aoPressionar={() => setModalVisivel(true)} />
        <ModalAberturaChamada
          visivel={modalVisivel}
          raioPadraoMetros={disciplina.raioPadraoMetros}
          processando={processando}
          mensagemErro={mensagemErro}
          aoConfirmar={confirmarAbertura}
          aoCancelar={() => setModalVisivel(false)}
        />
      </View>
    );
  }

  return (
    <View style={estilos.bloco}>
      <View style={estilos.faixaAberta}>
        <Text style={estilos.textoFaixa}>
          Chamada aberta desde {formatarHorario(sessaoAberta.abertaEm)} · {sessaoAberta.quantidadeAulas} aula(s) · raio {sessaoAberta.raioMetros} m
        </Text>
      </View>
      <CardResumoMetricas resumo={resumo} />
      <ListaPresencaAoVivo linhas={linhas} aoAlternarStatus={alternar} />
      <MensagemErro mensagem={mensagemErro} />
      <BotaoPrimario titulo="Encerrar chamada" variante="perigo" carregando={processando} aoPressionar={encerrarChamada} />
    </View>
  );
}

const estilos = StyleSheet.create({
  bloco: { gap: tema.espacamentos.medio },
  faixaAberta: { backgroundColor: tema.cores.verdeSuave, borderRadius: tema.raiosBorda.cardCompacto, padding: tema.espacamentos.medio },
  textoFaixa: { color: tema.cores.verdeEscuro, fontSize: tema.tamanhosFonte.corpo, fontWeight: tema.pesosFonte.semiNegrito },
});
