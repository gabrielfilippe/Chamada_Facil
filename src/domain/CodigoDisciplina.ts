// Código de 6 caracteres que o aluno digita para entrar na disciplina.
// Usamos só letras maiúsculas e números, e padronizamos para maiúsculas na entrada
// para o aluno não errar por causa de teclado com caixa baixa.
export type CodigoDisciplina = string & { readonly __marca: 'CodigoDisciplina' };

export const TAMANHO_CODIGO_DISCIPLINA = 6;
const PADRAO_CODIGO = /^[A-Z0-9]{6}$/;

export function normalizarCodigoDisciplina(textoDigitado: string): string {
  return textoDigitado.trim().toUpperCase();
}

export function ehCodigoDisciplinaValido(texto: string): texto is CodigoDisciplina {
  return PADRAO_CODIGO.test(texto);
}

export function criarCodigoDisciplina(textoDigitado: string): CodigoDisciplina {
  const codigoNormalizado = normalizarCodigoDisciplina(textoDigitado);
  if (!ehCodigoDisciplinaValido(codigoNormalizado)) {
    throw new Error('O código da disciplina deve ter 6 letras ou números.');
  }
  return codigoNormalizado;
}
