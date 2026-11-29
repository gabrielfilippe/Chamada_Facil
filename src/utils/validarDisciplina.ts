import { DadosNovaDisciplina } from '../types';

const RAIO_MINIMO_METROS = 10;
const RAIO_MAXIMO_METROS = 500;

// Validação em cláusulas de guarda: devolve a primeira mensagem de erro ou null se estiver ok.
export function validarDadosDisciplina(dados: DadosNovaDisciplina): string | null {
  if (dados.nome.trim().length < 3) {
    return 'Informe o nome da disciplina.';
  }
  if (dados.turma.trim().length === 0) {
    return 'Informe a turma.';
  }
  if (!Number.isFinite(dados.raioPadraoMetros)) {
    return 'Informe o raio em metros.';
  }
  // Raios muito pequenos fazem o GPS (que oscila alguns metros) reprovar quem está em sala;
  // muito grandes deixam o aluno marcar presença de fora do prédio.
  if (dados.raioPadraoMetros < RAIO_MINIMO_METROS || dados.raioPadraoMetros > RAIO_MAXIMO_METROS) {
    return `O raio deve ficar entre ${RAIO_MINIMO_METROS} e ${RAIO_MAXIMO_METROS} metros.`;
  }
  return null;
}
