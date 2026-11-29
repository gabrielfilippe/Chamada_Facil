import { DadosCadastroUsuario } from '../types';

const PADRAO_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TAMANHO_MINIMO_SENHA = 6;

type Regra = (dados: DadosCadastroUsuario) => string | null;

const regras: Regra[] = [
  (dados) => (dados.nome.trim().length < 3 ? 'Informe seu nome completo.' : null),
  (dados) => (PADRAO_EMAIL.test(dados.email.trim()) ? null : 'Informe um e-mail válido.'),
  (dados) => (dados.senha.length < TAMANHO_MINIMO_SENHA ? 'A senha precisa ter pelo menos 6 caracteres.' : null),
  // Aluno sem matrícula não é identificável na lista de chamada do professor.
  (dados) => (dados.role === 'aluno' && !dados.matricula?.trim() ? 'Informe sua matrícula.' : null),
];

// Estratégia extensível (Aberto/Fechado): para criar uma nova validação basta incluir
// outra regra na lista, sem alterar a função abaixo.
export function validarCadastro(dados: DadosCadastroUsuario): string | null {
  const primeiraMensagem = regras.map((regra) => regra(dados)).find((mensagem) => mensagem !== null);
  return primeiraMensagem ?? null;
}
