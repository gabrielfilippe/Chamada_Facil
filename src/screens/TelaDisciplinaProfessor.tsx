import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { BotaoPrimario } from '../components/BotaoPrimario';
import { FormularioDisciplina } from '../components/FormularioDisciplina';
import { PainelChamadaProfessor } from '../components/PainelChamadaProfessor';
import { MensagemErro } from '../components/MensagemErro';
import { PainelCodigoDisciplina } from '../components/PainelCodigoDisciplina';
import { TelaBase } from '../components/TelaBase';
import { useDisciplina } from '../hooks/useDisciplinas';
import { useGerenciarDisciplinas } from '../hooks/useGerenciarDisciplinas';
import { tema } from '../theme';
import { DadosNovaDisciplina, Usuario } from '../types';
import { confirmarExclusao } from '../utils/confirmarExclusao';

interface PropriedadesTelaDisciplinaProfessor {
  professor: Usuario;
  disciplinaId: string;
  aoVoltar: () => void;
  aoAbrirAlunos: () => void;
  aoAbrirHistorico: () => void;
}

export function TelaDisciplinaProfessor({ professor, disciplinaId, aoVoltar, aoAbrirAlunos, aoAbrirHistorico }: PropriedadesTelaDisciplinaProfessor) {
  const [editando, setEditando] = useState(false);
  const disciplina = useDisciplina(disciplinaId);
  const { editar, excluir, processando, mensagemErro } = useGerenciarDisciplinas(professor);

  if (!disciplina) {
    return (
      <TelaBase>
        <Text style={estilos.texto}>Disciplina não encontrada.</Text>
        <BotaoPrimario titulo="Voltar" variante="secundario" aoPressionar={aoVoltar} />
      </TelaBase>
    );
  }

  async function confirmarEdicao(dados: DadosNovaDisciplina): Promise<void> {
    const salvou = await editar(disciplinaId, dados);
    setEditando(!salvou);
  }

  async function excluirEVoltar(): Promise<void> {
    const excluiu = await excluir(disciplinaId);
    if (excluiu) {
      aoVoltar();
    }
  }

  if (editando) {
    return (
      <TelaBase>
        <FormularioDisciplina
          titulo="Editar disciplina"
          valoresIniciais={{ nome: disciplina.nome, turma: disciplina.turma, raioPadraoMetros: disciplina.raioPadraoMetros }}
          processando={processando}
          mensagemErro={mensagemErro}
          aoConfirmar={confirmarEdicao}
          aoCancelar={() => setEditando(false)}
        />
      </TelaBase>
    );
  }

  return (
    <TelaBase>
      <Text style={estilos.titulo}>{disciplina.nome}</Text>
      <Text style={estilos.texto}>{disciplina.turma} · raio padrão {disciplina.raioPadraoMetros} m</Text>
      <PainelCodigoDisciplina disciplina={disciplina} aoAlternarInscricoes={(abertas) => editar(disciplinaId, { inscricoesAbertas: abertas })} />
      <PainelChamadaProfessor disciplina={disciplina} />
      <MensagemErro mensagem={mensagemErro} />
      <BotaoPrimario titulo="Alunos" aoPressionar={aoAbrirAlunos} />
      <BotaoPrimario titulo="Histórico de chamadas" aoPressionar={aoAbrirHistorico} />
      <BotaoPrimario titulo="Editar disciplina" aoPressionar={() => setEditando(true)} />
      <BotaoPrimario
        titulo="Excluir disciplina"
        variante="perigo"
        carregando={processando}
        aoPressionar={() =>
          confirmarExclusao('Excluir disciplina', 'Todas as chamadas e presenças dela também serão apagadas.', excluirEVoltar)
        }
      />
      <BotaoPrimario titulo="Voltar" variante="secundario" aoPressionar={aoVoltar} />
    </TelaBase>
  );
}

const estilos = StyleSheet.create({
  titulo: { color: tema.cores.verdeEscuro, fontSize: tema.tamanhosFonte.titulo, fontWeight: tema.pesosFonte.negrito },
  texto: { color: tema.cores.cinza, fontSize: tema.tamanhosFonte.corpo },
});
