import { collection, doc, DocumentData, getDoc, getDocs, onSnapshot, query, Timestamp, where, writeBatch } from 'firebase/firestore';
import { bancoDeDados } from '../../config/firebase';
import { PesoAulas } from '../../domain/PesoAulas';
import { montarIdRegistroPresenca, RegistroPresenca } from '../../types';
import { RepositorioPresencas } from '../contratos';
import { converterDataParaTimestamp, converterTimestampParaData } from './conversores';

const COLECAO = 'registros_presenca';

export function converterDocumentoParaRegistro(dados: DocumentData): RegistroPresenca {
  return {
    id: dados.id,
    sessaoId: dados.sessaoId,
    disciplinaId: dados.disciplinaId,
    alunoId: dados.alunoId,
    alunoNome: dados.alunoNome,
    alunoMatricula: dados.alunoMatricula,
    status: dados.status,
    quantidadeAulas: dados.quantidadeAulas,
    distanciaMetros: dados.distanciaMetros ?? null,
    coordenadas: dados.coordenadas ?? null,
    metodo: dados.metodo,
    registradoEm: converterTimestampParaData(dados.registradoEm as Timestamp),
  };
}

function converterRegistroParaDocumento(registro: RegistroPresenca): DocumentData {
  return { ...registro, registradoEm: converterDataParaTimestamp(registro.registradoEm) };
}

export class RepositorioPresencasFirebase implements RepositorioPresencas {
  observarDaSessao(sessaoId: string, aoMudar: (registros: RegistroPresenca[]) => void): () => void {
    const consulta = query(collection(bancoDeDados, COLECAO), where('sessaoId', '==', sessaoId));
    return onSnapshot(consulta, (instantaneo) => aoMudar(instantaneo.docs.map((documento) => converterDocumentoParaRegistro(documento.data()))));
  }

  async buscar(sessaoId: string, alunoId: string): Promise<RegistroPresenca | null> {
    const instantaneo = await getDoc(doc(bancoDeDados, COLECAO, montarIdRegistroPresenca(sessaoId, alunoId)));
    return instantaneo.exists() ? converterDocumentoParaRegistro(instantaneo.data()) : null;
  }

  observarDaDisciplina(disciplinaId: string, aoMudar: (registros: RegistroPresenca[]) => void): () => void {
    const consulta = query(collection(bancoDeDados, COLECAO), where('disciplinaId', '==', disciplinaId));
    return onSnapshot(consulta, (instantaneo) => aoMudar(instantaneo.docs.map((documento) => converterDocumentoParaRegistro(documento.data()))));
  }

  // Quando o professor corrige o peso da sessão, todos os registros dela precisam acompanhar,
  // senão a contagem ponderada de presenças/faltas ficaria inconsistente.
  async atualizarPesoDaSessao(sessaoId: string, quantidadeAulas: PesoAulas): Promise<void> {
    const resultado = await getDocs(query(collection(bancoDeDados, COLECAO), where('sessaoId', '==', sessaoId)));
    const lote = writeBatch(bancoDeDados);
    resultado.docs.forEach((documento) => lote.update(documento.ref, { quantidadeAulas }));
    await lote.commit();
  }

  async excluirDaSessao(sessaoId: string): Promise<void> {
    const resultado = await getDocs(query(collection(bancoDeDados, COLECAO), where('sessaoId', '==', sessaoId)));
    const lote = writeBatch(bancoDeDados);
    resultado.docs.forEach((documento) => lote.delete(documento.ref));
    await lote.commit();
  }

  // Gravação em lote: ou todos os registros entram, ou nenhum. Isso evita uma chamada
  // "meio encerrada" se a conexão cair no meio do processo.
  async salvarVarios(registros: RegistroPresenca[]): Promise<void> {
    const lote = writeBatch(bancoDeDados);
    registros.forEach((registro) => lote.set(doc(bancoDeDados, COLECAO, registro.id), converterRegistroParaDocumento(registro)));
    await lote.commit();
  }
}
