import { StyleSheet, Text } from 'react-native';
import { BotaoPrimario } from '../components/BotaoPrimario';
import { CardAlunoGestao } from '../components/CardAlunoGestao';
import { MensagemErro } from '../components/MensagemErro';
import { TelaBase } from '../components/TelaBase';
import { useAlunosDaDisciplina } from '../hooks/useAlunosDaDisciplina';
import { useDisciplina } from '../hooks/useDisciplinas';
import { useFrequenciaDaDisciplina } from '../hooks/useFrequenciaDaDisciplina';
import { useGestaoDeAlunos } from '../hooks/useGestaoDeAlunos';
import { tema } from '../theme';
import { Disciplina } from '../types';
import { confirmarExclusao } from '../utils/confirmarExclusao';

interface PropriedadesTelaAlunos {
  disciplinaId: string;
  aoVoltar: () => void;
}

function ListaDeAlunos({ disciplina }: { disciplina: Disciplina }) {
  const alunos = useAlunosDaDisciplina(disciplina);
  const frequencias = useFrequenciaDaDisciplina(disciplina.id, disciplina.alunosIds);
  const { resetarFace, remover, mensagemErro } = useGestaoDeAlunos(disciplina.id);

  return (
    <>
      <MensagemErro mensagem={mensagemErro} />
      {alunos.map((aluno) => (
        <CardAlunoGestao
          key={aluno.uid}
          aluno={aluno}
          frequencia={frequencias.find((frequencia) => frequencia.alunoId === aluno.uid)}
          aoResetarFace={() => confirmarExclusao('Resetar biometria', 'O aluno precisará cadastrar a selfie novamente.', () => resetarFace(aluno.uid))}
          aoRemover={() => confirmarExclusao('Remover aluno', 'Ele perderá o acesso a esta disciplina.', () => remover(aluno.uid))}
        />
      ))}
    </>
  );
}

export function TelaAlunosDisciplina({ disciplinaId, aoVoltar }: PropriedadesTelaAlunos) {
  const disciplina = useDisciplina(disciplinaId);
  return (
    <TelaBase>
      <Text style={estilos.titulo}>Alunos</Text>
      {disciplina ? <ListaDeAlunos disciplina={disciplina} /> : null}
      <BotaoPrimario titulo="Voltar" variante="secundario" aoPressionar={aoVoltar} />
    </TelaBase>
  );
}

const estilos = StyleSheet.create({
  titulo: { color: tema.cores.verdeEscuro, fontSize: tema.tamanhosFonte.titulo, fontWeight: tema.pesosFonte.negrito },
});
