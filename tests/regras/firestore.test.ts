import { assertFails, assertSucceeds, RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { arrayUnion, deleteDoc, doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
import { criarAmbienteDeTeste, popularDadosBase } from './ambiente';

let ambiente: RulesTestEnvironment;

beforeAll(async () => {
  ambiente = await criarAmbienteDeTeste();
});
afterAll(async () => ambiente.cleanup());
beforeEach(async () => {
  await ambiente.clearFirestore();
  await popularDadosBase(ambiente);
});

const banco = (uid: string) => ambiente.authenticatedContext(uid).firestore();

describe('users', () => {
  it('exige login para ler', async () => {
    await assertFails(getDoc(doc(ambiente.unauthenticatedContext().firestore(), 'users/aluno1')));
    await assertSucceeds(getDoc(doc(banco('aluno1'), 'users/aluno2')));
  });

  it('permite criar apenas o próprio perfil e com papel válido', async () => {
    const novo = { uid: 'novo', nome: 'N', email: 'n@t.com', role: 'aluno', facePhotoUrl: null, faceRegistered: false };
    await assertSucceeds(setDoc(doc(banco('novo'), 'users/novo'), novo));
    await assertFails(setDoc(doc(banco('outro'), 'users/novo2'), { ...novo, uid: 'novo2' }));
    await assertFails(setDoc(doc(banco('novo3'), 'users/novo3'), { ...novo, uid: 'novo3', role: 'admin' }));
  });

  it('impede o aluno de trocar a selfie depois de cadastrada, mas o professor pode resetar', async () => {
    await assertFails(updateDoc(doc(banco('aluno1'), 'users/aluno1'), { facePhotoUrl: 'http://x/outra.jpg' }));
    await assertSucceeds(updateDoc(doc(banco('prof1'), 'users/aluno1'), { facePhotoUrl: null, faceRegistered: false }));
  });

  it('permite ao aluno sem selfie registrar a primeira foto', async () => {
    await assertSucceeds(updateDoc(doc(banco('aluno3'), 'users/aluno3'), { facePhotoUrl: 'http://x/a.jpg', faceRegistered: true }));
  });
});

describe('disciplinas', () => {
  it('só professor cria, e como dono', async () => {
    const dados = { nome: 'N', turma: 'T', codigoAcesso: 'XYZ234', inscricoesAbertas: true, alunosIds: [], professorId: 'prof1' };
    await assertSucceeds(setDoc(doc(banco('prof1'), 'disciplinas/nova'), dados));
    await assertFails(setDoc(doc(banco('prof2'), 'disciplinas/nova2'), dados));
    await assertFails(setDoc(doc(banco('aluno1'), 'disciplinas/nova3'), { ...dados, professorId: 'aluno1' }));
  });

  it('aluno entra com inscrições abertas, adicionando apenas o próprio uid', async () => {
    await assertSucceeds(updateDoc(doc(banco('aluno1'), 'disciplinas/disc1'), { alunosIds: arrayUnion('aluno1') }));
  });

  it('aluno não adiciona outro uid, não altera outros campos e não entra com inscrições fechadas', async () => {
    await assertFails(updateDoc(doc(banco('aluno1'), 'disciplinas/disc1'), { alunosIds: arrayUnion('aluno1', 'aluno9') }));
    await assertFails(updateDoc(doc(banco('aluno1'), 'disciplinas/disc1'), { alunosIds: arrayUnion('aluno1'), nome: 'Hack' }));
    await ambiente.withSecurityRulesDisabled((contexto) => updateDoc(doc(contexto.firestore(), 'disciplinas/disc1'), { inscricoesAbertas: false }));
    await assertFails(updateDoc(doc(banco('aluno1'), 'disciplinas/disc1'), { alunosIds: arrayUnion('aluno1') }));
  });

  it('só o professor dono edita e exclui', async () => {
    await assertSucceeds(updateDoc(doc(banco('prof1'), 'disciplinas/disc1'), { nome: 'Novo nome' }));
    await assertFails(updateDoc(doc(banco('prof2'), 'disciplinas/disc1'), { nome: 'Invasor' }));
    await assertFails(deleteDoc(doc(banco('prof2'), 'disciplinas/disc1')));
    await assertSucceeds(deleteDoc(doc(banco('prof1'), 'disciplinas/disc1')));
  });
});

describe('sessoes_chamada', () => {
  const sessao = { disciplinaId: 'disc1', professorId: 'prof1', status: 'aberta', quantidadeAulas: 1 };

  it('só o professor dono abre, edita e exclui', async () => {
    await assertSucceeds(setDoc(doc(banco('prof1'), 'sessoes_chamada/nova'), sessao));
    await assertFails(setDoc(doc(banco('prof2'), 'sessoes_chamada/nova2'), { ...sessao, professorId: 'prof2' }));
    await assertFails(setDoc(doc(banco('aluno1'), 'sessoes_chamada/nova3'), { ...sessao, professorId: 'aluno1' }));
    await assertSucceeds(updateDoc(doc(banco('prof1'), 'sessoes_chamada/sessaoAberta'), { status: 'encerrada' }));
    await assertFails(updateDoc(doc(banco('aluno2'), 'sessoes_chamada/sessaoAberta'), { quantidadeAulas: 4 }));
    await assertSucceeds(deleteDoc(doc(banco('prof1'), 'sessoes_chamada/sessaoEncerrada')));
  });
});

describe('registros_presenca', () => {
  const registro = (sessaoId: string, alunoId: string, extras = {}) => ({
    id: `${sessaoId}_${alunoId}`, sessaoId, disciplinaId: 'disc1', alunoId, status: 'presente', metodo: 'facial_gps', quantidadeAulas: 2, ...extras,
  });

  it('aluno registra a própria presença em sessão aberta', async () => {
    await assertSucceeds(setDoc(doc(banco('aluno2'), 'registros_presenca/sessaoAberta_aluno2'), registro('sessaoAberta', 'aluno2')));
  });

  it('bloqueia presença em sessão encerrada, de outro aluno, com ID errado, ausente ou manual', async () => {
    await assertFails(setDoc(doc(banco('aluno2'), 'registros_presenca/sessaoEncerrada_aluno2'), registro('sessaoEncerrada', 'aluno2')));
    await assertFails(setDoc(doc(banco('aluno2'), 'registros_presenca/sessaoAberta_aluno1'), registro('sessaoAberta', 'aluno1')));
    await assertFails(setDoc(doc(banco('aluno2'), 'registros_presenca/qualquerId'), registro('sessaoAberta', 'aluno2')));
    await assertFails(setDoc(doc(banco('aluno2'), 'registros_presenca/sessaoAberta_aluno2'), registro('sessaoAberta', 'aluno2', { status: 'ausente' })));
    await assertFails(setDoc(doc(banco('aluno2'), 'registros_presenca/sessaoAberta_aluno2'), registro('sessaoAberta', 'aluno2', { metodo: 'manual' })));
  });

  it('aluno não altera nem apaga registros; o professor dono sim', async () => {
    await ambiente.withSecurityRulesDisabled((contexto) => setDoc(doc(contexto.firestore(), 'registros_presenca/sessaoAberta_aluno2'), registro('sessaoAberta', 'aluno2', { status: 'ausente', metodo: 'manual' })));
    await assertFails(updateDoc(doc(banco('aluno2'), 'registros_presenca/sessaoAberta_aluno2'), { status: 'presente' }));
    await assertFails(deleteDoc(doc(banco('aluno2'), 'registros_presenca/sessaoAberta_aluno2')));
    await assertSucceeds(updateDoc(doc(banco('prof1'), 'registros_presenca/sessaoAberta_aluno2'), { status: 'presente' }));
    await assertFails(updateDoc(doc(banco('prof2'), 'registros_presenca/sessaoAberta_aluno2'), { status: 'ausente' }));
  });

  it('professor dono cria registros manuais (consolidação de ausentes)', async () => {
    await assertSucceeds(setDoc(doc(banco('prof1'), 'registros_presenca/sessaoAberta_aluno1'), registro('sessaoAberta', 'aluno1', { status: 'ausente', metodo: 'manual' })));
  });
});
