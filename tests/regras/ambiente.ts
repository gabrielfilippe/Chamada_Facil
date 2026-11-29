import { readFileSync } from 'node:fs';
import { initializeTestEnvironment, RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { doc, setDoc } from 'firebase/firestore';

export const ID_PROJETO = 'demo-chamada-facil';

export async function criarAmbienteDeTeste(): Promise<RulesTestEnvironment> {
  // Os endereços vêm das variáveis que o `firebase emulators:exec` define automaticamente.
  return initializeTestEnvironment({
    projectId: ID_PROJETO,
    firestore: { rules: readFileSync('firestore.rules', 'utf8') },
    storage: { rules: readFileSync('storage.rules', 'utf8') },
  });
}

// Massa de dados mínima: 1 professor dono, 1 outro professor, 3 alunos (o aluno3 ainda sem selfie), 1 disciplina e 1 sessão aberta.
export async function popularDadosBase(ambiente: RulesTestEnvironment): Promise<void> {
  await ambiente.withSecurityRulesDisabled(async (contexto) => {
    const banco = contexto.firestore();
    const perfil = (uid: string, role: string, faceRegistered = false) => ({ uid, nome: uid, email: `${uid}@t.com`, role, facePhotoUrl: null, faceRegistered });
    await setDoc(doc(banco, 'users/prof1'), perfil('prof1', 'professor'));
    await setDoc(doc(banco, 'users/prof2'), perfil('prof2', 'professor'));
    await setDoc(doc(banco, 'users/aluno1'), perfil('aluno1', 'aluno', true));
    await setDoc(doc(banco, 'users/aluno2'), perfil('aluno2', 'aluno', true));
    await setDoc(doc(banco, 'users/aluno3'), perfil('aluno3', 'aluno', false));
    await setDoc(doc(banco, 'disciplinas/disc1'), {
      id: 'disc1', nome: 'Algoritmos', turma: '3A', codigoAcesso: 'ABC234', inscricoesAbertas: true,
      raioPadraoMetros: 50, professorId: 'prof1', professorNome: 'prof1', alunosIds: ['aluno2'],
    });
    await setDoc(doc(banco, 'sessoes_chamada/sessaoAberta'), {
      id: 'sessaoAberta', disciplinaId: 'disc1', professorId: 'prof1', status: 'aberta', quantidadeAulas: 2,
    });
    await setDoc(doc(banco, 'sessoes_chamada/sessaoEncerrada'), {
      id: 'sessaoEncerrada', disciplinaId: 'disc1', professorId: 'prof1', status: 'encerrada', quantidadeAulas: 2,
    });
  });
}
