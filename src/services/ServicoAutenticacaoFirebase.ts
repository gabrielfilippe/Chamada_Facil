import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { autenticacao } from '../config/firebase';
import { ServicoAutenticacao } from '../repositories/contratos';
import { DadosCadastroUsuario, DadosLogin } from '../types';

export class ServicoAutenticacaoFirebase implements ServicoAutenticacao {
  async entrar(dados: DadosLogin): Promise<string> {
    const credencial = await signInWithEmailAndPassword(autenticacao, dados.email.trim(), dados.senha);
    return credencial.user.uid;
  }

  async cadastrar(dados: DadosCadastroUsuario): Promise<string> {
    const credencial = await createUserWithEmailAndPassword(autenticacao, dados.email.trim(), dados.senha);
    return credencial.user.uid;
  }

  async sair(): Promise<void> {
    await signOut(autenticacao);
  }

  observarSessao(aoMudar: (uidAutenticado: string | null) => void): () => void {
    return onAuthStateChanged(autenticacao, (usuarioFirebase) => aoMudar(usuarioFirebase?.uid ?? null));
  }
}
