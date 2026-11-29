import { CodigoDisciplina } from '../domain/CodigoDisciplina';
import { CoordenadaGeografica } from '../domain/CoordenadaGeografica';
import { PesoAulas } from '../domain/PesoAulas';
import { SessaoChamada, RegistroPresenca, DadosCadastroUsuario, DadosEdicaoDisciplina, DadosLogin, DadosNovaDisciplina, Disciplina, Usuario } from '../types';

// Contratos (abstrações) que hooks e telas consomem. Quem usa não sabe que existe Firebase
// por baixo, então dá para trocar a implementação (ou mockar em testes) sem mexer nas telas.
export interface ServicoAutenticacao {
  entrar(dados: DadosLogin): Promise<string>;
  cadastrar(dados: DadosCadastroUsuario): Promise<string>;
  sair(): Promise<void>;
  observarSessao(aoMudar: (uidAutenticado: string | null) => void): () => void;
}

export interface RepositorioUsuarios {
  criar(usuario: Usuario): Promise<void>;
  buscarPorId(uid: string): Promise<Usuario | null>;
  observarPorId(uid: string, aoMudar: (usuario: Usuario | null) => void): () => void;
  registrarFace(uid: string, urlFoto: string): Promise<void>;
  buscarVarios(uids: string[]): Promise<Usuario[]>;
  resetarFace(uid: string): Promise<void>;
}

export interface RepositorioFotoFacial {
  enviar(uid: string, caminhoLocalDaFoto: string): Promise<string>;
  remover(uid: string): Promise<void>;
}

export interface RepositorioDisciplinas {
  criar(professor: Usuario, dados: DadosNovaDisciplina): Promise<Disciplina>;
  atualizar(disciplinaId: string, dados: DadosEdicaoDisciplina): Promise<void>;
  excluir(disciplinaId: string): Promise<void>;
  observarDoProfessor(professorId: string, aoMudar: (disciplinas: Disciplina[]) => void): () => void;
  observarDoAluno(alunoId: string, aoMudar: (disciplinas: Disciplina[]) => void): () => void;
  observarPorId(disciplinaId: string, aoMudar: (disciplina: Disciplina | null) => void): () => void;
  ingressarPorCodigo(alunoId: string, codigo: CodigoDisciplina): Promise<Disciplina>;
  removerAluno(disciplinaId: string, alunoId: string): Promise<void>;
}

export interface NovaSessaoChamada {
  disciplina: Disciplina;
  quantidadeAulas: PesoAulas;
  raioMetros: number;
  ancora: CoordenadaGeografica;
}

export interface RepositorioSessoes {
  criar(dados: NovaSessaoChamada): Promise<SessaoChamada>;
  marcarComoEncerrada(sessaoId: string): Promise<void>;
  observarPorId(sessaoId: string, aoMudar: (sessao: SessaoChamada | null) => void): () => void;
  observarEncerradasDaDisciplina(disciplinaId: string, aoMudar: (sessoes: SessaoChamada[]) => void): () => void;
  atualizarPeso(sessaoId: string, quantidadeAulas: PesoAulas): Promise<void>;
  excluir(sessaoId: string): Promise<void>;
  observarAbertaDaDisciplina(disciplinaId: string, aoMudar: (sessao: SessaoChamada | null) => void): () => void;
}

export interface RepositorioPresencas {
  observarDaSessao(sessaoId: string, aoMudar: (registros: RegistroPresenca[]) => void): () => void;
  salvarVarios(registros: RegistroPresenca[]): Promise<void>;
  buscar(sessaoId: string, alunoId: string): Promise<RegistroPresenca | null>;
  observarDaDisciplina(disciplinaId: string, aoMudar: (registros: RegistroPresenca[]) => void): () => void;
  atualizarPesoDaSessao(sessaoId: string, quantidadeAulas: PesoAulas): Promise<void>;
  excluirDaSessao(sessaoId: string): Promise<void>;
}

export interface PosicaoDoDispositivo {
  coordenada: CoordenadaGeografica;
  simulada: boolean;
}

export interface ServicoLocalizacao {
  obterPosicaoAtual(): Promise<PosicaoDoDispositivo>;
}
