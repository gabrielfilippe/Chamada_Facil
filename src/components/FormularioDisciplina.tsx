import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BotaoPrimario } from './BotaoPrimario';
import { CampoTexto } from './CampoTexto';
import { MensagemErro } from './MensagemErro';
import { tema } from '../theme';
import { DadosNovaDisciplina } from '../types';

const RAIO_PADRAO_INICIAL = '50';

interface PropriedadesFormulario {
  titulo: string;
  valoresIniciais?: DadosNovaDisciplina;
  processando: boolean;
  mensagemErro: string | null;
  aoConfirmar: (dados: DadosNovaDisciplina) => void;
  aoCancelar: () => void;
}

// Serve para criar e para editar: quem usa só muda o título e os valores iniciais (DRY).
export function FormularioDisciplina({ titulo, valoresIniciais, processando, mensagemErro, aoConfirmar, aoCancelar }: PropriedadesFormulario) {
  const [nome, setNome] = useState(valoresIniciais?.nome ?? '');
  const [turma, setTurma] = useState(valoresIniciais?.turma ?? '');
  const [raio, setRaio] = useState(String(valoresIniciais?.raioPadraoMetros ?? RAIO_PADRAO_INICIAL));

  return (
    <View style={estilos.contenedor}>
      <Text style={estilos.titulo}>{titulo}</Text>
      <CampoTexto rotulo="Nome da disciplina" value={nome} onChangeText={setNome} />
      <CampoTexto rotulo="Turma" value={turma} onChangeText={setTurma} />
      <CampoTexto rotulo="Raio padrão (metros)" value={raio} onChangeText={setRaio} keyboardType="number-pad" />
      <MensagemErro mensagem={mensagemErro} />
      <BotaoPrimario titulo="Salvar" carregando={processando} aoPressionar={() => aoConfirmar({ nome, turma, raioPadraoMetros: Number(raio) })} />
      <BotaoPrimario titulo="Cancelar" variante="secundario" aoPressionar={aoCancelar} />
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: {
    backgroundColor: tema.cores.branco,
    borderRadius: tema.raiosBorda.card,
    padding: tema.espacamentos.grande,
    gap: tema.espacamentos.medio,
    ...tema.sombraCard,
  },
  titulo: { color: tema.cores.verdeEscuro, fontSize: tema.tamanhosFonte.subtitulo, fontWeight: tema.pesosFonte.negrito },
});
