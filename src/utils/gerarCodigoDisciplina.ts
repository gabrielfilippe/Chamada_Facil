import { CodigoDisciplina, criarCodigoDisciplina, TAMANHO_CODIGO_DISCIPLINA } from '../domain/CodigoDisciplina';

// Removemos 0/O e 1/I do alfabeto porque os alunos os confundem ao digitar o código
// que o professor mostra na lousa.
const ALFABETO_LEGIVEL = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function sortearCaractere(): string {
  const posicao = Math.floor(Math.random() * ALFABETO_LEGIVEL.length);
  return ALFABETO_LEGIVEL.charAt(posicao);
}

// A unicidade real é garantida pelo repositório (que consulta o banco e sorteia de novo
// em caso de colisão); aqui só produzimos um candidato bem formado.
export function gerarCodigoDisciplina(): CodigoDisciplina {
  const caracteres = Array.from({ length: TAMANHO_CODIGO_DISCIPLINA }, sortearCaractere);
  return criarCodigoDisciplina(caracteres.join(''));
}
