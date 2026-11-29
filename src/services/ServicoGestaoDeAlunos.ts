import { RepositorioDisciplinas, RepositorioFotoFacial, RepositorioUsuarios } from '../repositories/contratos';

export class ServicoGestaoDeAlunos {
  constructor(
    private readonly usuarios: RepositorioUsuarios,
    private readonly fotos: RepositorioFotoFacial,
    private readonly disciplinas: RepositorioDisciplinas,
  ) {}

  // Só o professor reseta a biometria: assim o aluno nunca troca a selfie por conta própria.
  // Removemos a foto antes de liberar o novo cadastro para não sobrar imagem antiga no Storage.
  async resetarCadastroFacial(alunoId: string): Promise<void> {
    await this.fotos.remover(alunoId).catch(() => undefined);
    await this.usuarios.resetarFace(alunoId);
  }

  removerDaDisciplina(disciplinaId: string, alunoId: string): Promise<void> {
    return this.disciplinas.removerAluno(disciplinaId, alunoId);
  }
}
