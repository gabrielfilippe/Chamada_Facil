import { describe, expect, it } from 'vitest';
import { validarCadastro } from '../../src/services/validarCadastro';
import { validarDadosDisciplina } from '../../src/utils/validarDisciplina';

const cadastroValido = { nome: 'Maria Silva', email: 'maria@escola.com', senha: '123456', role: 'aluno' as const, matricula: '2024001' };

describe('validarCadastro', () => {
  it('aceita dados válidos', () => {
    expect(validarCadastro(cadastroValido)).toBeNull();
  });

  it('exige matrícula somente para aluno', () => {
    expect(validarCadastro({ ...cadastroValido, matricula: '' })).toMatch(/matrícula/i);
    expect(validarCadastro({ ...cadastroValido, role: 'professor', matricula: '' })).toBeNull();
  });

  it('rejeita e-mail, senha e nome inválidos', () => {
    expect(validarCadastro({ ...cadastroValido, email: 'sem-arroba' })).toMatch(/e-mail/i);
    expect(validarCadastro({ ...cadastroValido, senha: '123' })).toMatch(/senha/i);
    expect(validarCadastro({ ...cadastroValido, nome: 'Al' })).toMatch(/nome/i);
  });
});

describe('validarDadosDisciplina', () => {
  it('limita o raio entre 10 e 500 metros', () => {
    const base = { nome: 'Algoritmos', turma: '3A' };
    expect(validarDadosDisciplina({ ...base, raioPadraoMetros: 50 })).toBeNull();
    expect(validarDadosDisciplina({ ...base, raioPadraoMetros: 5 })).toMatch(/raio/i);
    expect(validarDadosDisciplina({ ...base, raioPadraoMetros: 501 })).toMatch(/raio/i);
    expect(validarDadosDisciplina({ ...base, raioPadraoMetros: Number.NaN })).toMatch(/raio/i);
  });
});
