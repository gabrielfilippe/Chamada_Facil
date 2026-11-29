import { useState } from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import { PesoAulas } from '../domain/PesoAulas';
import { tema } from '../theme';
import { DadosAberturaChamada } from '../types';
import { BotaoPrimario } from './BotaoPrimario';
import { CampoTexto } from './CampoTexto';
import { MensagemErro } from './MensagemErro';
import { SeletorPesoAulas } from './SeletorPesoAulas';

interface PropriedadesModal {
  visivel: boolean;
  raioPadraoMetros: number;
  processando: boolean;
  mensagemErro: string | null;
  aoConfirmar: (dados: DadosAberturaChamada) => void;
  aoCancelar: () => void;
}

export function ModalAberturaChamada({ visivel, raioPadraoMetros, processando, mensagemErro, aoConfirmar, aoCancelar }: PropriedadesModal) {
  const [quantidadeAulas, setQuantidadeAulas] = useState<PesoAulas>(1);
  const [raio, setRaio] = useState(String(raioPadraoMetros));

  return (
    <Modal visible={visivel} transparent animationType="slide" onRequestClose={aoCancelar}>
      <View style={estilos.fundo}>
        <View style={estilos.painel}>
          <Text style={estilos.titulo}>Abrir chamada</Text>
          <Text style={estilos.rotulo}>Quantidade de aulas</Text>
          <SeletorPesoAulas valor={quantidadeAulas} aoSelecionar={setQuantidadeAulas} />
          <CampoTexto rotulo="Raio GPS (metros)" value={raio} onChangeText={setRaio} keyboardType="number-pad" />
          <MensagemErro mensagem={mensagemErro} />
          <BotaoPrimario titulo="Abrir chamada" carregando={processando} aoPressionar={() => aoConfirmar({ quantidadeAulas, raioMetros: Number(raio) })} />
          <BotaoPrimario titulo="Cancelar" variante="secundario" aoPressionar={aoCancelar} />
        </View>
      </View>
    </Modal>
  );
}

const estilos = StyleSheet.create({
  fundo: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  painel: {
    backgroundColor: tema.cores.cinzaClaro,
    borderTopLeftRadius: tema.raiosBorda.card,
    borderTopRightRadius: tema.raiosBorda.card,
    padding: tema.espacamentos.extraGrande,
    gap: tema.espacamentos.medio,
  },
  titulo: { color: tema.cores.verdeEscuro, fontSize: tema.tamanhosFonte.subtitulo, fontWeight: tema.pesosFonte.negrito },
  rotulo: { color: tema.cores.textoPrincipal, fontSize: tema.tamanhosFonte.corpo, fontWeight: tema.pesosFonte.semiNegrito },
});
