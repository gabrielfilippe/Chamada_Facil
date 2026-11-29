import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BotaoPrimario } from '../components/BotaoPrimario';
import { TelaBase } from '../components/TelaBase';
import { useDisciplina } from '../hooks/useDisciplinas';
import { useSessaoAbertaDaDisciplina } from '../hooks/useSessaoAbertaDaDisciplina';
import { tema } from '../theme';
import { Usuario } from '../types';
import { TelaCheckin } from './TelaCheckin';

interface PropriedadesTelaDisciplinaAluno {
  aluno: Usuario;
  disciplinaId: string;
  aoVoltar: () => void;
}

export function TelaDisciplinaAluno({ aluno, disciplinaId, aoVoltar }: PropriedadesTelaDisciplinaAluno) {
  const [fazendoCheckin, setFazendoCheckin] = useState(false);
  const disciplina = useDisciplina(disciplinaId);
  const sessaoAberta = useSessaoAbertaDaDisciplina(disciplinaId);

  if (fazendoCheckin && sessaoAberta) {
    return <TelaCheckin aluno={aluno} sessao={sessaoAberta} aoVoltar={() => setFazendoCheckin(false)} />;
  }

  return (
    <TelaBase>
      <Text style={estilos.titulo}>{disciplina?.nome ?? 'Disciplina'}</Text>
      <Text style={estilos.texto}>{disciplina ? `${disciplina.turma} · Prof. ${disciplina.professorNome}` : ''}</Text>
      <View style={sessaoAberta ? estilos.faixaAberta : estilos.faixaFechada}>
        <Text style={estilos.textoFaixa}>{sessaoAberta ? 'Chamada aberta agora!' : 'Nenhuma chamada aberta no momento.'}</Text>
      </View>
      {sessaoAberta ? <BotaoPrimario titulo="Registrar presença" aoPressionar={() => setFazendoCheckin(true)} /> : null}
      <BotaoPrimario titulo="Voltar" variante="secundario" aoPressionar={aoVoltar} />
    </TelaBase>
  );
}

const estilos = StyleSheet.create({
  titulo: { color: tema.cores.verdeEscuro, fontSize: tema.tamanhosFonte.titulo, fontWeight: tema.pesosFonte.negrito },
  texto: { color: tema.cores.cinza, fontSize: tema.tamanhosFonte.corpo },
  faixaAberta: { backgroundColor: tema.cores.verdeSuave, borderRadius: tema.raiosBorda.cardCompacto, padding: tema.espacamentos.medio },
  faixaFechada: { backgroundColor: tema.cores.branco, borderRadius: tema.raiosBorda.cardCompacto, padding: tema.espacamentos.medio },
  textoFaixa: { color: tema.cores.verdeEscuro, fontSize: tema.tamanhosFonte.corpo, fontWeight: tema.pesosFonte.semiNegrito },
});
