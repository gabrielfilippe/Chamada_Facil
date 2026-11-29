import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { BotaoPrimario } from '../components/BotaoPrimario';
import { CardDisciplina } from '../components/CardDisciplina';
import { FormularioDisciplina } from '../components/FormularioDisciplina';
import { TelaBase } from '../components/TelaBase';
import { useSessao } from '../contexts/SessaoContext';
import { useDisciplinasDoProfessor } from '../hooks/useDisciplinas';
import { useGerenciarDisciplinas } from '../hooks/useGerenciarDisciplinas';
import { tema } from '../theme';
import { DadosNovaDisciplina, Usuario } from '../types';

interface PropriedadesTelaDisciplinasProfessor {
  professor: Usuario;
  aoAbrirDisciplina: (disciplinaId: string) => void;
}

export function TelaDisciplinasProfessor({ professor, aoAbrirDisciplina }: PropriedadesTelaDisciplinasProfessor) {
  const [criando, setCriando] = useState(false);
  const disciplinas = useDisciplinasDoProfessor(professor.uid);
  const { criar, processando, mensagemErro } = useGerenciarDisciplinas(professor);
  const { sair } = useSessao();

  async function confirmarCriacao(dados: DadosNovaDisciplina): Promise<void> {
    const criou = await criar(dados);
    setCriando(!criou);
  }

  return (
    <TelaBase>
      <Text style={estilos.titulo}>Minhas disciplinas</Text>
      {criando ? (
        <FormularioDisciplina
          titulo="Nova disciplina"
          processando={processando}
          mensagemErro={mensagemErro}
          aoConfirmar={confirmarCriacao}
          aoCancelar={() => setCriando(false)}
        />
      ) : (
        <BotaoPrimario titulo="Nova disciplina" aoPressionar={() => setCriando(true)} />
      )}
      {disciplinas.map((disciplina) => (
        <CardDisciplina key={disciplina.id} disciplina={disciplina} aoPressionar={() => aoAbrirDisciplina(disciplina.id)} />
      ))}
      <BotaoPrimario titulo="Sair" variante="secundario" aoPressionar={sair} />
    </TelaBase>
  );
}

const estilos = StyleSheet.create({
  titulo: { color: tema.cores.verdeEscuro, fontSize: tema.tamanhosFonte.titulo, fontWeight: tema.pesosFonte.negrito },
});
