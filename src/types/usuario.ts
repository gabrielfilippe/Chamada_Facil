export type PapelUsuario = 'aluno' | 'professor';

// Os tipos de domínio usam `Date` em vez de `Timestamp` do Firebase: assim as regras de
// negócio e os hooks não dependem do SDK (Inversão de Dependência). A conversão
// Timestamp <-> Date acontece somente dentro dos repositórios.
export interface Usuario {
  uid: string;
  nome: string;
  email: string;
  matricula?: string;
  role: PapelUsuario;
  facePhotoUrl: string | null;
  faceRegistered: boolean;
  criadoEm: Date;
}

// Interfaces pequenas por contexto (Segregação de Interfaces).
export interface DadosCadastroUsuario {
  nome: string;
  email: string;
  senha: string;
  role: PapelUsuario;
  matricula?: string;
}

export interface DadosLogin {
  email: string;
  senha: string;
}
