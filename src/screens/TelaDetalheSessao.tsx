import { useMemo } from 'react';
import { StyleSheet, Text } from 'react-native';
import { BotaoPrimario } from '../components/BotaoPrimario';
import { CardResumoMetricas } from '../components/CardResumoMetricas';
import { ListaPresencaAoVivo } from '../components/ListaPresencaAoVivo';
import { MensagemErro } from '../components/MensagemErro';
import { SeletorPesoAulas } from '../components/SeletorPesoAulas';
import { TelaBase } from '../components/TelaBase';
import { montarLinhasDaChamada, resumirChamada } from '../domain/frequencia';
import { useAlunosDaDisciplina } from '../hooks/useAlunosDaDisciplina';
import { useDisciplina } from '../hooks/useDisciplinas';
import { useEdicaoDePresenca } from '../hooks/useEdicaoDePresenca';
import { useAcoesDaSessao, useSessaoPorId } from '../hooks/useHistoricoDeChamadas';
import { useRegistrosDaSessao } from '../hooks/useRegistrosDaSessao';
import { tema } from '../theme';
import { Disciplina, SessaoChamada } from '../types';
import { confirmarExclusao } from '../utils/confirmarExclusao';
import { formatarData, formatarHorario } from '../utils/formatadores';

interface PropriedadesTelaDetalhe {
  sessaoId: string;
  aoVoltar: () => void;
}

function CorpoDaSessao({ sessao, disciplina, aoVoltar }: { sessao: SessaoChamada; disciplina: Disciplina; aoVoltar: () => void }) {
  const alunos = useAlunosDaDisciplina(disciplina);
  const registros = useRegistrosDaSessao(sessao.id);
  const { alternar, mensagemErro: erroEdicao } = useEdicaoDePresenca(sessao);
  const { editarPeso, excluir, processando, mensagemErro } = useAcoesDaSessao(sessao.id);
  const linhas = useMemo(() => montarLinhasDaChamada(alunos, registros), [alunos, registros]);

  async function excluirEVoltar(): Promise<void> {
    const excluiu = await excluir();
    if (excluiu) {
      aoVoltar();
    }
  }

  return (
    <>
      <Text style={estilos.detalhe}>{formatarData(sessao.abertaEm)} · {formatarHorario(sessao.abertaEm)}</Text>
      <Text style={estilos.rotulo}>Quantidade de aulas</Text>
      <SeletorPesoAulas valor={sessao.quantidadeAulas} aoSelecionar={editarPeso} />
      <CardResumoMetricas resumo={resumirChamada(linhas)} />
      <ListaPresencaAoVivo linhas={linhas} aoAlternarStatus={alternar} />
      <MensagemErro mensagem={erroEdicao ?? mensagemErro} />
      <BotaoPrimario
        titulo="Excluir chamada"
        variante="perigo"
        carregando={processando}
        aoPressionar={() => confirmarExclusao('Excluir chamada', 'As presenças dessa chamada serão apagadas.', excluirEVoltar)}
      />
    </>
  );
}

function CorpoComDisciplina({ sessao, aoVoltar }: { sessao: SessaoChamada; aoVoltar: () => void }) {
  const disciplina = useDisciplina(sessao.disciplinaId);
  if (!disciplina) {
    return null;
  }
  return <CorpoDaSessao sessao={sessao} disciplina={disciplina} aoVoltar={aoVoltar} />;
}

export function TelaDetalheSessao({ sessaoId, aoVoltar }: PropriedadesTelaDetalhe) {
  const sessao = useSessaoPorId(sessaoId);
  return (
    <TelaBase>
      <Text style={estilos.titulo}>Chamada</Text>
      {sessao ? <CorpoComDisciplina sessao={sessao} aoVoltar={aoVoltar} /> : null}
      <BotaoPrimario titulo="Voltar" variante="secundario" aoPressionar={aoVoltar} />
    </TelaBase>
  );
}

const estilos = StyleSheet.create({
  titulo: { color: tema.cores.verdeEscuro, fontSize: tema.tamanhosFonte.titulo, fontWeight: tema.pesosFonte.negrito },
  detalhe: { color: tema.cores.cinza, fontSize: tema.tamanhosFonte.corpo },
  rotulo: { color: tema.cores.textoPrincipal, fontSize: tema.tamanhosFonte.corpo, fontWeight: tema.pesosFonte.semiNegrito },
});
