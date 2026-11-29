import {
  addDoc, arrayRemove, arrayUnion, collection, deleteDoc, doc, DocumentData, getDocs, onSnapshot,
  query, QuerySnapshot, Timestamp, updateDoc, where, writeBatch,
} from 'firebase/firestore';
import { bancoDeDados } from '../../config/firebase';
import { CodigoDisciplina } from '../../domain/CodigoDisciplina';
import { gerarCodigoDisciplina } from '../../utils/gerarCodigoDisciplina';
import { DadosEdicaoDisciplina, DadosNovaDisciplina, Disciplina, Usuario } from '../../types';
import { RepositorioDisciplinas } from '../contratos';
import { converterTimestampParaData } from './conversores';

const COLECAO = 'disciplinas';
const TENTATIVAS_MAXIMAS_DE_CODIGO = 10;

function colecaoDisciplinas() {
  return collection(bancoDeDados, COLECAO);
}

function converterDocumentoParaDisciplina(id: string, dados: DocumentData): Disciplina {
  return {
    id,
    nome: dados.nome,
    turma: dados.turma,
    codigoAcesso: dados.codigoAcesso,
    inscricoesAbertas: dados.inscricoesAbertas === true,
    raioPadraoMetros: dados.raioPadraoMetros,
    professorId: dados.professorId,
    professorNome: dados.professorNome,
    alunosIds: dados.alunosIds ?? [],
    criadaEm: converterTimestampParaData(dados.criadaEm as Timestamp),
  };
}

function converterListaDeDisciplinas(instantaneo: QuerySnapshot): Disciplina[] {
  return instantaneo.docs.map((documento) => converterDocumentoParaDisciplina(documento.id, documento.data()));
}

async function existeDisciplinaComCodigo(codigo: string): Promise<boolean> {
  const resultado = await getDocs(query(colecaoDisciplinas(), where('codigoAcesso', '==', codigo)));
  return !resultado.empty;
}

// Sorteia códigos até achar um livre. O limite de tentativas evita laço infinito caso
// algo esteja errado com o banco.
async function gerarCodigoUnico(): Promise<CodigoDisciplina> {
  for (let tentativa = 0; tentativa < TENTATIVAS_MAXIMAS_DE_CODIGO; tentativa++) {
    const candidato = gerarCodigoDisciplina();
    const jaExiste = await existeDisciplinaComCodigo(candidato);
    if (!jaExiste) {
      return candidato;
    }
  }
  throw new Error('Não foi possível gerar um código único. Tente novamente.');
}

async function buscarDisciplinaPorCodigo(codigo: CodigoDisciplina): Promise<Disciplina | null> {
  const resultado = await getDocs(query(colecaoDisciplinas(), where('codigoAcesso', '==', codigo)));
  const primeiro = resultado.docs[0];
  return primeiro ? converterDocumentoParaDisciplina(primeiro.id, primeiro.data()) : null;
}

// Apaga também as sessões e registros da disciplina para não deixar dados órfãos no banco.
async function excluirDocumentosRelacionados(nomeColecao: string, disciplinaId: string): Promise<void> {
  const consulta = query(collection(bancoDeDados, nomeColecao), where('disciplinaId', '==', disciplinaId));
  const resultado = await getDocs(consulta);
  const lote = writeBatch(bancoDeDados);
  resultado.docs.forEach((documento) => lote.delete(documento.ref));
  await lote.commit();
}

export class RepositorioDisciplinasFirebase implements RepositorioDisciplinas {
  async criar(professor: Usuario, dados: DadosNovaDisciplina): Promise<Disciplina> {
    const codigoAcesso = await gerarCodigoUnico();
    const nova = {
      ...dados,
      codigoAcesso,
      inscricoesAbertas: true,
      professorId: professor.uid,
      professorNome: professor.nome,
      alunosIds: [] as string[],
      criadaEm: Timestamp.now(),
    };
    const referencia = await addDoc(colecaoDisciplinas(), nova);
    return converterDocumentoParaDisciplina(referencia.id, nova);
  }

  async atualizar(disciplinaId: string, dados: DadosEdicaoDisciplina): Promise<void> {
    await updateDoc(doc(bancoDeDados, COLECAO, disciplinaId), { ...dados });
  }

  async excluir(disciplinaId: string): Promise<void> {
    await excluirDocumentosRelacionados('registros_presenca', disciplinaId);
    await excluirDocumentosRelacionados('sessoes_chamada', disciplinaId);
    await deleteDoc(doc(bancoDeDados, COLECAO, disciplinaId));
  }

  observarDoProfessor(professorId: string, aoMudar: (disciplinas: Disciplina[]) => void): () => void {
    const consulta = query(colecaoDisciplinas(), where('professorId', '==', professorId));
    return onSnapshot(consulta, (instantaneo) => aoMudar(converterListaDeDisciplinas(instantaneo)));
  }

  observarDoAluno(alunoId: string, aoMudar: (disciplinas: Disciplina[]) => void): () => void {
    const consulta = query(colecaoDisciplinas(), where('alunosIds', 'array-contains', alunoId));
    return onSnapshot(consulta, (instantaneo) => aoMudar(converterListaDeDisciplinas(instantaneo)));
  }

  observarPorId(disciplinaId: string, aoMudar: (disciplina: Disciplina | null) => void): () => void {
    return onSnapshot(doc(bancoDeDados, COLECAO, disciplinaId), (instantaneo) => {
      if (!instantaneo.exists()) {
        aoMudar(null);
        return;
      }
      aoMudar(converterDocumentoParaDisciplina(instantaneo.id, instantaneo.data()));
    });
  }

  async ingressarPorCodigo(alunoId: string, codigo: CodigoDisciplina): Promise<Disciplina> {
    const disciplina = await buscarDisciplinaPorCodigo(codigo);
    if (!disciplina) {
      throw new Error('Nenhuma disciplina encontrada com esse código.');
    }
    if (disciplina.alunosIds.includes(alunoId)) {
      throw new Error('Você já faz parte dessa disciplina.');
    }
    // Bloqueio de novas entradas: o professor pode fechar as inscrições (as regras do
    // Firestore também barram, mas validar aqui dá uma mensagem amigável).
    if (!disciplina.inscricoesAbertas) {
      throw new Error('As inscrições dessa disciplina estão fechadas.');
    }
    await updateDoc(doc(bancoDeDados, COLECAO, disciplina.id), { alunosIds: arrayUnion(alunoId) });
    return disciplina;
  }

  async removerAluno(disciplinaId: string, alunoId: string): Promise<void> {
    await updateDoc(doc(bancoDeDados, COLECAO, disciplinaId), { alunosIds: arrayRemove(alunoId) });
  }
}
