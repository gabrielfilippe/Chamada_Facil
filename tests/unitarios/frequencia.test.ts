import { describe, expect, it } from 'vitest';
import {
  alternarStatusManual, calcularFrequenciaDoAluno, consolidarAusentes, montarLinhasDaChamada, resumirChamada,
} from '../../src/domain/frequencia';
import { RegistroPresenca, SessaoChamada, Usuario } from '../../src/types';

function criarAluno(uid: string, nome: string): Usuario {
  return { uid, nome, email: `${uid}@teste.com`, matricula: `M${uid}`, role: 'aluno', facePhotoUrl: null, faceRegistered: true, criadoEm: new Date() };
}

const sessao: SessaoChamada = {
  id: 's1', disciplinaId: 'd1', disciplinaNome: 'Algoritmos', professorId: 'p1', status: 'aberta',
  quantidadeAulas: 2, raioMetros: 50, latitude: 0, longitude: 0, abertaEm: new Date(), encerradaEm: null,
};

function criarRegistro(alunoId: string, status: 'presente' | 'ausente', quantidadeAulas: 1 | 2 | 3 | 4): RegistroPresenca {
  return {
    id: `s1_${alunoId}`, sessaoId: 's1', disciplinaId: 'd1', alunoId, alunoNome: alunoId, alunoMatricula: '',
    status, quantidadeAulas, distanciaMetros: null, coordenadas: null, metodo: 'manual', registradoEm: new Date(),
  };
}

const ana = criarAluno('ana', 'Ana');
const bruno = criarAluno('bruno', 'Bruno');

describe('chamada ao vivo', () => {
  it('lista quem não fez check-in como ausente e ordena por nome', () => {
    const linhas = montarLinhasDaChamada([bruno, ana], [criarRegistro('bruno', 'presente', 2)]);
    expect(linhas.map((linha) => linha.aluno.nome)).toEqual(['Ana', 'Bruno']);
    expect(resumirChamada(linhas)).toEqual({ total: 2, presentes: 1, ausentes: 1 });
  });

  it('consolida como ausentes apenas quem não tem registro, com o peso da sessão', () => {
    const ausentes = consolidarAusentes(sessao, [ana, bruno], [criarRegistro('bruno', 'presente', 2)]);
    expect(ausentes).toHaveLength(1);
    expect(ausentes[0]).toMatchObject({ id: 's1_ana', status: 'ausente', quantidadeAulas: 2 });
  });
});

describe('edição manual e frequência ponderada', () => {
  it('alterna ausente -> presente criando o registro manual quando não existe', () => {
    const [linha] = montarLinhasDaChamada([ana], []);
    expect(alternarStatusManual(sessao, linha)).toMatchObject({ id: 's1_ana', status: 'presente', metodo: 'manual', distanciaMetros: null });
  });

  it('alterna presente -> ausente', () => {
    const [linha] = montarLinhasDaChamada([ana], [criarRegistro('ana', 'presente', 2)]);
    expect(alternarStatusManual(sessao, linha).status).toBe('ausente');
  });

  it('soma as aulas ponderadas (aula dupla ausente = 2 faltas)', () => {
    const registros = [criarRegistro('ana', 'presente', 1), criarRegistro('ana', 'ausente', 2), criarRegistro('bruno', 'ausente', 4)];
    expect(calcularFrequenciaDoAluno('ana', registros)).toEqual({ alunoId: 'ana', presencasPonderadas: 1, faltasPonderadas: 2 });
  });
});
