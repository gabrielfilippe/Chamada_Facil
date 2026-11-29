import { assertFails, assertSucceeds, RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { deleteObject, ref, uploadBytes } from 'firebase/storage';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
import { criarAmbienteDeTeste, popularDadosBase } from './ambiente';

let ambiente: RulesTestEnvironment;
const bytesDaFoto = new Uint8Array([255, 216, 255, 224]);

beforeAll(async () => {
  ambiente = await criarAmbienteDeTeste();
});
afterAll(async () => ambiente.cleanup());
beforeEach(async () => {
  await ambiente.clearFirestore();
  await popularDadosBase(ambiente);
});

const armazenamento = (uid: string) => ambiente.authenticatedContext(uid).storage();

// Cada teste usa um uid próprio: o emulador de Storage mantém os arquivos entre testes, então
// assim um teste nunca depende (nem atrapalha) a selfie enviada por outro.
describe('faces/{uid}.jpg', () => {
  it('aluno envia apenas a própria selfie', async () => {
    await assertSucceeds(uploadBytes(ref(armazenamento('alunoProprio'), 'faces/alunoProprio.jpg'), bytesDaFoto, { contentType: 'image/jpeg' }));
    await assertFails(uploadBytes(ref(armazenamento('alunoProprio'), 'faces/outroAluno.jpg'), bytesDaFoto, { contentType: 'image/jpeg' }));
  });

  it('não permite sobrescrever a selfie já cadastrada', async () => {
    const referencia = ref(armazenamento('alunoDuplo'), 'faces/alunoDuplo.jpg');
    await assertSucceeds(uploadBytes(referencia, bytesDaFoto, { contentType: 'image/jpeg' }));
    await assertFails(uploadBytes(referencia, bytesDaFoto, { contentType: 'image/jpeg' }));
  });

  it('não aceita arquivo que não seja imagem', async () => {
    await assertFails(uploadBytes(ref(armazenamento('alunoTexto'), 'faces/alunoTexto.jpg'), bytesDaFoto, { contentType: 'text/plain' }));
  });

  it('só professor apaga a selfie (reset da biometria)', async () => {
    await assertSucceeds(uploadBytes(ref(armazenamento('alunoReset'), 'faces/alunoReset.jpg'), bytesDaFoto, { contentType: 'image/jpeg' }));
    await assertFails(deleteObject(ref(armazenamento('alunoReset'), 'faces/alunoReset.jpg')));
    await assertSucceeds(deleteObject(ref(armazenamento('prof1'), 'faces/alunoReset.jpg')));
  });
});
