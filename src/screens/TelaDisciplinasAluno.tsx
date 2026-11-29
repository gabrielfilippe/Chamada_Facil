import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { BotaoPrimario } from '../components/BotaoPrimario';
import { CampoTexto } from '../components/CampoTexto';
import { CardDisciplina } from '../components/CardDisciplina';
import { MensagemErro } from '../components/MensagemErro';
import { TelaBase } from '../components/TelaBase';
import { useSessao } from '../contexts/SessaoContext';
import { useDisciplinasDoAluno } from '../hooks/useDisciplinas';
import { useIngressoPorCodigo } from '../hooks/useIngressoPorCodigo';
import { tema } from '../theme';
import { Usuario } from '../types';

interface PropriedadesTelaDisciplinasAluno {
  aluno: Usuario;
  aoAbrirDisciplina: (disciplinaId: string) => void;
}

export function TelaDisciplinasAluno({ aluno, aoAbrirDisciplina }: PropriedadesTelaDisciplinasAluno) {
  const [codigo, setCodigo] = useState('');
  const disciplinas = useDisciplinasDoAluno(aluno.uid);
  const { ingressar, processando, mensagemErro } = useIngressoPorCodigo(aluno.uid);
  const { sair } = useSessao();

  async function confirmarIngresso(): Promise<void> {
    const entrou = await ingressar(codigo);
    if (entrou) {
      setCodigo('');
    }
  }

  return (
    <TelaBase>
      <Text style={estilos.titulo}>Minhas disciplinas</Text>
      <CampoTexto rotulo="Código da disciplina" value={codigo} onChangeText={setCodigo} autoCapitalize="characters" maxLength={6} />
      <MensagemErro mensagem={mensagemErro} />
      <BotaoPrimario titulo="Entrar na disciplina" carregando={processando} aoPressionar={confirmarIngresso} />
      {disciplinas.map((disciplina) => (
        <CardDisciplina key={disciplina.id} disciplina={disciplina} exibirProfessor aoPressionar={() => aoAbrirDisciplina(disciplina.id)} />
      ))}
      <BotaoPrimario titulo="Sair" variante="secundario" aoPressionar={sair} />
    </TelaBase>
  );
}

const estilos = StyleSheet.create({
  titulo: { color: tema.cores.verdeEscuro, fontSize: tema.tamanhosFonte.titulo, fontWeight: tema.pesosFonte.negrito },
});
