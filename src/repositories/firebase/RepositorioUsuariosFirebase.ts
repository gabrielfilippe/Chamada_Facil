import { collection, doc, documentId, getDoc, getDocs, query, where, onSnapshot, setDoc, updateDoc, DocumentData, Timestamp } from 'firebase/firestore';
import { bancoDeDados } from '../../config/firebase';
import { RepositorioUsuarios } from '../contratos';
import { Usuario } from '../../types';
import { converterDataParaTimestamp, converterTimestampParaData } from './conversores';

const COLECAO_USUARIOS = 'users';

function referenciaDoUsuario(uid: string) {
  return doc(bancoDeDados, COLECAO_USUARIOS, uid);
}

function converterDocumentoParaUsuario(dados: DocumentData): Usuario {
  return {
    uid: dados.uid,
    nome: dados.nome,
    email: dados.email,
    matricula: dados.matricula,
    role: dados.role,
    facePhotoUrl: dados.facePhotoUrl ?? null,
    faceRegistered: dados.faceRegistered === true,
    criadoEm: converterTimestampParaData(dados.criadoEm as Timestamp),
  };
}

function converterUsuarioParaDocumento(usuario: Usuario): DocumentData {
  // O Firestore rejeita `undefined`; por isso só incluímos a matrícula quando ela existe
  // (professores não têm matrícula).
  const documento: DocumentData = {
    uid: usuario.uid,
    nome: usuario.nome,
    email: usuario.email,
    role: usuario.role,
    facePhotoUrl: usuario.facePhotoUrl,
    faceRegistered: usuario.faceRegistered,
    criadoEm: converterDataParaTimestamp(usuario.criadoEm),
  };
  if (usuario.matricula) {
    documento.matricula = usuario.matricula;
  }
  return documento;
}

// O operador "in" do Firestore aceita no máximo 30 valores por consulta, então quebramos
// turmas grandes em lotes.
const TAMANHO_MAXIMO_CONSULTA_IN = 30;

function dividirEmLotes<T>(itens: T[], tamanho: number): T[][] {
  const quantidadeDeLotes = Math.ceil(itens.length / tamanho);
  return Array.from({ length: quantidadeDeLotes }, (_, indice) => itens.slice(indice * tamanho, (indice + 1) * tamanho));
}

async function buscarLote(uids: string[]): Promise<Usuario[]> {
  const consulta = query(collection(bancoDeDados, COLECAO_USUARIOS), where(documentId(), 'in', uids));
  const resultado = await getDocs(consulta);
  return resultado.docs.map((documento) => converterDocumentoParaUsuario(documento.data()));
}

export class RepositorioUsuariosFirebase implements RepositorioUsuarios {
  async criar(usuario: Usuario): Promise<void> {
    await setDoc(referenciaDoUsuario(usuario.uid), converterUsuarioParaDocumento(usuario));
  }

  async buscarPorId(uid: string): Promise<Usuario | null> {
    const instantaneo = await getDoc(referenciaDoUsuario(uid));
    if (!instantaneo.exists()) {
      return null;
    }
    return converterDocumentoParaUsuario(instantaneo.data());
  }

  observarPorId(uid: string, aoMudar: (usuario: Usuario | null) => void): () => void {
    return onSnapshot(referenciaDoUsuario(uid), (instantaneo) => {
      if (!instantaneo.exists()) {
        aoMudar(null);
        return;
      }
      aoMudar(converterDocumentoParaUsuario(instantaneo.data()));
    });
  }

  async buscarVarios(uids: string[]): Promise<Usuario[]> {
    const lotes = dividirEmLotes(uids, TAMANHO_MAXIMO_CONSULTA_IN);
    const resultados = await Promise.all(lotes.map(buscarLote));
    return resultados.flat();
  }

  async resetarFace(uid: string): Promise<void> {
    await updateDoc(referenciaDoUsuario(uid), { facePhotoUrl: null, faceRegistered: false });
  }

  async registrarFace(uid: string, urlFoto: string): Promise<void> {
    await updateDoc(referenciaDoUsuario(uid), { facePhotoUrl: urlFoto, faceRegistered: true });
  }
}
