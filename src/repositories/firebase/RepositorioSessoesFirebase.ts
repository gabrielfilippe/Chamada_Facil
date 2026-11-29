import { addDoc, collection, deleteDoc, doc, DocumentData, limit, onSnapshot, query, Timestamp, updateDoc, where } from 'firebase/firestore';
import { bancoDeDados } from '../../config/firebase';
import { PesoAulas } from '../../domain/PesoAulas';
import { SessaoChamada } from '../../types';
import { NovaSessaoChamada, RepositorioSessoes } from '../contratos';
import { converterTimestampParaData } from './conversores';

const COLECAO = 'sessoes_chamada';

export function converterDocumentoParaSessao(id: string, dados: DocumentData): SessaoChamada {
  return {
    id,
    disciplinaId: dados.disciplinaId,
    disciplinaNome: dados.disciplinaNome,
    professorId: dados.professorId,
    status: dados.status,
    quantidadeAulas: dados.quantidadeAulas,
    raioMetros: dados.raioMetros,
    latitude: dados.latitude,
    longitude: dados.longitude,
    abertaEm: converterTimestampParaData(dados.abertaEm as Timestamp),
    encerradaEm: dados.encerradaEm ? converterTimestampParaData(dados.encerradaEm as Timestamp) : null,
  };
}

export class RepositorioSessoesFirebase implements RepositorioSessoes {
  async criar(dados: NovaSessaoChamada): Promise<SessaoChamada> {
    const documento = {
      disciplinaId: dados.disciplina.id,
      disciplinaNome: dados.disciplina.nome,
      professorId: dados.disciplina.professorId,
      status: 'aberta',
      quantidadeAulas: dados.quantidadeAulas,
      raioMetros: dados.raioMetros,
      latitude: dados.ancora.latitude,
      longitude: dados.ancora.longitude,
      abertaEm: Timestamp.now(),
      encerradaEm: null,
    };
    const referencia = await addDoc(collection(bancoDeDados, COLECAO), documento);
    return converterDocumentoParaSessao(referencia.id, documento);
  }

  async marcarComoEncerrada(sessaoId: string): Promise<void> {
    await updateDoc(doc(bancoDeDados, COLECAO, sessaoId), { status: 'encerrada', encerradaEm: Timestamp.now() });
  }

  observarPorId(sessaoId: string, aoMudar: (sessao: SessaoChamada | null) => void): () => void {
    return onSnapshot(doc(bancoDeDados, COLECAO, sessaoId), (instantaneo) => {
      aoMudar(instantaneo.exists() ? converterDocumentoParaSessao(instantaneo.id, instantaneo.data()) : null);
    });
  }

  observarEncerradasDaDisciplina(disciplinaId: string, aoMudar: (sessoes: SessaoChamada[]) => void): () => void {
    const consulta = query(
      collection(bancoDeDados, COLECAO),
      where('disciplinaId', '==', disciplinaId),
      where('status', '==', 'encerrada'),
    );
    return onSnapshot(consulta, (instantaneo) => {
      const sessoes = instantaneo.docs.map((documento) => converterDocumentoParaSessao(documento.id, documento.data()));
      // Ordenamos aqui (mais recente primeiro) para não precisar de índice composto no Firestore.
      aoMudar(sessoes.sort((primeira, segunda) => segunda.abertaEm.getTime() - primeira.abertaEm.getTime()));
    });
  }

  async atualizarPeso(sessaoId: string, quantidadeAulas: PesoAulas): Promise<void> {
    await updateDoc(doc(bancoDeDados, COLECAO, sessaoId), { quantidadeAulas });
  }

  async excluir(sessaoId: string): Promise<void> {
    await deleteDoc(doc(bancoDeDados, COLECAO, sessaoId));
  }

  observarAbertaDaDisciplina(disciplinaId: string, aoMudar: (sessao: SessaoChamada | null) => void): () => void {
    const consulta = query(
      collection(bancoDeDados, COLECAO),
      where('disciplinaId', '==', disciplinaId),
      where('status', '==', 'aberta'),
      limit(1),
    );
    return onSnapshot(consulta, (instantaneo) => {
      const primeiro = instantaneo.docs[0];
      aoMudar(primeiro ? converterDocumentoParaSessao(primeiro.id, primeiro.data()) : null);
    });
  }
}
